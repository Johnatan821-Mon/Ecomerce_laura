/** Convierte filas a CSV (separador `;`, con BOM para que Excel respete las tildes) y lo descarga. */
export function toCsv(rows: Record<string, string | number>[]): string {
  if (rows.length === 0) return ''
  const cols = Object.keys(rows[0])
  const esc = (v: string | number) => {
    let s = String(v ?? '')
    // Inyección de fórmulas: Excel ejecuta celdas de texto que empiezan por = + - @ (o tab/CR). Los nombres de
    // huéspedes los escribe cualquiera, así que se anteponen comillas simples para que se lean como texto.
    if (typeof v === 'string' && /^[=+\-@\t\r]/.test(s)) s = `'${s}`
    return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  return [cols.join(';'), ...rows.map((r) => cols.map((c) => esc(r[c])).join(';'))].join('\r\n')
}

export function downloadCsv(filename: string, rows: Record<string, string | number>[]) {
  const blob = new Blob(['﻿' + toCsv(rows)], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
