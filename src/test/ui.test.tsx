import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { PriceTag, QuantityStepper } from '@/components/ui/commerce'
import { ConfirmDialog } from '@/components/ui/overlay'

function Stepper({ max }: { max: number }) {
  const [n, setN] = useState(1)
  return <QuantityStepper value={n} onChange={setN} max={max} />
}

describe('componentes base', () => {
  it('el selector de cantidad se detiene en el stock', async () => {
    render(<Stepper max={2} />)
    const plus = screen.getByRole('button', { name: 'Agregar una unidad' })
    expect(screen.getByRole('button', { name: 'Quitar una unidad' })).toBeDisabled()
    await userEvent.click(plus)
    expect(screen.getByRole('status')).toHaveTextContent('2')
    expect(plus).toBeDisabled()
  })

  it('el precio anterior solo aparece si es mayor', () => {
    const { rerender } = render(<PriceTag price={52900} previousPrice={61900} />)
    expect(screen.getByText(/Ahorras/)).toHaveTextContent('Ahorras $9.000')
    rerender(<PriceTag price={52900} previousPrice={52900} />)
    expect(screen.queryByText(/Ahorras/)).not.toBeInTheDocument()
  })

  it('la confirmación usa un diálogo propio', async () => {
    const onConfirm = vi.fn()
    function Demo() {
      const [open, setOpen] = useState(true)
      return (
        <ConfirmDialog
          open={open}
          onOpenChange={setOpen}
          title="¿Vaciar el carrito?"
          description="Se quitarán todos los productos."
          confirmLabel="Vaciar carrito"
          onConfirm={onConfirm}
        />
      )
    }
    render(<Demo />)
    expect(screen.getByRole('dialog', { name: '¿Vaciar el carrito?' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Vaciar carrito' }))
    expect(onConfirm).toHaveBeenCalledOnce()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
