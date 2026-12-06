import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { adminApi } from '@/api/admin'
import { errorMessage } from '@/api/client'
import { Button } from '@/components/ui/button'
import { Alert, PageLoader } from '@/components/ui/feedback'
import { StatusBadge } from '@/features/orders/OrderView'
import type { OrderStatus } from '@/types'
import { cn } from '@/utils/cn'
import { dayjs, formatDate } from '@/utils/dates'
import { formatCOP } from '@/utils/format'
import { STATUS_FLOW } from '@/utils/orders'
import { AdminHeader, AdminSection } from './ui'

const compact = new Intl.NumberFormat('es-CO', { notation: 'compact', maximumFractionDigits: 1 })

function SalesChart({ data }: { data: { day: string; total: number }[] }) {
  const [table, setTable] = useState(false)
  const rows = data.map((d) => ({ ...d, label: dayjs(d.day).format('D MMM') }))
  return (
    <AdminSection
      title="Ventas de los últimos 30 días"
      actions={
        <Button size="sm" variant="ghost" onClick={() => setTable((t) => !t)} aria-pressed={table}>
          {table ? 'Ver gráfica' : 'Ver tabla'}
        </Button>
      }
    >
      <p className="mb-3 text-sm text-bosque/70">
        Pedidos confirmados en adelante, sin cancelados ni vencidos.
      </p>
      {table ? (
        <div className="scroll-x card max-h-80">
          <table className="table-base">
            <thead>
              <tr>
                <th>Día</th>
                <th className="text-right">Ventas</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.day}>
                  <td>{r.label}</td>
                  <td className="num text-right">{formatCOP(r.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div
          className="card h-72 p-3"
          role="img"
          aria-label={`Ventas por día. Total del periodo ${formatCOP(rows.reduce((s, r) => s + r.total, 0))}.`}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={rows} barCategoryGap={2} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
              <CartesianGrid vertical={false} stroke="#CFDDD3" strokeDasharray="0" />
              <XAxis
                dataKey="label"
                tickLine={false}
                axisLine={{ stroke: '#123D2D' }}
                tick={{ fill: '#123D2D', fontSize: 12 }}
                interval="preserveStartEnd"
                minTickGap={24}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                width={48}
                tick={{ fill: '#123D2D', fontSize: 12 }}
                tickFormatter={(v: number) => compact.format(v)}
              />
              <Tooltip
                cursor={{ fill: '#DCEFE2' }}
                formatter={(v) => [formatCOP(Number(v)), 'Ventas']}
                labelStyle={{ fontWeight: 700, color: '#123D2D' }}
                contentStyle={{
                  borderRadius: 10,
                  border: '2px solid #123D2D',
                  fontFamily: 'Archivo, sans-serif',
                }}
              />
              <Bar dataKey="total" fill="#2443D1" radius={[4, 4, 0, 0]} maxBarSize={18} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </AdminSection>
  )
}

export default function DashboardPage() {
  const d = useQuery({
    queryKey: ['admin', 'dashboard'],
    queryFn: adminApi.dashboard,
    refetchInterval: 60_000,
  })
  if (d.isPending) return <PageLoader />
  if (d.isError) return <Alert tone="error">{errorMessage(d.error)}</Alert>
  const s = d.data
  const todayTotal = Object.values(s.todayByStatus).reduce((a, b) => a + (b ?? 0), 0)
  const statuses: OrderStatus[] = [...STATUS_FLOW, 'CANCELADO', 'VENCIDO']

  return (
    <div>
      <AdminHeader
        title="Resumen"
        intro={`Hoy, ${formatDate(new Date().toISOString())}.`}
        actions={
          <>
            <Button asChild variant="outline">
              <Link to="/admin/pedidos/nuevo">Crear pedido manual</Link>
            </Button>
            <Button asChild>
              <Link to="/admin/pedidos?estado=ENVIADO_WHATSAPP">Pedidos por confirmar</Link>
            </Button>
          </>
        }
      />

      <div className="mb-10 grid gap-6 md:grid-cols-3">
        <div>
          <p className="text-sm font-semibold">Pedidos de hoy</p>
          <p className="condensed num text-6xl font-black leading-none">{todayTotal}</p>
        </div>
        <div>
          <p className="text-sm font-semibold">Ventas de la semana</p>
          <p className="condensed num text-5xl font-black leading-none">{formatCOP(s.weekSales)}</p>
        </div>
        <div>
          <p className="text-sm font-semibold">Ventas del mes</p>
          <p className="condensed num text-5xl font-black leading-none">{formatCOP(s.monthSales)}</p>
        </div>
      </div>

      <AdminSection title="Pedidos de hoy por estado">
        {todayTotal === 0 ? (
          <p className="text-bosque/70">Aún no entran pedidos hoy.</p>
        ) : (
          <ul className="flex flex-wrap gap-3">
            {statuses
              .filter((st) => s.todayByStatus[st])
              .map((st) => (
                <li key={st}>
                  <Link
                    to={`/admin/pedidos?estado=${st}`}
                    className="flex items-center gap-2 rounded-full border-2 border-line px-3 py-1.5 hover:border-bosque"
                  >
                    <StatusBadge status={st} />
                    <span className="num font-bold">{s.todayByStatus[st]}</span>
                  </Link>
                </li>
              ))}
          </ul>
        )}
      </AdminSection>

      <SalesChart data={s.salesByDay} />

      <div className="grid gap-10 xl:grid-cols-3">
        <AdminSection title="Más vendidos (30 días)">
          <ol className="space-y-2">
            {s.topProducts.map((p, i) => (
              <li key={p.name} className="flex justify-between gap-3 border-b border-line pb-2">
                <span>
                  <span className="num mr-2 font-bold">{i + 1}.</span>
                  {p.name}
                </span>
                <span className="num font-bold">{p.quantity} u.</span>
              </li>
            ))}
          </ol>
        </AdminSection>
        <AdminSection
          title="Stock bajo"
          actions={
            <Link to="/admin/inventario" className="link text-sm">
              Inventario
            </Link>
          }
        >
          {s.lowStock.length === 0 ? (
            <p className="text-bosque/70">Todo con más de 5 unidades.</p>
          ) : (
            <ul className="space-y-2">
              {s.lowStock.slice(0, 8).map((r) => (
                <li
                  key={r.productName + r.variantLabel}
                  className="flex justify-between gap-3 border-b border-line pb-2"
                >
                  <span>
                    {r.productName} <span className="text-sm text-bosque/70">{r.variantLabel}</span>
                  </span>
                  <span className={cn('num font-bold', r.stock === 0 && 'text-alerta')}>
                    {r.stock === 0 ? 'Agotado' : `${r.stock} u.`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </AdminSection>
        <AdminSection title="Lotes por vencer (60 días)">
          {s.expiringLots.length === 0 ? (
            <p className="text-bosque/70">Ningún lote vence en los próximos 60 días.</p>
          ) : (
            <ul className="space-y-2">
              {s.expiringLots.slice(0, 8).map((l) => (
                <li
                  key={l.code + l.productName}
                  className="flex justify-between gap-3 border-b border-line pb-2"
                >
                  <span>
                    {l.productName} <span className="text-sm text-bosque/70">lote {l.code}</span>
                  </span>
                  <span className="num font-bold text-alerta">{formatDate(l.expiresAt)}</span>
                </li>
              ))}
            </ul>
          )}
        </AdminSection>
      </div>
    </div>
  )
}
