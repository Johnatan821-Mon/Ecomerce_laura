"""Genera el catálogo de vitaminas (frontend y backend) a partir de las fichas de productos.json.

Uso, desde frontend/:  python scripts/generar-catalogo.py [ruta de productos.json]
Sin argumento lee ../assets/vitaminas/productos.json y, si no está (assets/ está en .gitignore), la copia
versionada en ../docs/catalogo/productos.json.

Escribe:
  - public/productos/*.webp                     las fotos (se sirven en /productos/...)
  - src/mocks/catalogo-vitaminas.ts             para el backend simulado (MSW) y el prerender
  - ../backend/src/seed/catalogo-vitaminas.ts   para la API real (SeedService.ensureCatalog)
  - ../docs/catalogo/productos.json y .md       copia versionada de las fichas, si se leyeron de assets/

Precios sugeridos: ../docs/catalogo/precios.json, uno por presentación. Stock e INVIMA los define el cliente.
"""

import json
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent  # frontend/
REPO = ROOT.parent
ASSETS = REPO / 'assets' / 'vitaminas'
DOCS = REPO / 'docs' / 'catalogo'

# Campos de la ficha que pasan al catálogo, en este orden.
CAMPOS = ['slug', 'name', 'brand', 'categorySlug', 'goalSlugs', 'description', 'benefits', 'usage',
          'ingredients', 'warnings', 'servingSize', 'nutrition']


def main() -> None:
    origen = Path(sys.argv[1]) if len(sys.argv) > 1 else ASSETS / 'productos.json'
    if not origen.exists():
        origen = DOCS / 'productos.json'
    fichas = json.loads(origen.read_text(encoding='utf-8'))['productos']
    precios = json.loads((DOCS / 'precios.json').read_text(encoding='utf-8'))['precios']
    carpeta = origen.parent

    fotos = ROOT / 'public' / 'productos'
    fotos.mkdir(parents=True, exist_ok=True)
    entradas = []
    for f in fichas:
        archivo = Path(f['imagen']).name
        src = carpeta / archivo
        if src.exists():
            shutil.copyfile(src, fotos / archivo)
        elif not (fotos / archivo).exists():
            raise SystemExit(f'Falta la foto {archivo}')
        e = {k: f[k] for k in CAMPOS if f.get(k) not in (None, '', [])}
        e['images'] = [f'/productos/{archivo}']
        e['sizes'] = f.get('presentaciones') or []
        e['prices'] = precios[f['slug']]
        if len(e['prices']) != max(1, len(e['sizes'])):
            raise SystemExit(f"precios.json: {f['slug']} necesita un precio por presentación")
        entradas.append(e)

    datos = json.dumps(entradas, ensure_ascii=False, indent=2)
    cabecera = (
        '// Generado por frontend/scripts/generar-catalogo.py a partir de productos.json. No editar a mano:\n'
        '// cambiar la ficha y volver a correr el script. Textos de las páginas oficiales de cada marca (dic. 2026).\n'
    )
    tipo = (
        'export interface CatalogEntry {\n'
        '  slug: string\n  name: string\n  brand: string\n  categorySlug: string\n  goalSlugs: string[]\n'
        '  description: string\n  benefits: string[]\n  usage: string\n  ingredients: string\n  warnings: string\n'
        '  servingSize?: string\n'
        '  nutrition?: { label: string; amount: string; dailyValue?: string; indent?: boolean }[]\n'
        '  images: string[]\n  /** Presentaciones del frasco: cada una es una variante. */\n  sizes: string[]\n'
        '  /** Precio sugerido en COP de cada presentación (docs/catalogo/precios.json). */\n  prices: number[]\n}\n\n'
    )
    ts_front = cabecera + '\n' + tipo + f'export const catalogoVitaminas: CatalogEntry[] = {datos}\n'
    (ROOT / 'src' / 'mocks' / 'catalogo-vitaminas.ts').write_text(ts_front, encoding='utf-8', newline='\n')
    # El mismo módulo en los dos lados; cada proyecto le da su formato con Prettier (npm run format).
    (REPO / 'backend' / 'src' / 'seed' / 'catalogo-vitaminas.ts').write_text(ts_front, encoding='utf-8', newline='\n')

    if carpeta != DOCS:
        DOCS.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(origen, DOCS / 'productos.json')
        if (carpeta / 'productos.md').exists():
            md = (carpeta / 'productos.md').read_text(encoding='utf-8')
            # En docs/ las fotos están en frontend/public/productos/.
            md = md.replace('](', '](../../frontend/public/productos/').replace(
                '](../../frontend/public/productos/http', '](http')
            (DOCS / 'productos.md').write_text(md, encoding='utf-8', newline='\n')
    print(f'{len(entradas)} productos desde {origen}')


if __name__ == '__main__':
    main()
