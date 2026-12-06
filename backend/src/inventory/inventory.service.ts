import { Injectable } from '@nestjs/common';
import { variantLabelOf } from '../catalog/product-view.js';
import type { Prisma } from '../generated/prisma/client.js';

type Tx = Prisma.TransactionClient;

/** Se lanza cuando otra compra se llevó las unidades entre la validación y la reserva. */
export class StockConflict extends Error {
  constructor(readonly variantId: string) {
    super(`Sin stock suficiente para ${variantId}`);
  }
}

/**
 * Movimientos de stock. Siempre dentro de la transacción de quien los pide, y siempre con historial.
 * Descontar usa un UPDATE condicionado (`stock >= cantidad`): si dos pedidos compiten por la última unidad,
 * solo uno lo logra, sin bloqueos largos. La restricción CHECK de la base es la segunda barrera.
 */
@Injectable()
export class InventoryService {
  /** Descuenta (delta < 0) o devuelve (delta > 0) unidades. Al descontar consume primero el lote que vence antes. */
  async move(tx: Tx, variantId: string, delta: number, reason: string, by: string): Promise<void> {
    if (delta === 0) return;
    if (delta < 0) {
      const { count } = await tx.variant.updateMany({
        where: { id: variantId, stock: { gte: -delta } },
        data: { stock: { decrement: -delta } },
      });
      if (count === 0) throw new StockConflict(variantId);
      let left = -delta;
      const lots = await tx.lot.findMany({
        where: { variantId, quantity: { gt: 0 } },
        orderBy: { expiresAt: 'asc' },
      });
      for (const lot of lots) {
        if (!left) break;
        const take = Math.min(lot.quantity, left);
        await tx.lot.update({ where: { id: lot.id }, data: { quantity: { decrement: take } } });
        left -= take;
      }
    } else {
      await tx.variant.update({ where: { id: variantId }, data: { stock: { increment: delta } } });
      // Lo devuelto vuelve al lote más antiguo (no se sabe de qué lote salió cada unidad), como el backend simulado.
      const lot = await tx.lot.findFirst({ where: { variantId }, orderBy: { createdAt: 'asc' } });
      if (lot) await tx.lot.update({ where: { id: lot.id }, data: { quantity: { increment: delta } } });
    }
    await this.log(tx, variantId, delta, reason, by);
  }

  async log(tx: Tx, variantId: string, delta: number, reason: string, by: string, lotCode?: string): Promise<void> {
    const v = await tx.variant.findUnique({ where: { id: variantId }, include: { product: { select: { name: true } } } });
    if (!v) return;
    await tx.stockMovement.create({
      data: {
        variantId,
        productName: v.product.name,
        variantLabel: variantLabelOf(v),
        delta,
        reason,
        lotCode: lotCode ?? null,
        by,
      },
    });
  }
}
