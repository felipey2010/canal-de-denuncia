import "server-only";

import { PDFDocument, PDFPage, PDFFont, StandardFonts, rgb } from "pdf-lib";

type ReceiptPdfInput = {
  protocol: string;
  password: string;
  category: string;
  createdAt: Date;
};

const colors = {
  navy: rgb(8 / 255, 37 / 255, 68 / 255),
  blue: rgb(18 / 255, 60 / 255, 105 / 255),
  blueLight: rgb(191 / 255, 219 / 255, 254 / 255),
  slate: rgb(71 / 255, 85 / 255, 105 / 255),
  slateLight: rgb(248 / 255, 250 / 255, 252 / 255),
  border: rgb(226 / 255, 232 / 255, 240 / 255),
  green: rgb(4 / 255, 120 / 255, 87 / 255),
  greenLight: rgb(209 / 255, 250 / 255, 229 / 255),
  amber: rgb(146 / 255, 64 / 255, 14 / 255),
  amberBorder: rgb(252 / 255, 211 / 255, 77 / 255),
  amberLight: rgb(255 / 255, 251 / 255, 235 / 255),
  page: rgb(244 / 255, 247 / 255, 251 / 255),
  white: rgb(1, 1, 1),
};

function roundedRectangle(
  page: PDFPage,
  options: { x: number; y: number; width: number; height: number; radius: number; color: ReturnType<typeof rgb> },
) {
  const { x, y, width, height, radius, color } = options;
  page.drawRectangle({ x: x + radius, y, width: width - radius * 2, height, color });
  page.drawRectangle({ x, y: y + radius, width, height: height - radius * 2, color });
  for (const [cx, cy] of [
    [x + radius, y + radius],
    [x + width - radius, y + radius],
    [x + radius, y + height - radius],
    [x + width - radius, y + height - radius],
  ]) {
    page.drawCircle({ x: cx, y: cy, size: radius, color });
  }
}

function centeredText(
  page: PDFPage,
  text: string,
  font: PDFFont,
  size: number,
  y: number,
  color: ReturnType<typeof rgb>,
) {
  page.drawText(text, { x: (page.getWidth() - font.widthOfTextAtSize(text, size)) / 2, y, font, size, color });
}

function formatReceiptDate(date: Date) {
  const parts = new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Manaus",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).formatToParts(date);
  const value = (type: Intl.DateTimeFormatPartTypes) => parts.find((part) => part.type === type)?.value ?? "";
  return `${value("day")}/${value("month")}/${value("year")} às ${value("hour")}:${value("minute")}`;
}

export async function createReceiptPdf(input: ReceiptPdfInput) {
  const document = await PDFDocument.create();
  document.setTitle(`Comprovante ${input.protocol}`);
  document.setAuthor("Voz Segura");
  document.setSubject("Comprovante de registro de denúncia");

  const page = document.addPage([595.28, 841.89]);
  const regular = await document.embedFont(StandardFonts.Helvetica);
  const bold = await document.embedFont(StandardFonts.HelveticaBold);
  const mono = await document.embedFont(StandardFonts.CourierBold);

  page.drawRectangle({ x: 0, y: 0, width: page.getWidth(), height: page.getHeight(), color: colors.page });

  page.drawCircle({ x: 297.64, y: 785, size: 24, color: colors.greenLight });
  page.drawLine({ start: { x: 287, y: 785 }, end: { x: 294, y: 778 }, thickness: 3, color: colors.green });
  page.drawLine({ start: { x: 294, y: 778 }, end: { x: 309, y: 793 }, thickness: 3, color: colors.green });
  centeredText(page, "Denúncia registrada", bold, 22, 738, colors.navy);
  centeredText(
    page,
    "Guarde o protocolo e a senha. Eles não poderão ser recuperados.",
    regular,
    10.5,
    716,
    colors.slate,
  );

  roundedRectangle(page, { x: 38, y: 165, width: 519, height: 520, radius: 15, color: colors.border });
  roundedRectangle(page, { x: 39, y: 166, width: 517, height: 518, radius: 14, color: colors.white });

  roundedRectangle(page, { x: 61, y: 613, width: 32, height: 32, radius: 7, color: colors.blue });
  page.drawCircle({ x: 77, y: 629, size: 8, borderColor: colors.white, borderWidth: 1.4 });
  page.drawLine({ start: { x: 73, y: 629 }, end: { x: 76, y: 626 }, thickness: 1.3, color: colors.white });
  page.drawLine({ start: { x: 76, y: 626 }, end: { x: 82, y: 632 }, thickness: 1.3, color: colors.white });
  page.drawText("VOZ SEGURA", { x: 102, y: 633, font: bold, size: 10.5, color: colors.navy });
  page.drawText("Comprovante de registro", { x: 102, y: 616, font: regular, size: 8.5, color: colors.slate });

  roundedRectangle(page, { x: 473, y: 617, width: 60, height: 24, radius: 12, color: colors.greenLight });
  page.drawText("RECEBIDA", { x: 481, y: 625, font: bold, size: 8, color: colors.green });
  page.drawLine({ start: { x: 61, y: 594 }, end: { x: 533, y: 594 }, thickness: 1, color: colors.border });

  roundedRectangle(page, { x: 61, y: 385, width: 472, height: 180, radius: 12, color: colors.navy });
  centeredText(page, "PROTOCOLO", bold, 8.5, 528, colors.blueLight);
  centeredText(page, input.protocol, mono, 23, 497, colors.white);
  page.drawLine({ start: { x: 205, y: 475 }, end: { x: 390, y: 475 }, thickness: 0.7, color: colors.blue });
  centeredText(page, "SENHA DE ACESSO", bold, 8.5, 447, colors.blueLight);
  centeredText(page, input.password, mono, 16, 420, colors.white);

  roundedRectangle(page, { x: 61, y: 306, width: 228, height: 58, radius: 9, color: colors.slateLight });
  roundedRectangle(page, { x: 305, y: 306, width: 228, height: 58, radius: 9, color: colors.slateLight });
  page.drawText("TIPO", { x: 72, y: 342, font: bold, size: 8, color: colors.slate });
  page.drawText(input.category, { x: 72, y: 322, font: bold, size: 9.5, color: colors.navy });
  page.drawText("DATA DO REGISTRO", { x: 316, y: 342, font: bold, size: 8, color: colors.slate });
  page.drawText(formatReceiptDate(input.createdAt), { x: 316, y: 322, font: bold, size: 9.5, color: colors.navy });

  roundedRectangle(page, { x: 61, y: 222, width: 472, height: 60, radius: 9, color: colors.amberBorder });
  roundedRectangle(page, { x: 62, y: 223, width: 470, height: 58, radius: 8, color: colors.amberLight });
  page.drawCircle({ x: 78, y: 252, size: 8, borderColor: colors.amber, borderWidth: 1.2 });
  page.drawText("!", { x: 76.5, y: 248.5, font: bold, size: 9, color: colors.amber });
  page.drawText("Guarde este comprovante em local seguro.", {
    x: 94,
    y: 253,
    font: bold,
    size: 9,
    color: colors.amber,
  });
  page.drawText("Sem o protocolo e a senha, não será possível consultar o andamento.", {
    x: 94,
    y: 237,
    font: regular,
    size: 8.5,
    color: colors.amber,
  });

  centeredText(
    page,
    "Este documento contém credenciais sigilosas. Guarde-o em local seguro.",
    regular,
    8,
    134,
    colors.slate,
  );

  return document.save();
}
