import { expect, test } from '@playwright/test';

test('responde una pregunta, confirma y ve el documento actualizado', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('button', { name: 'Crear borrador' }).first().click();

  await expect(page.getByText('Asistente')).toBeVisible();
  await expect(page.getByText('¿Cuál es la denominación social de la Parte A?')).toBeVisible();

  await page.getByPlaceholder('Escribe tu respuesta…').fill('Acme Iberia, S.L.');
  await page.getByRole('button', { name: 'Enviar respuesta' }).click();

  await expect(page.getByText('Confirma el dato')).toBeVisible();
  await page.getByRole('button', { name: 'Sí, es correcto' }).click();

  await expect(page.getByText('¿Cuál es el CIF/NIF de la Parte A?')).toBeVisible();
  await expect(page.getByLabel('Vista previa del documento')).toContainText('Acme Iberia, S.L.');
});

test('cambia una respuesta confirmada desde la lista de respuestas', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Crear borrador' }).first().click();

  await page.getByPlaceholder('Escribe tu respuesta…').fill('Acme Iberia, S.L.');
  await page.getByRole('button', { name: 'Enviar respuesta' }).click();
  await page.getByRole('button', { name: 'Sí, es correcto' }).click();

  await page.getByRole('button', { name: 'Respuestas (1)' }).click();
  await page.getByRole('button', { name: /^Cambiar / }).click();
  await expect(page.getByText('Cambiando')).toBeVisible();

  await page.getByPlaceholder('Escribe tu respuesta…').fill('Gamma Labs, S.L.');
  await page.getByRole('button', { name: 'Enviar respuesta' }).click();
  await page.getByRole('button', { name: 'Sí, es correcto' }).click();

  const preview = page.getByLabel('Vista previa del documento');
  await expect(preview).toContainText('Gamma Labs, S.L.');
  await expect(preview).not.toContainText('Acme Iberia, S.L.');
});
