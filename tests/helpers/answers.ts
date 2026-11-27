import type { Answers, AnswerValue } from '@/document/types';

export function confirmed(
  values: Record<string, AnswerValue>,
  now = '2026-11-27T10:00:00.000Z',
): Answers {
  return Object.fromEntries(
    Object.entries(values).map(([key, value]) => [
      key,
      { value, state: 'confirmed' as const, provenance: 'user' as const, updatedAt: now },
    ]),
  );
}

export const mutualNdaValues: Record<string, AnswerValue> = {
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

export const dpaValues: Record<string, AnswerValue> = {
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

export const pilotValues: Record<string, AnswerValue> = {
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
