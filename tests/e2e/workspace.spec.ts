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
