import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from 'docx';
import type { DocumentBlock, RenderedDocument, SignatureParty } from '@/document/types';

const BODY_SIZE = 22;
const CLAUSE_SIZE = 24;
const NOTE_SIZE = 18;

function table(headers: string[], rows: string[][]): Table {
  const width = Math.floor(100 / headers.length);
  const headerRow = new TableRow({
    children: headers.map(
      (header) =>
        new TableCell({
          width: { size: width, type: WidthType.PERCENTAGE },
          shading: { fill: 'F5F5F4' },
          children: [
            new Paragraph({
              children: [new TextRun({ text: header, bold: true, size: 20 })],
            }),
          ],
        }),
    ),
  });

  const bodyRows = rows.map(
    (row) =>
      new TableRow({
        children: row.map(
          (cell) =>
            new TableCell({
              width: { size: width, type: WidthType.PERCENTAGE },
              children: [new Paragraph({ children: [new TextRun({ text: cell, size: 20 })] })],
            }),
        ),
      }),
  );

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [headerRow, ...bodyRows],
  });
}

function signatures(parties: SignatureParty[]): Table {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
      bottom: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
      left: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
      right: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
      insideHorizontal: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
      insideVertical: { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' },
    },
    rows: [
      new TableRow({
        children: parties.map(
          (party) =>
            new TableCell({
              width: { size: Math.floor(100 / parties.length), type: WidthType.PERCENTAGE },
              children: [
                new Paragraph({
                  spacing: { after: 80 },
                  children: [new TextRun({ text: party.label, bold: true, size: 20 })],
                }),
                new Paragraph({
                  spacing: { after: 40 },
                  children: [new TextRun({ text: party.name, size: 20 })],
                }),
                ...(party.representative
                  ? [
                      new Paragraph({
                        spacing: { after: 40 },
                        children: [new TextRun({ text: party.representative, size: 20 })],
                      }),
                    ]
                  : []),
                new Paragraph({
                  spacing: { before: 360, after: 80 },
                  children: [
                    new TextRun({ text: 'Firma: ______________________________', size: 20 }),
                  ],
                }),
                new Paragraph({
                  children: [
                    new TextRun({
                      text: `${party.place ?? ''}, ${party.date ?? ''}`,
                      size: NOTE_SIZE,
                      color: '666666',
                    }),
                  ],
                }),
              ],
            }),
        ),
      }),
    ],
  });
}

function renderBlock(block: DocumentBlock, indent: number): (Paragraph | Table)[] {
  switch (block.type) {
    case 'heading': {
      const heading =
        block.level === 1
          ? HeadingLevel.HEADING_1
          : block.level === 2
            ? HeadingLevel.HEADING_2
            : HeadingLevel.HEADING_3;
      return [
        new Paragraph({
          heading,
          children: [new TextRun({ text: block.text, bold: true })],
        }),
      ];
    }
    case 'paragraph':
      return [
        new Paragraph({
          spacing: { after: 120, line: 276 },
          indent: indent ? { left: indent } : undefined,
          children: [
            new TextRun({
              text: block.text,
              size: BODY_SIZE,
              bold: block.emphasis === 'strong',
              italics: block.emphasis === 'muted',
            }),
          ],
        }),
      ];
    case 'list':
      return block.items.map(
        (item) =>
          new Paragraph({
            text: item,
            bullet: { level: 0 },
            spacing: { after: 60 },
            indent: { left: indent + 360 },
          }),
      );
    case 'clause':
      return [
        new Paragraph({
          spacing: { before: 240, after: 120 },
          children: [
            new TextRun({
              text: `${block.number}. ${block.title}`,
              bold: true,
              size: CLAUSE_SIZE,
            }),
          ],
        }),
        ...block.blocks.flatMap((inner) => renderBlock(inner, indent + 360)),
      ];
    case 'table':
      return [table(block.headers, block.rows)];
    case 'signatures':
      return [signatures(block.parties)];
    case 'spacer':
      return [new Paragraph({ text: '' })];
  }
}

export async function renderDocx(document: RenderedDocument): Promise<Buffer> {
  const children: (Paragraph | Table)[] = [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 120 },
      children: [new TextRun({ text: document.title, bold: true, size: 32 })],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 360 },
      children: [
        new TextRun({ text: document.subtitle, italics: true, size: NOTE_SIZE, color: '666666' }),
      ],
    }),
  ];

  for (const block of document.blocks) {
    children.push(...renderBlock(block, 0));
  }

  if (document.legalReview.status !== 'approved') {
    children.push(
      new Paragraph({
        spacing: { before: 480 },
        children: [
          new TextRun({
            text: 'BORRADOR — Plantilla pendiente de revisión legal. No usar en producción sin la revisión de un abogado.',
            bold: true,
            size: NOTE_SIZE,
            color: 'B45309',
          }),
        ],
      }),
    );
  }

  const doc = new Document({
    creator: 'Prelegal',
    title: document.title,
    sections: [{ properties: {}, children }],
  });

  return Packer.toBuffer(doc);
}
