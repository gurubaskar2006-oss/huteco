import { PDFDocument, StandardFonts, rgb, PDFFont, PDFPage } from "pdf-lib";
import { COMPANY_INFO } from "@/config/company";
import { CalculatedLineItem } from "@/lib/estimator/types";

export interface EstimatePdfPayload {
  estimateNumber: string;
  createdAt: string;
  validityDays: number;
  isDemoPricing: boolean;
  customer: {
    fullName: string;
    mobileNumber: string;
    constructionLocation: string;
    email?: string | null;
  };
  building: {
    buildingType: string;
    builtUpArea: number;
    numberOfFloors: number;
    finishLevel: string;
    additionalRequirements?: string;
  };
  totals: {
    quickEstimateRate: number;
    quickEstimateTotal: number;
    detailedMaterialsTotal: number;
    labourCost: number;
    otherCharges: number;
    grandTotal: number;
  };
  items: CalculatedLineItem[];
  assumptions: string[];
  exclusions: string[];
}

function formatInr(amount: number): string {
  return `Rs. ${amount.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function sanitizeWinAnsi(text: string): string {
  return text
    .replace(/₹/g, "Rs. ")
    .replace(/–|—/g, "-")
    .replace(/[^\x20-\x7E\xA0-\xFF]/g, " ");
}

function wrapText(
  text: string,
  font: PDFFont,
  fontSize: number,
  maxWidth: number
): string[] {
  const clean = sanitizeWinAnsi(text);
  const words = clean.split(/\s+/);
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(candidate, fontSize) <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export async function generateEstimatePdfBytes(
  payload: EstimatePdfPayload
): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  pdfDoc.setTitle(`Construction Cost Estimate - ${payload.estimateNumber}`);
  pdfDoc.setAuthor(COMPANY_INFO.legalName);

  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const pageWidth = 595.28; // A4
  const pageHeight = 841.89;
  const margin = 44;
  const contentWidth = pageWidth - margin * 2;

  const dark = rgb(16 / 255, 17 / 255, 16 / 255);
  const muted = rgb(110 / 255, 114 / 255, 108 / 255);
  const green = rgb(94 / 255, 120 / 255, 94 / 255);
  const lineGray = rgb(218 / 255, 220 / 255, 215 / 255);
  const softBg = rgb(245 / 255, 245 / 255, 242 / 255);

  let page: PDFPage = pdfDoc.addPage([pageWidth, pageHeight]);
  let y = pageHeight - margin;

  const ensureSpace = (neededHeight: number) => {
    if (y - neededHeight < margin + 28) {
      page = pdfDoc.addPage([pageWidth, pageHeight]);
      y = pageHeight - margin;
    }
  };

  const drawHorizontalRule = (spaceAfter = 14) => {
    page.drawLine({
      start: { x: margin, y },
      end: { x: pageWidth - margin, y },
      thickness: 0.75,
      color: lineGray,
    });
    y -= spaceAfter;
  };

  // --- Header ---
  page.drawText(sanitizeWinAnsi(COMPANY_INFO.legalName.toUpperCase()), {
    x: margin,
    y,
    size: 13,
    font: fontBold,
    color: dark,
  });
  y -= 14;

  const addrText = `${COMPANY_INFO.address.line1} ${COMPANY_INFO.address.line2} ${COMPANY_INFO.address.city}, ${COMPANY_INFO.address.state} - ${COMPANY_INFO.address.postalCode}, ${COMPANY_INFO.address.country}`;
  page.drawText(sanitizeWinAnsi(addrText), {
    x: margin,
    y,
    size: 8.5,
    font: fontRegular,
    color: muted,
  });
  y -= 12;

  page.drawText(
    sanitizeWinAnsi(
      `Phone: ${COMPANY_INFO.phones.map((p) => p.raw).join(" / ")}   |   GSTIN: ${COMPANY_INFO.gstin}   |   CIN: ${COMPANY_INFO.cin}`
    ),
    {
      x: margin,
      y,
      size: 8.5,
      font: fontRegular,
      color: muted,
    }
  );
  y -= 18;
  drawHorizontalRule(18);

  // --- Document Title & Metadata ---
  page.drawText("CONSTRUCTION COST ESTIMATE", {
    x: margin,
    y,
    size: 16,
    font: fontBold,
    color: dark,
  });

  const dateStr = new Date(payload.createdAt).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const estLabel = `Estimate No: ${payload.estimateNumber}`;
  const estLabelWidth = fontBold.widthOfTextAtSize(estLabel, 10);
  page.drawText(estLabel, {
    x: pageWidth - margin - estLabelWidth,
    y: y + 2,
    size: 10,
    font: fontBold,
    color: green,
  });
  y -= 16;

  page.drawText(
    sanitizeWinAnsi(
      `Date: ${dateStr}   |   Validity: ${payload.validityDays} days${payload.isDemoPricing ? "   |   Rate Mode: Sample Demo Rates" : ""}`
    ),
    {
      x: margin,
      y,
      size: 9,
      font: fontRegular,
      color: muted,
    }
  );
  y -= 20;

  // --- Two-Column Customer & Building Summary Box ---
  const boxHeight = 96;
  ensureSpace(boxHeight + 16);
  page.drawRectangle({
    x: margin,
    y: y - boxHeight,
    width: contentWidth,
    height: boxHeight,
    color: softBg,
    borderColor: lineGray,
    borderWidth: 0.75,
  });

  const col1X = margin + 12;
  const col2X = margin + contentWidth / 2 + 8;
  let boxY = y - 16;

  page.drawText("CUSTOMER DETAILS", {
    x: col1X,
    y: boxY,
    size: 8.5,
    font: fontBold,
    color: muted,
  });
  page.drawText("BUILDING SPECIFICATION", {
    x: col2X,
    y: boxY,
    size: 8.5,
    font: fontBold,
    color: muted,
  });
  boxY -= 15;

  const leftRows = [
    `Name: ${payload.customer.fullName}`,
    `Mobile: ${payload.customer.mobileNumber}`,
    `Location: ${payload.customer.constructionLocation}`,
    ...(payload.customer.email ? [`Email: ${payload.customer.email}`] : []),
  ];
  const rightRows = [
    `Type: ${payload.building.buildingType}`,
    `Built-up Area: ${payload.building.builtUpArea.toLocaleString("en-IN")} sq.ft.`,
    `Floors: ${payload.building.numberOfFloors}`,
    `Finish Level: ${payload.building.finishLevel}`,
  ];

  for (let i = 0; i < Math.max(leftRows.length, rightRows.length); i++) {
    if (leftRows[i]) {
      page.drawText(sanitizeWinAnsi(leftRows[i]).slice(0, 44), {
        x: col1X,
        y: boxY,
        size: 9,
        font: fontRegular,
        color: dark,
      });
    }
    if (rightRows[i]) {
      page.drawText(sanitizeWinAnsi(rightRows[i]).slice(0, 44), {
        x: col2X,
        y: boxY,
        size: 9,
        font: fontRegular,
        color: dark,
      });
    }
    boxY -= 14;
  }

  y -= boxHeight + 20;

  // --- Itemised Material Breakdown (if Detailed Estimator was used) ---
  if (payload.items.length > 0) {
    ensureSpace(48);
    page.drawText("ITEMISED MATERIAL ESTIMATE", {
      x: margin,
      y,
      size: 10.5,
      font: fontBold,
      color: dark,
    });
    y -= 14;

    // Table Header
    page.drawRectangle({
      x: margin,
      y: y - 18,
      width: contentWidth,
      height: 18,
      color: dark,
    });

    const cols = {
      item: margin + 8,
      qty: margin + 220,
      rate: margin + 315,
      wastage: margin + 395,
      totalRight: pageWidth - margin - 8,
    };

    const headerY = y - 12;
    page.drawText("Material / Item", { x: cols.item, y: headerY, size: 8, font: fontBold, color: rgb(1, 1, 1) });
    page.drawText("Quantity", { x: cols.qty, y: headerY, size: 8, font: fontBold, color: rgb(1, 1, 1) });
    page.drawText("Unit Rate", { x: cols.rate, y: headerY, size: 8, font: fontBold, color: rgb(1, 1, 1) });
    page.drawText("Wastage", { x: cols.wastage, y: headerY, size: 8, font: fontBold, color: rgb(1, 1, 1) });
    const amtHdr = "Amount";
    page.drawText(amtHdr, {
      x: cols.totalRight - fontBold.widthOfTextAtSize(amtHdr, 8),
      y: headerY,
      size: 8,
      font: fontBold,
      color: rgb(1, 1, 1),
    });
    y -= 26;

    for (const item of payload.items) {
      const noteLines = item.calculationNotes
        ? wrapText(item.calculationNotes, fontRegular, 7.5, contentWidth - 16).slice(0, 2)
        : [];
      const rowHeight = 20 + noteLines.length * 11 + 8;
      ensureSpace(rowHeight);

      const rowY = y - 10;
      page.drawText(sanitizeWinAnsi(item.itemName).slice(0, 35), {
        x: cols.item,
        y: rowY,
        size: 8.5,
        font: fontBold,
        color: dark,
      });
      page.drawText(
        sanitizeWinAnsi(`${item.quantity.toLocaleString("en-IN")} ${item.unit}`),
        { x: cols.qty, y: rowY, size: 8.5, font: fontRegular, color: dark }
      );
      page.drawText(formatInr(item.unitPrice), {
        x: cols.rate,
        y: rowY,
        size: 8.5,
        font: fontRegular,
        color: dark,
      });
      page.drawText(`${item.wastagePercentage}%`, {
        x: cols.wastage,
        y: rowY,
        size: 8.5,
        font: fontRegular,
        color: muted,
      });
      const totalText = formatInr(item.totalCost);
      page.drawText(totalText, {
        x: cols.totalRight - fontBold.widthOfTextAtSize(totalText, 8.5),
        y: rowY,
        size: 8.5,
        font: fontBold,
        color: dark,
      });

      y -= 24;

      for (const nl of noteLines) {
        page.drawText(nl, { x: cols.item, y, size: 7.5, font: fontRegular, color: muted });
        y -= 11;
      }
      y -= 4;
      drawHorizontalRule(10);
    }
    y -= 6;
  }

  // --- Cost Summary ---
  ensureSpace(110);
  page.drawText("COST SUMMARY", {
    x: margin,
    y,
    size: 10.5,
    font: fontBold,
    color: dark,
  });
  y -= 16;

  const summaryRows: Array<[string, string, boolean]> = [
    [
      `Quick Construction Benchmark (${payload.building.builtUpArea.toLocaleString("en-IN")} sq.ft. x ${formatInr(payload.totals.quickEstimateRate)}/sq.ft.)`,
      formatInr(payload.totals.quickEstimateTotal),
      false,
    ],
  ];

  if (payload.items.length > 0) {
    summaryRows.push(
      ["Detailed Materials Subtotal", formatInr(payload.totals.detailedMaterialsTotal), false],
      ["Estimated Labour Allowance", formatInr(payload.totals.labourCost), false],
      ["Other Charges & Site Supervision", formatInr(payload.totals.otherCharges), false]
    );
  } else {
    summaryRows.push(
      ["Indicative Labour Component (included in benchmark)", formatInr(payload.totals.labourCost), false],
      ["Indicative Supervision & Overheads (included)", formatInr(payload.totals.otherCharges), false]
    );
  }

  summaryRows.push(["TOTAL ESTIMATED CONSTRUCTION COST", formatInr(payload.totals.grandTotal), true]);

  for (const [label, value, isTotal] of summaryRows) {
    ensureSpace(22);
    if (isTotal) {
      page.drawRectangle({
        x: margin,
        y: y - 16,
        width: contentWidth,
        height: 22,
        color: dark,
      });
      page.drawText(sanitizeWinAnsi(label), {
        x: margin + 10,
        y: y - 9,
        size: 9.5,
        font: fontBold,
        color: rgb(1, 1, 1),
      });
      const valW = fontBold.widthOfTextAtSize(value, 10.5);
      page.drawText(value, {
        x: pageWidth - margin - 10 - valW,
        y: y - 9,
        size: 10.5,
        font: fontBold,
        color: rgb(1, 1, 1),
      });
      y -= 30;
    } else {
      page.drawText(sanitizeWinAnsi(label), {
        x: margin,
        y: y - 4,
        size: 9,
        font: fontRegular,
        color: dark,
      });
      const valW = fontBold.widthOfTextAtSize(value, 9);
      page.drawText(value, {
        x: pageWidth - margin - valW,
        y: y - 4,
        size: 9,
        font: fontBold,
        color: dark,
      });
      y -= 16;
    }
  }

  // --- Assumptions & Exclusions ---
  const drawBulletSection = (title: string, bullets: string[]) => {
    ensureSpace(36);
    page.drawText(title, { x: margin, y, size: 9.5, font: fontBold, color: dark });
    y -= 13;
    for (const b of bullets) {
      const lines = wrapText(`- ${b}`, fontRegular, 8, contentWidth - 8);
      for (const l of lines) {
        ensureSpace(12);
        page.drawText(l, { x: margin + 4, y, size: 8, font: fontRegular, color: muted });
        y -= 11;
      }
    }
    y -= 8;
  };

  drawBulletSection("ASSUMPTIONS", payload.assumptions);
  drawBulletSection("EXCLUSIONS", payload.exclusions);

  // --- Mandatory Disclaimer ---
  const disclaimer =
    "This is a preliminary construction cost estimate for budgeting purposes only. It is not a binding quotation, structural design, or final construction agreement. Final costs may vary depending on approved drawings, specifications, site conditions, material prices, labour rates, and the final scope of work. Material quantities and allowances are subject to verification by qualified professionals.";
  const discLines = wrapText(disclaimer, fontRegular, 7.5, contentWidth - 16);
  const discHeight = discLines.length * 10 + 22;
  ensureSpace(discHeight + 10);

  page.drawRectangle({
    x: margin,
    y: y - discHeight,
    width: contentWidth,
    height: discHeight,
    color: softBg,
    borderColor: lineGray,
    borderWidth: 0.75,
  });
  page.drawText("IMPORTANT DISCLAIMER", {
    x: margin + 8,
    y: y - 12,
    size: 7.5,
    font: fontBold,
    color: dark,
  });
  let dy = y - 23;
  for (const dl of discLines) {
    page.drawText(dl, { x: margin + 8, y: dy, size: 7.5, font: fontRegular, color: muted });
    dy -= 10;
  }

  // Page numbers
  const pages = pdfDoc.getPages();
  pages.forEach((p, idx) => {
    const footer = `${COMPANY_INFO.legalName}  |  Page ${idx + 1} of ${pages.length}`;
    p.drawText(sanitizeWinAnsi(footer), {
      x: margin,
      y: 22,
      size: 7.5,
      font: fontRegular,
      color: muted,
    });
  });

  return pdfDoc.save();
}
