export function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .trim();
}

export function parseYesNo(value: string): boolean | null {
  const normalized = normalizeText(value);
  if (/^(si|yes|correcto|confirmo|vale|ok|de acuerdo|claro)\b/.test(normalized)) return true;
  if (/^(no|nop|incorrecto|corrige|corregir)\b/.test(normalized)) return false;
  return null;
}
