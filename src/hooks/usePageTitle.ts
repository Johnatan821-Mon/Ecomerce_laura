import { useEffect } from 'react'
import { STORE_NAME } from '@/utils/constants'

/** Título simple de la pestaña. Las fichas de producto usarán react-helmet-async (fase 2). */
export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} · ${STORE_NAME}` : `${STORE_NAME} · Tienda de bienestar`
  }, [title])
}
