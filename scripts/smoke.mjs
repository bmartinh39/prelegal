import assert from 'node:assert/strict';

const baseUrl = process.env.BASE_URL ?? 'http://127.0.0.1:3000';

const ndaValues = {
  partyAName: 'Acme Iberia, S.L.',
  partyACif: 'B12345678',
  partyAAddress: 'Calle Mayor 1, 28013 Madrid',
  partyARepresentative: 'Ana García, administradora única',
  partyBName: 'Beta Ventures, S.A.',
  partyBCif: 'A87654321',
  partyBAddress: 'Passeig de Gràcia 10, 08007 Barcelona',
  partyBRepresentative: 'Luis Pérez, director general',
  purpose: 'Evaluar una posible colaboración comercial y técnica.',
  effectiveDate: '2026-12-01',
  termType: 'fixed',
  termYears: 3,
  confidentialityYears: '5',
  returnOrDestroy: 'either',
  includeIP: true,
  includeNonSolicitation: false,
  governingLawCity: 'Madrid',
  signPlace: 'Madrid',
};

const pilotValues = {
  providerName: 'Acme Software, S.L.',
  providerCif: 'B12345678',
  providerAddress: 'Calle Mayor 1, 28013 Madrid',
  providerRepresentative: 'Ana García, consejera delegada',
  customerName: 'Beta Ventures, S.A.',
  customerCif: 'A87654321',
  customerAddress: 'Passeig de Gràcia 10, 08007 Barcelona',
  customerRepresentative: 'Luis Pérez, director de operaciones',
  productName: 'Acme Analytics',
  productDescription: 'Plataforma de analítica de datos con cuadros de mando y alertas.',
  pilotStart: '2026-12-01',
  pilotEnd: '2027-03-01',
  evaluationPurpose: 'Evaluar la integración con los sistemas del cliente y la usabilidad.',
  successCriteria: 'Al menos veinte usuarios activos y una integración estable con el ERP.',
  fees: 'paid',
  feeAmount: 5000,
  feedbackOwner: 'provider',
  dataProcessing: true,
  exclusivity: true,
  liabilityCap: 'amount',
  liabilityCapAmount: 10000,
  terminationNoticeDays: 30,
  governingLawCity: 'Madrid',
  signPlace: 'Madrid',
};

const dpaValues = {
  controllerName: 'Acme Iberia, S.L.',
  controllerCif: 'B12345678',
  controllerAddress: 'Calle Mayor 1, 28013 Madrid',
  controllerRepresentative: 'Ana García, responsable de protección de datos',
  processorName: 'Cloud Services, S.A.',
  processorCif: 'A87654321',
  processorAddress: 'Calle Tecnología 5, 28020 Madrid',
  processorRepresentative: 'Luis Pérez, director general',
  effectiveDate: '2026-12-01',
  serviceDescription: 'Servicio de alojamiento y soporte de la plataforma de gestión.',
  processingDuration: 'Durante la vigencia del contrato de servicios.',
  processingNature: 'Recogida, almacenamiento, consulta, modificación y supresión.',
  processingPurpose: 'Prestación del servicio de alojamiento y soporte.',
  dataCategories: 'Datos identificativos y de contacto.',
  dataSubjectCategories: 'Empleados y clientes del responsable.',
  specialCategories: false,
  hasSubprocessors: true,
  subprocessorList: 'Amazon Web Services (alojamiento); Zendesk (soporte).',
  internationalTransfers: true,
  transferCountries: 'Estados Unidos',
  transferSafeguards: 'scc',
  securityMeasures:
    'Cifrado en tránsito y en reposo\nControl de acceso basado en roles\nCopias de seguridad diarias',
  breachNotificationHours: 24,
  auditNoticeDays: 15,
  deletionChoice: 'delete',
  governingLawCity: 'Madrid',
  signPlace: 'Madrid',
};

const templates = {
  'mutual-nda': ndaValues,
  'unilateral-nda': ndaValues,
  'software-pilot': pilotValues,
  dpa: dpaValues,
};

async function request(path, options) {
  const response = await fetch(`${baseUrl}${path}`, options);
  const body = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(
      `${options?.method ?? 'GET'} ${path} → ${response.status}: ${body?.error ?? ''}`,
    );
  }
  return body;
}

async function post(path, body) {
  return request(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

const home = await fetch(baseUrl);
assert.equal(home.status, 200);
assert.match(await home.text(), /Prelegal/);

for (const [templateId, values] of Object.entries(templates)) {
  let view = await post('/api/drafts', { templateId });
  const id = view.draft.id;

  for (let step = 0; step < 100 && view.question; step += 1) {
    const question = view.question;
    const value = values[question.key];
    assert.notEqual(value, undefined, `Falta un valor de prueba para ${question.key}`);

    if (question.type === 'text' || question.type === 'longtext' || question.type === 'list') {
      view = await post(`/api/drafts/${id}/messages`, { text: String(value) });
      if (view.confirmation) {
        view = await post(`/api/drafts/${id}/messages`, { text: 'sí' });
      }
    } else {
      view = await post(`/api/drafts/${id}/answers`, { key: question.key, value });
    }
  }

  assert.equal(view.question, null, `${templateId}: el cuestionario no se completó`);
  assert.equal(view.document.incomplete, false, `${templateId}: el documento sigue incompleto`);

  const edited = view.answered.find((item) => item.question.type === 'text');
  assert.ok(edited, `${templateId}: no hay respuestas de texto para cambiar`);
  const newValue = `${edited.value} (modificado)`;
  view = await post(`/api/drafts/${id}/messages`, {
    text: newValue,
    questionKey: edited.question.key,
  });
  if (view.confirmation) {
    view = await post(`/api/drafts/${id}/messages`, { text: 'sí' });
  }
  assert.ok(
    JSON.stringify(view.document.blocks).includes(newValue),
    `${templateId}: el cambio de «${edited.question.label}» no llegó al documento`,
  );

  const page = await fetch(`${baseUrl}/drafts/${id}`);
  assert.equal(page.status, 200);
  assert.ok(
    (await page.text()).includes(newValue),
    `${templateId}: la página no muestra el cambio`,
  );

  const exportResponse = await fetch(`${baseUrl}/api/drafts/${id}/export/docx`);
  assert.equal(exportResponse.status, 200);
  const buffer = Buffer.from(await exportResponse.arrayBuffer());
  assert.ok(buffer.length > 1000, `${templateId}: el DOCX es demasiado pequeño`);
  assert.equal(buffer.subarray(0, 2).toString(), 'PK');

  console.log(
    `smoke ${templateId} ok — ${view.conversation.messages.length} mensajes, ${buffer.length} bytes DOCX`,
  );
}
