/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    container: { center: true, padding: { DEFAULT: '1rem', md: '2rem' }, screens: { '2xl': '1240px' } },
    extend: {
      colors: {
        // Marca Healthy Dose (provisional hasta tener logo y paleta final, plan §8)
        papel: '#FBFCF9',
        bosque: { DEFAULT: '#123D2D', soft: '#2B5644' },
        menta: { DEFAULT: '#DCEFE2', dark: '#BFE0CB' },
        cobalto: { DEFAULT: '#2443D1', dark: '#1A33A8', soft: '#E6EAFB' },
        capsula: { DEFAULT: '#FFC83D', soft: '#FFF1C7' },
        alerta: { DEFAULT: '#B4321F', soft: '#FBE7E3' },
        whatsapp: { DEFAULT: '#128C4A', dark: '#0D6E3A' },
        line: '#D9E3DC',
        nube: '#F1F5F0',
        // Landing (diseño Healthy Dose · home): tinta morada, crema de la ola y rosa de "Arma tu pedido"
        tinta: { DEFAULT: '#2A1F33', soft: '#5A4C66', muted: '#6B5C78' },
        crema: '#FFF3E6',
        lila: '#EDE4FA',
        limon: { DEFAULT: '#FFE08A', ink: '#5A4300' },
        rosa: { DEFAULT: '#F6C9D3', ink: '#4A1630' },
      },
      fontFamily: {
        sans: ['Archivo', 'system-ui', 'sans-serif'],
      },
      // Escala clásica (Bringhurst): 12 14 16 18 21 24 36 48 60 72
      fontSize: {
        xs: ['0.75rem', '1.1rem'],
        sm: ['0.875rem', '1.35rem'],
        base: ['1rem', '1.6rem'],
        lg: ['1.125rem', '1.7rem'],
        xl: ['1.3125rem', '1.8rem'],
        '2xl': ['1.5rem', '1.9rem'],
        '3xl': ['2.25rem', '2.4rem'],
        '4xl': ['3rem', '3rem'],
        '5xl': ['3.75rem', '3.6rem'],
        '6xl': ['4.5rem', '4.2rem'],
      },
      // Jerarquía: panel (secciones de color) > tile (tarjeta de producto) > card (cajas del sistema) > label (etiqueta nutricional)
      borderRadius: { hero: '36px', panel: '28px', tile: '20px', card: '12px', label: '2px' },
      keyframes: {
        'fade-in': { from: { opacity: '0' }, to: { opacity: '1' } },
        'drop-in': { from: { transform: 'translateY(-100%)' }, to: { transform: 'translateY(0)' } },
        'slide-in': { from: { transform: 'translateX(100%)' }, to: { transform: 'translateX(0)' } },
        'pop-in': { from: { transform: 'scale(.6)', opacity: '0' }, to: { transform: 'scale(1)', opacity: '1' } },
        // El envase del hero entra desde abajo al cargar y cada vez que la persona cambia de producto.
        'rise-in': { from: { transform: 'translateY(24px) rotate(-4deg)', opacity: '0' }, to: { transform: 'translateY(0) rotate(0)', opacity: '1' } },
      },
      animation: {
        'fade-in': 'fade-in .2s ease-out',
        'drop-in': 'drop-in .25s ease-out',
        'slide-in': 'slide-in .25s ease-out',
        'pop-in': 'pop-in .2s ease-out',
        'rise-in': 'rise-in .5s cubic-bezier(.2,.8,.2,1) both',
      },
    },
  },
  plugins: [],
}
