import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Prelegal — Borradores legales para empresas',
  description:
    'Genera borradores de NDA, pilotos de software y acuerdos de tratamiento de datos a partir de plantillas revisables.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="min-h-dvh antialiased">{children}</body>
    </html>
  );
}
