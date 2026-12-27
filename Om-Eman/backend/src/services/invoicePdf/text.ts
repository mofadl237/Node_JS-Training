import { createRequire } from "node:module";

const resolve = createRequire(import.meta.url).resolve;
const fonts = "@expo-google-fonts/ibm-plex-sans-arabic";
const arabic = /\p{Script=Arabic}/u;

export function registerFonts(doc: PDFKit.PDFDocument) {
  for (const weight of ["400Regular", "700Bold"]) {
    doc.registerFont(weight, resolve(`${fonts}/${weight}/IBMPlexSansArabic_${weight}.ttf`));
  }
}

interface ITextStyle { size?: number; bold?: boolean; color?: string; left?: boolean }

function words(doc: PDFKit.PDFDocument, text: string, size: number, bold: boolean) {
  const parts = text.trim().split(/\s+/).filter(Boolean);
  if (arabic.test(text)) parts.reverse();
  return parts.map((word) => {
    const font = bold ? "700Bold" : "400Regular";
    const width = doc.font(font).fontSize(size).widthOfString(word);
    return { word, width, font };
  });
}

export function textAt(doc: PDFKit.PDFDocument, text: string, x: number, y: number, width: number,
  { size = 11, bold = false, color = "#1f2a1c", left = false }: ITextStyle = {}) {
  const parts = words(doc, text, size, bold);
  if (!parts.length) return;
  const gap = size * 0.26;
  const length = parts.reduce((total, part) => total + part.width, 0) + gap * (parts.length - 1);
  const scale = Math.min(1, width / length);
  let cursor = left ? x : x + width - length * scale;
  doc.fillColor(color);
  for (const part of parts) {
    doc.font(part.font).fontSize(size * scale).text(part.word, cursor, y, { lineBreak: false });
    cursor += (part.width + gap) * scale;
  }
}

export function wrapProduct(doc: PDFKit.PDFDocument, text: string, max: number): string[] {
  const rows: string[] = [];
  let line = "";
  let width = 0;
  for (const word of text.trim().split(/\s+/)) {
    const next = words(doc, word, 11, false)[0]?.width ?? 0;
    if (line && width + next > max) { rows.push(line); line = ""; width = 0; }
    line += `${line ? " " : ""}${word}`;
    width += next + 3;
  }
  rows.push(line);
  return rows;
}
