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
  version: '1.1.0',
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
    notes:
      'Pendiente de revisión por abogado español antes de su uso en producción. v1.1.0: alcance de la licencia y reserva de derechos, ausencia de SLA y de uso en producción, propiedad intelectual del Producto, confidencialidad ampliada, protección de datos con encargo previo del artículo 28 RGPD, IVA y efectos de la terminación.',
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
    validate: (value, answers) =>
      value === 'fees-paid' && answers.fees?.value === 'free'
        ? 'Un piloto gratuito no puede limitar la responsabilidad a lo abonado. Elige un importe fijo o sin límite.'
        : null,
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
        text: 'El Proveedor concede al Cliente una licencia limitada, no exclusiva, no sublicenciable e intransferible para acceder al producto y utilizarlo durante el Piloto, en el ámbito interno del Cliente, por sus empleados y colaboradores autorizados, y exclusivamente para su evaluación.',
      },
      {
        type: 'paragraph',
        text: 'El Cliente no podrá copiar, modificar, traducir, descompilar ni realizar ingeniería inversa del producto, ni ponerlo a disposición de terceros, salvo en los supuestos expresamente permitidos por los artículos 100 y siguientes del Texto Refundido de la Ley de Propiedad Intelectual. Todos los derechos no concedidos expresamente quedan reservados al Proveedor.',
      },
    ],
  },
  {
    key: 'providerObligations',
    title: 'Obligaciones del Proveedor',
    render: () => [
      {
        type: 'paragraph',
        text: 'El Proveedor se obliga a: (i) facilitar el acceso al producto; (ii) prestar el soporte razonable para el desarrollo del Piloto; (iii) realizar esfuerzos razonables para corregir las incidencias que impidan la evaluación; y (iv) informar al Cliente de los cambios relevantes que afecten al Piloto.',
      },
    ],
  },
  {
    key: 'customerObligations',
    title: 'Obligaciones del Cliente',
    render: () => [
      {
        type: 'paragraph',
        text: 'El Cliente se obliga a: (i) designar un responsable del Piloto; (ii) utilizar el producto conforme a la documentación; (iii) proporcionar Feedback de forma razonable; (iv) cumplir la legislación aplicable; (v) no utilizar el producto en producción ni para operaciones críticas sin autorización escrita del Proveedor; y (vi) mantener copias de seguridad de los datos que incorpore al producto.',
      },
    ],
  },
  {
    key: 'success',
    title: 'Criterios de éxito y evaluación',
    render: (ctx) => [
      {
        type: 'paragraph',
        text: `Las Partes considerarán superado el Piloto cuando se cumplan los siguientes criterios: ${ctx.text('successCriteria')} Al finalizar, las Partes revisarán conjuntamente los resultados. La superación del Piloto no obliga a ninguna de las Partes a celebrar un contrato posterior.`,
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
            ? `El Cliente abonará al Proveedor ${ctx.money('feeAmount')} por el Piloto, más el IVA que corresponda, mediante transferencia bancaria en un plazo de treinta (30) días desde la fecha de factura.`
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
        text: 'El Proveedor conserva todos los derechos de propiedad intelectual e industrial sobre el producto, su documentación y sus mejoras o desarrollos derivados. El Cliente conserva todos los derechos sobre sus datos y contenidos incorporados al producto. Ninguna disposición de este acuerdo implica cesión de derechos salvo lo previsto expresamente en esta cláusula.',
      },
      {
        type: 'paragraph',
        text: `Se entiende por «Feedback» las opiniones, sugerencias y comentarios sobre el producto que el Cliente comunique al Proveedor durante el Piloto. ${feedbackClause(ctx.answers)}`,
      },
    ],
  },
  {
    key: 'confidentiality',
    title: 'Confidencialidad',
    render: () => [
      {
        type: 'paragraph',
        text: 'Cada Parte se obliga a mantener confidencial la información de la otra a la que acceda con motivo del Piloto, incluidos el producto, su documentación y los resultados de la evaluación, y a utilizarla únicamente para su desarrollo. Esta obligación subsistirá durante tres (3) años desde la terminación del Piloto, sin perjuicio de la protección que corresponda a los secretos empresariales conforme a la Ley 1/2019, de 20 de febrero, de Secretos Empresariales.',
      },
      {
        type: 'paragraph',
        text: 'No será confidencial la información que sea pública sin incumplimiento de este acuerdo, que la Parte receptora conociera previamente, que obtenga lícitamente de un tercero sin obligación de confidencialidad o que desarrolle de forma independiente. Si una Parte estuviera legalmente obligada a revelar información confidencial, lo notificará previamente a la otra en la medida en que la ley lo permita y revelará solo la parte exigida.',
      },
    ],
  },
  {
    key: 'dataProtection',
    title: 'Protección de datos',
    render: (ctx) => [
      {
        type: 'paragraph',
        text:
          ctx.value('dataProcessing') === null
            ? ctx.text('dataProcessing')
            : ctx.boolean('dataProcessing')
              ? 'El Cliente actuará como responsable del tratamiento y el Proveedor como encargado respecto de los datos personales que este trate por cuenta del Cliente durante el Piloto. Antes de que el Proveedor acceda a esos datos, las Partes suscribirán un acuerdo de encargo de tratamiento conforme al artículo 28 del Reglamento (UE) 2016/679 (RGPD) y al artículo 33 de la Ley Orgánica 3/2018 (LOPDGDD), que formará parte de este acuerdo y prevalecerá en materia de protección de datos. El Cliente procurará utilizar en el Piloto datos ficticios, anonimizados o seudonimizados siempre que sea posible.'
              : 'Las Partes no prevén que el Proveedor trate datos personales por cuenta del Cliente durante el Piloto, por lo que el Cliente utilizará exclusivamente datos ficticios o anonimizados. Si esta circunstancia cambiara, las Partes suscribirán un acuerdo de encargo de tratamiento conforme al artículo 28 del RGPD antes de que el Proveedor acceda a datos personales.',
      },
      {
        type: 'paragraph',
        text: 'Cada Parte tratará como responsable independiente los datos de contacto de los representantes y empleados de la otra, únicamente para gestionar este acuerdo y conforme al RGPD y a la LOPDGDD.',
      },
    ],
  },
  {
    key: 'warranties',
    title: 'Garantías',
    render: () => [
      {
        type: 'paragraph',
        text: 'Al tratarse de una evaluación, el producto se proporciona «tal cual» y «según disponibilidad». En la medida permitida por la ley, el Proveedor no otorga garantía alguna, expresa ni implícita, incluidas las de disponibilidad, ausencia de errores, rendimiento o idoneidad para un fin concreto, y no asume compromisos de nivel de servicio (SLA) durante el Piloto.',
      },
      {
        type: 'paragraph',
        text: 'El Proveedor garantiza que tiene los derechos necesarios para conceder la licencia de evaluación prevista en este acuerdo.',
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
        text: `Cualquiera de las Partes podrá terminar el Piloto con un preaviso de ${ctx.text('terminationNoticeDays')} días. También podrá terminarlo de inmediato, mediante notificación escrita, si la otra Parte comete un incumplimiento esencial y no lo subsana en quince (15) días desde que se le notifique.`,
      },
      {
        type: 'paragraph',
        text: 'A la terminación del Piloto, el Cliente dejará de utilizar el producto y el Proveedor pondrá a disposición del Cliente, a su solicitud, los datos que este haya incorporado durante un plazo de treinta (30) días, transcurrido el cual podrá suprimirlos, sin perjuicio de lo previsto en el acuerdo de encargo de tratamiento que, en su caso, se haya suscrito. Las cláusulas de propiedad intelectual, confidencialidad, protección de datos, responsabilidad y ley aplicable subsistirán tras la terminación.',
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
        text: `Este acuerdo se rige por la legislación española. Las Partes se someten expresamente, con renuncia a cualquier otro fuero que pudiera corresponderles, a la jurisdicción exclusiva de los juzgados y tribunales de ${ctx.text('governingLawCity')}.`,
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
