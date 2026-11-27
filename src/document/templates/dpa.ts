import { TemplateVersion } from '../TemplateVersion';
import type { Clause, ClauseContext, Question, SignatureParty, TemplateMetadata } from '../types';
import {
  cifValidator,
  integerBetween,
  quantity,
  requiredLongText,
  requiredText,
  splitList,
} from './shared';

const metadata: TemplateMetadata = {
  id: 'dpa',
  version: '1.1.0',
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
    notes:
      'Pendiente de revisión por abogado español antes de su uso en producción. v1.1.0: cobertura completa del artículo 28.3 RGPD (obligaciones del responsable, subencargo con autorización general, preaviso y derecho de oposición, asistencia de los artículos 32 a 36, información y auditorías) y referencias a los artículos 5, 33 y 34 de la LOPDGDD.',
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

/** Safeguard as it reads inside a sentence, with its article. */
function safeguardPhrase(value: unknown): string {
  switch (value) {
    case 'scc':
      return 'las cláusulas contractuales tipo adoptadas por la Comisión Europea';
    case 'adequacy':
      return 'una decisión de adecuación de la Comisión Europea';
    case 'bcr':
      return 'normas corporativas vinculantes aprobadas';
    default:
      return 'otras garantías adecuadas del artículo 46 del RGPD';
  }
}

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

const subprocessorFlowDown =
  'El Encargado impondrá a cada subencargado, mediante contrato u otro acto jurídico, las mismas obligaciones de protección de datos que establece este acuerdo, en particular la prestación de garantías suficientes de aplicación de medidas técnicas y organizativas apropiadas. Si el subencargado incumple sus obligaciones, el Encargado seguirá siendo plenamente responsable ante el Responsable del cumplimiento de las obligaciones del subencargado.';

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
        text: `En el marco del servicio de ${ctx.text('serviceDescription')}, el Responsable encarga al Encargado el tratamiento de datos personales conforme a este acuerdo, al artículo 28 del Reglamento (UE) 2016/679 (RGPD) y al artículo 33 de la Ley Orgánica 3/2018, de Protección de Datos Personales y garantía de los derechos digitales (LOPDGDD). El acceso del Encargado a los datos no tendrá la consideración de comunicación de datos siempre que se cumpla lo previsto en este acuerdo.`,
      },
    ],
  },
  {
    key: 'object',
    title: 'Objeto y duración',
    render: (ctx) => [
      {
        type: 'paragraph',
        text: `Este acuerdo tiene por objeto regular el tratamiento de datos personales que el Encargado realizará por cuenta del Responsable para prestar el servicio descrito. El tratamiento se extenderá durante ${ctx.text('processingDuration')}.`,
      },
      {
        type: 'paragraph',
        text: 'Las obligaciones de este acuerdo se mantendrán mientras el Encargado conserve datos personales por cuenta del Responsable, aun después de finalizado el servicio. El deber de confidencialidad subsistirá tras su terminación.',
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
      {
        type: 'paragraph',
        text: 'Si el Encargado determinara los fines y medios del tratamiento o destinara los datos a una finalidad distinta, será considerado responsable de ese tratamiento, conforme al artículo 28.10 del RGPD y al artículo 33.2 de la LOPDGDD.',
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
          ? 'Se prevé el tratamiento de categorías especiales de datos del artículo 9 del RGPD. El Responsable garantiza que concurre alguna de las circunstancias del artículo 9.2 del RGPD. El Encargado aplicará, además de las medidas del Anexo II, restricciones de acceso y medidas de seguridad reforzadas adecuadas a la naturaleza de estos datos.'
          : 'No se prevé el tratamiento de categorías especiales de datos del artículo 9 del RGPD. Si el Responsable necesitara encargar su tratamiento, las Partes modificarán previamente este acuerdo por escrito.',
      },
    ],
  },
  {
    key: 'controllerObligations',
    title: 'Obligaciones y derechos del responsable',
    render: () => [
      {
        type: 'paragraph',
        text: 'El Responsable se obliga a: (i) facilitar al Encargado los datos personales necesarios para prestar el servicio; (ii) documentar por escrito sus instrucciones sobre el tratamiento; (iii) garantizar que el tratamiento cuenta con una base jurídica válida y que los interesados han sido debidamente informados; (iv) realizar, cuando proceda, la evaluación de impacto y la consulta previa a la autoridad de control; y (v) velar, antes y durante el tratamiento, por que el Encargado cumpla el RGPD.',
      },
      {
        type: 'paragraph',
        text: 'El Responsable podrá supervisar el tratamiento, incluso mediante las auditorías e inspecciones previstas en este acuerdo, y modificar sus instrucciones por escrito.',
      },
    ],
  },
  {
    key: 'instructions',
    title: 'Instrucciones del responsable',
    render: () => [
      {
        type: 'paragraph',
        text: 'El Encargado tratará los datos personales únicamente siguiendo las instrucciones documentadas del Responsable, recogidas en este acuerdo y sus anexos o comunicadas posteriormente por escrito, incluidas las relativas a las transferencias de datos personales a un tercer país o a una organización internacional.',
      },
      {
        type: 'paragraph',
        text: 'Si el Derecho de la Unión o de los Estados miembros obliga al Encargado a realizar un tratamiento distinto, el Encargado informará al Responsable de esa exigencia legal antes de efectuarlo, salvo que dicho Derecho lo prohíba por razones importantes de interés público.',
      },
      {
        type: 'paragraph',
        text: 'El Encargado informará inmediatamente al Responsable si, en su opinión, una instrucción infringe el RGPD, la LOPDGDD u otras disposiciones de protección de datos de la Unión o de los Estados miembros.',
      },
    ],
  },
  {
    key: 'confidentiality',
    title: 'Confidencialidad',
    render: () => [
      {
        type: 'paragraph',
        text: 'El Encargado garantizará que las personas autorizadas para tratar los datos personales se han comprometido expresamente y por escrito a respetar su confidencialidad o están sujetas a una obligación legal de confidencialidad, conforme al artículo 5 de la LOPDGDD. Este deber subsistirá aunque haya finalizado su relación con el Encargado.',
      },
      {
        type: 'paragraph',
        text: 'El Encargado limitará el acceso a las personas que necesiten conocer los datos para prestar el servicio y les facilitará la formación necesaria en protección de datos.',
      },
    ],
  },
  {
    key: 'security',
    title: 'Seguridad',
    render: () => [
      {
        type: 'paragraph',
        text: 'El Encargado aplicará las medidas técnicas y organizativas apropiadas para garantizar un nivel de seguridad adecuado al riesgo, conforme al artículo 32 del RGPD, teniendo en cuenta el estado de la técnica, los costes de aplicación y la naturaleza, el alcance, el contexto y los fines del tratamiento. Estas medidas incluirán, como mínimo, las descritas en el Anexo II.',
      },
      {
        type: 'paragraph',
        text: 'El Encargado revisará periódicamente la eficacia de las medidas y no reducirá su nivel de protección sin el consentimiento previo por escrito del Responsable.',
      },
    ],
  },
  {
    key: 'subprocessors',
    title: 'Subencargados',
    render: (ctx) =>
      ctx.value('hasSubprocessors') === null
        ? [{ type: 'paragraph', text: ctx.text('hasSubprocessors') }]
        : ctx.boolean('hasSubprocessors')
          ? [
              {
                type: 'paragraph',
                text: `El Responsable otorga autorización general por escrito para que el Encargado recurra a los siguientes subencargados: ${ctx.text('subprocessorList')}.`,
              },
              {
                type: 'paragraph',
                text: 'El Encargado informará por escrito al Responsable de cualquier incorporación o sustitución prevista de subencargados con una antelación mínima de quince (15) días, indicando su identidad y los servicios subcontratados. Dentro de ese plazo, el Responsable podrá oponerse al cambio por motivos razonables relacionados con la protección de datos; en tal caso, el Encargado no podrá recurrir al nuevo subencargado.',
              },
              {
                type: 'paragraph',
                text: subprocessorFlowDown,
              },
            ]
          : [
              {
                type: 'paragraph',
                text: 'El Encargado no recurrirá a otro encargado sin la autorización previa por escrito, específica o general, del Responsable. En caso de autorización general, el Encargado informará al Responsable de cualquier cambio previsto y le dará la oportunidad de oponerse.',
              },
              {
                type: 'paragraph',
                text: subprocessorFlowDown,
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
        text: `El Responsable autoriza la transferencia de datos personales fuera del Espacio Económico Europeo a los siguientes países: ${ctx.text('transferCountries')}. Las transferencias se ampararán en ${safeguardPhrase(ctx.answers.transferSafeguards?.value)}, conforme al capítulo V del RGPD.`,
      },
      {
        type: 'paragraph',
        text: 'Cualquier otra transferencia, incluidas las que realicen los subencargados, requerirá instrucción documentada del Responsable y garantías adecuadas. El Encargado facilitará al Responsable, a su solicitud, copia de las garantías aplicadas.',
      },
    ],
  },
  {
    key: 'assistance',
    title: 'Asistencia al responsable',
    render: () => [
      {
        type: 'paragraph',
        text: 'Teniendo en cuenta la naturaleza del tratamiento, el Encargado asistirá al Responsable, mediante medidas técnicas y organizativas apropiadas y siempre que sea posible, para que este pueda responder a las solicitudes de ejercicio de los derechos de los interesados previstos en el capítulo III del RGPD: acceso, rectificación, supresión, limitación, portabilidad, oposición y no ser objeto de decisiones individuales automatizadas.',
      },
      {
        type: 'paragraph',
        text: 'Si un interesado ejerce sus derechos ante el Encargado, este trasladará la solicitud al Responsable sin dilación, con tiempo suficiente para que pueda atenderla dentro del plazo legal, y no la contestará salvo instrucción del Responsable.',
      },
      {
        type: 'paragraph',
        text: 'Teniendo en cuenta la naturaleza del tratamiento y la información a su disposición, el Encargado ayudará también al Responsable a cumplir las obligaciones de los artículos 32 a 36 del RGPD: seguridad del tratamiento, notificación de violaciones de seguridad a la autoridad de control, comunicación a los interesados, evaluaciones de impacto y consulta previa.',
      },
    ],
  },
  {
    key: 'breach',
    title: 'Violaciones de seguridad',
    render: (ctx) => [
      {
        type: 'paragraph',
        text: `El Encargado notificará al Responsable toda violación de la seguridad de los datos personales sin dilación indebida y, en todo caso, en un plazo máximo de ${quantity(ctx, 'breachNotificationHours', 'hora', 'horas')} desde que tenga conocimiento de ella, junto con la información del artículo 33.3 del RGPD de que disponga. Si no fuera posible facilitar toda la información a la vez, la facilitará de forma gradual sin dilación indebida.`,
      },
      {
        type: 'paragraph',
        text: 'El Encargado adoptará de inmediato las medidas necesarias para mitigar los efectos de la violación y documentará la incidencia. No notificará la violación a la autoridad de control ni a los interesados salvo instrucción del Responsable o exigencia legal.',
      },
    ],
  },
  {
    key: 'audit',
    title: 'Auditoría',
    render: (ctx) => [
      {
        type: 'paragraph',
        text: 'El Encargado pondrá a disposición del Responsable toda la información necesaria para demostrar el cumplimiento de las obligaciones del artículo 28 del RGPD y de este acuerdo.',
      },
      {
        type: 'paragraph',
        text: `El Encargado permitirá y contribuirá a la realización de auditorías, incluidas inspecciones, por parte del Responsable o de otro auditor autorizado por este y sujeto a confidencialidad, con un preaviso de ${quantity(ctx, 'auditNoticeDays', 'día', 'días')}, salvo urgencia, violación de seguridad o requerimiento de la autoridad de control.`,
      },
      {
        type: 'paragraph',
        text: 'El Encargado informará inmediatamente al Responsable si, en su opinión, una instrucción relativa a la información o a las auditorías infringe la normativa de protección de datos.',
      },
    ],
  },
  {
    key: 'records',
    title: 'Registro de actividades y delegado de protección de datos',
    render: () => [
      {
        type: 'paragraph',
        text: 'Cuando le resulte exigible, el Encargado llevará el registro de las categorías de actividades de tratamiento efectuadas por cuenta del Responsable previsto en el artículo 30.2 del RGPD. Asimismo, designará un delegado de protección de datos cuando lo exijan el artículo 37 del RGPD o el artículo 34 de la LOPDGDD y comunicará su identidad al Responsable.',
      },
    ],
  },
  {
    key: 'deletion',
    title: 'Devolución o supresión',
    render: (ctx) => [
      {
        type: 'paragraph',
        text: `Al finalizar la prestación del servicio, el Encargado, según lo elegido por el Responsable, ${deletionVerb(ctx.answers.deletionChoice?.value)} todos los datos personales y suprimirá las copias existentes, salvo que el Derecho de la Unión o de los Estados miembros exija su conservación, en cuyo caso los devolverá al Responsable. Certificará por escrito la devolución o supresión cuando el Responsable lo solicite.`,
      },
      {
        type: 'paragraph',
        text: 'Conforme al artículo 33.4 de la LOPDGDD, el Encargado podrá conservar los datos debidamente bloqueados mientras puedan derivarse responsabilidades de su relación con el Responsable.',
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
        text: `Este acuerdo se rige por la legislación española. Las Partes se someten expresamente, con renuncia a cualquier otro fuero que pudiera corresponderles, a la jurisdicción exclusiva de los juzgados y tribunales de ${ctx.text('governingLawCity')}.`,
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
