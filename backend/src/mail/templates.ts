// Plantillas HTML sencillas (tablas y estilos en línea: así se ven en Gmail y Outlook). Todo texto variable pasa por `esc`.

export const esc = (s: string | number | null | undefined) =>
  String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

// Colores de la marca (frontend/tailwind.config.js): bosque, papel y cobalto para la acción.
const BOSQUE = '#123D2D';
const PAPEL = '#FBFCF9';
const COBALTO = '#2443D1';

function layout(title: string, body: string) {
  return `<!doctype html><html lang="es"><body style="margin:0;background:${PAPEL};font-family:Arial,Helvetica,sans-serif;color:${BOSQUE}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:12px;overflow:hidden">
<tr><td style="background:${BOSQUE};color:#ffffff;padding:20px 28px;font-size:18px;font-weight:bold">Healthy Dose</td></tr>
<tr><td style="padding:28px"><h1 style="font-size:20px;margin:0 0 16px">${esc(title)}</h1>${body}</td></tr>
</table></td></tr></table></body></html>`;
}

const button = (href: string, label: string) =>
  `<p style="margin:24px 0"><a href="${esc(href)}" style="background:${COBALTO};color:#ffffff;padding:12px 20px;border-radius:999px;text-decoration:none;font-weight:bold">${esc(label)}</a></p>`;

export function passwordResetEmail(name: string, link: string, minutes: number) {
  return {
    subject: 'Crea una contraseña nueva · Healthy Dose',
    html: layout(
      'Crea una contraseña nueva',
      `<p>Hola ${esc(name)}, recibimos una solicitud para cambiar la contraseña de tu cuenta.</p>${button(link, 'Crear contraseña nueva')}
<p style="color:#4b5563;font-size:13px">El enlace vence en ${esc(minutes)} minutos y sirve una sola vez. Si no fuiste tú, ignora este correo: tu contraseña no cambia.</p>`,
    ),
  };
}
