'use client';
import InfoPage from '@/components/info-page';
import { useLanguage } from '@/components/language-context';
const programs = [
  [
    'Maryland SNAP',
    'Maryland SNAP',
    'Households with limited income may qualify for grocery benefits. Maryland DHS reviews household size, income and other rules. Apply online or through social services.',
    'Los hogares con ingresos limitados pueden recibir ayuda para comprar alimentos. El DHS evalúa ingresos, tamaño del hogar y otros requisitos. Solicita en línea o en servicios sociales.',
    'https://dhs.maryland.gov/supplemental-nutrition-assistance-program/applying-for-the-food-supplement-program/',
  ],
  [
    'Maryland WIC',
    'Maryland WIC',
    'For Maryland residents during pregnancy, after pregnancy (up to six months), while breastfeeding through the first birthday, and for infants and children under five. Income and nutrition risk rules apply. Contact a local clinic for an appointment.',
    'Para residentes de Maryland durante el embarazo, hasta seis meses después, durante la lactancia hasta el primer cumpleaños y para menores de cinco años. Hay requisitos de ingresos y riesgo nutricional. Pide cita en una clínica local.',
    'https://health.maryland.gov/phpa/wic/pages/wic-contact-us.aspx',
  ],
  [
    'Maryland Market Money',
    'Maryland Market Money',
    'Participating markets may match eligible SNAP, WIC fruit and vegetable or WIC/Senior FMNP purchases. Ask the market desk which benefits qualify and the current limit before shopping.',
    'Algunos mercados igualan compras con SNAP, beneficios de frutas y verduras de WIC o FMNP para WIC y adultos mayores. Pregunta qué aceptan y cuál es el límite antes de comprar.',
    'https://www.marylandmarketmoney.org/howmmmworks',
  ],
  [
    'Senior Farmers Market Nutrition Program',
    'Programa de mercados agrícolas para adultos mayores',
    'Seasonal produce assistance for adults 60 and older with limited income. The 2026 spending season ended in November. Ask your local Area Agency on Aging about the next enrollment period.',
    'Ayuda de temporada para personas de 60 años o más con ingresos limitados. El período de compras de 2026 terminó en noviembre. Consulta a tu agencia local para adultos mayores sobre la próxima inscripción.',
    'https://aging.maryland.gov/about/area-agencies-aging',
  ],
];
const safety =
  'https://www.foodsafety.gov/keep-food-safe/4-steps-to-food-safety';
const shop =
  'https://www.extension.umd.edu/resource/plan-shop-and-eat-smart-stock-staple-foods';
const lessons = [
  [
    'Before you cook',
    'Antes de cocinar',
    'Wash hands with soap for 20 seconds. Rinse produce under running water. Keep raw meat separate from ready-to-eat food.',
    'Lávate las manos con jabón durante 20 segundos. Enjuaga frutas y verduras con agua corriente. Separa la carne cruda de los alimentos listos para comer.',
    safety,
  ],
  [
    'Store leftovers',
    'Guarda las sobras',
    'Use shallow containers. Refrigerate at 40°F or below within two hours, or one hour above 90°F. Check the chart for each food.',
    'Usa recipientes poco profundos. Refrigera a 40°F o menos antes de dos horas, o una si supera los 90°F. Consulta la tabla para cada alimento.',
    'https://www.foodsafety.gov/food-safety-charts/cold-food-storage-charts',
  ],
  [
    'Reheat evenly',
    'Recalienta de manera uniforme',
    'Cover and stir microwaved leftovers. Allow standing time and check several spots with a food thermometer for at least 165°F.',
    'Tapa y mezcla las sobras en el microondas. Deja reposar y verifica con un termómetro de alimentos que alcancen al menos 165°F en varios puntos.',
    safety,
  ],
  [
    'Mix food groups',
    'Combina grupos de alimentos',
    'Try a whole grain, a protein and produce together. Pair whole wheat bread with mashed chickpeas and a banana on the side.',
    'Combina un cereal integral, una proteína y fruta o verdura. Prueba pan integral con garbanzos machacados y un plátano aparte.',
    'https://www.realfood.gov/',
  ],
  [
    'Stretch your produce budget',
    'Aprovecha tu presupuesto',
    'Compare canned and frozen vegetables on sale with fresh prices. Choose amounts you can store or use.',
    'Compara los precios de verduras enlatadas y congeladas en oferta con las frescas. Compra cantidades que puedas guardar o consumir.',
    shop,
  ],
  [
    'Plan one shopping trip',
    'Planifica la compra',
    'Check your cupboards first. Pick two meals that share a staple like beans, then list only what is missing.',
    'Revisa tu despensa. Elige dos comidas con un ingrediente en común, como frijoles, y anota solo lo que falta.',
    shop,
  ],
];
export default function Page() {
  const es = useLanguage().language === 'es';
  const cards = (rows: string[][]) =>
    rows.map(([en, sp, body, translation, url]) => (
      <section className="calm-panel workflow-section" key={en}>
        <h3>{es ? sp : en}</h3>
        <p>{es ? translation : body}</p>
        <a className="underlined" href={url}>
          {es ? 'Consultar' : 'Visit'} {new URL(url).hostname} ↗
        </a>
      </section>
    ));
  return (
    <InfoPage
      active="learn"
      title={es ? 'Salud y beneficios' : 'Health & Benefits'}
      lead={
        es
          ? 'Cada programa determina la elegibilidad. Enlaces revisados el 20 de diciembre de 2026.'
          : 'Each program determines eligibility. Links checked December 20, 2026.'
      }
    >
      <h2>{es ? 'Ayuda para comprar alimentos' : 'Help paying for food'}</h2>
      {cards(programs)}
      <p>
        <a className="underlined" href="https://mdfoodbank.org/find-food/">
          {es
            ? 'Buscar alimentos con Maryland Food Bank'
            : 'Maryland Food Bank food finder'}{' '}
          ↗
        </a>
      </p>
      <h2>{es ? 'En la cocina' : 'In the kitchen'}</h2>
      <p>
        {es
          ? 'Información general sin revisión clínica. Revisa las etiquetas y los alérgenos.'
          : 'General education. Clinical review pending. Check product labels and allergens.'}
      </p>
      {cards(lessons)}
    </InfoPage>
  );
}
