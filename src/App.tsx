import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { HelmetProvider } from 'react-helmet-async'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from '@/components/ui/feedback'
import { useCartSync } from '@/features/cart/useCartSync'
import { useBootstrapSession } from '@/hooks/useBootstrapSession'
import { AppRouter } from '@/router'

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false, staleTime: 60_000 } },
})

function Bootstrap({ children }: { children: React.ReactNode }) {
  useBootstrapSession()
  useCartSync()
  return children
}

export default function App() {
  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <Bootstrap>
            <AppRouter />
          </Bootstrap>
        </BrowserRouter>
        <Toaster />
      </QueryClientProvider>
    </HelmetProvider>
  )
}
