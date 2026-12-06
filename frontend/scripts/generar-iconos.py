"""Genera el logo sin fondo, los favicons y los iconos de la PWA a partir del logo del cliente.

Uso (Pillow + numpy), desde frontend/:  python scripts/generar-iconos.py [ruta del logo]
Sin argumento lee ../assets/logo_healthy.jfif y, si no está (assets/ está en .gitignore), la copia
versionada en ../docs/marca/logo_healthy.jfif.

El original es un JPG 2048x2048 con fondo rosa liso (#FBE2E4). Se quita el fondo des-mezclando
ese color (los bordes suaves conservan su transparencia) y se arma un monograma con la silueta y
la "H", porque la palabra completa no se lee a 16-48 px.
"""

import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent  # frontend/
ASSETS = ROOT.parent / 'assets'
PUBLIC = ROOT / 'public'
ROSA = (251, 226, 228)  # fondo del logo original


def sin_fondo(src: Path) -> np.ndarray:
    a = np.asarray(Image.open(src).convert('RGB')).astype(float)
    bg = np.array(ROSA, dtype=float)
    d = np.sqrt(((a - bg) ** 2).sum(2))
    alpha = np.clip((d - 18) / (115 - 18), 0, 1)
    al = np.maximum(alpha, 1e-3)[..., None]
    rgb = np.clip((a - (1 - al) * bg) / al, 0, 255)
    return np.dstack([rgb, alpha * 255]).astype(np.uint8)


def monograma(rgba: np.ndarray) -> np.ndarray:
    """Silueta (x < 560) + la H, cortada en diagonal antes de que se una con la "e"."""
    h, w = rgba.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    x0, y0, x1, y1 = 800, 700, 745, 1020
    corte = xx < x0 + (yy - y0) * (x1 - x0) / (y1 - y0)
    keep = (xx < 560) | (corte & (yy < 1080))
    m = rgba.copy()
    m[..., 3] = (m[..., 3] * keep).astype(np.uint8)
    return m


def solo_h(rgba: np.ndarray) -> np.ndarray:
    """Solo la H (morado claro), para los favicons de 16-64 px donde la silueta no se distingue."""
    m = monograma(rgba)
    h, w = m.shape[:2]
    lila = m[..., 2].astype(int) - m[..., 0].astype(int) > 30  # la H es lila; la silueta, morado oscuro
    yy, xx = np.mgrid[0:h, 0:w]
    zona = (xx > 440) & (yy > 700) & (yy < 1120)  # deja fuera las hojas de la silueta
    m[..., 3] = (m[..., 3] * (lila & zona)).astype(np.uint8)
    m[..., :3] = (112, 62, 150)  # más oscura que el original: a 16 px el lila claro no contrasta
    return m


def recortar(im: Image.Image) -> Image.Image:
    return im.crop(im.getbbox())


def ajustar(im: Image.Image, alto: int) -> Image.Image:
    w, h = im.size
    return im.resize((round(w * alto / h), alto), Image.LANCZOS)


def tile(marca: Image.Image, size: int, escala: float, radio: float = 0) -> Image.Image:
    """Marca centrada sobre rosa. escala = alto de la marca / lado del icono. radio en fracción del lado."""
    s = size * 4  # se dibuja grande y se reduce: bordes suaves
    fondo = Image.new('RGBA', (s, s), (0, 0, 0, 0))
    ImageDraw.Draw(fondo).rounded_rectangle((0, 0, s - 1, s - 1), radius=int(s * radio), fill=ROSA + (255,))
    m = ajustar(marca, int(s * escala))
    if m.width > s * escala:  # por si la marca fuera más ancha que alta
        m = m.resize((int(s * escala), int(m.height * s * escala / m.width)), Image.LANCZOS)
    fondo.alpha_composite(m, ((s - m.width) // 2, (s - m.height) // 2))
    return fondo.resize((size, size), Image.LANCZOS)


def blanco(im: Image.Image) -> Image.Image:
    a = np.asarray(im).copy()
    a[..., :3] = 255
    return Image.fromarray(a)


def main(src: Path) -> None:
    rgba = sin_fondo(src)
    logo = recortar(Image.fromarray(rgba))
    marca = recortar(Image.fromarray(monograma(rgba)))
    letra = recortar(Image.fromarray(solo_h(rgba)))

    brand = PUBLIC / 'brand'
    icons = PUBLIC / 'icons'
    brand.mkdir(exist_ok=True)
    icons.mkdir(exist_ok=True)

    # Logo para la cabecera (se muestra a 48 px de alto; 3x para pantallas densas).
    ajustar(logo, 144).save(brand / 'logo.png', optimize=True)
    blanco(ajustar(logo, 144)).save(brand / 'logo-claro.png', optimize=True)
    # Originales sin fondo a resolución completa: fuera de public/ para no publicarlos.
    ASSETS.mkdir(exist_ok=True)
    logo.save(ASSETS / 'logo_healthy_sin_fondo.png', optimize=True)
    marca.save(ASSETS / 'monograma_healthy.png', optimize=True)

    # Favicons: esquinas redondeadas; hasta 64 px solo la H, en 256 el monograma completo.
    fav = {n: tile(letra, n, 0.78, 0.22) for n in (16, 32, 48, 64)}
    fav[256] = tile(marca, 256, 0.9, 0.22)
    fav[32].save(PUBLIC / 'favicon-32x32.png', optimize=True)
    fav[16].save(PUBLIC / 'favicon-16x16.png', optimize=True)
    fav[48].save(PUBLIC / 'favicon.ico', append_images=[fav[16], fav[32]], sizes=[(16, 16), (32, 32), (48, 48)])

    # iOS recorta las esquinas solo: cuadrado lleno.
    tile(marca, 180, 0.8).save(PUBLIC / 'apple-touch-icon.png', optimize=True)

    # PWA: "any" a sangre completa y "maskable" con la marca dentro de la zona segura (círculo del 80 %).
    for n in (192, 512):
        tile(marca, n, 0.82).save(icons / f'icon-{n}.png', optimize=True)
        tile(marca, n, 0.6).save(icons / f'icon-maskable-{n}.png', optimize=True)

    # Imagen para compartir en redes (Open Graph 1200x630).
    og = Image.new('RGBA', (1200, 630), ROSA + (255,))
    l = ajustar(logo, 440)
    og.alpha_composite(l, ((1200 - l.width) // 2, (630 - l.height) // 2))
    og.convert('RGB').save(brand / 'og-image.jpg', quality=88, optimize=True)

    print('Listo:', ', '.join(str(p.relative_to(ROOT)) for p in sorted(PUBLIC.rglob('*.*')) if 'mockService' not in p.name))


if __name__ == '__main__':
    local = ASSETS / 'logo_healthy.jfif'
    versionado = ROOT.parent / 'docs' / 'marca' / 'logo_healthy.jfif'
    main(Path(sys.argv[1]) if len(sys.argv) > 1 else local if local.exists() else versionado)
