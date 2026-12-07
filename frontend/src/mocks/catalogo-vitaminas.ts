// Generado por frontend/scripts/generar-catalogo.py a partir de productos.json. No editar a mano:
// cambiar la ficha y volver a correr el script. Textos de las páginas oficiales de cada marca (dic. 2026).

export interface CatalogEntry {
  slug: string
  name: string
  brand: string
  categorySlug: string
  goalSlugs: string[]
  description: string
  benefits: string[]
  usage: string
  ingredients: string
  warnings: string
  servingSize?: string
  nutrition?: { label: string; amount: string; dailyValue?: string; indent?: boolean }[]
  images: string[]
  /** Presentaciones del frasco: cada una es una variante. */
  sizes: string[]
  /** Precio sugerido en COP de cada presentación (docs/catalogo/precios.json). */
  prices: number[]
}

export const catalogoVitaminas: CatalogEntry[] = [
  {
    slug: 'nature-made-vitamina-d3-2000ui-softgels',
    name: 'Vitamina D3 2000 UI (50 mcg) en cápsulas blandas',
    brand: 'Nature Made',
    categorySlug: 'vitaminas',
    goalSlugs: ['defensas'],
    description:
      'La vitamina D es un nutriente esencial que apoya una respuesta inmune saludable, mejora la absorción del calcio y apoya la salud muscular. Una cápsula blanda diaria ayuda a elevar y mantener niveles saludables de vitamina D.',
    benefits: [
      'Apoya la salud de huesos, dientes, músculos y sistema inmune',
      'Mantiene niveles adecuados de vitamina D circulante',
      'Apoya un envejecimiento celular saludable',
      'Una cápsula blanda al día',
    ],
    usage: 'Adultos: tomar 1 cápsula blanda al día con agua y una comida.',
    ingredients: 'Vitamina D3 (colecalciferol) 50 mcg (2000 UI) por cápsula blanda.',
    warnings: 'Si toma medicamentos, consulte a su médico antes de usarlo.',
    servingSize: '1 cápsula blanda',
    nutrition: [
      {
        label: 'Vitamina D3',
        amount: '50 mcg (2000 UI)',
      },
    ],
    images: ['/productos/nature-made-vitamina-d3-2000ui-softgels.webp'],
    sizes: ['90 cápsulas blandas', '250 cápsulas blandas'],
    prices: [56900, 162900],
  },
  {
    slug: 'nature-made-vitamina-d3-5000ui-softgels',
    name: 'Vitamina D3 Extra Fuerte 5000 UI (125 mcg) en cápsulas blandas',
    brand: 'Nature Made',
    categorySlug: 'vitaminas',
    goalSlugs: ['defensas'],
    description:
      'Dosis alta de vitamina D3, la forma que el cuerpo prefiere, para personas con deficiencia diagnosticada o mayor necesidad de vitamina D según su profesional de la salud. Apoya la salud de huesos, dientes, músculos y sistema inmune.',
    benefits: [
      'Aporta 5000 UI (125 mcg) de vitamina D3',
      'Ayuda a la absorción del calcio para huesos y dientes fuertes',
      'Apoya una respuesta inmune saludable y la función muscular',
      'Para quienes tienen deficiencia o mayor necesidad, según su médico',
      'Verificado por USP',
    ],
    usage:
      'Producto de dosis alta: consulte a su profesional de la salud antes de usarlo. Tomar 1 cápsula blanda al día con una comida. Para tragarla más fácil, tome agua antes y durante.',
    ingredients: 'Vitamina D3 (colecalciferol) 125 mcg (5000 UI) por cápsula blanda.',
    warnings:
      'Úselo solo según indicación de su profesional de la salud. No exceda una cápsula al día ni lo combine con otros suplementos con vitamina D (como multivitamínicos). No lo tome si está embarazada, lactando o tiene enfermedad renal, hipercalcemia o condiciones que aumenten la sensibilidad a la hipercalcemia (cáncer, hiperparatiroidismo, sarcoidosis u otros trastornos granulomatosos), salvo recomendación médica.',
    servingSize: '1 cápsula blanda',
    nutrition: [
      {
        label: 'Vitamina D3',
        amount: '125 mcg (5000 UI)',
      },
    ],
    images: ['/productos/nature-made-vitamina-d3-5000ui-softgels.webp'],
    sizes: ['90 cápsulas blandas', '180 cápsulas blandas'],
    prices: [103900, 109900],
  },
  {
    slug: 'nature-made-vitamina-d3-k2-softgels',
    name: 'Vitamina D3 + K2 en cápsulas blandas',
    brand: 'Nature Made',
    categorySlug: 'vitaminas',
    goalSlugs: ['defensas'],
    description:
      'Dúo de vitaminas para huesos sanos: la vitamina K2 ayuda a dirigir el calcio hacia los huesos, y juntas, la D3 y la K2 funcionan mejor para la salud ósea que la D3 sola. Ambas en una cápsula blanda diaria.',
    benefits: [
      'La vitamina D3 apoya la salud inmune, ósea, dental y muscular',
      'Apoya un envejecimiento celular saludable',
      'La vitamina K2 apoya la función arterial y la acción de la D3',
      'Sin colorantes sintéticos ni sabores artificiales; sin gluten',
    ],
    usage:
      'Diseñado para personas con mayor necesidad o deficiencia de vitamina D, según su profesional de la salud. Adultos: tomar 1 cápsula blanda al día con agua.',
    ingredients: 'Vitamina K2 100 mcg y vitamina D3 125 mcg (5000 UI) por cápsula blanda.',
    warnings:
      'Úselo solo según indicación de su profesional de la salud. No exceda una cápsula al día ni lo combine con otros suplementos con vitamina D. Consulte a su médico si está embarazada, lactando, toma medicamentos o tiene alguna enfermedad crónica.',
    servingSize: '1 cápsula blanda',
    nutrition: [
      {
        label: 'Vitamina D3',
        amount: '125 mcg (5000 UI)',
      },
      {
        label: 'Vitamina K2',
        amount: '100 mcg',
      },
    ],
    images: ['/productos/nature-made-vitamina-d3-k2-softgels.webp'],
    sizes: ['30 cápsulas blandas'],
    prices: [101900],
  },
  {
    slug: 'nature-made-magnesio-glicinato-capsulas',
    name: 'Glicinato de magnesio de alta absorción 200 mg en cápsulas',
    brand: 'Nature Made',
    categorySlug: 'suplementos',
    goalSlugs: ['descanso', 'rendimiento-deportivo'],
    description:
      'El magnesio apoya la función nerviosa, muscular y cardiaca, ayuda a convertir los alimentos en energía celular y ayuda a relajar el cuerpo. El glicinato de magnesio es quelado: se absorbe mejor y cae mejor al estómago que otras formas, como el óxido de magnesio.',
    benefits: [
      'Apoya la relajación muscular y la salud del corazón, nervios y huesos',
      'Magnesio quelado de alta absorción',
      'Suave con el estómago',
      'Sin colorantes ni sabores artificiales; sin gluten',
    ],
    usage: 'Adultos: tomar 2 cápsulas al día con agua y una comida.',
    ingredients: 'Magnesio 200 mg (como bisglicinato de magnesio) por porción de 2 cápsulas.',
    warnings: 'Si tiene enfermedad renal o toma algún medicamento, consulte a su médico antes de usarlo.',
    servingSize: '2 cápsulas',
    nutrition: [
      {
        label: 'Magnesio (como bisglicinato de magnesio)',
        amount: '200 mg',
      },
    ],
    images: ['/productos/nature-made-magnesio-glicinato-capsulas.webp'],
    sizes: ['60 cápsulas'],
    prices: [89900],
  },
  {
    slug: 'nature-made-magnesio-glicinato-gomitas',
    name: 'Glicinato de magnesio de alta absorción en gomitas',
    brand: 'Nature Made',
    categorySlug: 'suplementos',
    goalSlugs: ['descanso'],
    description:
      'Gomitas de magnesio quelado (glicinato), de mejor absorción y tolerancia digestiva que el óxido de magnesio. El magnesio apoya la función nerviosa, muscular y cardiaca, ayuda a producir energía celular y a relajar el cuerpo. Sabor a frutos rojos.',
    benefits: [
      'Quelado y suave con el estómago',
      '100 mg de magnesio por porción',
      'Apoya la relajación muscular y la salud nerviosa, ósea y cardiaca',
      'Sabor a frutos rojos mixtos',
    ],
    usage: 'Adultos: masticar 2 gomitas al día.',
    ingredients: 'Magnesio 100 mg (como bisglicinato de magnesio) por porción de 2 gomitas.',
    warnings: 'Si tiene enfermedad renal o toma algún medicamento, consulte a su médico antes de usarlo.',
    servingSize: '2 gomitas',
    nutrition: [
      {
        label: 'Magnesio (como bisglicinato de magnesio)',
        amount: '100 mg',
      },
    ],
    images: ['/productos/nature-made-magnesio-glicinato-gomitas.webp'],
    sizes: ['40 gomitas'],
    prices: [127900],
  },
  {
    slug: 'nature-made-magnesio-400mg-softgels',
    name: 'Magnesio Extra Fuerte 400 mg en cápsulas blandas',
    brand: 'Nature Made',
    categorySlug: 'suplementos',
    goalSlugs: ['descanso', 'rendimiento-deportivo'],
    description:
      'Una cápsula blanda diaria con 400 mg de magnesio. El magnesio apoya la función nerviosa, muscular y cardiaca, ayuda a convertir los alimentos en energía celular y a relajar el cuerpo.',
    benefits: [
      'Apoya la relajación muscular y la salud del corazón, nervios y huesos',
      'Extra fuerte: 400 mg',
      'Una cápsula blanda al día',
      'Sin colorantes sintéticos, sabores artificiales ni conservantes; sin gluten',
    ],
    usage: 'Adultos: tomar 1 cápsula blanda al día con agua y una comida.',
    ingredients: 'Magnesio 400 mg (como óxido de magnesio) por cápsula blanda.',
    warnings:
      'No exceda una cápsula al día ni lo combine con otros productos con magnesio, salvo indicación médica. Puede causar molestias digestivas, como diarrea. Consulte a su médico si tiene enfermedad renal o toma medicamentos; úselo con precaución con antibióticos y medicamentos para la osteoporosis (bifosfonatos).',
    servingSize: '1 cápsula blanda',
    nutrition: [
      {
        label: 'Magnesio (como óxido de magnesio)',
        amount: '400 mg',
      },
    ],
    images: ['/productos/nature-made-magnesio-400mg-softgels.webp'],
    sizes: ['60 cápsulas blandas'],
    prices: [89900],
  },
  {
    slug: 'nature-made-vitamina-b12-1000mcg',
    name: 'Vitamina B12 1000 mcg en tabletas de disolución rápida',
    brand: 'Nature Made',
    categorySlug: 'vitaminas',
    goalSlugs: ['energia'],
    description:
      'Tabletas sublinguales de vitamina B12 que apoyan la función de las células cerebrales y ayudan a convertir los alimentos en energía celular. También ayudan a reducir la fatiga en personas con niveles bajos de B12. Sabor a cereza.',
    benefits: [
      'Apoya la función de las células cerebrales',
      'Ayuda a reducir la fatiga en quienes tienen la B12 baja',
      'Ayuda a convertir los alimentos en energía celular',
      'Sabor a cereza, sin azúcar ni colorantes',
    ],
    usage:
      'Adultos: tomar 1 tableta al día con una comida. Colocarla debajo de la lengua hasta que se disuelva antes de tragar.',
    ingredients: 'Vitamina B12 1000 mcg por tableta.',
    warnings: 'Si toma medicamentos, consulte a su médico antes de usarlo.',
    servingSize: '1 tableta',
    nutrition: [
      {
        label: 'Vitamina B12',
        amount: '1000 mcg',
      },
    ],
    images: ['/productos/nature-made-vitamina-b12-1000mcg.webp'],
    sizes: ['50 tabletas'],
    prices: [97900],
  },
  {
    slug: 'nature-made-super-b-complex-softgels',
    name: 'Super B Energy Complex en cápsulas blandas',
    brand: 'Nature Made',
    categorySlug: 'vitaminas',
    goalSlugs: ['energia'],
    description:
      'Complejo con las 8 vitaminas B: tiamina (B1), riboflavina (B2), niacina (B3), ácido pantoténico (B5), B6, biotina (B7), ácido fólico (B9) y B12. Ayuda a convertir los alimentos en energía celular y apoya el sistema nervioso.',
    benefits: [
      'Esencial para convertir los alimentos en energía celular',
      'Apoya la función del sistema nervioso',
      'Una cápsula blanda al día',
      'Sin colorantes sintéticos, sabores artificiales ni conservantes; sin gluten',
    ],
    usage: 'Adultos: tomar 1 cápsula blanda al día con agua y una comida.',
    ingredients:
      'Tiamina (B1), riboflavina (B2), niacina (B3), ácido pantoténico (B5), vitamina B6, biotina (B7), ácido fólico (B9) y vitamina B12.',
    warnings:
      'La biotina puede alterar resultados de exámenes de laboratorio. Si toma medicamentos o se hará exámenes clínicos, consulte a su médico antes de usarlo. Úselo con precaución junto con anticoagulantes como warfarina.',
    servingSize: '1 cápsula blanda',
    images: ['/productos/nature-made-super-b-complex-softgels.webp'],
    sizes: ['60 cápsulas blandas'],
    prices: [87900],
  },
  {
    slug: 'nature-made-multivitaminico-mujer-50',
    name: 'Multivitamínico para mujer 50+ en tabletas',
    brand: 'Nature Made',
    categorySlug: 'vitaminas',
    goalSlugs: ['energia', 'defensas'],
    description:
      'Multi For Her 50+: 22 nutrientes clave para las necesidades cambiantes de la mujer mayor de 50 años. Una tableta diaria apoya el sistema inmune, la salud ósea y la producción de energía celular. Sin hierro.',
    benefits: [
      '22 nutrientes clave de apoyo diario',
      'Vitaminas B para la producción de energía celular',
      'Vitamina A para la función visual',
      'Vitaminas A, C, D y zinc para el sistema inmune',
      'Vitaminas C y E antioxidantes',
      'Vitamina D para huesos, dientes y músculos',
    ],
    usage: 'Adultos: tomar 1 tableta al día con agua y una comida.',
    ingredients:
      'Vitaminas A, C, D3, E, K, B1, B2, B3, B6, folato, B12, biotina, ácido pantoténico; calcio, yodo, magnesio, zinc, selenio, cobre, manganeso, cromo y molibdeno.',
    warnings: 'Si toma medicamentos o tiene problemas de coagulación, consulte a su médico antes de usarlo.',
    servingSize: '1 tableta',
    nutrition: [
      {
        label: 'Vitamina A',
        amount: '750 mcg',
      },
      {
        label: 'Vitamina C',
        amount: '180 mg',
      },
      {
        label: 'Vitamina D3',
        amount: '25 mcg',
      },
      {
        label: 'Vitamina E',
        amount: '27 mg',
      },
      {
        label: 'Vitamina K',
        amount: '80 mcg',
      },
      {
        label: 'Tiamina (B1)',
        amount: '1.5 mg',
      },
      {
        label: 'Riboflavina (B2)',
        amount: '1.7 mg',
      },
      {
        label: 'Niacina (B3)',
        amount: '20 mg',
      },
      {
        label: 'Vitamina B6',
        amount: '6 mg',
      },
      {
        label: 'Folato',
        amount: '665 mcg DFE (400 mcg de ácido fólico)',
      },
      {
        label: 'Vitamina B12',
        amount: '25 mcg',
      },
      {
        label: 'Biotina',
        amount: '30 mcg',
      },
      {
        label: 'Ácido pantoténico',
        amount: '10 mg',
      },
      {
        label: 'Calcio',
        amount: '200 mg',
      },
      {
        label: 'Yodo',
        amount: '150 mcg',
      },
      {
        label: 'Magnesio',
        amount: '100 mg',
      },
      {
        label: 'Zinc',
        amount: '15 mg',
      },
      {
        label: 'Selenio',
        amount: '70 mcg',
      },
      {
        label: 'Cobre',
        amount: '2 mg',
      },
      {
        label: 'Manganeso',
        amount: '4 mg',
      },
      {
        label: 'Cromo',
        amount: '120 mcg',
      },
      {
        label: 'Molibdeno',
        amount: '75 mcg',
      },
    ],
    images: ['/productos/nature-made-multivitaminico-mujer-50.webp'],
    sizes: ['90 tabletas'],
    prices: [49900],
  },
  {
    slug: 'nature-made-multivitaminico-hombre',
    name: 'Multivitamínico para hombre en tabletas',
    brand: 'Nature Made',
    categorySlug: 'vitaminas',
    goalSlugs: ['energia', 'defensas'],
    description:
      'Multi For Him: 22 nutrientes clave formulados para las necesidades del hombre. Apoya el sistema inmune, la salud de huesos y músculos, la función de las células cerebrales y la producción de energía celular. Una forma práctica de cubrir vacíos nutricionales.',
    benefits: [
      '22 nutrientes clave de apoyo diario',
      'Vitamina A para el sistema inmune',
      'Vitaminas C y E antioxidantes',
      'Vitaminas B para la producción de energía celular',
      'Vitamina D para huesos, dientes, músculos e inmunidad',
    ],
    usage: 'Adultos: tomar 1 tableta al día con agua y una comida.',
    ingredients:
      'Vitaminas A, C, D3, E, K, B1, B2, B3, B6, folato, B12, biotina, ácido pantoténico; calcio, yodo, magnesio, zinc, selenio, cobre, manganeso, cromo, molibdeno y sodio.',
    warnings: 'Si toma medicamentos o tiene problemas de coagulación, consulte a su médico antes de usarlo.',
    servingSize: '1 tableta',
    nutrition: [
      {
        label: 'Vitamina A',
        amount: '750 mcg',
      },
      {
        label: 'Vitamina C',
        amount: '180 mg',
      },
      {
        label: 'Vitamina D3',
        amount: '25 mcg (1000 UI)',
      },
      {
        label: 'Vitamina E',
        amount: '22.5 mg',
      },
      {
        label: 'Vitamina K',
        amount: '80 mcg',
      },
      {
        label: 'Tiamina (B1)',
        amount: '1.5 mg',
      },
      {
        label: 'Riboflavina (B2)',
        amount: '1.7 mg',
      },
      {
        label: 'Niacina (B3)',
        amount: '20 mg',
      },
      {
        label: 'Vitamina B6',
        amount: '4 mg',
      },
      {
        label: 'Folato',
        amount: '655 mcg DFE (400 mcg de ácido fólico)',
      },
      {
        label: 'Vitamina B12',
        amount: '18 mcg',
      },
      {
        label: 'Biotina',
        amount: '30 mcg',
      },
      {
        label: 'Ácido pantoténico',
        amount: '10 mg',
      },
      {
        label: 'Calcio',
        amount: '160 mg',
      },
      {
        label: 'Yodo',
        amount: '150 mcg',
      },
      {
        label: 'Magnesio',
        amount: '100 mg',
      },
      {
        label: 'Zinc',
        amount: '15 mg',
      },
      {
        label: 'Selenio',
        amount: '70 mcg',
      },
      {
        label: 'Cobre',
        amount: '2 mg',
      },
      {
        label: 'Manganeso',
        amount: '4 mg',
      },
      {
        label: 'Cromo',
        amount: '120 mcg',
      },
      {
        label: 'Molibdeno',
        amount: '75 mcg',
      },
      {
        label: 'Sodio',
        amount: '20 mg',
      },
    ],
    images: ['/productos/nature-made-multivitaminico-hombre.webp'],
    sizes: ['90 tabletas'],
    prices: [104900],
  },
  {
    slug: 'nature-made-zinc-30mg',
    name: 'Zinc 30 mg en tabletas',
    brand: 'Nature Made',
    categorySlug: 'vitaminas',
    goalSlugs: ['defensas'],
    description:
      'El zinc es un mineral esencial que participa en numerosas reacciones del cuerpo y es vital para el crecimiento y desarrollo normales. Una tableta diaria ayuda a cubrir el requerimiento y apoya un sistema inmune saludable.',
    benefits: [
      'Apoyo al sistema inmune',
      'Apoyo antioxidante',
      'Una tableta al día',
      'Sin colorantes, sabores artificiales ni conservantes; sin gluten',
    ],
    usage: 'Adultos: tomar 1 tableta al día con agua y una comida.',
    ingredients: 'Zinc 30 mg por tableta.',
    warnings:
      'Si está embarazada, lactando o toma medicamentos, consulte a su médico antes de usarlo. Precaución si toma antibióticos (por ejemplo, tetraciclinas y fluoroquinolonas).',
    servingSize: '1 tableta',
    nutrition: [
      {
        label: 'Zinc',
        amount: '30 mg',
      },
    ],
    images: ['/productos/nature-made-zinc-30mg.webp'],
    sizes: ['100 tabletas'],
    prices: [86900],
  },
  {
    slug: 'nature-made-curcuma-1000mg',
    name: 'Cúrcuma Extra Fuerte 1000 mg en cápsulas',
    brand: 'Nature Made',
    categorySlug: 'suplementos',
    goalSlugs: ['rendimiento-deportivo'],
    description:
      'La cúrcuma es una hierba usada tradicionalmente en la medicina oriental para aliviar molestias menores del cuerpo. Aporta beneficios antioxidantes y apoya una respuesta inflamatoria saludable. Extracto estandarizado al 95 % de curcuminoides, con pimienta negra.',
    benefits: [
      'Beneficios antioxidantes',
      'Apoya una respuesta inflamatoria saludable',
      'Extracto de raíz estandarizado al 95 % de curcuminoides',
      'Con extracto de pimienta negra (95 % piperina)',
      'Cápsulas vegetarianas',
    ],
    usage: 'Adultos: tomar 2 cápsulas al día con agua y una comida.',
    ingredients:
      'Extracto de raíz de cúrcuma (Curcuma longa) 1000 mg y extracto de fruto de pimienta negra (Piper nigrum) 10 mg por porción de 2 cápsulas.',
    warnings:
      'No lo tome si está embarazada, lactando o tiene antecedentes de problemas de hígado o vesícula. Si toma medicamentos o tiene otra condición médica, consulte a su médico. Suspenda y consulte si presenta síntomas de problemas hepáticos (fatiga, color amarillo en piel u ojos, orina oscura).',
    servingSize: '2 cápsulas',
    nutrition: [
      {
        label: 'Extracto de raíz de cúrcuma',
        amount: '1000 mg',
      },
      {
        label: 'Curcuminoides',
        amount: '950 mg',
        indent: true,
      },
      {
        label: 'Extracto de fruto de pimienta negra',
        amount: '10 mg',
      },
      {
        label: 'Piperina',
        amount: '9.5 mg',
        indent: true,
      },
    ],
    images: ['/productos/nature-made-curcuma-1000mg.webp'],
    sizes: ['60 cápsulas'],
    prices: [142900],
  },
  {
    slug: 'nature-made-vitamina-d3-gomitas',
    name: 'Vitamina D3 2000 UI (50 mcg) en gomitas',
    brand: 'Nature Made',
    categorySlug: 'vitaminas',
    goalSlugs: ['defensas'],
    description:
      'Dos gomitas aportan 2000 UI (50 mcg) de vitamina D3, la forma preferida por el cuerpo. Apoya la salud de huesos, dientes, músculos y sistema inmune, y mejora la absorción del calcio. Sabores fresa, durazno y mango.',
    benefits: [
      'Apoya una respuesta inmune saludable',
      'Mejora la absorción del calcio',
      'Apoya la salud muscular y un envejecimiento celular saludable',
      'Sabores fresa, durazno y mango',
    ],
    usage: 'Adultos: masticar 2 gomitas al día.',
    ingredients: 'Vitamina D3 50 mcg (2000 UI) por porción de 2 gomitas.',
    warnings: 'Si toma medicamentos, consulte a su médico antes de usarlo.',
    servingSize: '2 gomitas',
    nutrition: [
      {
        label: 'Vitamina D3',
        amount: '50 mcg (2000 UI)',
      },
    ],
    images: ['/productos/nature-made-vitamina-d3-gomitas.webp'],
    sizes: ['90 gomitas', '150 gomitas'],
    prices: [64900, 99900],
  },
  {
    slug: 'nature-made-prenatal-multi-dha',
    name: 'Prenatal con ácido fólico + DHA en cápsulas blandas',
    brand: 'Nature Made',
    categorySlug: 'vitaminas',
    goalSlugs: ['defensas'],
    description:
      'Multivitamínico prenatal con ácido fólico más 19 nutrientes clave para apoyar el desarrollo del bebé y la salud de la mamá. El DHA puede apoyar el desarrollo del cerebro y los ojos del bebé.',
    benefits: [
      'Ácido fólico + 19 nutrientes clave',
      'DHA para el desarrollo cerebral y visual del bebé',
      'Absorción comprobada clínicamente de ácido fólico y hierro',
      'Vitaminas B para la energía celular',
      'Una cápsula blanda al día, aroma a naranja',
    ],
    usage:
      'Adultos: tomar 1 cápsula blanda al día con agua y una comida para una mejor absorción. Mantener bien cerrado en un lugar fresco y seco, fuera del alcance de los niños. No usar si el sello bajo la tapa está roto o no está.',
    ingredients:
      'Vitaminas A, C, D3, E, K, B1, B2, B3, B6, folato, B12, biotina, ácido pantoténico; calcio, hierro, yodo, magnesio, zinc y ácidos grasos omega-3 (DHA).',
    warnings:
      'Contiene hierro: la sobredosis accidental de productos con hierro es una causa principal de intoxicación fatal en niños menores de 6 años; manténgalo fuera de su alcance. Consulte a su médico antes de usarlo.',
    servingSize: '1 cápsula blanda',
    nutrition: [
      {
        label: 'Vitamina A',
        amount: '770 mcg',
      },
      {
        label: 'Vitamina C',
        amount: '85 mg',
      },
      {
        label: 'Vitamina D3',
        amount: '25 mcg',
      },
      {
        label: 'Vitamina E',
        amount: '15 mg',
      },
      {
        label: 'Vitamina K',
        amount: '90 mcg',
      },
      {
        label: 'Tiamina (B1)',
        amount: '1.4 mg',
      },
      {
        label: 'Riboflavina (B2)',
        amount: '1.4 mg',
      },
      {
        label: 'Niacina (B3)',
        amount: '18 mg',
      },
      {
        label: 'Vitamina B6',
        amount: '1.9 mg',
      },
      {
        label: 'Folato',
        amount: '1330 mcg DFE (800 mcg de ácido fólico)',
      },
      {
        label: 'Vitamina B12',
        amount: '5.2 mcg',
      },
      {
        label: 'Biotina',
        amount: '30 mcg',
      },
      {
        label: 'Ácido pantoténico',
        amount: '6 mg',
      },
      {
        label: 'Calcio',
        amount: '150 mg',
      },
      {
        label: 'Hierro',
        amount: '27 mg',
      },
      {
        label: 'Yodo',
        amount: '150 mcg',
      },
      {
        label: 'Magnesio',
        amount: '45 mg',
      },
      {
        label: 'Zinc',
        amount: '11 mg',
      },
      {
        label: 'Ácidos grasos omega-3',
        amount: '260 mg',
      },
    ],
    images: ['/productos/nature-made-prenatal-multi-dha.webp'],
    sizes: ['60 cápsulas blandas', '90 cápsulas blandas'],
    prices: [122900, 132900],
  },
  {
    slug: 'nature-made-omega-3-aceite-pescado-1200mg',
    name: 'Aceite de pescado Burp-Less 1200 mg en cápsulas blandas',
    brand: 'Nature Made',
    categorySlug: 'suplementos',
    goalSlugs: ['rendimiento-deportivo'],
    description:
      'Aceite de pescado para apoyar un corazón sano, con recubrimiento que reduce el sabor a pescado y purificado para eliminar mercurio y otros contaminantes. Dos cápsulas aportan 2400 mg de aceite de pescado (720 mg de omega-3).',
    benefits: [
      'Ayuda a apoyar un corazón saludable',
      '720 mg de omega-3 por porción',
      'Recubierto para reducir el reflujo con sabor a pescado',
      'Purificado para eliminar mercurio',
      'Sin colorantes ni sabores artificiales; sin gluten',
    ],
    usage: 'Adultos: tomar 2 cápsulas blandas al día con agua y una comida.',
    ingredients: 'Aceite de pescado 2400 mg por porción de 2 cápsulas blandas.',
    warnings:
      'Si está embarazada, lactando, toma medicamentos o tiene problemas de coagulación, consulte a su médico. Úselo con precaución junto con anticoagulantes (warfarina), antiinflamatorios no esteroideos (ibuprofeno, aspirina) y medicamentos para la presión arterial.',
    servingSize: '2 cápsulas blandas',
    nutrition: [
      {
        label: 'Aceite de pescado',
        amount: '2400 mg',
      },
      {
        label: 'Ácidos grasos omega-3 totales',
        amount: '720 mg',
      },
      {
        label: 'EPA y DHA',
        amount: '600 mg',
        indent: true,
      },
    ],
    images: ['/productos/nature-made-omega-3-aceite-pescado-1200mg.webp'],
    sizes: ['60 cápsulas blandas', '200 cápsulas blandas'],
    prices: [165900, 200900],
  },
  {
    slug: 'nature-made-melatonina-10mg-gomitas',
    name: 'Melatonina 10 mg en gomitas, máxima concentración',
    brand: 'Nature Made',
    categorySlug: 'suplementos',
    goalSlugs: ['descanso'],
    description:
      'La melatonina es una hormona que el cerebro produce con la oscuridad; la luz de pantallas en la noche puede alterar su producción. Tomarla de forma ocasional una hora antes de dormir ayuda a conciliar el sueño más rápido. Sabor a fresa.',
    benefits: [
      '10 mg de melatonina por porción',
      'Acción rápida para ayudar a conciliar el sueño',
      'Ayuda a reajustar el ciclo de sueño',
      '100 % libre de fármacos',
      'Sabor a fresa',
    ],
    usage: 'Adultos: masticar 2 gomitas una hora antes de dormir. No exceder 2 gomitas al día.',
    ingredients: 'Melatonina 10 mg por porción de 2 gomitas.',
    warnings:
      'No lo use sin indicación médica si está embarazada, buscando un embarazo, lactando, toma medicamentos o tiene enfermedades crónicas. No conduzca ni opere maquinaria en las 8 horas siguientes o si se siente somnoliento. Solo para insomnio ocasional; consulte a su médico si persiste o para uso de más de dos meses. No apto para menores de 18 años.',
    servingSize: '2 gomitas',
    nutrition: [
      {
        label: 'Melatonina',
        amount: '10 mg',
      },
    ],
    images: ['/productos/nature-made-melatonina-10mg-gomitas.webp'],
    sizes: ['70 gomitas', '120 gomitas'],
    prices: [99900, 129900],
  },
  {
    slug: 'nature-made-sauco-vitamina-c-zinc-gomitas',
    name: 'Saúco 100 mg con vitamina C y zinc en gomitas',
    brand: 'Nature Made',
    categorySlug: 'suplementos',
    goalSlugs: ['defensas'],
    description:
      'Como otras bayas, el saúco contiene antocianinas, conocidas por sus propiedades antioxidantes. Dos gomitas aportan 100 mg de extracto de saúco negro, más 90 mg de vitamina C y 7.5 mg de zinc para apoyar el sistema inmune. Sabor a frambuesa.',
    benefits: [
      '100 mg de extracto de saúco negro por porción',
      'Vitamina C y zinc para el sistema inmune',
      'Dos gomitas al día',
      'Sabor a frambuesa',
    ],
    usage: 'Adultos: masticar 2 gomitas al día.',
    ingredients:
      'Extracto de fruto de saúco negro (Sambucus nigra) 100 mg, vitamina C 90 mg y zinc 7.5 mg por porción de 2 gomitas.',
    warnings: 'Si está embarazada, lactando o toma medicamentos, consulte a su médico antes de usarlo.',
    servingSize: '2 gomitas',
    nutrition: [
      {
        label: 'Vitamina C',
        amount: '90 mg',
      },
      {
        label: 'Zinc',
        amount: '7.5 mg',
      },
      {
        label: 'Extracto de saúco negro',
        amount: '100 mg',
      },
    ],
    images: ['/productos/nature-made-sauco-vitamina-c-zinc-gomitas.webp'],
    sizes: ['60 gomitas', '100 gomitas'],
    prices: [89900, 119900],
  },
  {
    slug: 'nature-made-ashwagandha-gomitas',
    name: 'Ashwagandha en gomitas',
    brand: 'Nature Made',
    categorySlug: 'suplementos',
    goalSlugs: ['descanso'],
    description:
      'La ashwagandha es una hierba tradicional usada como adaptógeno para ayudar al cuerpo a adaptarse al estrés. Estas gomitas usan extracto de raíz KSM-66®, estudiado clínicamente, para reducir la sensación de estrés. Veganas, sabor a frutos rojos.',
    benefits: [
      'Ayuda a calmar y reducir el estrés',
      'Extracto de raíz KSM-66® estudiado clínicamente',
      '100 % libre de fármacos',
      'Veganas, sabor a frutos rojos',
    ],
    usage: 'Adultos: masticar 1 gomita dos veces al día.',
    ingredients: 'Extracto de raíz de ashwagandha KSM-66® (Withania somnifera) 300 mg por gomita.',
    warnings:
      'Si está embarazada, lactando, tiene alguna condición de salud o toma medicamentos, consulte a su médico antes de usarlo.',
    servingSize: '1 gomita, dos veces al día',
    nutrition: [
      {
        label: 'Extracto de raíz de ashwagandha KSM-66®',
        amount: '300 mg',
      },
    ],
    images: ['/productos/nature-made-ashwagandha-gomitas.webp'],
    sizes: ['60 gomitas'],
    prices: [110900],
  },
  {
    slug: 'nature-made-biotina-5000mcg',
    name: 'Biotina Máxima Concentración 5000 mcg en cápsulas blandas',
    brand: 'Nature Made',
    categorySlug: 'vitaminas',
    goalSlugs: ['piel-y-cabello'],
    description:
      'La biotina, o vitamina B7, es parte importante de la familia de vitaminas B y apoya la salud del cabello, la piel y las uñas. Cada cápsula diaria aporta 5000 mcg. Antes de empezar cualquier suplemento de biotina, hable con su profesional de la salud.',
    benefits: [
      'Apoya cabello, piel y uñas saludables',
      'Apoya el metabolismo energético celular',
      'Apoya la función cerebral y del sistema nervioso',
      'Una cápsula blanda al día',
    ],
    usage:
      'Adultos: consulte a su médico antes de usarlo. Tomar 1 cápsula blanda al día con agua y una comida. Mantener bien cerrado en un lugar fresco y seco, fuera del alcance de los niños.',
    ingredients: 'Biotina 5000 mcg por cápsula blanda.',
    warnings:
      'La biotina puede alterar resultados de exámenes de laboratorio: avise a su médico antes de hacerse exámenes. Consulte a su médico antes de usarlo.',
    servingSize: '1 cápsula blanda',
    nutrition: [
      {
        label: 'Biotina',
        amount: '5000 mcg',
      },
    ],
    images: ['/productos/nature-made-biotina-5000mcg.webp'],
    sizes: ['120 cápsulas blandas'],
    prices: [105900],
  },
  {
    slug: 'nature-made-calcio-600mg-d3',
    name: 'Calcio 600 mg con vitamina D3 en cápsulas blandas',
    brand: 'Nature Made',
    categorySlug: 'vitaminas',
    goalSlugs: ['rendimiento-deportivo'],
    description:
      'El calcio y la vitamina D ayudan a mantener huesos y dientes fuertes, y la vitamina D mejora la absorción del calcio. Cada cápsula aporta 600 mg de calcio y 10 mcg (400 UI) de vitamina D3. Un consumo adecuado de calcio, con una dieta balanceada, puede reducir el riesgo de osteoporosis.',
    benefits: [
      'Ayuda a mantener huesos fuertes',
      'La vitamina D3 mejora la absorción del calcio',
      'Una cápsula una o dos veces al día',
      'Sin colorantes sintéticos, sabores artificiales ni conservantes; sin gluten',
    ],
    usage: 'Adultos: tomar 1 cápsula blanda 1 a 2 veces al día con agua y una comida.',
    ingredients: 'Calcio 600 mg y vitamina D3 10 mcg (400 UI) por cápsula blanda.',
    warnings:
      'Si toma medicamentos, consulte a su médico. Precaución con antibióticos, medicamentos para la presión, para la osteoporosis (bifosfonatos), para la tiroides, anticoagulantes (warfarina) y antiinflamatorios (ibuprofeno, aspirina).',
    servingSize: '1 cápsula blanda',
    nutrition: [
      {
        label: 'Vitamina D3',
        amount: '10 mcg (400 UI)',
      },
      {
        label: 'Calcio',
        amount: '600 mg',
      },
    ],
    images: ['/productos/nature-made-calcio-600mg-d3.webp'],
    sizes: ['100 cápsulas blandas'],
    prices: [87900],
  },
  {
    slug: 'nature-made-vitamina-c-masticable-500mg',
    name: 'Vitamina C masticable 500 mg',
    brand: 'Nature Made',
    categorySlug: 'vitaminas',
    goalSlugs: ['defensas', 'piel-y-cabello'],
    description:
      'La vitamina C cumple un papel vital en el sistema inmune, trabajando con otros antioxidantes del cuerpo para neutralizar radicales libres. También es necesaria para producir colágeno, que apoya una piel sana, y ayuda a absorber el hierro. Sabor a naranja.',
    benefits: [
      'Apoya el sistema inmune',
      'Necesaria para producir colágeno y una piel sana',
      'Ayuda a la absorción del hierro',
      'Verificada por USP',
    ],
    usage: 'Adultos: masticar 1 tableta al día con una comida.',
    ingredients: 'Vitamina C 500 mg por tableta masticable.',
    warnings:
      'Si toma medicamentos, consulte a su médico. Úsela con precaución junto con anticoagulantes (warfarina) y estatinas (medicamentos para el colesterol).',
    servingSize: '1 tableta',
    nutrition: [
      {
        label: 'Vitamina C',
        amount: '500 mg',
      },
    ],
    images: ['/productos/nature-made-vitamina-c-masticable-500mg.webp'],
    sizes: ['60 tabletas', '150 tabletas'],
    prices: [98900, 129900],
  },
  {
    slug: 'nature-made-multivitaminico-adulto-gomitas',
    name: 'Multivitamínico avanzado para adultos en gomitas',
    brand: 'Nature Made',
    categorySlug: 'vitaminas',
    goalSlugs: ['energia', 'defensas'],
    description:
      '20 nutrientes clave en gomitas, con 60 % más nutrientes totales que la versión anterior. Incluye citrato de magnesio de alta absorción, calcio para huesos fuertes y las 8 vitaminas B para la función cerebral. Sabor a frutos rojos.',
    benefits: [
      '20 nutrientes clave',
      'Apoya la función cognitiva, cardiaca e inmune',
      'Apoya la salud de huesos y músculos',
      'Apoya el metabolismo energético',
      'Tres gomitas al día',
    ],
    usage: 'Adultos: masticar 3 gomitas al día.',
    ingredients:
      'Vitaminas C, D3, E, B1, B2, B3, B6, folato, B12, biotina, ácido pantoténico; calcio, yodo, magnesio, zinc, selenio, manganeso, cromo y molibdeno.',
    warnings: 'Si toma medicamentos, consulte a su médico antes de usarlo.',
    servingSize: '3 gomitas',
    nutrition: [
      {
        label: 'Vitamina C',
        amount: '90 mg',
      },
      {
        label: 'Vitamina D3',
        amount: '25 mcg (1000 UI)',
      },
      {
        label: 'Vitamina E',
        amount: '15 mg',
      },
      {
        label: 'Tiamina (B1)',
        amount: '0.24 mg',
      },
      {
        label: 'Riboflavina (B2)',
        amount: '0.26 mg',
      },
      {
        label: 'Niacina (B3)',
        amount: '8 mg',
      },
      {
        label: 'Vitamina B6',
        amount: '2 mg',
      },
      {
        label: 'Folato',
        amount: '400 mcg DFE (240 mcg de ácido fólico)',
      },
      {
        label: 'Vitamina B12',
        amount: '12 mcg',
      },
      {
        label: 'Biotina',
        amount: '30 mcg',
      },
      {
        label: 'Ácido pantoténico',
        amount: '2.5 mg',
      },
      {
        label: 'Calcio',
        amount: '130 mg',
      },
      {
        label: 'Yodo',
        amount: '75 mcg',
      },
      {
        label: 'Magnesio',
        amount: '42 mg',
      },
      {
        label: 'Zinc',
        amount: '5.5 mg',
      },
      {
        label: 'Selenio',
        amount: '27.5 mcg',
      },
      {
        label: 'Manganeso',
        amount: '1.15 mg',
      },
      {
        label: 'Cromo',
        amount: '17.5 mcg',
      },
      {
        label: 'Molibdeno',
        amount: '22.5 mcg',
      },
    ],
    images: ['/productos/nature-made-multivitaminico-adulto-gomitas.webp'],
    sizes: ['90 gomitas'],
    prices: [118900],
  },
  {
    slug: 'nature-made-coq10-200mg',
    name: 'CoQ10 200 mg en cápsulas blandas',
    brand: 'Nature Made',
    categorySlug: 'suplementos',
    goalSlugs: ['energia'],
    description:
      'La coenzima Q10 cumple un papel vital en la producción de energía dentro de las mitocondrias, y las células del corazón son las que más tienen. Por eso es un nutriente importante para la función cardiaca. Las estatinas pueden inhibir su producción, y este suplemento ayuda a reponerla.',
    benefits: [
      'Ayuda a apoyar la función cardiaca',
      'Esencial para la producción de energía celular',
      'Puede ser importante para quienes toman estatinas',
      'Una cápsula blanda al día',
    ],
    usage: 'Adultos: tomar 1 cápsula blanda al día con agua y una comida.',
    ingredients: 'Coenzima Q10 200 mg por cápsula blanda.',
    warnings:
      'Si está embarazada, lactando, toma medicamentos o tiene problemas de coagulación, consulte a su médico. Úsela con precaución junto con anticoagulantes (warfarina) y medicamentos para la presión arterial.',
    servingSize: '1 cápsula blanda',
    nutrition: [
      {
        label: 'Coenzima Q10',
        amount: '200 mg',
      },
    ],
    images: ['/productos/nature-made-coq10-200mg.webp'],
    sizes: ['80 cápsulas blandas'],
    prices: [167900],
  },
  {
    slug: 'nature-made-hierro-tabletas',
    name: 'Hierro 65 mg (325 mg de sulfato ferroso) en tabletas',
    brand: 'Nature Made',
    categorySlug: 'vitaminas',
    goalSlugs: ['energia'],
    description:
      'Cada tableta aporta 65 mg de hierro (325 mg de sulfato ferroso) para ayudar a mantener niveles adecuados en el cuerpo. El hierro es esencial para las mujeres en edad reproductiva. Para deficiencia de hierro, una tableta al día.',
    benefits: [
      'Apoya una función cognitiva saludable',
      'Vital para la formación de glóbulos rojos',
      '65 mg de hierro por porción',
      'Una tableta al día',
    ],
    usage: 'Adultos con deficiencia de hierro: tomar 1 tableta al día con agua y una comida.',
    ingredients: 'Hierro 65 mg (como 325 mg de sulfato ferroso) por tableta.',
    warnings:
      'ADVERTENCIA: la sobredosis accidental de productos con hierro es una causa principal de intoxicación fatal en niños menores de 6 años. Manténgalo fuera del alcance de los niños; en caso de sobredosis accidental, llame de inmediato a un médico o centro de toxicología. Puede interactuar con medicamentos: si toma medicamentos o está embarazada o lactando, consulte a su médico. Suspenda si presenta reacciones adversas.',
    servingSize: '1 tableta',
    nutrition: [
      {
        label: 'Hierro (como sulfato ferroso)',
        amount: '65 mg',
      },
    ],
    images: ['/productos/nature-made-hierro-tabletas.webp'],
    sizes: ['180 tabletas'],
    prices: [77900],
  },
  {
    slug: 'natures-bounty-sleep-10mg-gomitas',
    name: 'Sleep 10 mg: gomitas de melatonina',
    brand: "Nature's Bounty",
    categorySlug: 'suplementos',
    goalSlugs: ['descanso'],
    description:
      'Suplemento para dormir 100 % libre de fármacos, para quienes tienen insomnio ocasional. La melatonina es una hormona que el cuerpo produce y que regula el ciclo de sueño y vigilia; tomada al acostarse ayuda a dormirse más rápido y a dormir más tiempo. Gomitas de pectina sabor a arándano.',
    benefits: [
      'Ayuda a dormirse más rápido y a permanecer dormido',
      '10 mg de melatonina por porción',
      '100 % libre de fármacos',
      'Gomitas de pectina aptas para vegetarianos, sabor a arándano',
    ],
    usage: 'Adultos: tomar 2 gomitas 30 minutos antes de acostarse.',
    ingredients:
      'Azúcar de caña, jarabe de tapioca, pectina. Contiene menos del 2 % de: ácido cítrico, jugo de fruta (color), sabores naturales, citrato de sodio, aceite vegetal de palma (contiene cera de carnauba).',
    warnings:
      'No apto para mujeres embarazadas o lactantes. Si toma medicamentos o tiene alguna condición médica, consulte a su médico. Suspenda y consulte si presenta reacciones adversas. No conduzca, opere maquinaria ni consuma alcohol al tomarlo. No apto para menores de 18 años. Mantener fuera del alcance de los niños.',
    servingSize: '2 gomitas',
    nutrition: [
      {
        label: 'Calorías',
        amount: '15',
      },
      {
        label: 'Carbohidratos totales',
        amount: '4 g',
        dailyValue: '1 %',
      },
      {
        label: 'Azúcares totales',
        amount: '3 g',
        indent: true,
      },
      {
        label: 'Incluye azúcares añadidos',
        amount: '3 g',
        dailyValue: '6 %',
        indent: true,
      },
      {
        label: 'Sodio',
        amount: '15 mg',
        dailyValue: '<1 %',
      },
      {
        label: 'Melatonina',
        amount: '10 mg',
      },
    ],
    images: ['/productos/natures-bounty-sleep-10mg-gomitas.webp'],
    sizes: ['140 gomitas'],
    prices: [119900],
  },
  {
    slug: 'natures-bounty-cabello-piel-unas-hialuronico',
    name: 'Advanced Hair, Skin & Nails + ácido hialurónico en gomitas',
    brand: "Nature's Bounty",
    categorySlug: 'vitaminas',
    goalSlugs: ['piel-y-cabello'],
    description:
      'Fórmula avanzada para la belleza desde adentro. Dos gomitas aportan 6000 mcg de biotina, que apoya cabello y uñas sanos, más ácido hialurónico y las vitaminas antioxidantes C y E. Sabor a sandía.',
    benefits: [
      '6000 mcg de biotina por porción',
      'Con ácido hialurónico',
      'Vitaminas C y E antioxidantes',
      'Sabor a sandía',
    ],
    usage: 'Adultos: masticar 2 gomitas al día, preferiblemente con una comida.',
    ingredients:
      'Jarabe de glucosa, azúcar. Contiene menos del 2 % de: concentrado de zanahoria negra (color), cera de carnauba, ácido cítrico, sabores naturales, pectina, citrato de sodio.',
    warnings:
      'Si está embarazada, lactando, toma medicamentos, tiene una condición médica o planea un procedimiento o exámenes de laboratorio, consulte a su médico: la biotina puede interferir con algunos exámenes. Se aconseja consultar antes de usar más de 2500 mcg de biotina al día. Suspenda si hay reacciones adversas. Mantener fuera del alcance de los niños.',
    servingSize: '2 gomitas',
    nutrition: [
      {
        label: 'Calorías',
        amount: '20',
      },
      {
        label: 'Carbohidratos totales',
        amount: '5 g',
        dailyValue: '2 %',
      },
      {
        label: 'Azúcares totales',
        amount: '3 g',
        indent: true,
      },
      {
        label: 'Incluye azúcares añadidos',
        amount: '3 g',
        dailyValue: '6 %',
        indent: true,
      },
      {
        label: 'Vitamina A (palmitato de retinilo)',
        amount: '150 mcg',
        dailyValue: '17 %',
      },
      {
        label: 'Vitamina C (ácido ascórbico)',
        amount: '18 mg',
        dailyValue: '20 %',
      },
      {
        label: 'Vitamina E',
        amount: '8.1 mg',
        dailyValue: '54 %',
      },
      {
        label: 'Biotina',
        amount: '6000 mcg',
        dailyValue: '20 000 %',
      },
      {
        label: 'Sodio',
        amount: '10 mg',
        dailyValue: '<1 %',
      },
      {
        label: 'Ácido hialurónico (hialuronato de sodio)',
        amount: '50 mg',
      },
    ],
    images: ['/productos/natures-bounty-cabello-piel-unas-hialuronico.webp'],
    sizes: ['80 gomitas'],
    prices: [46900],
  },
  {
    slug: 'natures-bounty-magnesio-glicinato-gomitas',
    name: 'Glicinato de magnesio de alta absorción en gomitas',
    brand: "Nature's Bounty",
    categorySlug: 'suplementos',
    goalSlugs: ['descanso'],
    description:
      'Una forma práctica y rica de complementar el magnesio diario. Fórmula vegetariana con glicinato de magnesio, de alta absorción, que apoya la salud de músculos, corazón, nervios y huesos. Gomitas de pectina sabor durazno y mango, sin gluten.',
    benefits: [
      '100 mg de magnesio por porción',
      'Forma de alta absorción',
      'Apoya músculos, corazón, nervios y huesos',
      'Vegetarianas, sin gluten, sabor durazno y mango',
    ],
    usage: 'Adultos: masticar 2 gomitas al día, preferiblemente con una comida.',
    ingredients:
      'Azúcar, jarabe de glucosa, ácido cítrico, citrato de sodio. Contiene menos del 2 % de: agar-agar, sabores naturales, extracto de pimentón (color), pectina.',
    warnings:
      'Consulte a su profesional de la salud antes de usarlo si está embarazada, lactando, toma medicamentos o tiene alguna condición de salud. Suspenda y busque consejo médico si hay reacciones adversas. Mantener fuera del alcance de los niños.',
    servingSize: '2 gomitas',
    nutrition: [
      {
        label: 'Calorías',
        amount: '25',
      },
      {
        label: 'Carbohidratos totales',
        amount: '6 g',
        dailyValue: '2 %',
      },
      {
        label: 'Azúcares totales',
        amount: '4 g',
        indent: true,
      },
      {
        label: 'Incluye azúcares añadidos',
        amount: '4 g',
        dailyValue: '8 %',
        indent: true,
      },
      {
        label: 'Magnesio (glicinato de magnesio)',
        amount: '100 mg',
        dailyValue: '24 %',
      },
      {
        label: 'Sodio',
        amount: '110 mg',
        dailyValue: '5 %',
      },
    ],
    images: ['/productos/natures-bounty-magnesio-glicinato-gomitas.webp'],
    sizes: ['60 gomitas'],
    prices: [114900],
  },
  {
    slug: 'natures-bounty-magnesio-citrato',
    name: 'Citrato de magnesio 150 mg en cápsulas',
    brand: "Nature's Bounty",
    categorySlug: 'suplementos',
    goalSlugs: ['descanso', 'rendimiento-deportivo'],
    description:
      'Cápsulas con 150 mg de magnesio de alta absorción. El magnesio participa en cientos de procesos del cuerpo, como la función muscular, la señalización nerviosa y la salud del corazón. El citrato de magnesio apoya la relajación muscular, ideal para personas activas.',
    benefits: [
      '150 mg de magnesio de alta absorción',
      'Apoya la relajación y la contracción muscular',
      'Apoya la función nerviosa y la salud del corazón',
      'Una cápsula al día, apta para vegetarianos',
    ],
    usage: 'Adultos: tomar 1 cápsula al día, preferiblemente con una comida.',
    ingredients: 'Celulosa vegetal, palmitato de ascorbilo.',
    warnings:
      'Si está embarazada, lactando, toma medicamentos o tiene alguna condición médica, consulte a su médico. Suspenda y consulte si hay reacciones adversas. Mantener fuera del alcance de los niños.',
    servingSize: '1 cápsula',
    nutrition: [
      {
        label: 'Magnesio (citrato de magnesio)',
        amount: '150 mg',
        dailyValue: '36 %',
      },
    ],
    images: ['/productos/natures-bounty-magnesio-citrato.webp'],
    sizes: ['90 cápsulas'],
    prices: [104900],
  },
  {
    slug: 'natures-bounty-multivitaminico-adulto-gomitas',
    name: 'Multivitamínico para adultos en gomitas',
    brand: "Nature's Bounty",
    categorySlug: 'vitaminas',
    goalSlugs: ['energia', 'defensas'],
    description:
      'Una forma rica de obtener los nutrientes que el cuerpo necesita. Cada porción aporta el 100 % o más del valor diario de 4 vitaminas B clave, vitamina C y vitamina D, para mantener la energía, apoyar el sistema inmune y la salud ósea.',
    benefits: [
      '100 % o más del valor diario de 4 vitaminas B',
      'Apoya el sistema inmune',
      'Promueve la salud ósea',
      'Dos gomitas al día',
    ],
    usage: 'Adultos: masticar 2 gomitas al día, preferiblemente con una comida.',
    ingredients:
      'Jarabe de glucosa, azúcar de caña, gelatina. Contiene menos del 2 % de: bitartrato de colina, ácido cítrico, maltodextrina y otros (ver etiqueta).',
    warnings:
      'Si está embarazada, lactando, toma medicamentos o tiene alguna condición médica, consulte a su médico. Mantener fuera del alcance de los niños.',
    servingSize: '2 gomitas',
    nutrition: [
      {
        label: 'Calorías',
        amount: '15',
      },
      {
        label: 'Carbohidratos totales',
        amount: '3 g',
        dailyValue: '1 %',
      },
      {
        label: 'Azúcares totales',
        amount: '2 g',
        indent: true,
      },
      {
        label: 'Incluye azúcares añadidos',
        amount: '2 g',
        dailyValue: '4 %',
        indent: true,
      },
      {
        label: 'Vitamina A',
        amount: '750 mcg',
        dailyValue: '83 %',
      },
      {
        label: 'Vitamina C',
        amount: '60 mg',
        dailyValue: '67 %',
      },
      {
        label: 'Vitamina D3',
        amount: '20 mcg (800 UI)',
        dailyValue: '100 %',
      },
      {
        label: 'Vitamina E',
        amount: '6.7 mg',
        dailyValue: '45 %',
      },
      {
        label: 'Niacina',
        amount: '10 mg',
        dailyValue: '63 %',
      },
      {
        label: 'Vitamina B6',
        amount: '2 mg',
        dailyValue: '118 %',
      },
      {
        label: 'Folato',
        amount: '666 mcg DFE (400 mcg de ácido fólico)',
        dailyValue: '100 %',
      },
      {
        label: 'Vitamina B12',
        amount: '6 mcg',
        dailyValue: '250 %',
      },
      {
        label: 'Biotina',
        amount: '300 mcg',
        dailyValue: '1000 %',
      },
      {
        label: 'Ácido pantoténico',
        amount: '5 mg',
        dailyValue: '100 %',
      },
      {
        label: 'Magnesio (citrato)',
        amount: '2 mg',
        dailyValue: '<1 %',
      },
      {
        label: 'Zinc (citrato)',
        amount: '5 mg',
        dailyValue: '45 %',
      },
      {
        label: 'Inositol',
        amount: '60 mcg',
      },
    ],
    images: ['/productos/natures-bounty-multivitaminico-adulto-gomitas.webp'],
    sizes: ['75 gomitas'],
    prices: [87900],
  },
  {
    slug: 'natures-bounty-vinagre-manzana-gomitas',
    name: 'Vinagre de manzana en gomitas',
    brand: "Nature's Bounty",
    categorySlug: 'suplementos',
    goalSlugs: ['control-de-peso', 'energia'],
    description:
      'Vinagre de manzana líquido en una gomita práctica y rica. Cada gomita aporta 500 mg de vinagre de manzana orgánico sin filtrar, con "la madre", hecho con manzanas cultivadas en EE. UU. Incluye vitamina B12 para apoyar el metabolismo energético.',
    benefits: [
      '500 mg de vinagre de manzana orgánico sin filtrar por gomita',
      'Con vitamina B12 para el metabolismo energético',
      'Con granada y remolacha orgánicas',
      'Manzanas cultivadas en EE. UU.',
    ],
    usage: 'Adultos: tomar 1 gomita hasta dos veces al día, preferiblemente con las comidas.',
    ingredients:
      'Jarabe de tapioca orgánico, azúcar de caña orgánica, pectina. Contiene menos del 2 % de: ácido cítrico, jugo de frutas y verduras (color), sabores naturales, glaseado de hoja de palma, tocoferoles naturales, citrato de sodio, aceite de girasol.',
    warnings:
      'Si está embarazada, lactando, toma medicamentos o tiene alguna condición médica, consulte a su médico. Suspenda y consulte si hay reacciones adversas. Mantener fuera del alcance de los niños.',
    servingSize: '1 gomita',
    nutrition: [
      {
        label: 'Calorías',
        amount: '10',
      },
      {
        label: 'Carbohidratos totales',
        amount: '2 g',
        dailyValue: '1 %',
      },
      {
        label: 'Azúcares totales',
        amount: '2 g',
        indent: true,
      },
      {
        label: 'Incluye azúcares añadidos',
        amount: '2 g',
        dailyValue: '4 %',
        indent: true,
      },
      {
        label: 'Vitamina B12',
        amount: '1.5 mcg',
        dailyValue: '63 %',
      },
      {
        label: 'Sodio',
        amount: '5 mg',
        dailyValue: '<1 %',
      },
      {
        label: 'Vinagre de manzana orgánico',
        amount: '500 mg',
      },
      {
        label: 'Granada orgánica',
        amount: '39 mcg',
      },
      {
        label: 'Raíz de remolacha orgánica',
        amount: '39 mcg',
      },
    ],
    images: ['/productos/natures-bounty-vinagre-manzana-gomitas.webp'],
    sizes: [],
    prices: [77900],
  },
  {
    slug: 'natures-bounty-biotina-gomitas',
    name: 'Biotina 1000 mcg en gomitas',
    brand: "Nature's Bounty",
    categorySlug: 'vitaminas',
    goalSlugs: ['piel-y-cabello'],
    description:
      'Una forma deliciosa de apoyar la salud del cabello, la piel y las uñas. Cada gomita aporta 1000 mcg de biotina, con colores y sabores de origen natural: uva, naranja y cereza.',
    benefits: [
      'Apoya cabello, piel y uñas saludables',
      '1000 mcg de biotina por gomita',
      'Colores y sabores de origen natural',
      'Una gomita al día',
    ],
    usage: 'Adultos: masticar 1 gomita al día, preferiblemente con una comida.',
    ingredients:
      'Jarabe de maíz, azúcar, gelatina, maltodextrina. Contiene menos del 2 % de: ácido cítrico, sabores naturales, jugo de verduras y frutas (color), aceite vegetal de palma (contiene cera de carnauba).',
    warnings:
      'Si está embarazada, lactando, toma medicamentos o tiene alguna condición médica, consulte a su médico. Suspenda y consulte si hay reacciones adversas. Mantener fuera del alcance de los niños.',
    servingSize: '1 gomita',
    nutrition: [
      {
        label: 'Calorías',
        amount: '10',
      },
      {
        label: 'Carbohidratos totales',
        amount: '2 g',
        dailyValue: '1 %',
      },
      {
        label: 'Azúcares totales',
        amount: '1 g',
        indent: true,
      },
      {
        label: 'Incluye azúcares añadidos',
        amount: '1 g',
        dailyValue: '2 %',
        indent: true,
      },
      {
        label: 'Biotina',
        amount: '1000 mcg',
        dailyValue: '3333 %',
      },
    ],
    images: ['/productos/natures-bounty-biotina-gomitas.webp'],
    sizes: ['110 gomitas'],
    prices: [128900],
  },
  {
    slug: 'natures-bounty-coq10-200mg-gomitas',
    name: 'CoQ10 200 mg en gomitas',
    brand: "Nature's Bounty",
    categorySlug: 'suplementos',
    goalSlugs: ['energia'],
    description:
      'La coenzima Q10 apoya la salud del corazón y la producción de energía celular. Como antioxidante, ayuda a combatir los radicales libres, que pueden causar estrés oxidativo y dañar las células.',
    benefits: [
      'Apoya la salud del corazón',
      'Apoya la producción de energía celular',
      'Acción antioxidante',
      '200 mg por porción',
    ],
    usage: 'Adultos: tomar 2 gomitas al día, preferiblemente con una comida.',
    ingredients:
      'Jarabe de maíz, azúcar, aceite de salvado de arroz, gelatina. Contiene menos del 2 % de: ácido cítrico, aceite de coco fraccionado (contiene cera de carnauba), sabores naturales, pectina, lecitina de girasol.',
    warnings:
      'Si está embarazada, lactando, toma medicamentos o tiene alguna condición médica, consulte a su médico. Suspenda y consulte si hay reacciones adversas. Mantener fuera del alcance de los niños.',
    servingSize: '2 gomitas',
    nutrition: [
      {
        label: 'Calorías',
        amount: '20',
      },
      {
        label: 'Calorías de grasa',
        amount: '5',
        indent: true,
      },
      {
        label: 'Grasa total',
        amount: '0.5 g',
        dailyValue: '1 %',
      },
      {
        label: 'Carbohidratos totales',
        amount: '4 g',
        dailyValue: '1 %',
      },
      {
        label: 'Azúcares',
        amount: '3 g',
        indent: true,
      },
      {
        label: 'Coenzima Q10',
        amount: '200 mg',
      },
    ],
    images: ['/productos/natures-bounty-coq10-200mg-gomitas.webp'],
    sizes: ['60 gomitas'],
    prices: [106900],
  },
  {
    slug: 'natures-bounty-hierro-suave',
    name: 'Gentle Iron: hierro suave 28 mg en cápsulas',
    brand: "Nature's Bounty",
    categorySlug: 'vitaminas',
    goalSlugs: ['energia'],
    description:
      'Fórmula de una cápsula al día con 28 mg de glicinato de hierro, amable con el estómago. Buena opción para ayudar a cubrir las necesidades diarias de hierro de la mujer. Incluye vitamina C, folato y vitamina B12.',
    benefits: [
      '28 mg de hierro (bisglicinato ferroso) suave con el estómago',
      'Con vitamina C, folato y B12',
      'Una cápsula al día',
      'Sin azúcar, colorantes ni sabores artificiales',
    ],
    usage: 'Adultos: tomar 1 cápsula al día, preferiblemente con una comida.',
    ingredients:
      'Celulosa vegetal, gelatina. Contiene menos del 2 % de: sílice, estearato de magnesio vegetal.',
    warnings:
      'ADVERTENCIA: la sobredosis accidental de productos con hierro es una causa principal de intoxicación fatal en niños menores de seis años. Manténgalo fuera de su alcance. Consulte a su profesional de la salud si está embarazada, lactando, toma medicamentos o tiene alguna condición de salud. Suspenda si hay reacciones adversas.',
    servingSize: '1 cápsula',
    nutrition: [
      {
        label: 'Vitamina C (ácido ascórbico)',
        amount: '60 mg',
        dailyValue: '67 %',
      },
      {
        label: 'Folato',
        amount: '667 mcg DFE (400 mcg de ácido fólico)',
        dailyValue: '167 %',
      },
      {
        label: 'Vitamina B12',
        amount: '8 mcg',
        dailyValue: '333 %',
      },
      {
        label: 'Hierro (bisglicinato ferroso)',
        amount: '28 mg',
        dailyValue: '156 %',
      },
    ],
    images: ['/productos/natures-bounty-hierro-suave.webp'],
    sizes: ['90 cápsulas'],
    prices: [78900],
  },
  {
    slug: 'natures-bounty-vitamina-c-gomitas',
    name: 'Vitamina C de alta potencia 700 mg en gomitas',
    brand: "Nature's Bounty",
    categorySlug: 'vitaminas',
    goalSlugs: ['defensas', 'piel-y-cabello'],
    description:
      'Dosis reforzada de 700 mg de vitamina C por porción para apoyar la salud inmune. La vitamina C es importante para el funcionamiento de los glóbulos blancos y, además de sus beneficios inmunes y antioxidantes, se usa para producir colágeno que nutre la piel.',
    benefits: [
      '700 mg de vitamina C por porción',
      'Apoya el sistema inmune',
      'Acción antioxidante',
      'Ayuda a producir colágeno para la piel',
      'Aptas para vegetarianos',
    ],
    usage: 'Adultos: masticar 2 gomitas al día, preferiblemente con una comida.',
    ingredients:
      'Jarabe de glucosa, azúcar. Contiene menos del 2 % de: sabores naturales, extracto de pimentón (color), pectina, ascorbato de sodio, citrato trisódico.',
    warnings:
      'Si está embarazada, lactando, toma medicamentos o tiene alguna condición médica, consulte a su médico. Suspenda y consulte si hay reacciones adversas. Mantener fuera del alcance de los niños.',
    servingSize: '2 gomitas',
    nutrition: [
      {
        label: 'Calorías',
        amount: '25',
      },
      {
        label: 'Carbohidratos totales',
        amount: '6 g',
        dailyValue: '2 %',
      },
      {
        label: 'Azúcares totales',
        amount: '4 g',
        indent: true,
      },
      {
        label: 'Incluye azúcares añadidos',
        amount: '4 g',
        dailyValue: '8 %',
        indent: true,
      },
      {
        label: 'Vitamina C (ácido ascórbico)',
        amount: '700 mg',
        dailyValue: '778 %',
      },
      {
        label: 'Sodio',
        amount: '10 mg',
        dailyValue: '<1 %',
      },
    ],
    images: ['/productos/natures-bounty-vitamina-c-gomitas.webp'],
    sizes: ['60 gomitas'],
    prices: [79900],
  },
  {
    slug: 'natures-bounty-vitamina-d-gomitas',
    name: 'Vitamina D3 de alta potencia 5000 UI en gomitas',
    brand: "Nature's Bounty",
    categorySlug: 'vitaminas',
    goalSlugs: ['defensas'],
    description:
      'Gomitas con vitamina D3, la misma forma que el cuerpo produce con la luz del sol. La vitamina D apoya la salud inmune y es clave para absorber el calcio, que ayuda a construir y mantener huesos fuertes. Sabor natural a fresa.',
    benefits: [
      '125 mcg (5000 UI) de vitamina D3 por gomita',
      'Apoya el sistema inmune',
      'Clave para la absorción del calcio y huesos fuertes',
      'Sabor a fresa, aptas para vegetarianos',
    ],
    usage: 'Adultos: masticar 1 gomita al día, preferiblemente con una comida.',
    ingredients:
      'Jarabe de glucosa, azúcar. Contiene menos del 2 % de: cera de carnauba, ácido cítrico, sabores naturales, pectina, citrato trisódico, concentrado de jugo de verduras (color), aceite vegetal de palma.',
    warnings:
      'Si está embarazada, lactando, toma medicamentos o tiene alguna condición médica, consulte a su médico. Suspenda y consulte si hay reacciones adversas. Mantener fuera del alcance de los niños.',
    servingSize: '1 gomita',
    nutrition: [
      {
        label: 'Calorías',
        amount: '10',
      },
      {
        label: 'Carbohidratos totales',
        amount: '2 g',
        dailyValue: '1 %',
      },
      {
        label: 'Azúcares totales',
        amount: '2 g',
        indent: true,
      },
      {
        label: 'Incluye azúcares añadidos',
        amount: '2 g',
        dailyValue: '4 %',
        indent: true,
      },
      {
        label: 'Vitamina D3 (colecalciferol)',
        amount: '125 mcg (5000 UI)',
        dailyValue: '625 %',
      },
    ],
    images: ['/productos/natures-bounty-vitamina-d-gomitas.webp'],
    sizes: ['60 gomitas'],
    prices: [93900],
  },
  {
    slug: 'natures-bounty-k2-d3-capsulas',
    name: 'Vitamina K2 + D3 en cápsulas',
    brand: "Nature's Bounty",
    categorySlug: 'vitaminas',
    goalSlugs: ['defensas'],
    description:
      'Apoyo inmune todo el año con la misma forma de vitamina D que el cuerpo produce con el sol. La vitamina D3 apoya huesos, dientes y músculos, y la K2 ayuda a la función arterial y apoya la acción de la D3 activando la absorción del calcio.',
    benefits: [
      '4000 UI de vitamina D3 y 100 mcg de K2 (MK-7)',
      'Apoyo inmune todo el año',
      'Apoya huesos, dientes y músculos',
      'Apta para vegetarianos, sin sodio',
    ],
    usage: 'Adultos: tomar 1 cápsula al día, preferiblemente con una comida.',
    ingredients: 'Celulosa vegetal.',
    warnings:
      'Si está embarazada, lactando, toma medicamentos o tiene alguna condición médica, consulte a su médico. Suspenda y consulte si hay reacciones adversas. Mantener fuera del alcance de los niños.',
    servingSize: '1 cápsula',
    nutrition: [
      {
        label: 'Vitamina D3 (colecalciferol)',
        amount: '100 mcg (4000 UI)',
        dailyValue: '500 %',
      },
      {
        label: 'Vitamina K2 (menaquinona-7)',
        amount: '100 mcg',
      },
    ],
    images: ['/productos/natures-bounty-k2-d3-capsulas.webp'],
    sizes: ['30 cápsulas'],
    prices: [48900],
  },
  {
    slug: 'members-mark-multivitaminico-adulto-gomitas',
    name: "Member's Mark multivitamínico para adultos en gomitas",
    brand: "Member's Mark",
    categorySlug: 'vitaminas',
    goalSlugs: ['energia', 'defensas'],
    description:
      'Fórmula multivitamínica completa en gomitas con vitaminas y minerales esenciales para apoyar la salud inmune. 12 vitaminas y minerales, con vitaminas A, C, D y E. Sabores de origen natural a frutos rojos, durazno y naranja, sin jarabe de maíz de alta fructosa ni colorantes sintéticos.',
    benefits: [
      'Apoya la salud inmune con vitaminas A, C, D y E',
      '12 vitaminas y minerales',
      'Sabores naturales: frutos rojos, durazno y naranja',
      'Sin colorantes sintéticos, gluten, soya, lácteos ni huevo',
      'Rinde 130 días',
    ],
    usage: 'Adultos: masticar 2 gomitas al día.',
    ingredients:
      'Jarabe de glucosa, azúcar, agua, gelatina, maltodextrina, sabor natural, ácido cítrico, pectina (de frutas), concentrado de jugo de naranja, colorantes (de frutas y verduras), aceite vegetal (coco, canola) y cera de carnauba. Contiene: frutos secos (coco).',
    warnings:
      'Mantener fuera del alcance de los niños. No apto para menores de 2 años por riesgo de atragantamiento. Guardar en lugar fresco y seco, bien cerrado; evitar el calor excesivo o la congelación.',
    servingSize: '2 gomitas',
    nutrition: [
      {
        label: 'Calorías',
        amount: '15',
      },
      {
        label: 'Carbohidratos totales',
        amount: '3 g',
        dailyValue: '1 %',
      },
      {
        label: 'Azúcares totales',
        amount: '2 g',
        indent: true,
      },
      {
        label: 'Incluye azúcares añadidos',
        amount: '2 g',
        dailyValue: '4 %',
        indent: true,
      },
      {
        label: 'Vitamina A (palmitato de retinilo)',
        amount: '450 mcg RAE',
        dailyValue: '50 %',
      },
      {
        label: 'Vitamina C (ácido ascórbico)',
        amount: '36 mg',
        dailyValue: '40 %',
      },
      {
        label: 'Vitamina D3 (colecalciferol)',
        amount: '25 mcg (1000 UI)',
        dailyValue: '125 %',
      },
      {
        label: 'Vitamina E',
        amount: '15 mg',
        dailyValue: '100 %',
      },
      {
        label: 'Niacina',
        amount: '8 mg',
        dailyValue: '50 %',
      },
      {
        label: 'Vitamina B6',
        amount: '1.7 mg',
        dailyValue: '100 %',
      },
      {
        label: 'Folato (ácido fólico)',
        amount: '400 mcg DFE (235 mcg de ácido fólico)',
        dailyValue: '100 %',
      },
      {
        label: 'Vitamina B12',
        amount: '4.8 mcg',
        dailyValue: '200 %',
      },
      {
        label: 'Biotina',
        amount: '30 mcg',
        dailyValue: '100 %',
      },
      {
        label: 'Ácido pantoténico',
        amount: '3 mg',
        dailyValue: '60 %',
      },
      {
        label: 'Cromo (cloruro de cromo)',
        amount: '35 mcg',
        dailyValue: '100 %',
      },
      {
        label: 'Molibdeno',
        amount: '11 mcg',
        dailyValue: '24 %',
      },
      {
        label: 'Boro (citrato de boro)',
        amount: '150 mcg',
      },
      {
        label: 'Inositol',
        amount: '1.5 mg',
      },
    ],
    images: ['/productos/members-mark-multivitaminico-adulto-gomitas.webp'],
    sizes: ['260 gomitas'],
    prices: [120900],
  },
  {
    slug: 'members-mark-multivitaminico-hombre-50',
    name: "Member's Mark multivitamínico avanzado para hombre 50+ en tabletas",
    brand: "Member's Mark",
    categorySlug: 'vitaminas',
    goalSlugs: ['energia', 'defensas'],
    description:
      'Multivitamínico formulado para hombres mayores de 50 años. Una tableta diaria aporta 26 nutrientes esenciales más luteína, boro y palma enana (saw palmetto). Sin colorantes ni sabores artificiales, sin gluten ni lácteos. 275 tabletas: unos 9 meses.',
    benefits: [
      '26 nutrientes esenciales',
      'Con luteína para la salud visual',
      'Con palma enana (saw palmetto) para la salud de la próstata',
      'Una tableta al día',
      'Sin colorantes ni sabores artificiales',
    ],
    usage: 'Adultos: tomar 1 tableta al día con comida.',
    ingredients:
      'Carbonato de calcio, óxido de magnesio, ácido ascórbico, cloruro de potasio, fosfato dicálcico, celulosa microcristalina, acetato de dl-alfa tocoferilo, almidón, polvo de palma enana (fruto), maltodextrina, niacinamida, betacaroteno, biotina, colecalciferol, picolinato de cromo, ácido fólico, extracto de flor de caléndula, metilcobalamina y otros (ver etiqueta).',
    warnings:
      'Mantener fuera del alcance de los niños. Mujeres embarazadas o lactantes, personas que toman medicamentos o que tienen alguna condición de salud deben consultar a su médico antes de usarlo.',
    servingSize: '1 tableta',
    nutrition: [
      {
        label: 'Vitamina A',
        amount: '1050 mcg',
        dailyValue: '117 %',
      },
      {
        label: 'Vitamina C',
        amount: '150 mg',
        dailyValue: '167 %',
      },
      {
        label: 'Vitamina D',
        amount: '50 mcg (2000 UI)',
        dailyValue: '250 %',
      },
      {
        label: 'Vitamina E',
        amount: '27 mg',
        dailyValue: '180 %',
      },
      {
        label: 'Vitamina K',
        amount: '90 mcg',
        dailyValue: '75 %',
      },
      {
        label: 'Tiamina',
        amount: '1.5 mg',
        dailyValue: '125 %',
      },
      {
        label: 'Riboflavina',
        amount: '1.7 mg',
        dailyValue: '131 %',
      },
      {
        label: 'Niacina',
        amount: '40 mg',
        dailyValue: '250 %',
      },
      {
        label: 'Vitamina B6',
        amount: '6 mg',
        dailyValue: '353 %',
      },
      {
        label: 'Folato',
        amount: '500 mcg DFE (300 mcg de ácido fólico)',
        dailyValue: '125 %',
      },
      {
        label: 'Vitamina B12',
        amount: '200 mcg',
        dailyValue: '8333 %',
      },
      {
        label: 'Biotina',
        amount: '30 mcg',
        dailyValue: '100 %',
      },
      {
        label: 'Ácido pantoténico',
        amount: '10 mg',
        dailyValue: '200 %',
      },
      {
        label: 'Colina',
        amount: '10 mg',
        dailyValue: '2 %',
      },
      {
        label: 'Calcio',
        amount: '200 mg',
        dailyValue: '15 %',
      },
      {
        label: 'Fósforo',
        amount: '20 mg',
        dailyValue: '2 %',
      },
      {
        label: 'Yodo',
        amount: '150 mcg',
        dailyValue: '100 %',
      },
      {
        label: 'Magnesio',
        amount: '100 mg',
        dailyValue: '24 %',
      },
      {
        label: 'Zinc',
        amount: '22 mg',
        dailyValue: '200 %',
      },
      {
        label: 'Selenio',
        amount: '55 mcg',
        dailyValue: '100 %',
      },
      {
        label: 'Cobre',
        amount: '0.5 mg',
        dailyValue: '56 %',
      },
      {
        label: 'Manganeso',
        amount: '4 mg',
        dailyValue: '174 %',
      },
      {
        label: 'Cromo',
        amount: '60 mcg',
        dailyValue: '171 %',
      },
      {
        label: 'Molibdeno',
        amount: '50 mcg',
        dailyValue: '111 %',
      },
      {
        label: 'Cloruro',
        amount: '72 mg',
        dailyValue: '3 %',
      },
      {
        label: 'Sodio',
        amount: '10 mg',
        dailyValue: '<1 %',
      },
      {
        label: 'Potasio',
        amount: '80 mg',
        dailyValue: '2 %',
      },
      {
        label: 'Palma enana en polvo (fruto)',
        amount: '50 mg',
      },
      {
        label: 'Boro',
        amount: '3 mg',
      },
      {
        label: 'Luteína (de flor de caléndula)',
        amount: '1 mg',
      },
    ],
    images: ['/productos/members-mark-multivitaminico-hombre-50.webp'],
    sizes: ['275 tabletas'],
    prices: [159900],
  },
  {
    slug: 'members-mark-multivitaminico-mujer-50',
    name: "Member's Mark multivitamínico avanzado para mujer 50+ en tabletas",
    brand: "Member's Mark",
    categorySlug: 'vitaminas',
    goalSlugs: ['energia', 'defensas'],
    description:
      'Multivitamínico formulado para mujeres mayores de 50 años. Una tableta diaria aporta 27 nutrientes esenciales más luteína, boro y arándano rojo (cranberry). Sin colorantes ni sabores artificiales, sin gluten ni lácteos. 275 tabletas: unos 9 meses.',
    benefits: [
      '27 nutrientes esenciales',
      'Con luteína para la salud visual',
      'Con arándano rojo para la salud urinaria',
      'Una tableta al día',
      'Sin colorantes ni sabores artificiales',
    ],
    usage: 'Adultos: tomar 1 tableta al día con comida.',
    ingredients:
      'Carbonato de calcio, óxido de magnesio, ácido ascórbico, cloruro de potasio, fosfato dicálcico, celulosa microcristalina, polvo de arándano rojo (fruto), bitartrato de colina, almidón, maltodextrina, betacaroteno, biotina, colecalciferol, fumarato ferroso, ácido fólico, extracto de flor de caléndula, metilcobalamina y otros (ver etiqueta).',
    warnings:
      'Contiene hierro: la sobredosis accidental de productos con hierro es una causa principal de intoxicación fatal en niños menores de 6 años. Mantener fuera del alcance de los niños. Mujeres embarazadas o lactantes, personas que toman medicamentos o que tienen alguna condición de salud deben consultar a su médico antes de usarlo.',
    servingSize: '1 tableta',
    nutrition: [
      {
        label: 'Vitamina A',
        amount: '1050 mcg',
        dailyValue: '117 %',
      },
      {
        label: 'Vitamina C',
        amount: '150 mg',
        dailyValue: '167 %',
      },
      {
        label: 'Vitamina D',
        amount: '50 mcg (2000 UI)',
        dailyValue: '250 %',
      },
      {
        label: 'Vitamina E',
        amount: '15.8 mg',
        dailyValue: '105 %',
      },
      {
        label: 'Vitamina K',
        amount: '90 mcg',
        dailyValue: '75 %',
      },
      {
        label: 'Tiamina',
        amount: '1.1 mg',
        dailyValue: '92 %',
      },
      {
        label: 'Riboflavina',
        amount: '1.1 mg',
        dailyValue: '85 %',
      },
      {
        label: 'Niacina',
        amount: '14 mg',
        dailyValue: '88 %',
      },
      {
        label: 'Vitamina B6',
        amount: '5 mg',
        dailyValue: '294 %',
      },
      {
        label: 'Folato',
        amount: '800 mcg DFE (480 mcg de ácido fólico)',
        dailyValue: '200 %',
      },
      {
        label: 'Vitamina B12',
        amount: '200 mcg',
        dailyValue: '8333 %',
      },
      {
        label: 'Biotina',
        amount: '500 mcg',
        dailyValue: '1667 %',
      },
      {
        label: 'Ácido pantoténico',
        amount: '5 mg',
        dailyValue: '100 %',
      },
      {
        label: 'Colina',
        amount: '20 mg',
        dailyValue: '4 %',
      },
      {
        label: 'Calcio',
        amount: '200 mg',
        dailyValue: '15 %',
      },
      {
        label: 'Hierro',
        amount: '8 mg',
        dailyValue: '44 %',
      },
      {
        label: 'Fósforo',
        amount: '20 mg',
        dailyValue: '2 %',
      },
      {
        label: 'Yodo',
        amount: '150 mcg',
        dailyValue: '100 %',
      },
      {
        label: 'Magnesio',
        amount: '105 mg',
        dailyValue: '25 %',
      },
      {
        label: 'Zinc',
        amount: '22 mg',
        dailyValue: '200 %',
      },
      {
        label: 'Selenio',
        amount: '55 mcg',
        dailyValue: '100 %',
      },
      {
        label: 'Cobre',
        amount: '0.5 mg',
        dailyValue: '56 %',
      },
      {
        label: 'Manganeso',
        amount: '2.3 mg',
        dailyValue: '100 %',
      },
      {
        label: 'Cromo',
        amount: '52 mcg',
        dailyValue: '149 %',
      },
      {
        label: 'Molibdeno',
        amount: '50 mcg',
        dailyValue: '111 %',
      },
      {
        label: 'Cloruro',
        amount: '72 mg',
        dailyValue: '3 %',
      },
      {
        label: 'Sodio',
        amount: '10 mg',
        dailyValue: '<1 %',
      },
      {
        label: 'Potasio',
        amount: '80 mg',
        dailyValue: '2 %',
      },
      {
        label: 'Arándano rojo en polvo (fruto)',
        amount: '50 mg',
      },
      {
        label: 'Boro',
        amount: '3 mg',
      },
      {
        label: 'Luteína (de flor de caléndula)',
        amount: '1 mg',
      },
    ],
    images: ['/productos/members-mark-multivitaminico-mujer-50.webp'],
    sizes: ['275 tabletas'],
    prices: [133900],
  },
  {
    slug: 'members-mark-vitamina-d3-5000ui',
    name: "Member's Mark vitamina D3 125 mcg (5000 UI) en cápsulas blandas",
    brand: "Member's Mark",
    categorySlug: 'vitaminas',
    goalSlugs: ['defensas'],
    description:
      'La vitamina D3 es un nutriente esencial que apoya un sistema inmune saludable y la absorción del calcio, y junto con el calcio apoya huesos y dientes sanos. Aunque el cuerpo la produce con el sol, muchas personas no reciben suficiente exposición. Cápsula de alta potencia, verificada por USP. 400 cápsulas: algo más de 13 meses.',
    benefits: [
      '125 mcg (5000 UI) de vitamina D3 por cápsula',
      'Apoya la salud inmune, ósea y muscular',
      'Verificada por USP',
      'Sin sabores artificiales, colorantes sintéticos, azúcar, soya, gluten ni lácteos',
    ],
    usage:
      'Adultos: tomar 1 cápsula blanda al día, preferiblemente con una comida. Hable con su profesional de la salud sobre los suplementos y medicamentos que toma.',
    ingredients: 'Aceite de cártamo, gelatina, glicerina, agua purificada USP, colecalciferol.',
    warnings:
      'Mantener fuera del alcance de los niños. Producto de dosis alta para personas con deficiencia de vitamina D según su médico. No lo tome si está embarazada o lactando, o tiene enfermedad renal, hipercalcemia, cáncer, sarcoidosis u otros trastornos granulomatosos, salvo indicación médica. Suspenda y consulte si hay reacciones adversas.',
    servingSize: '1 cápsula blanda',
    nutrition: [
      {
        label: 'Vitamina D3 (colecalciferol)',
        amount: '125 mcg (5000 UI)',
      },
    ],
    images: ['/productos/members-mark-vitamina-d3-5000ui.webp'],
    sizes: ['400 cápsulas blandas'],
    prices: [99900],
  },
  {
    slug: 'members-mark-vitamina-b12-5000mcg',
    name: "Member's Mark vitamina B12 5000 mcg en tabletas de disolución rápida",
    brand: "Member's Mark",
    categorySlug: 'vitaminas',
    goalSlugs: ['energia'],
    description:
      'Tabletas sublinguales de vitamina B12 que apoyan la energía y la salud del corazón y del sistema nervioso. Usan metilcobalamina, la forma metabólicamente activa de la B12, de mejor absorción que otras formas. Sabor a cereza.',
    benefits: [
      '5000 mcg de B12 por tableta',
      'Metilcobalamina, la forma activa',
      'Apoya la energía y el sistema nervioso',
      'Sabor a cereza',
    ],
    usage: 'Adultos: disolver 1 tableta al día debajo de la lengua durante 30 segundos y luego tragar.',
    ingredients:
      'Manitol, celulosa microcristalina, crospovidona, ácido esteárico, estearato de magnesio, metilcobalamina, sabor natural a cereza, raíz de remolacha roja (color), sílice, sucralosa.',
    warnings:
      'Mantener fuera del alcance de los niños. Mujeres embarazadas o lactantes, personas que toman medicamentos o que tienen alguna condición de salud deben consultar a su médico antes de usarlo.',
    servingSize: '1 tableta',
    nutrition: [
      {
        label: 'Vitamina B12 (metilcobalamina)',
        amount: '5000 mcg',
      },
    ],
    images: ['/productos/members-mark-vitamina-b12-5000mcg.webp'],
    sizes: ['300 tabletas'],
    prices: [146900],
  },
  {
    slug: 'members-mark-vitamina-k2-d3',
    name: "Member's Mark vitamina K2 + D3 en cápsulas blandas",
    brand: "Member's Mark",
    categorySlug: 'vitaminas',
    goalSlugs: ['defensas'],
    description:
      'Vitaminas esenciales que apoyan la salud del corazón, los músculos, los huesos y el sistema inmune. Cada cápsula diaria aporta 180 mcg de vitamina K2 y 125 mcg (5000 UI) de vitamina D3. Sin gluten, colorantes sintéticos, sabores artificiales, azúcar ni lactosa.',
    benefits: [
      '180 mcg de K2 (MK-7) y 5000 UI de D3',
      'Apoya corazón, músculos, huesos e inmunidad',
      'Una cápsula al día',
      'Hecho en EE. UU.',
    ],
    usage: 'Adultos: tomar 1 cápsula blanda al día con comida.',
    ingredients:
      'Aceite de girasol, gelatina, glicerina, agua purificada, triglicéridos de cadena media, extracto de semilla de achiote (color), colecalciferol, menaquinona-7.',
    warnings:
      'Mantener fuera del alcance de los niños. Mujeres embarazadas o lactantes, personas que toman medicamentos como anticoagulantes orales (derivados de la cumarina) o que tienen alguna condición de salud deben consultar a su médico antes de usarlo.',
    servingSize: '1 cápsula blanda',
    nutrition: [
      {
        label: 'Vitamina D3 (colecalciferol)',
        amount: '125 mcg (5000 UI)',
      },
      {
        label: 'Vitamina K2 (menaquinona-7)',
        amount: '180 mcg',
      },
    ],
    images: ['/productos/members-mark-vitamina-k2-d3.webp'],
    sizes: ['150 cápsulas blandas'],
    prices: [135900],
  },
  {
    slug: 'members-mark-vitamina-c-bioflavonoides',
    name: "Member's Mark vitamina C 1000 mg con bioflavonoides cítricos y escaramujo",
    brand: "Member's Mark",
    categorySlug: 'vitaminas',
    goalSlugs: ['defensas', 'piel-y-cabello'],
    description:
      'Vitamina C 1000 mg combinada con bioflavonoides cítricos y escaramujo (rosa mosqueta) para apoyar la salud inmune y aportar antioxidantes. La vitamina C ayuda a proteger las células del cuerpo. Tableta fácil de tragar.',
    benefits: [
      '1000 mg de vitamina C por tableta',
      'Con bioflavonoides cítricos (hesperidina y rutina)',
      'Con escaramujo',
      'Apoya el sistema inmune y aporta antioxidantes',
    ],
    usage: 'Solo adultos: tomar 1 tableta al día con comida.',
    ingredients:
      'Vitamina C (ácido ascórbico) 1000 mg, complejo de bioflavonoides cítricos (con hesperidina y rutina) 100 mg, escaramujo en polvo 4 mg. Otros ingredientes: ácido esteárico, croscarmelosa sódica, estearato de magnesio, dióxido de silicio, recubrimiento (hipromelosa, glicerina).',
    warnings:
      'Mujeres embarazadas o lactantes, personas que toman medicamentos o que tienen alguna condición de salud deben consultar a su médico antes de usarlo. Mantener fuera del alcance de los niños.',
    servingSize: '1 tableta',
    nutrition: [
      {
        label: 'Vitamina C (ácido ascórbico)',
        amount: '1000 mg',
      },
      {
        label: 'Complejo de bioflavonoides cítricos',
        amount: '100 mg',
      },
      {
        label: 'Escaramujo en polvo (fruto)',
        amount: '4 mg',
      },
    ],
    images: ['/productos/members-mark-vitamina-c-bioflavonoides.webp'],
    sizes: ['500 tabletas'],
    prices: [120900],
  },
  {
    slug: 'members-mark-complejo-b',
    name: "Member's Mark complejo B avanzado en tabletas",
    brand: "Member's Mark",
    categorySlug: 'vitaminas',
    goalSlugs: ['energia'],
    description:
      'Fórmula con colina, inositol y una mezcla de alta potencia de vitaminas B (B1, B2, B3, B5, B6, B7, B9 y B12) para apoyar la producción de energía celular. Puede ayudar a reducir la fatiga y apoya el sistema inmune, el sistema nervioso y la salud del corazón.',
    benefits: [
      '8 vitaminas B de alta potencia',
      'Con colina e inositol',
      'Puede ayudar a reducir la fatiga',
      'Apoya la claridad mental y la concentración',
      'Una tableta al día',
    ],
    usage: 'Adultos: tomar 1 tableta al día con comida.',
    ingredients:
      'Celulosa microcristalina, fosfato dicálcico, mononitrato de tiamina, D-pantotenato de calcio, inositol, niacinamida, bitartrato de colina, riboflavina, hidroxipropilcelulosa, croscarmelosa sódica, clorhidrato de piridoxina. Contiene menos del 2 % de: biotina, ácido fólico, hidroxipropilmetilcelulosa, estearato de magnesio, metilcobalamina, polietilenglicol, sílice, ácido esteárico.',
    warnings:
      'Mantener fuera del alcance de los niños. Mujeres embarazadas o lactantes, personas que toman medicamentos o que tienen alguna condición de salud deben consultar a su médico antes de usarlo.',
    servingSize: '1 tableta',
    nutrition: [
      {
        label: 'Tiamina (B1)',
        amount: '50 mg',
        dailyValue: '4167 %',
      },
      {
        label: 'Riboflavina (B2)',
        amount: '20 mg',
        dailyValue: '1538 %',
      },
      {
        label: 'Niacina (B3)',
        amount: '25 mg',
        dailyValue: '156 %',
      },
      {
        label: 'Vitamina B6',
        amount: '10 mg',
        dailyValue: '588 %',
      },
      {
        label: 'Folato',
        amount: '667 mcg DFE (400 mcg de ácido fólico)',
        dailyValue: '167 %',
      },
      {
        label: 'Vitamina B12',
        amount: '400 mcg',
        dailyValue: '16 667 %',
      },
      {
        label: 'Biotina',
        amount: '400 mcg',
        dailyValue: '1333 %',
      },
      {
        label: 'Ácido pantoténico (B5)',
        amount: '50 mg',
        dailyValue: '1000 %',
      },
      {
        label: 'Colina',
        amount: '19 mg',
        dailyValue: '3 %',
      },
      {
        label: 'Calcio',
        amount: '36 mg',
        dailyValue: '3 %',
      },
      {
        label: 'Inositol',
        amount: '25 mg',
      },
    ],
    images: ['/productos/members-mark-complejo-b.webp'],
    sizes: ['300 tabletas'],
    prices: [109900],
  },
  {
    slug: 'members-mark-multivitaminico-ninos-gomitas',
    name: "Member's Mark multivitamínico para niños en gomitas",
    brand: "Member's Mark",
    categorySlug: 'vitaminas',
    goalSlugs: ['defensas'],
    description:
      'Fórmula multivitamínica completa con 11 vitaminas y minerales esenciales para apoyar la salud inmune de los niños, en divertidas gomitas con forma de osito. Sabores a cereza, naranja y fresa. Sin colorantes sintéticos ni jarabe de maíz de alta fructosa.',
    benefits: [
      '11 vitaminas y minerales esenciales',
      'Con vitaminas A, C, D y E',
      'Gomitas con forma de osito, sabores cereza, naranja y fresa',
      'Sin colorantes sintéticos, gluten, soya, lácteos ni huevo',
    ],
    usage:
      'Adultos y niños de 4 años o más: masticar 2 gomitas al día. Niños de 2 a 3 años: masticar 1 gomita al día.',
    ingredients:
      'Jarabe de glucosa, azúcar, agua, gelatina, maltodextrina, sabor natural, ácido cítrico, pectina (de frutas), concentrado de jugo de naranja, colorantes (de frutas y verduras), aceite vegetal (coco, canola) y cera de carnauba.',
    warnings:
      'Mantener fuera del alcance de los niños. No apto para menores de 2 años por riesgo de atragantamiento. Guardar en lugar fresco y seco, bien cerrado; evitar el calor excesivo o la congelación.',
    servingSize: '2 gomitas (4 años o más); 1 gomita (2 a 3 años)',
    nutrition: [
      {
        label: 'Calorías',
        amount: '15',
      },
      {
        label: 'Carbohidratos totales',
        amount: '3 g',
        dailyValue: '1 %',
      },
      {
        label: 'Azúcares totales',
        amount: '2 g',
        indent: true,
      },
      {
        label: 'Incluye azúcares añadidos',
        amount: '2 g',
        dailyValue: '4 %',
        indent: true,
      },
      {
        label: 'Vitamina A',
        amount: '450 mcg RAE',
        dailyValue: '50 %',
      },
      {
        label: 'Vitamina C',
        amount: '20 mg',
        dailyValue: '22 %',
      },
      {
        label: 'Vitamina D3',
        amount: '20 mcg (800 UI)',
        dailyValue: '100 %',
      },
      {
        label: 'Vitamina E',
        amount: '12 mg',
        dailyValue: '80 %',
      },
      {
        label: 'Vitamina B6',
        amount: '1.8 mg',
        dailyValue: '106 %',
      },
      {
        label: 'Folato',
        amount: '200 mcg DFE (118 mcg de ácido fólico)',
        dailyValue: '50 %',
      },
      {
        label: 'Vitamina B12',
        amount: '2.4 mcg',
        dailyValue: '100 %',
      },
      {
        label: 'Biotina',
        amount: '16 mcg',
        dailyValue: '53 %',
      },
      {
        label: 'Ácido pantoténico',
        amount: '3 mg',
        dailyValue: '60 %',
      },
      {
        label: 'Yodo',
        amount: '42 mcg',
        dailyValue: '28 %',
      },
      {
        label: 'Zinc (gluconato de zinc)',
        amount: '2.8 mg',
        dailyValue: '25 %',
      },
      {
        label: 'Inositol',
        amount: '40 mcg',
      },
      {
        label: 'Luteína (de caléndula)',
        amount: '100 mcg',
      },
    ],
    images: ['/productos/members-mark-multivitaminico-ninos-gomitas.webp'],
    sizes: ['300 gomitas'],
    prices: [129900],
  },
  {
    slug: 'members-mark-calcio-d3',
    name: "Member's Mark calcio con vitamina D3 en tabletas",
    brand: "Member's Mark",
    categorySlug: 'vitaminas',
    goalSlugs: ['rendimiento-deportivo'],
    description:
      'Calcio y vitamina D3 trabajan juntos para la salud ósea. Al día aporta 1200 mg de calcio y 40 mcg (1600 UI) de vitamina D3. Un consumo adecuado de calcio durante la vida, con una dieta sana y actividad física, puede reducir el riesgo de osteoporosis.',
    benefits: [
      '1200 mg de calcio y 1600 UI de D3 al día',
      'Apoya la salud de los huesos',
      'La vitamina D3 ayuda a absorber el calcio',
      '600 tabletas',
    ],
    usage: 'Adultos: tomar 1 tableta dos veces al día con comida. No formulado para niños.',
    ingredients:
      'Carbonato de calcio, maltodextrina, cera de carnauba, colecalciferol, croscarmelosa sódica, hidroxipropilmetilcelulosa, estearato de magnesio, polisorbato 80, dióxido de titanio (color), citrato de trietilo.',
    warnings:
      'Mantener fuera del alcance de los niños. Mujeres embarazadas o lactantes, personas que toman medicamentos o que tienen alguna condición de salud deben consultar a su médico antes de usarlo.',
    servingSize: '1 tableta, dos veces al día',
    nutrition: [
      {
        label: 'Calcio (carbonato de calcio), total diario',
        amount: '1200 mg',
      },
      {
        label: 'Vitamina D3, total diario',
        amount: '40 mcg (1600 UI)',
      },
    ],
    images: ['/productos/members-mark-calcio-d3.webp'],
    sizes: ['600 tabletas'],
    prices: [116900],
  },
  {
    slug: 'olly-sleep-gomitas',
    name: 'OLLY Sleep: gomitas para dormir sabor mora',
    brand: 'OLLY',
    categorySlug: 'suplementos',
    goalSlugs: ['descanso'],
    description:
      'Gomitas para la hora de dormir que ayudan a calmar la mente, relajar los sentidos y conciliar el sueño. Combinan melatonina, que promueve un ciclo de sueño saludable, con L-teanina, un aminoácido que favorece la relajación, y extractos botánicos de manzanilla, pasiflora y toronjil. Sabor a mora con un toque de menta.',
    benefits: [
      'Ayuda a dormirse y a permanecer dormido',
      'L-teanina para favorecer la calma',
      'Extractos de manzanilla, pasiflora y toronjil',
      'Certificado por NSF',
    ],
    usage: 'Adultos: tomar 2 gomitas 30 minutos antes de acostarse. Masticar bien antes de tragar.',
    ingredients:
      'Jarabe de glucosa, azúcar, agua, gelatina, pectina, ácido cítrico, colorante (de jugos de zanahoria y arándano), sabores naturales, citrato de sodio, aceite vegetal (coco) y cera de carnauba (para que no se peguen).',
    warnings:
      'Contiene melatonina: no conduzca ni opere maquinaria después de tomarlo. Si está embarazada, lactando, toma medicamentos o tiene alguna condición médica, consulte a su médico. Mantener fuera del alcance de los niños.',
    servingSize: '2 gomitas',
    nutrition: [
      {
        label: 'Calorías',
        amount: '10',
      },
      {
        label: 'Carbohidratos totales',
        amount: '3 g',
        dailyValue: '1 %',
      },
      {
        label: 'Azúcares totales',
        amount: '2 g',
        indent: true,
      },
      {
        label: 'Incluye azúcares añadidos',
        amount: '2 g',
        dailyValue: '4 %',
        indent: true,
      },
      {
        label: 'Proteína',
        amount: '<1 g',
      },
      {
        label: 'Sodio',
        amount: '5 mg',
        dailyValue: '<1 %',
      },
      {
        label: 'Melatonina',
        amount: '3 mg',
      },
      {
        label: 'L-teanina',
        amount: '50 mg',
      },
      {
        label: 'Extracto de manzanilla (flor)',
        amount: '17 mg',
      },
      {
        label: 'Extracto de pasiflora (partes aéreas)',
        amount: '17 mg',
      },
      {
        label: 'Extracto de toronjil (partes aéreas)',
        amount: '16 mg',
      },
    ],
    images: ['/productos/olly-sleep-gomitas.webp'],
    sizes: ['50 gomitas (25 porciones)', '70 gomitas (35 porciones)'],
    prices: [109900, 139900],
  },
  {
    slug: 'olly-multivitaminico-mujer',
    name: "OLLY Women's Multi: multivitamínico para mujer en gomitas",
    brand: 'OLLY',
    categorySlug: 'vitaminas',
    goalSlugs: ['energia', 'defensas', 'piel-y-cabello'],
    description:
      'Multivitamínico para la mujer activa, con nutrientes esenciales para cubrir los vacíos cuando la alimentación no es perfecta. Vitaminas B para la energía celular, vitaminas C y D con zinc para el sistema inmune y biotina para cabello, piel y uñas. Sabor a frutos rojos.',
    benefits: [
      'Vitaminas B para la producción de energía celular',
      'Vitaminas C y D y zinc para el sistema inmune',
      'Biotina para cabello, piel y uñas',
      'Certificado por NSF',
    ],
    usage: 'Tomar 2 gomitas al día. Masticar bien antes de tragar.',
    ingredients:
      'Jarabe de glucosa, azúcar, agua, gelatina, pectina, ácido cítrico, ácido láctico, colorante (de jugos de zanahoria, grosella negra y arándano), sabores naturales, citrato de sodio, aceite vegetal (coco) y cera de carnauba.',
    warnings:
      'Si está embarazada, lactando, toma medicamentos o tiene alguna condición médica, consulte a su médico. Mantener fuera del alcance de los niños.',
    servingSize: '2 gomitas',
    nutrition: [
      {
        label: 'Calorías',
        amount: '15',
      },
      {
        label: 'Carbohidratos totales',
        amount: '3 g',
        dailyValue: '1 %',
      },
      {
        label: 'Azúcares totales',
        amount: '2 g',
        indent: true,
      },
      {
        label: 'Incluye azúcares añadidos',
        amount: '2 g',
        dailyValue: '4 %',
        indent: true,
      },
      {
        label: 'Proteína',
        amount: '<1 g',
      },
      {
        label: 'Vitamina A (palmitato de retinilo)',
        amount: '450 mcg',
        dailyValue: '50 %',
      },
      {
        label: 'Vitamina C (ácido ascórbico)',
        amount: '45 mg',
        dailyValue: '50 %',
      },
      {
        label: 'Vitamina D (colecalciferol)',
        amount: '20 mcg (800 UI)',
        dailyValue: '100 %',
      },
      {
        label: 'Vitamina E',
        amount: '15 mg',
        dailyValue: '100 %',
      },
      {
        label: 'Niacina',
        amount: '8 mg',
        dailyValue: '50 %',
      },
      {
        label: 'Vitamina B6',
        amount: '1.7 mg',
        dailyValue: '100 %',
      },
      {
        label: 'Folato',
        amount: '400 mcg DFE (240 mcg de ácido fólico)',
        dailyValue: '100 %',
      },
      {
        label: 'Vitamina B12',
        amount: '6 mcg',
        dailyValue: '250 %',
      },
      {
        label: 'Biotina',
        amount: '150 mcg',
        dailyValue: '500 %',
      },
      {
        label: 'Yodo',
        amount: '150 mcg',
        dailyValue: '100 %',
      },
      {
        label: 'Zinc (citrato de zinc)',
        amount: '2.5 mg',
        dailyValue: '23 %',
      },
      {
        label: 'Selenio',
        amount: '14 mcg',
        dailyValue: '25 %',
      },
      {
        label: 'Cromo',
        amount: '17.5 mcg',
        dailyValue: '50 %',
      },
      {
        label: 'Sodio',
        amount: '10 mg',
        dailyValue: '<1 %',
      },
      {
        label: 'Boro (citrato de boro)',
        amount: '500 mcg',
      },
    ],
    images: ['/productos/olly-multivitaminico-mujer.webp'],
    sizes: ['90 gomitas (45 porciones)', '130 gomitas (65 porciones)'],
    prices: [86900, 154900],
  },
  {
    slug: 'olly-probiotico-prebiotico',
    name: 'OLLY Probiótico + Prebiótico en gomitas sabor durazno',
    brand: 'OLLY',
    categorySlug: 'suplementos',
    goalSlugs: ['defensas'],
    description:
      'Gomita que combina probióticos vivos (Bacillus coagulans, que resisten condiciones difíciles y llegan vivos al intestino) con prebiótico FOS, que alimenta a las bacterias buenas, para mantener la microbiota intestinal en equilibrio. Sabor a durazno.',
    benefits: [
      '500 millones de UFC de Bacillus coagulans (LactoSpore®)',
      '1.1 g de mezcla prebiótica (FOS e inulina)',
      'Una gomita al día, sin agua ni comida',
      'Certificado por NSF',
    ],
    usage: 'Masticar 1 gomita al día. No necesita agua ni comida.',
    ingredients:
      'Agua, azúcar, xilitol, gelatina, pectina, ácido láctico, citrato de sodio, sabor natural, ácido cítrico, ácido tartárico, jugo de verduras y pimentón (color).',
    warnings:
      'Si está embarazada, lactando, toma medicamentos o tiene alguna condición médica, consulte a su médico. Mantener fuera del alcance de los niños.',
    servingSize: '1 gomita',
    nutrition: [
      {
        label: 'Calorías',
        amount: '5',
      },
      {
        label: 'Carbohidratos totales',
        amount: '2 g',
        dailyValue: '<1 %',
      },
      {
        label: 'Fibra dietaria',
        amount: '1 g',
        dailyValue: '4 %',
        indent: true,
      },
      {
        label: 'Azúcares totales',
        amount: '<1 g',
        indent: true,
      },
      {
        label: 'Incluye azúcares añadidos',
        amount: '<1 g',
        dailyValue: '<1 %',
        indent: true,
      },
      {
        label: 'Sodio',
        amount: '5 mg',
        dailyValue: '<1 %',
      },
      {
        label: 'Probiótico: LactoSpore® Bacillus coagulans MTCC 5856',
        amount: '500 millones de UFC (33 mg)',
      },
      {
        label: 'Mezcla prebiótica: FOS e inulina',
        amount: '1.1 g',
      },
    ],
    images: ['/productos/olly-probiotico-prebiotico.webp'],
    sizes: ['30 gomitas', '60 gomitas'],
    prices: [128900, 160900],
  },
  {
    slug: 'olly-undeniable-beauty',
    name: 'OLLY Undeniable Beauty: gomitas para cabello, piel y uñas',
    brand: 'OLLY',
    categorySlug: 'vitaminas',
    goalSlugs: ['piel-y-cabello'],
    description:
      'Gomitas con biotina, vitaminas C y E y queratina para apoyar lo que el cuerpo necesita para un cabello, piel y uñas sanos. La biotina ayuda a metabolizar grasas y proteínas, la vitamina C es clave para producir colágeno y la queratina es una proteína estructural del cabello. Sabor a toronja.',
    benefits: [
      '2500 mcg de biotina',
      'Vitamina C para la producción de colágeno',
      'Con queratina',
      'Certificado por NSF',
    ],
    usage: 'Masticar 2 gomitas al día. No necesita agua ni comida.',
    ingredients:
      'Jarabe de glucosa, azúcar, agua, gelatina, pectina, ácido cítrico, jugo de frutas y verduras (color), citrato de sodio, sabores naturales, aceite vegetal (coco) y cera de carnauba.',
    warnings:
      'La biotina puede alterar algunos exámenes de laboratorio: avise a su médico. Si está embarazada, lactando, toma medicamentos o tiene alguna condición médica, consulte a su médico. Mantener fuera del alcance de los niños.',
    servingSize: '2 gomitas',
    nutrition: [
      {
        label: 'Calorías',
        amount: '15',
      },
      {
        label: 'Carbohidratos totales',
        amount: '4 g',
        dailyValue: '2 %',
      },
      {
        label: 'Azúcares totales',
        amount: '2 g',
        indent: true,
      },
      {
        label: 'Incluye azúcares añadidos',
        amount: '2 g',
        dailyValue: '4 %',
        indent: true,
      },
      {
        label: 'Vitamina C (ácido ascórbico)',
        amount: '15 mg',
        dailyValue: '17 %',
      },
      {
        label: 'Vitamina E',
        amount: '7.5 mg',
        dailyValue: '50 %',
      },
      {
        label: 'Biotina',
        amount: '2500 mcg',
        dailyValue: '8333 %',
      },
      {
        label: 'Sodio',
        amount: '10 mg',
        dailyValue: '<1 %',
      },
      {
        label: 'Queratina (solubilizada)',
        amount: '50 mg',
      },
    ],
    images: ['/productos/olly-undeniable-beauty.webp'],
    sizes: ['60 gomitas (30 porciones)'],
    prices: [94900],
  },
  {
    slug: 'olly-hello-happy',
    name: 'OLLY Hello Happy: gusanitos de gomita con azafrán y vitamina D',
    brand: 'OLLY',
    categorySlug: 'suplementos',
    goalSlugs: ['descanso', 'energia'],
    description:
      'Gomitas en forma de gusano para sentirse de buen ánimo. Combinan extracto de azafrán, apreciado por sus propiedades para equilibrar el estado de ánimo y apoyar la serotonina, con vitamina D, que tiene beneficios para el ánimo y la salud cerebral. Sabor tropical a piña y naranja.',
    benefits: [
      '30 mg de extracto de azafrán',
      '2000 UI de vitamina D',
      'Apoya un estado de ánimo equilibrado',
      'Certificado por NSF',
    ],
    usage: 'Adultos: tomar 2 gomitas al día. Masticar bien antes de tragar.',
    ingredients:
      'Jarabe de glucosa, azúcar, agua, gelatina, concentrado de jugo de naranja, ácido láctico, ácido cítrico, sabores naturales, pectina, jugo de frutas y verduras (color).',
    warnings:
      'Si está embarazada, lactando, toma medicamentos (en especial para el ánimo) o tiene alguna condición médica, consulte a su médico. Mantener fuera del alcance de los niños.',
    servingSize: '2 gomitas',
    nutrition: [
      {
        label: 'Calorías',
        amount: '20',
      },
      {
        label: 'Carbohidratos totales',
        amount: '4 g',
        dailyValue: '1 %',
      },
      {
        label: 'Azúcares totales',
        amount: '3 g',
        indent: true,
      },
      {
        label: 'Incluye azúcares añadidos',
        amount: '3 g',
        dailyValue: '6 %',
        indent: true,
      },
      {
        label: 'Vitamina D (colecalciferol)',
        amount: '50 mcg (2000 UI)',
        dailyValue: '250 %',
      },
      {
        label: 'Extracto de azafrán (flor)',
        amount: '30 mg',
      },
    ],
    images: ['/productos/olly-hello-happy.webp'],
    sizes: ['60 gomitas (30 porciones)'],
    prices: [124900],
  },
  {
    slug: 'goli-ashwagandha-gomitas',
    name: 'Goli Ashwagandha en gomitas',
    brand: 'Goli',
    categorySlug: 'suplementos',
    goalSlugs: ['descanso'],
    description:
      'La primera gomita de ashwagandha vegana, sin gelatina y sin gluten. Formulada con ashwagandha KSM-66®, de alta biodisponibilidad, y vitamina D, para ayudar a relajarse, recuperarse y desconectarse del estrés.',
    benefits: [
      'Con ashwagandha KSM-66®',
      'Con vitamina D',
      'Veganas, sin gelatina y sin gluten',
      'Sin colorantes sintéticos',
    ],
    usage: '2 gomitas, dos veces al día.',
    ingredients:
      'Extracto de raíz de ashwagandha KSM-66®, vitamina D2 (ergocalciferol), jarabe de tapioca, azúcar de caña, agua, pectina, sabores naturales, ácido málico, ácido cítrico, citrato de sodio, jugo de frutas y verduras (color), lecitina de girasol. No contiene levadura, trigo, leche, huevo, gluten, soya, gelatina, maní, mariscos ni colorantes sintéticos.',
    warnings: 'Consulte a su profesional de la salud si toma medicamentos o tiene alguna condición médica.',
    servingSize: '2 gomitas',
    images: ['/productos/goli-ashwagandha-gomitas.webp'],
    sizes: ['60 gomitas'],
    prices: [109900],
  },
  {
    slug: 'goli-vinagre-manzana-gomitas',
    name: 'Goli vinagre de manzana en gomitas',
    brand: 'Goli',
    categorySlug: 'suplementos',
    goalSlugs: ['control-de-peso', 'energia'],
    description:
      'Las primeras gomitas de vinagre de manzana del mundo, con fórmula patentada que incluye vitaminas B9 y B12 para la salud general. Hechas con vinagre de manzana crudo sin filtrar, remolacha y granada. Veganas, sin gluten y sin OGM. "Sabe a manzana, no a vinagre".',
    benefits: [
      '500 mg de vinagre de manzana por gomita',
      'Vitamina B12 para metabolizar los nutrientes y producir energía',
      'Con remolacha y granada',
      'Veganas (pectina), sin gluten, sin OGM',
    ],
    usage: '1 a 2 gomitas, 3 veces al día.',
    ingredients:
      'Vinagre de manzana en polvo, remolacha, granada, vitamina B12, jarabe de tapioca, agua, azúcar de caña, pectina, citrato de sodio, ácido cítrico, ácido málico, sabores naturales de manzana, jugo de frutas y verduras (color).',
    warnings: 'Consulte a su profesional de la salud si toma medicamentos o tiene alguna condición médica.',
    servingSize: '1 gomita',
    nutrition: [
      {
        label: 'Carbohidratos totales',
        amount: '3.5 g',
      },
      {
        label: 'Azúcares totales',
        amount: '2 g',
        indent: true,
      },
      {
        label: 'Vinagre de manzana',
        amount: '500 mg',
      },
      {
        label: 'Remolacha',
        amount: '40 mcg',
      },
      {
        label: 'Granada',
        amount: '40 mcg',
      },
      {
        label: 'Vitamina B12',
        amount: '1.2 mcg',
        dailyValue: '50 %',
      },
    ],
    images: ['/productos/goli-vinagre-manzana-gomitas.webp'],
    sizes: ['60 gomitas'],
    prices: [109900],
  },
  {
    slug: 'goli-sleep-gomitas',
    name: 'Goli Dreamy Sleep: gomitas para dormir',
    brand: 'Goli',
    categorySlug: 'suplementos',
    goalSlugs: ['descanso'],
    description:
      'Gomitas con toronjil, magnesio y vitamina D, formuladas con la dosis justa de melatonina para ayudar a dormirse, permanecer dormido y despertar descansado. El toronjil se ha usado por siglos para calmar la mente y el magnesio apoya la función muscular y nerviosa.',
    benefits: [
      'Melatonina para dormirse más rápido y despertar descansado',
      'Toronjil para relajar y calmar la mente',
      'Magnesio para la función muscular y nerviosa',
      'Con manzanilla, pasiflora y cereza ácida',
    ],
    usage: 'Tomar 2 gomitas al acostarse. No apto para niños.',
    ingredients:
      'Azúcar de caña, jarabe de tapioca, agua, pectina, sabor natural, ácido cítrico, citrato de sodio, ácido málico, jugo de frutas y verduras (color).',
    warnings:
      'No apto para niños. No conduzca ni opere maquinaria después de tomarlo. Consulte a su profesional de la salud si toma medicamentos o tiene alguna condición médica.',
    servingSize: '2 gomitas (valores por gomita)',
    nutrition: [
      {
        label: 'Calorías (por gomita)',
        amount: '12.5',
      },
      {
        label: 'Carbohidratos totales',
        amount: '3 g',
      },
      {
        label: 'Azúcares totales',
        amount: '2 g',
        indent: true,
      },
      {
        label: 'Vitamina D (ergocalciferol)',
        amount: '2.5 mcg',
      },
      {
        label: 'Magnesio (citrato de magnesio)',
        amount: '25 mg',
      },
      {
        label: 'Sodio',
        amount: '7.5 mg',
      },
      {
        label: 'Extracto de toronjil (Melissa officinalis)',
        amount: '45 mg',
      },
      {
        label: 'Mezcla herbal: cereza ácida, manzanilla, pasiflora',
        amount: '20 mg',
      },
      {
        label: 'Melatonina',
        amount: '2.5 mg',
      },
    ],
    images: ['/productos/goli-sleep-gomitas.webp'],
    sizes: ['60 gomitas'],
    prices: [109900],
  },
  {
    slug: 'goli-immune-gomitas',
    name: 'Goli Triple Action Immune: gomitas para las defensas',
    brand: 'Goli',
    categorySlug: 'suplementos',
    goalSlugs: ['defensas'],
    description:
      'Apoyo inmune de triple acción con vitaminas C y D y zinc, más extracto de saúco y una mezcla botánica de cúrcuma, jengibre y equinácea. La vitamina C además es un potente antioxidante.',
    benefits: [
      'Vitaminas C y D y zinc para el sistema inmune',
      'Extracto de saúco negro',
      'Mezcla botánica de cúrcuma, jengibre y equinácea',
      'Beneficio antioxidante',
    ],
    usage: 'Tomar 2 gomitas, una vez al día.',
    ingredients:
      'Jarabe de tapioca, azúcar de caña, agua, pectina, sabores naturales, citrato de sodio, ácido málico, ácido cítrico.',
    warnings: 'Consulte a su profesional de la salud si toma medicamentos o tiene alguna condición médica.',
    servingSize: '2 gomitas (valores por gomita)',
    nutrition: [
      {
        label: 'Calorías (por gomita)',
        amount: '12.5',
      },
      {
        label: 'Carbohidratos totales',
        amount: '3 g',
      },
      {
        label: 'Azúcares totales',
        amount: '2.5 g',
        indent: true,
      },
      {
        label: 'Vitamina C (ácido ascórbico)',
        amount: '60 mg',
      },
      {
        label: 'Vitamina D (ergocalciferol)',
        amount: '10 mcg',
      },
      {
        label: 'Zinc (citrato de zinc)',
        amount: '3.75 mg',
      },
      {
        label: 'Sodio',
        amount: '7.5 mg',
      },
      {
        label: 'Extracto de saúco negro (fruto)',
        amount: '35 mg',
      },
      {
        label: 'Mezcla botánica: cúrcuma, jengibre, equinácea',
        amount: '15 mg',
      },
    ],
    images: ['/productos/goli-immune-gomitas.webp'],
    sizes: ['60 gomitas'],
    prices: [100900],
  },
  {
    slug: 'vitafusion-multivites-gomitas',
    name: 'Vitafusion MultiVites: multivitamínico en gomitas',
    brand: 'Vitafusion',
    categorySlug: 'vitaminas',
    goalSlugs: ['energia', 'defensas'],
    description:
      'Multivitamínico diario en gomitas con vitaminas, minerales y sabores frutales. Cada porción de dos gomitas aporta tanta vitamina A como una taza de brócoli, tanta vitamina C como una mandarina y tanta vitamina D como 140 g de salmón. Incluye vitaminas A, C, D3, E y del complejo B.',
    benefits: [
      'Vitaminas A, C, D3, E y complejo B',
      'Apoyo nutricional diario',
      'Sabores frutales',
      'Dos gomitas al día',
    ],
    usage: 'Adultos: masticar 2 gomitas al día.',
    ingredients:
      'Jarabe de glucosa, azúcar, agua, gelatina; menos del 2 % de: mezcla de aceites (coco y/o palma) con cera de abeja y/o carnauba, ácido cítrico, colorantes (extracto de achiote, concentrados de arándano y zanahoria), ácido láctico, saborizantes y pectina. Contiene: frutos secos (coco). Procesado en una planta que maneja huevo, pescado, mariscos, soya y frutos secos.',
    warnings:
      'Si está embarazada, lactando, toma medicamentos o tiene alguna condición médica, consulte a su médico. Mantener fuera del alcance de los niños.',
    servingSize: '2 gomitas',
    nutrition: [
      {
        label: 'Calorías',
        amount: '15',
      },
      {
        label: 'Carbohidratos totales',
        amount: '4 g',
        dailyValue: '1 %',
      },
      {
        label: 'Azúcares totales',
        amount: '3 g',
        indent: true,
      },
      {
        label: 'Incluye azúcares añadidos',
        amount: '3 g',
        dailyValue: '6 %',
        indent: true,
      },
      {
        label: 'Vitamina A (palmitato de retinilo)',
        amount: '450 mcg RAE',
        dailyValue: '50 %',
      },
      {
        label: 'Vitamina C',
        amount: '36 mg',
        dailyValue: '40 %',
      },
      {
        label: 'Vitamina D (colecalciferol)',
        amount: '25 mcg (1000 UI)',
        dailyValue: '125 %',
      },
      {
        label: 'Vitamina E',
        amount: '15 mg',
        dailyValue: '100 %',
      },
      {
        label: 'Niacina',
        amount: '8 mg NE',
        dailyValue: '50 %',
      },
      {
        label: 'Vitamina B6',
        amount: '1.7 mg',
        dailyValue: '100 %',
      },
      {
        label: 'Folato',
        amount: '400 mcg DFE (240 mcg de ácido fólico)',
        dailyValue: '100 %',
      },
      {
        label: 'Vitamina B12',
        amount: '4.8 mcg',
        dailyValue: '200 %',
      },
      {
        label: 'Biotina',
        amount: '30 mcg',
        dailyValue: '100 %',
      },
      {
        label: 'Ácido pantoténico',
        amount: '3 mg',
        dailyValue: '60 %',
      },
      {
        label: 'Cromo (picolinato)',
        amount: '35 mcg',
        dailyValue: '100 %',
      },
      {
        label: 'Molibdeno',
        amount: '11 mcg',
        dailyValue: '24 %',
      },
      {
        label: 'Sodio',
        amount: '10 mg',
        dailyValue: '<1 %',
      },
      {
        label: 'Inositol',
        amount: '1.5 mg',
      },
      {
        label: 'Boro (citrato de boro)',
        amount: '150 mcg',
      },
    ],
    images: ['/productos/vitafusion-multivites-gomitas.webp'],
    sizes: ['150 gomitas (75 porciones)'],
    prices: [102900],
  },
  {
    slug: 'vitafusion-vitamina-c-gomitas',
    name: 'Vitafusion Power C: vitamina C en gomitas sabor naranja',
    brand: 'Vitafusion',
    categorySlug: 'vitaminas',
    goalSlugs: ['defensas'],
    description:
      'Apoyo inmune diario con 282 mg de vitamina C por porción, con sabor a naranja. Tres gomitas al día cubren la cantidad diaria recomendada de esta vitamina esencial.',
    benefits: [
      '282 mg de vitamina C por porción (313 % del valor diario)',
      'Apoya un sistema inmune saludable',
      'Sabor a naranja',
    ],
    usage: 'Adultos: masticar 3 gomitas al día.',
    ingredients:
      'Jarabe de glucosa, azúcar, agua, gelatina; menos del 2 % de: ácido cítrico, colorante (extracto de achiote), saborizante, ácido fumárico, ácido láctico y citrato de sodio. Procesado en una planta que maneja huevo, pescado, mariscos, soya y frutos secos.',
    warnings:
      'Si está embarazada, lactando, toma medicamentos o tiene alguna condición médica, consulte a su médico. Mantener fuera del alcance de los niños.',
    servingSize: '3 gomitas',
    nutrition: [
      {
        label: 'Calorías',
        amount: '30',
      },
      {
        label: 'Carbohidratos totales',
        amount: '7 g',
        dailyValue: '3 %',
      },
      {
        label: 'Azúcares totales',
        amount: '6 g',
        indent: true,
      },
      {
        label: 'Incluye azúcares añadidos',
        amount: '6 g',
        dailyValue: '12 %',
        indent: true,
      },
      {
        label: 'Proteína',
        amount: '<1 g',
        dailyValue: '<1 %',
      },
      {
        label: 'Vitamina C (ácido ascórbico y ascorbato de sodio)',
        amount: '282 mg',
        dailyValue: '313 %',
      },
      {
        label: 'Sodio',
        amount: '35 mg',
        dailyValue: '2 %',
      },
    ],
    images: ['/productos/vitafusion-vitamina-c-gomitas.webp'],
    sizes: ['150 gomitas (50 porciones)'],
    prices: [115900],
  },
  {
    slug: 'vitafusion-omega-3-gomitas',
    name: 'Vitafusion Omega-3 en gomitas',
    brand: 'Vitafusion',
    categorySlug: 'suplementos',
    goalSlugs: ['rendimiento-deportivo'],
    description:
      'Gomitas con ácidos grasos omega-3 esenciales (EPA y DHA de aceite de pescado purificado, y ALA de linaza) para apoyar la salud del corazón, el cerebro y los ojos. El aceite de pescado se analiza para detectar mercurio y PCB.',
    benefits: [
      '100 mg de omega-3 totales por porción',
      'EPA/DHA de aceite de pescado purificado y ALA de linaza',
      'Apoya corazón, cerebro y ojos',
      'Con vitaminas A, C, D3 y E',
    ],
    usage: 'Adultos: masticar 2 gomitas al día.',
    ingredients:
      'Jarabe de glucosa, azúcar, agua, gelatina; menos del 2 % de: lecitina de canola, ácido cítrico, colorantes (concentrados de arándano, zanahoria y zanahoria morada, cúrcuma), saborizantes, ácido fumárico, ácido láctico, pectina y citrato de sodio. Contiene: pescado (anchoa y/o sardina con caballa y/o arenque).',
    warnings:
      'Contiene pescado. Si está embarazada, lactando, toma anticoagulantes u otros medicamentos o tiene alguna condición médica, consulte a su médico. Mantener fuera del alcance de los niños.',
    servingSize: '2 gomitas',
    nutrition: [
      {
        label: 'Calorías',
        amount: '25',
      },
      {
        label: 'Grasa total',
        amount: '0.5 g',
        dailyValue: '<1 %',
      },
      {
        label: 'Colesterol',
        amount: '<5 mg',
        dailyValue: '<1 %',
      },
      {
        label: 'Carbohidratos totales',
        amount: '4 g',
        dailyValue: '1 %',
      },
      {
        label: 'Azúcares totales',
        amount: '3 g',
        indent: true,
      },
      {
        label: 'Incluye azúcares añadidos',
        amount: '3 g',
        dailyValue: '6 %',
        indent: true,
      },
      {
        label: 'Vitamina A',
        amount: '150 mcg RAE',
        dailyValue: '17 %',
      },
      {
        label: 'Vitamina C',
        amount: '6 mg',
        dailyValue: '7 %',
      },
      {
        label: 'Vitamina D3',
        amount: '5 mcg (200 UI)',
        dailyValue: '25 %',
      },
      {
        label: 'Vitamina E',
        amount: '2 mg',
        dailyValue: '13 %',
      },
      {
        label: 'Sodio',
        amount: '10 mg',
        dailyValue: '<1 %',
      },
      {
        label: 'Ácidos grasos omega-3 totales',
        amount: '100 mg',
      },
      {
        label: 'EPA/DHA (aceite de pescado purificado)',
        amount: '50 mg',
        indent: true,
      },
      {
        label: 'ALA (aceite de linaza)',
        amount: '50 mg',
        indent: true,
      },
    ],
    images: ['/productos/vitafusion-omega-3-gomitas.webp'],
    sizes: ['120 gomitas (60 porciones)'],
    prices: [107900],
  },
  {
    slug: 'vitafusion-melatonina-5mg-gomitas',
    name: 'Vitafusion Melatonina Extra Fuerte 5 mg en gomitas',
    brand: 'Vitafusion',
    categorySlug: 'suplementos',
    goalSlugs: ['descanso'],
    description:
      'Gomitas de melatonina extra fuerte, con una dosis más alta para apoyar la calidad del sueño y la relajación. Sabor a mora, 100 % libre de fármacos.',
    benefits: [
      '5 mg de melatonina por porción',
      'Apoya un sueño reparador',
      'Libre de fármacos',
      'Sabor a mora',
    ],
    usage: 'Adultos: masticar 2 gomitas antes de acostarse.',
    ingredients:
      'Jarabe de glucosa, azúcar, agua, gelatina; menos del 2 % de: pectina, mezcla de aceites (coco y/o palma) con cera de abeja y/o carnauba, ácido cítrico, colorante (concentrados de arándano y zanahoria), saborizante, ácido láctico y citrato de sodio. Contiene: frutos secos (coco).',
    warnings:
      'No conduzca ni opere maquinaria después de tomarlo. No apto para menores de 18 años, mujeres embarazadas o lactantes. Si toma medicamentos o tiene alguna condición médica, consulte a su médico. Mantener fuera del alcance de los niños.',
    servingSize: '2 gomitas',
    nutrition: [
      {
        label: 'Calorías',
        amount: '15',
      },
      {
        label: 'Carbohidratos totales',
        amount: '3 g',
        dailyValue: '1 %',
      },
      {
        label: 'Azúcares totales',
        amount: '3 g',
        indent: true,
      },
      {
        label: 'Incluye azúcares añadidos',
        amount: '3 g',
        dailyValue: '6 %',
        indent: true,
      },
      {
        label: 'Sodio',
        amount: '5 mg',
        dailyValue: '<1 %',
      },
      {
        label: 'Melatonina',
        amount: '5 mg',
      },
    ],
    images: ['/productos/vitafusion-melatonina-5mg-gomitas.webp'],
    sizes: ['120 gomitas (60 porciones)'],
    prices: [99900],
  },
  {
    slug: 'vitafusion-multivitaminico-hombre-gomitas',
    name: "Vitafusion Men's Multi: multivitamínico para hombre en gomitas",
    brand: 'Vitafusion',
    categorySlug: 'vitaminas',
    goalSlugs: ['energia', 'defensas', 'rendimiento-deportivo'],
    description:
      'Formulado con las vitaminas y minerales que más necesita el hombre: apoya la energía celular, los músculos y el sistema inmune. Vitaminas A, C, D, E, B6, B12 y más, con zinc y cromo, en gomitas sabor a frutos rojos.',
    benefits: [
      'Apoya la energía celular',
      'Apoya la salud muscular e inmune',
      'Con zinc y cromo',
      'Dos gomitas al día, sabor a frutos rojos',
    ],
    usage:
      'Hombres adultos: tomar 2 gomitas al día, preferiblemente con una comida para una mejor absorción. Tomar solo según las indicaciones.',
    ingredients:
      'Jarabe de glucosa, azúcar, agua, gelatina; menos del 2 % de: pectina, ácido cítrico, colorantes (concentrados de arándano y zanahoria, jugo concentrado de zanahoria morada), sabores naturales, ácido fumárico, ácido láctico, citrato de sodio.',
    warnings:
      'No apto para mujeres embarazadas o lactantes ni para menores de 18 años. Si toma medicamentos (incluidos anticoagulantes), tiene alguna condición médica o planea un procedimiento médico o quirúrgico, consulte a su médico. Si hay reacciones adversas, suspenda de inmediato y consulte. No usar si el sello bajo la tapa está dañado o no está. Guardar en lugar fresco y seco. Los colores pueden oscurecerse sin afectar la potencia. Mantener fuera del alcance de los niños.',
    servingSize: '2 gomitas',
    nutrition: [
      {
        label: 'Calorías',
        amount: '15',
      },
      {
        label: 'Carbohidratos totales',
        amount: '4 g',
        dailyValue: '1 %',
      },
      {
        label: 'Azúcares totales',
        amount: '3 g',
        indent: true,
      },
      {
        label: 'Incluye azúcares añadidos',
        amount: '3 g',
        dailyValue: '6 %',
        indent: true,
      },
      {
        label: 'Vitamina A (palmitato de retinilo)',
        amount: '790 mcg',
        dailyValue: '88 %',
      },
      {
        label: 'Vitamina C',
        amount: '33 mg',
        dailyValue: '37 %',
      },
      {
        label: 'Vitamina D3',
        amount: '25 mcg (1000 UI)',
        dailyValue: '125 %',
      },
      {
        label: 'Vitamina E',
        amount: '16.5 mg',
        dailyValue: '110 %',
      },
      {
        label: 'Vitamina B6',
        amount: '4.3 mg',
        dailyValue: '253 %',
      },
      {
        label: 'Folato',
        amount: '400 mcg DFE (240 mcg de ácido fólico)',
        dailyValue: '100 %',
      },
      {
        label: 'Vitamina B12',
        amount: '7.2 mcg',
        dailyValue: '300 %',
      },
      {
        label: 'Biotina',
        amount: '30 mcg',
        dailyValue: '100 %',
      },
      {
        label: 'Ácido pantoténico',
        amount: '2.5 mg',
        dailyValue: '50 %',
      },
      {
        label: 'Yodo',
        amount: '38 mcg',
        dailyValue: '25 %',
      },
      {
        label: 'Zinc (citrato de zinc)',
        amount: '3.8 mg',
        dailyValue: '35 %',
      },
      {
        label: 'Cromo (picolinato)',
        amount: '123 mcg',
        dailyValue: '351 %',
      },
      {
        label: 'Molibdeno',
        amount: '12 mcg',
        dailyValue: '27 %',
      },
      {
        label: 'Sodio',
        amount: '10 mg',
        dailyValue: '<1 %',
      },
      {
        label: 'Boro (citrato de boro)',
        amount: '150 mcg',
      },
    ],
    images: ['/productos/vitafusion-multivitaminico-hombre-gomitas.webp'],
    sizes: ['120 gomitas (60 porciones)'],
    prices: [97900],
  },
  {
    slug: 'vitafusion-cabello-piel-unas-gomitas',
    name: 'Vitafusion Hair, Skin & Nails: multivitamínico en gomitas para cabello, piel y uñas',
    brand: 'Vitafusion',
    categorySlug: 'vitaminas',
    goalSlugs: ['piel-y-cabello'],
    description:
      'Belleza desde adentro: gomitas con vitaminas y minerales esenciales, incluida la biotina, para apoyar un cabello, una piel y unas uñas saludables.',
    benefits: [
      '5000 mcg de biotina por porción',
      'Vitaminas A, C, D3, E y del complejo B',
      'Con zinc y yodo',
      'Sabor a frutos rojos',
    ],
    usage: 'Adultos: masticar 3 gomitas al día.',
    ingredients:
      'Jarabe de glucosa, azúcar, agua, gelatina; menos del 2 % de: mezcla de aceites (coco y/o palma) con cera de abeja y/o carnauba, ácido cítrico, colorante (jugo concentrado de zanahoria morada), saborizante y ácido láctico. Contiene: frutos secos (coco).',
    warnings:
      'La biotina puede alterar algunos exámenes de laboratorio: avise a su médico. Si está embarazada, lactando, toma medicamentos o tiene alguna condición médica, consulte a su médico. Mantener fuera del alcance de los niños.',
    servingSize: '3 gomitas',
    nutrition: [
      {
        label: 'Calorías',
        amount: '35',
      },
      {
        label: 'Carbohidratos totales',
        amount: '8 g',
        dailyValue: '3 %',
      },
      {
        label: 'Azúcares totales',
        amount: '7 g',
        indent: true,
      },
      {
        label: 'Incluye azúcares añadidos',
        amount: '7 g',
        dailyValue: '14 %',
        indent: true,
      },
      {
        label: 'Proteína',
        amount: '<1 g',
        dailyValue: '<1 %',
      },
      {
        label: 'Vitamina A',
        amount: '720 mcg RAE',
        dailyValue: '80 %',
      },
      {
        label: 'Vitamina C',
        amount: '90 mg',
        dailyValue: '100 %',
      },
      {
        label: 'Vitamina D3',
        amount: '25 mcg (1000 UI)',
        dailyValue: '125 %',
      },
      {
        label: 'Vitamina E',
        amount: '15 mg',
        dailyValue: '100 %',
      },
      {
        label: 'Vitamina B6',
        amount: '4.3 mg',
        dailyValue: '253 %',
      },
      {
        label: 'Folato',
        amount: '200 mcg DFE (120 mcg de ácido fólico)',
        dailyValue: '50 %',
      },
      {
        label: 'Vitamina B12',
        amount: '9 mcg',
        dailyValue: '375 %',
      },
      {
        label: 'Biotina',
        amount: '5000 mcg',
        dailyValue: '16 667 %',
      },
      {
        label: 'Ácido pantoténico',
        amount: '3 mg',
        dailyValue: '60 %',
      },
      {
        label: 'Yodo',
        amount: '120 mcg',
        dailyValue: '80 %',
      },
      {
        label: 'Zinc (gluconato de zinc)',
        amount: '7.5 mg',
        dailyValue: '68 %',
      },
      {
        label: 'Sodio',
        amount: '5 mg',
        dailyValue: '<1 %',
      },
    ],
    images: ['/productos/vitafusion-cabello-piel-unas-gomitas.webp'],
    sizes: ['135 gomitas (45 porciones)'],
    prices: [132900],
  },
]
