import type { TemplateVersion } from '../TemplateVersion';
import type { TemplateId } from '../types';
import { dpa } from './dpa';
import { mutualNda } from './mutual-nda';
import { softwarePilot } from './software-pilot';
import { unilateralNda } from './unilateral-nda';

const templates = [mutualNda, unilateralNda, softwarePilot, dpa] as const;

export function listTemplates(): readonly TemplateVersion[] {
  return templates;
}

export function getTemplate(id: TemplateId, version?: string): TemplateVersion {
  const template = templates.find((item) => item.id === id);
  if (!template) {
    throw new Error(`Plantilla desconocida: ${id}`);
  }
  if (version && template.version !== version) {
    throw new Error(`La versión ${version} de la plantilla ${id} no está disponible.`);
  }
  return template;
}
