import dayjs from 'dayjs'
import 'dayjs/locale/es'

dayjs.locale('es')

/** La tienda opera en hora de Colombia; las fechas se muestran tal cual llegan (plan §2). */
export const formatDate = (iso: string) => dayjs(iso).format('D MMM YYYY')
export const formatDateTime = (iso: string) => dayjs(iso).format('D MMM YYYY, h:mm a')
export const toInputDate = (iso: string) => dayjs(iso).format('YYYY-MM-DD')
export const fromInputDate = (v: string, endOfDay = false) =>
  (endOfDay ? dayjs(v).endOf('day') : dayjs(v).startOf('day')).toISOString()
export { dayjs }
