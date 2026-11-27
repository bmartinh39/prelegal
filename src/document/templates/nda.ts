import { TemplateVersion } from '../TemplateVersion';
import type {
  Answers,
  Clause,
  ClauseContext,
  Question,
  SignatureParty,
  TemplateMetadata,
} from '../types';
import { cifValidator, integerBetween, quantity, requiredLongText, requiredText } from './shared';

type NdaMode = 'mutual' | 'unilateral';

function roleA(mode: NdaMode): string {
  return mode === 'mutual' ? 'Parte A' : 'Parte Divulgadora';
}

function roleB(mode: NdaMode): string {
  return mode === 'mutual' ? 'Parte B' : 'Parte Receptora';
}

function partyQuestions(mode: NdaMode): Question[] {
  const a = roleA(mode);
  const b = roleB(mode);

  return [
    {
      key: 'partyAName',
      section: 'Partes',
      label: `Denominación de la ${a}`,
      prompt: `¿Cuál es la denominación social de la ${a}?`,
      type: 'text',
      critical: true,
      validate: requiredText(2, 200),
    },
    {
      key: 'partyACif',
      section: 'Partes',
      label: `CIF/NIF de la ${a}`,
      prompt: `¿Cuál es el CIF/NIF de la ${a}?`,
      type: 'text',
      critical: true,
      validate: cifValidator,
    },
    {
      key: 'partyAAddress',
      section: 'Partes',
      label: `Domicilio de la ${a}`,
      prompt: `¿Cuál es el domicilio social de la ${a}?`,
      type: 'text',
      critical: true,
      validate: requiredText(5, 300),
    },
    {
      key: 'partyARepresentative',
      section: 'Partes',
      label: `Representante de la ${a}`,
      prompt: `¿Quién representa a la ${a}?`,
      help: 'Indica nombre y cargo, por ejemplo: Ana García, administradora única.',
      type: 'text',
      critical: true,
      validate: requiredText(2, 200),
    },
    {
      key: 'partyBName',
      section: 'Partes',
      label: `Denominación de la ${b}`,
      prompt: `¿Cuál es la denominación social de la ${b}?`,
      type: 'text',
      critical: true,
      validate: requiredText(2, 200),
    },
    {
      key: 'partyBCif',
      section: 'Partes',
      label: `CIF/NIF de la ${b}`,
      prompt: `¿Cuál es el CIF/NIF de la ${b}?`,
      type: 'text',
      critical: true,
      validate: cifValidator,
    },
    {
      key: 'partyBAddress',
      section: 'Partes',
      label: `Domicilio de la ${b}`,
      prompt: `¿Cuál es el domicilio social de la ${b}?`,
      type: 'text',
      critical: true,
      validate: requiredText(5, 300),
    },
    {
      key: 'partyBRepresentative',
      section: 'Partes',
      label: `Representante de la ${b}`,
      prompt: `¿Quién representa a la ${b}?`,
      help: 'Indica nombre y cargo, por ejemplo: Luis Pérez, director general.',
      type: 'text',
      critical: true,
      validate: requiredText(2, 200),
    },
    {
      key: 'purpose',
      section: 'Objeto y vigencia',
      label: 'Finalidad del intercambio',
      prompt:
        mode === 'mutual'
          ? '¿Para qué vais a intercambiar información confidencial?'
          : '¿Para qué se revelará la información confidencial a la Parte Receptora?',
      type: 'longtext',
      critical: true,
      validate: requiredLongText(10, 2000),
    },
    {
      key: 'effectiveDate',
      section: 'Objeto y vigencia',
      label: 'Fecha del acuerdo',
      prompt: '¿Qué fecha tendrá el acuerdo?',
      help: 'Si aún no está firmado, indica la fecha prevista de firma.',
      type: 'date',
      critical: true,
    },
    {
      key: 'termType',
      section: 'Objeto y vigencia',
      label: 'Duración del acuerdo',
      prompt: '¿Qué duración tendrá el acuerdo?',
      type: 'choice',
      options: [
        { value: 'fixed', label: 'Plazo determinado' },
        { value: 'indefinite', label: 'Indefinido hasta denuncia' },
      ],
    },
    {
      key: 'termYears',
      section: 'Objeto y vigencia',
      label: 'Años de duración',
      prompt: '¿Cuántos años durará el acuerdo?',
      type: 'number',
      when: (answers) => answers.termType?.value === 'fixed',
      validate: integerBetween(1, 20, 'años'),
    },
    {
      key: 'confidentialityYears',
      section: 'Objeto y vigencia',
      label: 'Plazo de confidencialidad',
      prompt: '¿Cuánto tiempo se mantendrá la confidencialidad tras la terminación?',
      type: 'choice',
      options: [
        { value: '2', label: 'Dos años' },
        { value: '3', label: 'Tres años' },
        { value: '5', label: 'Cinco años' },
        { value: '10', label: 'Diez años' },
        { value: 'indefinite', label: 'Indefinido' },
      ],
    },
    {
      key: 'returnOrDestroy',
      section: 'Obligaciones',
      label: 'Devolución o destrucción',
      prompt: 'Al terminar, ¿qué debe hacerse con la información confidencial?',
      type: 'choice',
      options: [
        { value: 'return', label: 'Devolverla' },
        { value: 'destroy', label: 'Destruirla' },
        { value: 'either', label: 'Devolverla o destruirla' },
      ],
    },
    {
      key: 'includeIP',
      section: 'Cláusulas opcionales',
      label: 'Cláusula de propiedad intelectual',
      prompt: '¿Quieres incluir una cláusula de propiedad intelectual?',
      type: 'boolean',
    },
    {
      key: 'includeNonSolicitation',
      section: 'Cláusulas opcionales',
      label: 'Cláusula de no captación',
      prompt: '¿Quieres incluir una cláusula de no captación de empleados?',
      type: 'boolean',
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
}

function confidentialityPeriod(answers: Answers): string {
  switch (answers.confidentialityYears?.value) {
    case '2':
      return 'dos (2) años';
    case '3':
      return 'tres (3) años';
    case '5':
      return 'cinco (5) años';
    case '10':
      return 'diez (10) años';
    case 'indefinite':
      return 'tiempo indefinido';
    default:
      return '«Pendiente: plazo de confidencialidad»';
  }
}

function ndaClauses(mode: NdaMode): Clause[] {
  const a = roleA(mode);
  const b = roleB(mode);
  const mutual = mode === 'mutual';

  const returnVerb = (answers: Answers): string => {
    switch (answers.returnOrDestroy?.value) {
      case 'return':
        return 'devolverá';
      case 'destroy':
        return 'destruirá';
      default:
        return 'devolverá o destruirá';
    }
  };

  return [
    {
      key: 'parties',
      title: 'Partes',
      render: (ctx) => [
        {
          type: 'paragraph',
          text: `De una parte, ${ctx.text('partyAName')}, con CIF ${ctx.text('partyACif')} y domicilio en ${ctx.text('partyAAddress')}, representada por ${ctx.text('partyARepresentative')} (en adelante, la «${a}»).`,
        },
        {
          type: 'paragraph',
          text: `De otra parte, ${ctx.text('partyBName')}, con CIF ${ctx.text('partyBCif')} y domicilio en ${ctx.text('partyBAddress')}, representada por ${ctx.text('partyBRepresentative')} (en adelante, la «${b}»).`,
        },
        {
          type: 'paragraph',
          text: mutual
            ? 'Ambas partes, conjuntamente, serán denominadas las «Partes».'
            : 'La Parte Divulgadora y la Parte Receptora serán denominadas conjuntamente las «Partes».',
        },
      ],
    },
    {
      key: 'purpose',
      title: 'Objeto',
      render: (ctx) => [
        {
          type: 'paragraph',
          text: mutual
            ? `Las Partes intercambiarán Información Confidencial con la finalidad de ${ctx.text('purpose')}.`
            : `La Parte Divulgadora podrá revelar a la Parte Receptora Información Confidencial con la finalidad de ${ctx.text('purpose')}.`,
        },
      ],
    },
    {
      key: 'definition',
      title: 'Información confidencial',
      render: () => [
        {
          type: 'paragraph',
          text: mutual
            ? 'Se considera «Información Confidencial» toda información, en cualquier soporte o formato, revelada por una Parte (la «Parte Divulgadora») a la otra (la «Parte Receptora»), incluyendo, sin carácter limitativo, información técnica, comercial, financiera, estratégica, de productos, clientes, proveedores, precios, planes de negocio y know-how, que esté identificada como confidencial o que, por su naturaleza, deba razonablemente considerarse confidencial.'
            : 'Se considera «Información Confidencial» toda información, en cualquier soporte o formato, revelada por la Parte Divulgadora a la Parte Receptora, incluyendo, sin carácter limitativo, información técnica, comercial, financiera, estratégica, de productos, clientes, proveedores, precios, planes de negocio y know-how, que esté identificada como confidencial o que, por su naturaleza, deba razonablemente considerarse confidencial.',
        },
      ],
    },
    {
      key: 'obligations',
      title: 'Obligaciones de confidencialidad',
      render: () => [
        {
          type: 'paragraph',
          text: mutual
            ? 'Cada Parte, respecto de la Información Confidencial que reciba de la otra, se obliga a: (i) utilizarla exclusivamente para la finalidad del acuerdo; (ii) no revelarla a terceros sin el consentimiento previo por escrito de la Parte Divulgadora; (iii) limitar el acceso a empleados, administradores y asesores profesionales que necesiten conocerla y estén sujetos a deberes de confidencialidad; (iv) protegerla con al menos el mismo grado de cuidado que su propia información confidencial y, en todo caso, con diligencia razonable; y (v) no copiarla salvo en la medida estrictamente necesaria para la finalidad. Cada Parte responderá del incumplimiento de estas obligaciones por las personas a las que haya dado acceso.'
            : 'La Parte Receptora se obliga a: (i) utilizar la Información Confidencial exclusivamente para la finalidad del acuerdo; (ii) no revelarla a terceros sin el consentimiento previo por escrito de la Parte Divulgadora; (iii) limitar el acceso a empleados, administradores y asesores profesionales que necesiten conocerla y estén sujetos a deberes de confidencialidad; (iv) protegerla con al menos el mismo grado de cuidado que su propia información confidencial y, en todo caso, con diligencia razonable; y (v) no copiarla salvo en la medida estrictamente necesaria para la finalidad. La Parte Receptora responderá del incumplimiento de estas obligaciones por las personas a las que haya dado acceso.',
        },
      ],
    },
    {
      key: 'exceptions',
      title: 'Excepciones',
      render: () => [
        {
          type: 'paragraph',
          text: 'No tendrá la consideración de Información Confidencial la información que la Parte Receptora acredite que: (i) sea o llegue a ser de dominio público sin incumplimiento de este acuerdo; (ii) ya conociera lícitamente con anterioridad a su revelación, sin obligación de confidencialidad; (iii) haya obtenido lícitamente de un tercero no sujeto a obligación de confidencialidad; o (iv) haya desarrollado de forma independiente sin utilizar la Información Confidencial.',
        },
        {
          type: 'paragraph',
          text: 'Si la Parte Receptora estuviera obligada por ley, resolución judicial o requerimiento de autoridad competente a revelar Información Confidencial, lo notificará previamente a la Parte Divulgadora en la medida en que sea legalmente posible, para que esta pueda solicitar las medidas de protección oportunas, y revelará únicamente la parte de la información que esté legalmente obligada a revelar.',
        },
      ],
    },
    {
      key: 'term',
      title: 'Plazo',
      render: (ctx) => {
        const start = ctx.date('effectiveDate');
        const period = confidentialityPeriod(ctx.answers);
        if (ctx.answers.termType?.value === 'fixed') {
          return [
            {
              type: 'paragraph',
              text: `El presente acuerdo entrará en vigor el ${start} y tendrá una duración de ${quantity(ctx, 'termYears', 'año', 'años')}. Las obligaciones de confidencialidad subsistirán durante ${period} desde su terminación.`,
            },
          ];
        }
        return [
          {
            type: 'paragraph',
            text: `El presente acuerdo entrará en vigor el ${start} y tendrá una duración indefinida hasta que ${mutual ? 'cualquiera de las Partes' : 'la Parte Divulgadora'} lo denuncie por escrito con un preaviso de treinta (30) días. Las obligaciones de confidencialidad subsistirán durante ${period} desde su terminación.`,
          },
        ];
      },
    },
    {
      key: 'return',
      title: 'Devolución o destrucción',
      render: (ctx) => [
        {
          type: 'paragraph',
          text: mutual
            ? `Al terminar el acuerdo, cada Parte, respecto de la Información Confidencial recibida de la otra, ${returnVerb(ctx.answers)} toda la información y sus copias, y certificará por escrito el cumplimiento de esta obligación cuando la otra Parte lo solicite, salvo que la ley exija conservarla. La información conservada por exigencia legal seguirá sujeta a este acuerdo.`
            : `Al terminar el acuerdo, la Parte Receptora ${returnVerb(ctx.answers)} toda la Información Confidencial y sus copias, y certificará por escrito el cumplimiento de esta obligación cuando la Parte Divulgadora lo solicite, salvo que la ley exija conservarla. La información conservada por exigencia legal seguirá sujeta a este acuerdo.`,
        },
      ],
    },
    {
      key: 'ip',
      title: 'Propiedad intelectual',
      when: (answers) => answers.includeIP?.value === true,
      render: () => [
        {
          type: 'paragraph',
          text: 'Nada en este acuerdo concede licencia ni derecho alguno sobre la Información Confidencial ni sobre la propiedad intelectual o industrial de la Parte Divulgadora. Todos los derechos permanecen en sus titulares.',
        },
      ],
    },
    {
      key: 'nonSolicitation',
      title: 'No captación',
      when: (answers) => answers.includeNonSolicitation?.value === true,
      render: () => [
        {
          type: 'paragraph',
          text: mutual
            ? `Durante la vigencia del acuerdo y durante los doce (12) meses siguientes a su terminación, ninguna de las Partes captará ni contratará directamente a empleados de la otra que hayan participado en el intercambio de Información Confidencial, sin su consentimiento previo por escrito. Esta restricción no impide responder a ofertas de empleo públicas y no dirigidas.`
            : `Durante la vigencia del acuerdo y durante los doce (12) meses siguientes a su terminación, la Parte Receptora no captará ni contratará directamente a empleados de la Parte Divulgadora que hayan participado en el intercambio de Información Confidencial, sin su consentimiento previo por escrito. Esta restricción no impide responder a ofertas de empleo públicas y no dirigidas.`,
        },
      ],
    },
    {
      key: 'warranty',
      title: 'Ausencia de garantías',
      render: () => [
        {
          type: 'paragraph',
          text: 'La Información Confidencial se proporciona «tal cual». La Parte Divulgadora no otorga garantía alguna sobre su exactitud, integridad o idoneidad para un fin concreto.',
        },
      ],
    },
    {
      key: 'remedies',
      title: 'Incumplimiento',
      render: () => [
        {
          type: 'paragraph',
          text: 'Las Partes reconocen que el incumplimiento de las obligaciones de confidencialidad puede causar daños irreparables. La Parte perjudicada podrá solicitar medidas cautelares y la indemnización de los daños y perjuicios sufridos, sin perjuicio de cualesquiera otras acciones legales.',
        },
        {
          type: 'paragraph',
          text: 'La Información Confidencial que constituya secreto empresarial gozará, además, de la protección prevista en la Ley 1/2019, de 20 de febrero, de Secretos Empresariales. Las Partes reconocen que este acuerdo constituye una medida razonable para mantener su carácter secreto a los efectos de dicha ley, y que su obtención, utilización o revelación sin consentimiento podrá dar lugar a las acciones que en ella se prevén.',
        },
      ],
    },
    {
      key: 'dataProtection',
      title: 'Protección de datos',
      render: () => [
        {
          type: 'paragraph',
          text: 'Si la Información Confidencial incluye datos personales, la Parte Receptora los tratará de conformidad con el Reglamento (UE) 2016/679 (RGPD) y la Ley Orgánica 3/2018 (LOPDGDD), únicamente para la finalidad del acuerdo y aplicando medidas de seguridad adecuadas. Cada Parte actuará como responsable independiente respecto de los datos de contacto de los representantes y empleados de la otra. Si una Parte llegara a tratar datos personales por cuenta de la otra, las Partes suscribirán previamente un acuerdo de encargo de tratamiento conforme al artículo 28 del RGPD.',
        },
      ],
    },
    {
      key: 'notices',
      title: 'Notificaciones',
      render: () => [
        {
          type: 'paragraph',
          text: 'Las notificaciones se dirigirán por escrito a los domicilios indicados en el encabezamiento de este acuerdo, o a la dirección de correo electrónico que cada Parte comunique a la otra. Se considerarán recibidas en la fecha de entrega o envío fehaciente.',
        },
      ],
    },
    {
      key: 'entireAgreement',
      title: 'Integridad del acuerdo',
      render: () => [
        {
          type: 'paragraph',
          text: 'Este acuerdo constituye el acuerdo íntegro entre las Partes sobre su objeto y sustituye a cualquier acuerdo, negociación o entendimiento previo. Solo podrá modificarse mediante documento escrito firmado por ambas Partes.',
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
}

function ndaSignatures(mode: NdaMode) {
  return (ctx: ClauseContext): SignatureParty[] => [
    {
      label: roleA(mode),
      name: ctx.text('partyAName'),
      representative: ctx.text('partyARepresentative'),
      place: ctx.text('signPlace'),
      date: ctx.date('effectiveDate'),
    },
    {
      label: roleB(mode),
      name: ctx.text('partyBName'),
      representative: ctx.text('partyBRepresentative'),
      place: ctx.text('signPlace'),
      date: ctx.date('effectiveDate'),
    },
  ];
}

function ndaMetadata(mode: NdaMode): TemplateMetadata {
  const mutual = mode === 'mutual';
  return {
    id: mutual ? 'mutual-nda' : 'unilateral-nda',
    version: '1.1.0',
    title: mutual
      ? 'Acuerdo de confidencialidad mutuo (NDA bilateral)'
      : 'Acuerdo de confidencialidad unilateral (NDA)',
    description: mutual
      ? 'NDA bilateral para proteger la información que dos empresas comparten al explorar una colaboración, un proyecto o una due diligence.'
      : 'NDA unilateral para proteger la información que una empresa revela a otra en el marco de una evaluación, una propuesta o una prestación de servicios.',
    jurisdiction: 'ES',
    language: 'es',
    source: {
      kind: 'own-drafting',
      reference:
        'Redacción propia de Prelegal. El modelo de acuerdo de confidencialidad de la OEPM se cita únicamente como referencia estructural; no se reproduce texto de terceros.',
      url: 'https://www.oepm.es/',
      reuseTerms:
        'Texto original de Prelegal. Su uso en producción requiere revisión por abogado español.',
    },
    legalReview: {
      status: 'pending',
      notes:
        'Pendiente de revisión por abogado español antes de su uso en producción. v1.1.0: referencia a la Ley 1/2019 de Secretos Empresariales, carga de la prueba de las excepciones, revelación legalmente exigida limitada y con preaviso, responsabilidad por las personas con acceso y no captación limitada a doce meses.',
    },
  };
}

export function createNdaTemplate(mode: NdaMode): TemplateVersion {
  return new TemplateVersion(
    ndaMetadata(mode),
    partyQuestions(mode),
    ndaClauses(mode),
    ndaSignatures(mode),
  );
}
