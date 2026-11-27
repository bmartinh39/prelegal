import { TemplateVersion } from '../TemplateVersion';
import type {
  Clause,
  ClauseContext,
  Question,
  SignatureParty,
  TemplateMetadata,
} from '../types';
import {
  cifValidator,
  integerBetween,
  requiredLongText,
  requiredText,
  splitList,
} from './shared';

const metadata: TemplateMetadata = {
  id: 'dpa',
  version: '1.0.0',
  title: 'Acuerdo de encargo de tratamiento de datos personales (art. 28 RGPD)',
  description:
    'Acuerdo entre responsable y encargado del tratamiento conforme al artículo 28 del RGPD y a la LOPDGDD, con anexos de detalle del tratamiento y medidas de seguridad.',
  jurisdiction: 'ES',
  language: 'es',
  source: {
    kind: 'eu-article-28',
    reference:
      'Redacción propia alineada con el artículo 28 del Reglamento (UE) 2016/679 (RGPD) y la Ley Orgánica 3/2018 (LOPDGDD).',
    url: 'https://eur-lex.europa.eu/eli/reg/2016/679/oj',
    reuseTerms:
      'Texto original de Prelegal. El RGPD es normativa de la Unión Europea; no se reproduce texto de terceros protegido.',
  },
  legalReview: {
    status: 'pending',
    notes: 'Pendiente de revisión por abogado español antes de su uso en producción.',
  },
};

const questions: Question[] = [
  {
    key: 'controllerName',
    section: 'Partes',
    label: 'Denominación del responsable',
    prompt: '¿Cuál es la denominación social del responsable del tratamiento?',
    type: 'text',
    critical: true,
    validate: requiredText(2, 200),
  },
  {
    key: 'controllerCif',
    section: 'Partes',
    label: 'CIF/NIF del responsable',
    prompt: '¿Cuál es el CIF/NIF del responsable?',
    type: 'text',
    critical: true,
    validate: cifValidator,
  },
  {
    key: 'controllerAddress',
    section: 'Partes',
    label: 'Domicilio del responsable',
    prompt: '¿Cuál es el domicilio social del responsable?',
    type: 'text',
    critical: true,
    validate: requiredText(5, 300),
  },
  {
    key: 'controllerRepresentative',
    section: 'Partes',
    label: 'Representante del responsable',
    prompt: '¿Quién representa al responsable?',
    help: 'Indica nombre y cargo.',
    type: 'text',
    critical: true,
    validate: requiredText(2, 200),
  },
  {
    key: 'processorName',
    section: 'Partes',
    label: 'Denominación del encargado',
    prompt: '¿Cuál es la denominación social del encargado del tratamiento?',
    type: 'text',
    critical: true,
    validate: requiredText(2, 200),
  },
  {
    key: 'processorCif',
    section: 'Partes',
    label: 'CIF/NIF del encargado',
    prompt: '¿Cuál es el CIF/NIF del encargado?',
    type: 'text',
    critical: true,
    validate: cifValidator,
  },
  {
    key: 'processorAddress',
    section: 'Partes',
    label: 'Domicilio del encargado',
    prompt: '¿Cuál es el domicilio social del encargado?',
    type: 'text',
    critical: true,
    validate: requiredText(5, 300),
  },
  {
    key: 'processorRepresentative',
    section: 'Partes',
    label: 'Representante del encargado',
    prompt: '¿Quién representa al encargado?',
    help: 'Indica nombre y cargo.',
    type: 'text',
    critical: true,
    validate: requiredText(2, 200),
  },
  {
    key: 'effectiveDate',
    section: 'Vigencia',
    label: 'Fecha del acuerdo',
    prompt: '¿Qué fecha tendrá el acuerdo?',
    type: 'date',
    critical: true,
  },
  {
    key: 'serviceDescription',
    section: 'Tratamiento',
    label: 'Servicio contratado',
    prompt: 'Describe el servicio en cuyo marco se tratan los datos personales.',
    type: 'longtext',
    critical: true,
    validate: requiredLongText(10, 3000),
  },
  {
    key: 'processingDuration',
    section: 'Tratamiento',
    label: 'Duración del tratamiento',
    prompt: '¿Durante cuánto tiempo se tratarán los datos personales?',
    type: 'text',
    critical: true,
    validate: requiredText(2, 300),
  },
  {
    key: 'processingNature',
    section: 'Tratamiento',
    label: 'Naturaleza del tratamiento',
    prompt: '¿Qué operaciones de tratamiento se realizarán?',
    help: 'Por ejemplo: recogida, almacenamiento, consulta, modificación y supresión.',
    type: 'longtext',
    critical: true,
    validate: requiredLongText(10, 2000),
  },
  {
    key: 'processingPurpose',
    section: 'Tratamiento',
    label: 'Finalidad del tratamiento',
    prompt: '¿Con qué finalidad se tratan los datos personales?',
    type: 'longtext',
    critical: true,
    validate: requiredLongText(10, 2000),
  },
  {
    key: 'dataCategories',
    section: 'Tratamiento',
    label: 'Categorías de datos',
    prompt: '¿Qué categorías de datos personales se tratan?',
    help: 'Por ejemplo: datos identificativos, de contacto, laborales o de facturación.',
    type: 'longtext',
    critical: true,
    validate: requiredLongText(5, 2000),
  },
  {
    key: 'dataSubjectCategories',
    section: 'Tratamiento',
    label: 'Categorías de interesados',
    prompt: '¿Qué categorías de interesados se ven afectadas?',
    help: 'Por ejemplo: empleados, clientes, proveedores o candidatos.',
    type: 'longtext',
    critical: true,
    validate: requiredLongText(5, 2000),
  },
  {
    key: 'specialCategories',
    section: 'Tratamiento',
    label: 'Categorías especiales',
    prompt: '¿Se tratan categorías especiales de datos del artículo 9 del RGPD?',
    type: 'boolean',
  },
  {
    key: 'hasSubprocessors',
    section: 'Subencargados y transferencias',
    label: 'Subencargados',
    prompt: '¿El encargado utilizará subencargados?',
    type: 'boolean',
  },
  {
    key: 'subprocessorList',
    section: 'Subencargados y transferencias',
    label: 'Lista de subencargados',
    prompt: '¿Qué subencargados están autorizados?',
    help: 'Indica nombre y servicio de cada uno, separados por punto y coma.',
    type: 'longtext',
    when: (answers) => answers.hasSubprocessors?.value === true,
    validate: requiredLongText(3, 3000),
  },
  {
    key: 'internationalTransfers',
    section: 'Subencargados y transferencias',
    label: 'Transferencias internacionales',
    prompt: '¿Se realizarán transferencias de datos fuera del Espacio Económico Europeo?',
    type: 'boolean',
  },
  {
    key: 'transferCountries',
    section: 'Subencargados y transferencias',
    label: 'Países de destino',
    prompt: '¿A qué países se transferirán los datos?',
    type: 'text',
    when: (answers) => answers.internationalTransfers?.value === true,
    validate: requiredText(2, 300),
  },
  {
    key: 'transferSafeguards',
    section: 'Subencargados y transferencias',
    label: 'Garantías de la transferencia',
    prompt: '¿Qué garantías se aplicarán a la transferencia?',
    type: 'choice',
    when: (answers) => answers.internationalTransfers?.value === true,
    options: [
      { value: 'scc', label: 'Cláusulas contractuales tipo' },
      { value: 'adequacy', label: 'Decisión de adecuación' },
      { value: 'bcr', label: 'Normas corporativas vinculantes' },
      { value: 'other', label: 'Otras garantías' },
    ],
  },
  {
    key: 'securityMeasures',
    section: 'Seguridad',
    label: 'Medidas de seguridad',
    prompt: 'Describe las medidas técnicas y organizativas aplicadas por el encargado.',
    help: 'Una medida por línea. Por ejemplo: cifrado en tránsito y en reposo; control de acceso; copias de seguridad diarias.',
    type: 'longtext',
    critical: true,
    validate: requiredLongText(10, 4000),
  },
  {
    key: 'breachNotificationHours',
    section: 'Seguridad',
    label: 'Plazo de notificación de brechas',
    prompt: '¿En cuántas horas notificará el encargado una violación de seguridad?',
    type: 'number',
    critical: true,
    validate: integerBetween(1, 72, 'horas'),
  },
  {
    key: 'auditNoticeDays',
    section: 'Control',
    label: 'Preaviso de auditoría',
    prompt: '¿Con cuántos días de preaviso se permitirá una auditoría?',
    type: 'number',
    validate: integerBetween(1, 90, 'días'),
  },
  {
    key: 'deletionChoice',
    section: 'Fin del tratamiento',
    label: 'Devolución o supresión',
    prompt: 'Al terminar, ¿qué debe hacer el encargado con los datos?',
    type: 'choice',
    options: [
      { value: 'delete', label: 'Suprimirlos' },
      { value: 'return', label: 'Devolverlos' },
      { value: 'either', label: 'Devolverlos o suprimirlos' },
    ],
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

function safeguardLabel(value: unknown): string {
  switch (value) {
    case 'scc':
      return 'cláusulas contractuales tipo';
    case 'adequacy':
      return 'decisión de adecuación';
    case 'bcr':
      return 'normas corporativas vinculantes';
    default:
      return 'otras garantías adecuadas';
  }
}

function deletionVerb(value: unknown): string {
  switch (value) {
    case 'delete':
      return 'suprimirá';
    case 'return':
      return 'devolverá';
    default:
      return 'devolverá o suprimirá';
  }
}

const clauses: Clause[] = [
  {
    key: 'partiesAndRoles',
    title: 'Partes y roles',
    render: (ctx) => [
      {
        type: 'paragraph',
        text: `El Responsable del Tratamiento es ${ctx.text('controllerName')}, con CIF ${ctx.text('controllerCif')} y domicilio en ${ctx.text('controllerAddress')}, representado por ${ctx.text('controllerRepresentative')} (en adelante, el «Responsable»).`,
      },
      {
        type: 'paragraph',
        text: `El Encargado del Tratamiento es ${ctx.text('processorName')}, con CIF ${ctx.text('processorCif')} y domicilio en ${ctx.text('processorAddress')}, representado por ${ctx.text('processorRepresentative')} (en adelante, el «Encargado»).`,
      },
      {
        type: 'paragraph',
        text: `En el marco del servicio de ${ctx.text('serviceDescription')}, el Responsable encarga al Encargado el tratamiento de datos personales conforme a este acuerdo y al artículo 28 del RGPD.`,
      },
    ],
  },
  {
    key: 'object',
    title: 'Objeto y duración',
    render: (ctx) => [
      {
        type: 'paragraph',
        text: `El Encargado tratará los datos personales por cuenta del Responsable durante ${ctx.text('processingDuration')}, únicamente para la finalidad indicada y siguiendo sus instrucciones documentadas.`,
      },
    ],
  },
  {
    key: 'natureAndPurpose',
    title: 'Naturaleza y finalidad',
    render: (ctx) => [
      {
        type: 'paragraph',
        text: `Naturaleza del tratamiento: ${ctx.text('processingNature')}. Finalidad: ${ctx.text('processingPurpose')}.`,
      },
    ],
  },
  {
    key: 'dataCategories',
    title: 'Categorías de datos e interesados',
    render: (ctx) => [
      {
        type: 'paragraph',
        text: `Categorías de datos personales: ${ctx.text('dataCategories')}. Categorías de interesados: ${ctx.text('dataSubjectCategories')}.`,
      },
      {
        type: 'paragraph',
        text: ctx.boolean('specialCategories')
          ? 'Se prevé el tratamiento de categorías especiales de datos del artículo 9 del RGPD, que requerirá las garantías adicionales que acuerden las Partes.'
          : 'No se prevé el tratamiento de categorías especiales de datos del artículo 9 del RGPD.',
      },
    ],
  },
  {
    key: 'instructions',
    title: 'Instrucciones del responsable',
    render: () => [
      {
        type: 'paragraph',
        text: 'El Encargado tratará los datos únicamente siguiendo instrucciones documentadas del Responsable, incluidas las relativas a transferencias. Si considera que una instrucción infringe el RGPD u otra normativa de protección de datos, lo notificará sin demora al Responsable.',
      },
    ],
  },
  {
    key: 'confidentiality',
    title: 'Confidencialidad',
    render: () => [
      {
        type: 'paragraph',
        text: 'El Encargado garantizará que las personas autorizadas para tratar los datos estén sujetas a deberes de confidencialidad o a una obligación legal equivalente.',
      },
    ],
  },
  {
    key: 'security',
    title: 'Seguridad',
    render: () => [
      {
        type: 'paragraph',
        text: 'El Encargado aplicará medidas técnicas y organizativas apropiadas para garantizar un nivel de seguridad adecuado al riesgo, conforme al artículo 32 del RGPD, incluidas las descritas en el Anexo II.',
      },
    ],
  },
  {
    key: 'subprocessors',
    title: 'Subencargados',
    when: (answers) => answers.hasSubprocessors?.value === true,
    render: (ctx) => [
      {
        type: 'paragraph',
        text: `El Encargado no contratará a otro encargado sin autorización previa por escrito del Responsable. Subencargados autorizados: ${ctx.text('subprocessorList')}. El subencargado asumirá las mismas obligaciones que este acuerdo. El Encargado responderá ante el Responsable por el cumplimiento de las obligaciones del subencargado.`,
      },
    ],
  },
  {
    key: 'transfers',
    title: 'Transferencias internacionales',
    when: (answers) => answers.internationalTransfers?.value === true,
    render: (ctx) => [
      {
        type: 'paragraph',
        text: `El Encargado no transferirá datos fuera del Espacio Económico Europeo salvo con autorización del Responsable y con garantías adecuadas. Países de destino: ${ctx.text('transferCountries')}. Garantías: ${safeguardLabel(ctx.answers.transferSafeguards?.value)}.`,
      },
    ],
  },
  {
    key: 'assistance',
    title: 'Asistencia al responsable',
    render: () => [
      {
        type: 'paragraph',
        text: 'El Encargado asistirá al Responsable, teniendo en cuenta la naturaleza del tratamiento, para atender los derechos de los interesados, realizar evaluaciones de impacto y consultar a la autoridad de control.',
      },
    ],
  },
  {
    key: 'breach',
    title: 'Violaciones de seguridad',
    render: (ctx) => [
      {
        type: 'paragraph',
        text: `El Encargado notificará al Responsable cualquier violación de la seguridad de los datos personales sin demora indebida y, en todo caso, en un plazo máximo de ${ctx.number('breachNotificationHours')} horas desde que tenga conocimiento, con la información del artículo 33.3 del RGPD.`,
      },
    ],
  },
  {
    key: 'audit',
    title: 'Auditoría',
    render: (ctx) => [
      {
        type: 'paragraph',
        text: `El Encargado pondrá a disposición del Responsable toda la información necesaria para demostrar el cumplimiento y permitirá auditorías, incluidas inspecciones, con un preaviso de ${ctx.number('auditNoticeDays')} días, salvo que exista una urgencia o lo exija la autoridad.`,
      },
    ],
  },
  {
    key: 'deletion',
    title: 'Devolución o supresión',
    render: (ctx) => [
      {
        type: 'paragraph',
        text: `Al finalizar la prestación, el Encargado ${deletionVerb(ctx.answers.deletionChoice?.value)} los datos personales y suprimirá las copias existentes, salvo que la ley exija conservarlos. Certificará por escrito la supresión cuando el Responsable lo solicite.`,
      },
    ],
  },
  {
    key: 'liability',
    title: 'Responsabilidad',
    render: () => [
      {
        type: 'paragraph',
        text: 'Cada Parte responderá de los daños causados por el tratamiento en los términos del artículo 82 del RGPD y de la normativa aplicable.',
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
  {
    key: 'annexI',
    title: 'Anexo I — Detalles del tratamiento',
    render: (ctx) => [
      {
        type: 'table',
        headers: ['Elemento', 'Detalle'],
        rows: [
          ['Responsable', `${ctx.text('controllerName')} (${ctx.text('controllerCif')})`],
          ['Encargado', `${ctx.text('processorName')} (${ctx.text('processorCif')})`],
          ['Servicio', ctx.text('serviceDescription')],
          ['Duración', ctx.text('processingDuration')],
          ['Naturaleza', ctx.text('processingNature')],
          ['Finalidad', ctx.text('processingPurpose')],
          ['Categorías de datos', ctx.text('dataCategories')],
          ['Categorías de interesados', ctx.text('dataSubjectCategories')],
          [
            'Categorías especiales',
            ctx.boolean('specialCategories')
              ? 'Sí, categorías del artículo 9 del RGPD'
              : 'No se prevén',
          ],
          [
            'Subencargados',
            ctx.boolean('hasSubprocessors') ? ctx.text('subprocessorList') : 'No se prevén',
          ],
          [
            'Transferencias',
            ctx.boolean('internationalTransfers')
              ? `${ctx.text('transferCountries')} (${safeguardLabel(ctx.answers.transferSafeguards?.value)})`
              : 'No se prevén',
          ],
        ],
      },
    ],
  },
  {
    key: 'annexII',
    title: 'Anexo II — Medidas de seguridad',
    render: (ctx) => [
      {
        type: 'paragraph',
        text: 'El Encargado aplicará, como mínimo, las siguientes medidas técnicas y organizativas:',
      },
      {
        type: 'list',
        items: splitList(ctx.text('securityMeasures')),
      },
    ],
  },
];

function signatures(ctx: ClauseContext): SignatureParty[] {
  return [
    {
      label: 'Responsable del tratamiento',
      name: ctx.text('controllerName'),
      representative: ctx.text('controllerRepresentative'),
      place: ctx.text('signPlace'),
      date: ctx.date('effectiveDate'),
    },
    {
      label: 'Encargado del tratamiento',
      name: ctx.text('processorName'),
      representative: ctx.text('processorRepresentative'),
      place: ctx.text('signPlace'),
      date: ctx.date('effectiveDate'),
    },
  ];
}

export const dpa = new TemplateVersion(metadata, questions, clauses, signatures);
