import { TemplateVersion } from '../TemplateVersion';
import type {
  Answers,
  Clause,
  ClauseContext,
  Question,
  SignatureParty,
  TemplateMetadata,
} from '../types';
import {
  cifValidator,
  dateAfter,
  integerBetween,
  moneyAtLeast,
  requiredLongText,
  requiredText,
} from './shared';

const metadata: TemplateMetadata = {
  id: 'software-pilot',
  version: '1.0.0',
  title: 'Acuerdo de piloto de software B2B',
  description:
    'Acuerdo para que un cliente empresarial evalúe un producto de software durante un periodo limitado, con alcance, criterios de éxito, precio y propiedad del feedback definidos.',
  jurisdiction: 'ES',
  language: 'es',
  source: {
    kind: 'own-drafting',
    reference: 'Redacción propia de Prelegal para pilotos de software entre empresas.',
    reuseTerms:
      'Texto original de Prelegal. Su uso en producción requiere revisión por abogado español.',
  },
  legalReview: {
    status: 'pending',
    notes: 'Pendiente de revisión por abogado español antes de su uso en producción.',
  },
};

const questions: Question[] = [
  {
    key: 'providerName',
    section: 'Partes',
    label: 'Denominación del proveedor',
    prompt: '¿Cuál es la denominación social del proveedor del software?',
    type: 'text',
    critical: true,
    validate: requiredText(2, 200),
  },
  {
    key: 'providerCif',
    section: 'Partes',
    label: 'CIF/NIF del proveedor',
    prompt: '¿Cuál es el CIF/NIF del proveedor?',
    type: 'text',
    critical: true,
    validate: cifValidator,
  },
  {
    key: 'providerAddress',
    section: 'Partes',
    label: 'Domicilio del proveedor',
    prompt: '¿Cuál es el domicilio social del proveedor?',
    type: 'text',
    critical: true,
    validate: requiredText(5, 300),
  },
  {
    key: 'providerRepresentative',
    section: 'Partes',
    label: 'Representante del proveedor',
    prompt: '¿Quién representa al proveedor?',
    help: 'Indica nombre y cargo.',
    type: 'text',
    critical: true,
    validate: requiredText(2, 200),
  },
  {
    key: 'customerName',
    section: 'Partes',
    label: 'Denominación del cliente',
    prompt: '¿Cuál es la denominación social del cliente?',
    type: 'text',
    critical: true,
    validate: requiredText(2, 200),
  },
  {
    key: 'customerCif',
    section: 'Partes',
    label: 'CIF/NIF del cliente',
    prompt: '¿Cuál es el CIF/NIF del cliente?',
    type: 'text',
    critical: true,
    validate: cifValidator,
  },
  {
    key: 'customerAddress',
    section: 'Partes',
    label: 'Domicilio del cliente',
    prompt: '¿Cuál es el domicilio social del cliente?',
    type: 'text',
    critical: true,
    validate: requiredText(5, 300),
  },
  {
    key: 'customerRepresentative',
    section: 'Partes',
    label: 'Representante del cliente',
    prompt: '¿Quién representa al cliente?',
    help: 'Indica nombre y cargo.',
    type: 'text',
    critical: true,
    validate: requiredText(2, 200),
  },
  {
    key: 'productName',
    section: 'Piloto',
    label: 'Nombre del producto',
    prompt: '¿Cómo se llama el producto o servicio que se va a evaluar?',
    type: 'text',
    critical: true,
    validate: requiredText(2, 200),
  },
  {
    key: 'productDescription',
    section: 'Piloto',
    label: 'Descripción del producto',
    prompt: 'Describe brevemente el producto y qué incluye el piloto.',
    type: 'longtext',
    critical: true,
    validate: requiredLongText(20, 3000),
  },
  {
    key: 'pilotStart',
    section: 'Piloto',
    label: 'Inicio del piloto',
    prompt: '¿Cuándo empieza el piloto?',
    type: 'date',
    critical: true,
  },
  {
    key: 'pilotEnd',
    section: 'Piloto',
    label: 'Fin del piloto',
    prompt: '¿Cuándo termina el piloto?',
    type: 'date',
    critical: true,
    validate: dateAfter('pilotStart', 'La fecha de fin debe ser posterior a la de inicio.'),
  },
  {
    key: 'evaluationPurpose',
    section: 'Piloto',
    label: 'Finalidad de la evaluación',
    prompt: '¿Qué quiere evaluar el cliente durante el piloto?',
    type: 'longtext',
    critical: true,
    validate: requiredLongText(10, 2000),
  },
  {
    key: 'successCriteria',
    section: 'Piloto',
    label: 'Criterios de éxito',
    prompt: '¿Qué criterios permitirán considerar el piloto un éxito?',
    type: 'longtext',
    critical: true,
    validate: requiredLongText(10, 2000),
  },
  {
    key: 'fees',
    section: 'Condiciones económicas',
    label: 'Modalidad de precio',
    prompt: '¿El piloto será gratuito o tendrá un precio?',
    type: 'choice',
    options: [
      { value: 'free', label: 'Gratuito' },
      { value: 'paid', label: 'Con precio' },
    ],
  },
  {
    key: 'feeAmount',
    section: 'Condiciones económicas',
    label: 'Importe del piloto',
    prompt: '¿Qué importe abonará el cliente por el piloto?',
    type: 'money',
    when: (answers) => answers.fees?.value === 'paid',
    validate: moneyAtLeast(0),
  },
  {
    key: 'feedbackOwner',
    section: 'Propiedad intelectual',
    label: 'Titularidad del feedback',
    prompt: '¿Quién podrá utilizar el feedback que aporte el cliente?',
    type: 'choice',
    options: [
      { value: 'provider', label: 'El proveedor' },
      { value: 'customer', label: 'El cliente' },
      { value: 'shared', label: 'Ambas partes' },
    ],
  },
  {
    key: 'dataProcessing',
    section: 'Protección de datos',
    label: 'Tratamiento de datos personales',
    prompt: '¿El proveedor tratará datos personales del cliente durante el piloto?',
    type: 'boolean',
  },
  {
    key: 'exclusivity',
    section: 'Condiciones adicionales',
    label: 'Exclusividad',
    prompt: '¿Quieres incluir una cláusula de exclusividad frente a competidores?',
    type: 'boolean',
  },
  {
    key: 'liabilityCap',
    section: 'Responsabilidad',
    label: 'Límite de responsabilidad',
    prompt: '¿Cómo se limitará la responsabilidad de las partes?',
    type: 'choice',
    options: [
      { value: 'amount', label: 'Un importe fijo' },
      { value: 'fees-paid', label: 'Lo abonado por el piloto' },
      { value: 'unlimited', label: 'Sin límite' },
    ],
  },
  {
    key: 'liabilityCapAmount',
    section: 'Responsabilidad',
    label: 'Importe del límite',
    prompt: '¿Cuál es el importe máximo de responsabilidad?',
    type: 'money',
    when: (answers) => answers.liabilityCap?.value === 'amount',
    validate: moneyAtLeast(0),
  },
  {
    key: 'terminationNoticeDays',
    section: 'Terminación',
    label: 'Preaviso de terminación',
    prompt: '¿Con cuántos días de preaviso podrá terminar cualquiera de las partes?',
    type: 'number',
    validate: integerBetween(7, 90, 'días'),
  },
  {
    key: 'governingLawCity',
    section: 'Ley aplicable',
    label: 'Ciudad de los juzgados',
    prompt: '¿En qué ciudad estarán los juzgados competentes?',
    type: 'text',
    critical: true,
    validate: requiredText(2, 100),
  },
  {
    key: 'signPlace',
    section: 'Firma',
    label: 'Lugar de firma',
    prompt: '¿Dónde se firmará el acuerdo?',
    type: 'text',
    validate: requiredText(2, 100),
  },
];

function feedbackClause(answers: Answers): string {
  switch (answers.feedbackOwner?.value) {
    case 'customer':
      return 'El Proveedor no adquirirá derechos sobre el Feedback del Cliente. El Cliente conserva su titularidad y autoriza al Proveedor a utilizarlo únicamente para prestar el Piloto.';
    case 'shared':
      return 'El Feedback podrá ser utilizado por ambas Partes para sus propios fines, sin restricción territorial ni temporal.';
    default:
      return 'El Cliente autoriza al Proveedor a utilizar el Feedback para mejorar el Producto, sin restricción territorial ni temporal. El Proveedor no adquiere derechos sobre los datos del Cliente incorporados al Feedback.';
  }
}

function liabilityClause(ctx: ClauseContext): string {
  const cap = ctx.answers.liabilityCap?.value;
  const limit =
    cap === 'amount'
      ? `un importe máximo de ${ctx.money('liabilityCapAmount')}`
      : cap === 'fees-paid'
        ? 'el importe total abonado por el Cliente por el Piloto'
        : null;

  const limitation = limit
    ? `Salvo en caso de dolo o negligencia grave, la responsabilidad total de las Partes derivada del Piloto se limita a ${limit}.`
    : 'Ninguna Parte limita su responsabilidad, sin perjuicio de lo dispuesto en la ley.';

  return `${limitation} En ningún caso responderá una Parte de los daños indirectos, lucro cesante o pérdida de datos, salvo que la ley no permita excluirlos.`;
}

const clauses: Clause[] = [
  {
    key: 'parties',
    title: 'Partes',
    render: (ctx) => [
      {
        type: 'paragraph',
        text: `De una parte, ${ctx.text('providerName')}, con CIF ${ctx.text('providerCif')} y domicilio en ${ctx.text('providerAddress')}, representada por ${ctx.text('providerRepresentative')} (en adelante, el «Proveedor»).`,
      },
      {
        type: 'paragraph',
        text: `De otra parte, ${ctx.text('customerName')}, con CIF ${ctx.text('customerCif')} y domicilio en ${ctx.text('customerAddress')}, representada por ${ctx.text('customerRepresentative')} (en adelante, el «Cliente»).`,
      },
      {
        type: 'paragraph',
        text: 'El Proveedor y el Cliente serán denominados conjuntamente las «Partes».',
      },
    ],
  },
  {
    key: 'object',
    title: 'Objeto',
    render: (ctx) => [
      {
        type: 'paragraph',
        text: `El Proveedor pondrá a disposición del Cliente el producto «${ctx.text('productName')}» durante el periodo de piloto, con el alcance descrito a continuación: ${ctx.text('productDescription')}`,
      },
      {
        type: 'paragraph',
        text: `El Cliente evaluará el producto con la finalidad de ${ctx.text('evaluationPurpose')}.`,
      },
    ],
  },
  {
    key: 'duration',
    title: 'Duración',
    render: (ctx) => [
      {
        type: 'paragraph',
        text: `El Piloto comenzará el ${ctx.date('pilotStart')} y finalizará el ${ctx.date('pilotEnd')}, salvo terminación anticipada conforme a este acuerdo. Las Partes podrán prorrogarlo por escrito.`,
      },
    ],
  },
  {
    key: 'license',
    title: 'Licencia de evaluación',
    render: () => [
      {
        type: 'paragraph',
        text: 'El Proveedor concede al Cliente una licencia limitada, no exclusiva, no sublicenciable e intransferible para acceder y utilizar el producto durante el Piloto, exclusivamente para su evaluación. El Cliente no podrá copiar, modificar, descompilar, realizar ingeniería inversa ni sublicenciar el producto, salvo en la medida permitida por la ley.',
      },
    ],
  },
  {
    key: 'providerObligations',
    title: 'Obligaciones del Proveedor',
    render: () => [
      {
        type: 'paragraph',
        text: 'El Proveedor se obliga a: (i) facilitar el acceso al producto; (ii) prestar el soporte razonable para el desarrollo del Piloto; (iii) corregir las incidencias que impidan la evaluación; y (iv) informar al Cliente de los cambios relevantes que afecten al Piloto.',
      },
    ],
  },
  {
    key: 'customerObligations',
    title: 'Obligaciones del Cliente',
    render: () => [
      {
        type: 'paragraph',
        text: 'El Cliente se obliga a: (i) designar un responsable del Piloto; (ii) utilizar el producto conforme a la documentación; (iii) proporcionar Feedback de forma razonable; (iv) cumplir la legislación aplicable; y (v) no utilizar el producto en producción sin autorización escrita del Proveedor.',
      },
    ],
  },
  {
    key: 'success',
    title: 'Criterios de éxito y evaluación',
    render: (ctx) => [
      {
        type: 'paragraph',
        text: `Las Partes considerarán superado el Piloto cuando se cumplan los siguientes criterios: ${ctx.text('successCriteria')} Al finalizar, las Partes revisarán conjuntamente los resultados.`,
      },
    ],
  },
  {
    key: 'fees',
    title: 'Precio',
    render: (ctx) => [
      {
        type: 'paragraph',
        text:
          ctx.answers.fees?.value === 'paid'
            ? `El Cliente abonará al Proveedor ${ctx.money('feeAmount')} por el Piloto, mediante transferencia bancaria en un plazo de treinta (30) días desde la fecha de factura.`
            : 'El Piloto no tiene coste para el Cliente.',
      },
    ],
  },
  {
    key: 'feedback',
    title: 'Feedback y propiedad intelectual',
    render: (ctx) => [
      {
        type: 'paragraph',
        text: feedbackClause(ctx.answers),
      },
    ],
  },
  {
    key: 'confidentiality',
    title: 'Confidencialidad',
    render: () => [
      {
        type: 'paragraph',
        text: 'Cada Parte se obliga a mantener confidencial la información de la otra a la que acceda con motivo del Piloto y a utilizarla únicamente para su desarrollo. Esta obligación subsistirá durante tres (3) años desde la terminación del Piloto. No se aplicará a la información pública, conocida previamente, obtenida lícitamente de un tercero o que deba revelarse por ley.',
      },
    ],
  },
  {
    key: 'dataProtection',
    title: 'Protección de datos',
    when: (answers) => answers.dataProcessing?.value === true,
    render: () => [
      {
        type: 'paragraph',
        text: 'Si el Proveedor trata datos personales por cuenta del Cliente durante el Piloto, las Partes suscribirán el acuerdo de encargo de tratamiento conforme al artículo 28 del RGPD, que formará parte de este acuerdo. Hasta entonces, el Proveedor no tratará datos personales salvo lo estrictamente necesario para el Piloto.',
      },
    ],
  },
  {
    key: 'warranties',
    title: 'Garantías',
    render: () => [
      {
        type: 'paragraph',
        text: 'El producto se proporciona «tal cual» y «según disponibilidad» para su evaluación. El Proveedor no garantiza que el producto esté libre de errores ni que satisfaga las expectativas del Cliente.',
      },
    ],
  },
  {
    key: 'liability',
    title: 'Responsabilidad',
    render: (ctx) => [
      {
        type: 'paragraph',
        text: liabilityClause(ctx),
      },
    ],
  },
  {
    key: 'termination',
    title: 'Terminación',
    render: (ctx) => [
      {
        type: 'paragraph',
        text: `Cualquiera de las Partes podrá terminar el Piloto con un preaviso de ${ctx.number('terminationNoticeDays')} días. Podrá terminarse de inmediato por incumplimiento esencial no subsanado en quince (15) días desde la notificación.`,
      },
    ],
  },
  {
    key: 'exclusivity',
    title: 'Exclusividad',
    when: (answers) => answers.exclusivity?.value === true,
    render: () => [
      {
        type: 'paragraph',
        text: 'Durante el Piloto, las Partes no suscribirán acuerdos equivalentes con terceros competidores directos para el mismo objeto, salvo autorización escrita.',
      },
    ],
  },
  {
    key: 'governingLaw',
    title: 'Ley aplicable y jurisdicción',
    render: (ctx) => [
      {
        type: 'paragraph',
        text: `Este acuerdo se rige por la legislación española. Las Partes se someten, con renuncia expresa a cualquier otro fuero, a la jurisdicción exclusiva de los juzgados y tribunales de ${ctx.text('governingLawCity')}.`,
      },
    ],
  },
];

function signatures(ctx: ClauseContext): SignatureParty[] {
  return [
    {
      label: 'Proveedor',
      name: ctx.text('providerName'),
      representative: ctx.text('providerRepresentative'),
      place: ctx.text('signPlace'),
      date: ctx.date('pilotStart'),
    },
    {
      label: 'Cliente',
      name: ctx.text('customerName'),
      representative: ctx.text('customerRepresentative'),
      place: ctx.text('signPlace'),
      date: ctx.date('pilotStart'),
    },
  ];
}

export const softwarePilot = new TemplateVersion(metadata, questions, clauses, signatures);
