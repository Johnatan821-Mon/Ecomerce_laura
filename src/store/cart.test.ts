import { beforeEach, describe, expect, it } from 'vitest'
import { cartCount, cartSavings, cartSubtotal, useCart } from './cart'

const whey = {
  productId: 'p1',
  variantId: 'v1',
  slug: 'whey',
  name: 'Proteína Whey',
  variantLabel: 'Vainilla · 2 lb',
  unitPrice: 189900,
  maxQuantity: 3,
}
const magnesio = {
  ...whey,
  productId: 'p3',
  variantId: 'v3',
  unitPrice: 52900,
  previousPrice: 61900,
  maxQuantity: 10,
}

describe('carrito', () => {
  beforeEach(() => useCart.getState().clear())

  it('suma la cantidad si la variante ya está y respeta el stock', () => {
    const { add } = useCart.getState()
    add(whey, 2)
    add(whey, 5)
    expect(useCart.getState().lines).toHaveLength(1)
    expect(useCart.getState().lines[0].quantity).toBe(3)
  })

  it('calcula conteo, subtotal y ahorro real', () => {
    const { add } = useCart.getState()
    add(whey)
    add(magnesio, 2)
    const lines = useCart.getState().lines
    expect(cartCount(lines)).toBe(3)
    expect(cartSubtotal(lines)).toBe(189900 + 2 * 52900)
    expect(cartSavings(lines)).toBe(2 * 9000)
  })

  it('no baja de 1 unidad y quita líneas', () => {
    const { add, setQuantity, remove } = useCart.getState()
    add(magnesio, 4)
    setQuantity('v3', 0)
    expect(useCart.getState().lines[0].quantity).toBe(1)
    remove('v3')
    expect(useCart.getState().lines).toHaveLength(0)
  })
})
