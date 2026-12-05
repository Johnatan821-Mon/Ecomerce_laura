import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface UiState {
  cartOpen: boolean
  cookiesAccepted: boolean | null
  setCartOpen: (open: boolean) => void
  setCookies: (v: boolean) => void
}

export const useUi = create<UiState>()(
  persist(
    (set) => ({
      cartOpen: false,
      cookiesAccepted: null,
      setCartOpen: (cartOpen) => set({ cartOpen }),
      setCookies: (cookiesAccepted) => set({ cookiesAccepted }),
    }),
    { name: 'hd-ui', partialize: (s) => ({ cookiesAccepted: s.cookiesAccepted }) },
  ),
)
