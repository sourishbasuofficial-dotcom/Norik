import { jsPDF } from 'jspdf';
import { NoteItem } from '../types/norik';
import { parseMarkdownBlocks } from './workspaceLogic';

export function exportNoteToPdf(note: NoteItem, subjectName: string): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = 48;
  const maxWidth = pageWidth - marginX * 2;
  let y = 52;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 50) {
      doc.addPage();
      y = 52;
    }
  };

  // Top metadata line
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(115, 115, 112);
  doc.text(`NORIK ENGINEERING NOTES  ·  ${subjectName.toUpperCase()}  ·  ${note.unit.toUpperCase()}`, marginX, y);
  y += 22;

  // Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(25, 25, 24);
  const titleLines = doc.splitTextToSize(note.title, maxWidth) as string[];
  doc.text(titleLines, marginX, y);
  y += titleLines.length * 24 + 6;

  // Divider rule
  doc.setDrawColor(225, 225, 222);
  doc.setLineWidth(0.75);
  doc.line(marginX, y, pageWidth - marginX, y);
  y += 20;

  const blocks = parseMarkdownBlocks(note.content);

  for (const block of blocks) {
    if (block.type === 'h1' || block.type === 'h2') {
      ensureSpace(32);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(13.5);
      doc.setTextColor(28, 28, 26);
      const lines = doc.splitTextToSize(block.content, maxWidth) as string[];
      doc.text(lines, marginX, y);
      y += lines.length * 18 + 8;
    } else if (block.type === 'h3') {
      ensureSpace(26);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11.5);
      doc.setTextColor(45, 45, 42);
      const lines = doc.splitTextToSize(block.content, maxWidth) as string[];
      doc.text(lines, marginX, y);
      y += lines.length * 16 + 6;
    } else if (block.type === 'paragraph') {
      const clean = block.content.replace(/\*\*/g, '').replace(/`/g, '');
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10.5);
      doc.setTextColor(45, 45, 42);
      const lines = doc.splitTextToSize(clean, maxWidth) as string[];
      ensureSpace(lines.length * 15 + 10);
      doc.text(lines, marginX, y);
      y += lines.length * 15 + 10;
    } else if (block.type === 'list' || block.type === 'ordered-list') {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10.5);
      doc.setTextColor(45, 45, 42);
      (block.items ?? []).forEach((item, idx) => {
        const prefix = block.type === 'ordered-list' ? `${idx + 1}. ` : '• ';
        const clean = `${prefix}${item.replace(/\*\*/g, '').replace(/`/g, '')}`;
        const lines = doc.splitTextToSize(clean, maxWidth - 12) as string[];
        ensureSpace(lines.length * 15 + 4);
        doc.text(lines, marginX + 10, y);
        y += lines.length * 15 + 4;
      });
      y += 6;
    } else if (block.type === 'formula' || block.type === 'callout') {
      const label = block.type === 'formula' ? 'FORMULA' : 'ENGINEERING NOTE';
      const fontName = block.type === 'formula' ? 'courier' : 'helvetica';
      doc.setFont(fontName, 'normal');
      doc.setFontSize(9.5);
      const clean = block.content.replace(/\*\*/g, '').replace(/`/g, '');
      const lines = doc.splitTextToSize(clean, maxWidth - 24) as string[];
      const boxHeight = lines.length * 14 + 32;
      ensureSpace(boxHeight + 12);

      doc.setFillColor(247, 247, 245);
      doc.setDrawColor(225, 225, 222);
      doc.roundedRect(marginX, y - 4, maxWidth, boxHeight, 4, 4, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(100, 100, 96);
      doc.text(label, marginX + 12, y + 11);

      doc.setFont(fontName, 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(31, 31, 29);
      doc.text(lines, marginX + 12, y + 26);
      y += boxHeight + 12;
    } else if (block.type === 'code') {
      doc.setFont('courier', 'normal');
      doc.setFontSize(8.8);
      const rawLines = block.content.split('\n');
      const wrapped: string[] = [];
      for (const rl of rawLines) {
        const w = doc.splitTextToSize(rl || ' ', maxWidth - 24) as string[];
        wrapped.push(...w);
      }
      const boxHeight = wrapped.length * 12.5 + 26;
      ensureSpace(Math.min(boxHeight, 260) + 12);

      doc.setFillColor(247, 247, 245);
      doc.setDrawColor(225, 225, 222);
      doc.roundedRect(marginX, y - 4, maxWidth, boxHeight, 4, 4, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(115, 115, 112);
      doc.text((block.language || 'code').toUpperCase(), marginX + 12, y + 10);

      doc.setFont('courier', 'normal');
      doc.setFontSize(8.8);
      doc.setTextColor(31, 31, 29);
      let codeY = y + 24;
      for (const wl of wrapped) {
        if (codeY > pageHeight - 45) {
          doc.addPage();
          codeY = 52;
        }
        doc.text(wl, marginX + 12, codeY);
        codeY += 12.5;
      }
      y = codeY + 14;
    }
  }

  if (note.diagram) {
    ensureSpace(44);
    doc.setDrawColor(225, 225, 222);
    doc.line(marginX, y, pageWidth - marginX, y);
    y += 16;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(35, 35, 33);
    doc.text(`Diagram Reference: ${note.diagram.title}`, marginX, y);
    y += 14;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(100, 100, 96);
    const capLines = doc.splitTextToSize(note.diagram.caption, maxWidth) as string[];
    doc.text(capLines, marginX, y);
  }

  const safeSlug = note.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48);

  doc.save(`${safeSlug || 'norik-note'}.pdf`);
}
