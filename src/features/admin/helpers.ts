import { useMutation, useQueryClient, type QueryKey } from '@tanstack/react-query'
import { toast } from '@/components/ui/feedback'
import { useAuth } from '@/store/auth'

export const useIsAdmin = () => useAuth((s) => s.user?.role === 'ADMIN')

/** Mutación con aviso de éxito y recarga de las consultas afectadas. */
export function useSave<TVars, TData = unknown>(
  fn: (v: TVars) => Promise<TData>,
  opts: { success: string; invalidate: QueryKey[]; onSuccess?: (d: TData) => void },
) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onSuccess: (d) => {
      opts.invalidate.forEach((k) => qc.invalidateQueries({ queryKey: k }))
      toast.success(opts.success)
      opts.onSuccess?.(d)
    },
  })
}

/** Entrada de pesos sin decimales. */
export const toInt = (v: string) => {
  const n = Number(v.replace(/\D/g, ''))
  return Number.isFinite(n) ? n : 0
}

export const slugify = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
