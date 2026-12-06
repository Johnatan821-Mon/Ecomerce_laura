import { Inject, Injectable, Logger, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';
import nodemailer, { type Transporter } from 'nodemailer';
import { ENV, type Env } from '../config/env.js';
import { PrismaService } from '../prisma/prisma.service.js';

const MAX_ATTEMPTS = 5;

/**
 * Copiado del hotel Camino Verde. Correo saliente con cola (`email_outbox`): la API nunca espera ni falla porque el SMTP esté caído.
 * - Sin `SMTP_HOST`: el correo queda registrado como SKIPPED (útil en demo y desarrollo).
 * - Con `MAIL_ALLOWED_DOMAINS`: solo se envía a esos dominios; el resto queda SKIPPED (protección del demo).
 */
@Injectable()
export class MailService implements OnModuleInit, OnModuleDestroy {
  private readonly log = new Logger(MailService.name);
  private readonly transporter: Transporter | null;
  private timer: NodeJS.Timeout | null = null;
  private running = false;

  constructor(
    @Inject(PrismaService) private readonly prisma: PrismaService,
    @Inject(ENV) private readonly env: Env,
  ) {
    this.transporter = env.SMTP_HOST
      ? nodemailer.createTransport({
          host: env.SMTP_HOST,
          port: env.SMTP_PORT,
          secure: env.SMTP_SECURE,
          auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASSWORD } : undefined,
        })
      : null;
  }

  onModuleInit() {
    if (this.env.NODE_ENV === 'test') return;
    this.timer = setInterval(() => void this.processQueue(), 20_000);
    this.timer.unref();
  }

  onModuleDestroy() {
    if (this.timer) clearInterval(this.timer);
  }

  async enqueue(toEmail: string, subject: string, bodyHtml: string): Promise<void> {
    await this.prisma.emailOutbox.create({ data: { toEmail: toEmail.trim().toLowerCase(), subject, bodyHtml } });
  }

  isAllowed(toEmail: string): boolean {
    if (this.env.MAIL_ALLOWED_DOMAINS.length === 0) return true;
    const domain = toEmail.split('@')[1]?.toLowerCase() ?? '';
    return this.env.MAIL_ALLOWED_DOMAINS.map((d) => d.toLowerCase()).includes(domain);
  }

  /** Envía los pendientes. Se ejecuta cada 20 s; las pruebas lo llaman directamente. */
  async processQueue(limit = 25): Promise<void> {
    if (this.running) return;
    this.running = true;
    try {
      const pending = await this.prisma.emailOutbox.findMany({
        where: { status: 'PENDING', attempts: { lt: MAX_ATTEMPTS } },
        orderBy: { createdAt: 'asc' },
        take: limit,
      });
      for (const mail of pending) {
        if (!this.isAllowed(mail.toEmail)) {
          await this.mark(mail.id, 'SKIPPED', 'Dominio no permitido en este entorno (MAIL_ALLOWED_DOMAINS)');
          continue;
        }
        if (!this.transporter) {
          this.log.log(`[correo sin SMTP] para ${mail.toEmail}: ${mail.subject}`);
          await this.mark(mail.id, 'SKIPPED', 'SMTP no configurado: solo se registró');
          continue;
        }
        try {
          await this.transporter.sendMail({ from: this.env.MAIL_FROM, to: mail.toEmail, subject: mail.subject, html: mail.bodyHtml });
          await this.prisma.emailOutbox.update({
            where: { id: mail.id },
            data: { status: 'SENT', sentAt: new Date(), attempts: { increment: 1 }, lastError: null },
          });
        } catch (e) {
          const attempts = mail.attempts + 1;
          await this.prisma.emailOutbox.update({
            where: { id: mail.id },
            data: {
              attempts,
              lastError: e instanceof Error ? e.message.slice(0, 500) : 'Error desconocido',
              status: attempts >= MAX_ATTEMPTS ? 'FAILED' : 'PENDING',
            },
          });
        }
      }
    } finally {
      this.running = false;
    }
  }

  private mark(id: string, status: 'SKIPPED', lastError: string) {
    return this.prisma.emailOutbox.update({ where: { id }, data: { status, lastError } });
  }
}
