import jsPDF from "jspdf";
import "jspdf-autotable";
import { LEVELS } from "../constants";

export const exportToPDF = (plan, projectType, ticketText) => {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const margin = 16;
  let y = margin;

  const checkPage = (needed = 20) => {
    if (y + needed > 275) {
      doc.addPage();
      y = margin;
      drawPageHeader();
    }
  };

  const drawPageHeader = () => {
    doc.setFillColor(248, 249, 252);
    doc.rect(0, 0, pageW, 12, "F");
    doc.setDrawColor(232, 235, 240);
    doc.line(0, 12, pageW, 12);
    doc.setTextColor(99, 102, 241);
    doc.setFontSize(7);
    doc.setFont("helvetica", "bold");
    doc.text("QA TEST PLAN GENERATOR", margin, 8);
    doc.setTextColor(160, 174, 192);
    doc.setFont("helvetica", "normal");
    doc.text(`Powered by Claude AI  ·  ${new Date().toLocaleDateString("es-AR")}`, pageW - margin, 8, { align: "right" });
    y = 20;
  };

  const levelColors = {
    unit:        { r: 59,  g: 130, b: 246 },
    integration: { r: 34,  g: 197, b: 94  },
    system:      { r: 239, g: 68,  b: 68  },
    acceptance:  { r: 245, g: 158, b: 11  },
    regression:  { r: 168, g: 85,  b: 247 },
  };

  // ── Cover header ──
  doc.setFillColor(99, 102, 241);
  doc.rect(0, 0, pageW, 38, "F");

  doc.setFillColor(139, 92, 246);
  doc.rect(0, 28, pageW, 10, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.text("QA Test Plan Generator", margin, 16);

  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(196, 181, 253);
  doc.text(`Tipo: ${projectType.toUpperCase()}  ·  Generado: ${new Date().toLocaleString("es-AR")}`, margin, 24);

  doc.setFontSize(8);
  doc.setTextColor(255, 255, 255);
  doc.text("Powered by Claude AI", margin, 34);

  y = 48;

  // ── Summary box ──
  doc.setFillColor(237, 233, 254);
  doc.roundedRect(margin, y, pageW - margin * 2, 28, 3, 3, "F");
  doc.setDrawColor(196, 181, 253);
  doc.setLineWidth(0.3);
  doc.roundedRect(margin, y, pageW - margin * 2, 28, 3, 3, "S");

  doc.setTextColor(109, 40, 217);
  doc.setFontSize(7);
  doc.setFont("helvetica", "bold");
  doc.text("RESUMEN DEL REQUERIMIENTO", margin + 5, y + 7);

  doc.setTextColor(26, 31, 54);
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  const summaryLines = doc.splitTextToSize(plan.summary, pageW - margin * 2 - 10);
  doc.text(summaryLines, margin + 5, y + 14);
  y += 34;

  // ── Ticket original ──
  if (ticketText && ticketText.length > 0 && !ticketText.includes(".pdf")) {
    checkPage(20);
    doc.setFillColor(248, 249, 252);
    doc.roundedRect(margin, y, pageW - margin * 2, 18, 2, 2, "F");
    doc.setDrawColor(232, 235, 240);
    doc.setLineWidth(0.3);
    doc.roundedRect(margin, y, pageW - margin * 2, 18, 2, 2, "S");

    doc.setTextColor(107, 114, 128);
    doc.setFontSize(7);
    doc.setFont("helvetica", "bold");
    doc.text("TICKET ORIGINAL", margin + 5, y + 6);

    doc.setFont("helvetica", "normal");
    doc.setTextColor(74, 85, 104);
    doc.setFontSize(8);
    const ticketShort = ticketText.length > 200 ? ticketText.slice(0, 200) + "..." : ticketText;
    const tLines = doc.splitTextToSize(ticketShort, pageW - margin * 2 - 10);
    doc.text(tLines, margin + 5, y + 12);
    y += 24;
  }

  // ── Risks ──
  if (plan.risks && plan.risks.length > 0) {
    checkPage(25);
    doc.setFillColor(255, 245, 245);
    const riskH = 14 + plan.risks.length * 7;
    doc.roundedRect(margin, y, pageW - margin * 2, riskH, 2, 2, "F");
    doc.setDrawColor(254, 215, 215);
    doc.setLineWidth(0.3);
    doc.roundedRect(margin, y, pageW - margin * 2, riskH, 2, 2, "S");

    doc.setTextColor(197, 48, 48);
    doc.setFontSize(7);
    doc.setFont("helvetica", "bold");
    doc.text("RIESGOS DE NEGOCIO IDENTIFICADOS", margin + 5, y + 6);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(116, 42, 42);
    plan.risks.forEach((risk, i) => {
      doc.text(`${i + 1}. ${risk}`, margin + 5, y + 12 + i * 7);
    });
    y += riskH + 8;
  }

  // ── Levels ──
  LEVELS.forEach(({ key, label }) => {
    const section = plan[key];
    if (!section) return;
    checkPage(30);

    const lc = levelColors[key] || { r: 99, g: 102, b: 241 };

    // Level header
    doc.setFillColor(lc.r, lc.g, lc.b);
    doc.roundedRect(margin, y, pageW - margin * 2, 10, 2, 2, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(9);
    doc.setFont("helvetica", "bold");
    doc.text(label.toUpperCase(), margin + 5, y + 6.5);
    doc.setFontSize(8);
    doc.text(`${section.cases?.length || 0} casos`, pageW - margin - 2, y + 6.5, { align: "right" });
    y += 13;

    // Description
    checkPage(10);
    doc.setFillColor(248, 249, 252);
    const descLines = doc.splitTextToSize(section.description, pageW - margin * 2 - 8);
    const descH = descLines.length * 5 + 6;
    doc.roundedRect(margin, y, pageW - margin * 2, descH, 2, 2, "F");
    doc.setTextColor(74, 85, 104);
    doc.setFontSize(8);
    doc.setFont("helvetica", "italic");
    doc.text(descLines, margin + 4, y + 5);
    y += descH + 4;

    // Regression areas
    if (section.areas?.length) {
      checkPage(8);
      doc.setTextColor(lc.r, lc.g, lc.b);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.5);
      doc.text("Areas afectadas: " + section.areas.join("  ·  "), margin, y);
      y += 6;
    }

    // Cases table
    if (section.cases?.length) {
      checkPage(20);
      const tableData = section.cases.map((c) => [
        c.id || "",
        c.title || "",
        c.type?.toUpperCase() || "",
        c.objective || "",
        c.test_data || "",
        c.steps?.join("\n") || "",
        c.expected || "",
      ]);

      doc.autoTable({
        startY: y,
        head: [["ID", "Titulo", "Tipo", "Objetivo", "Test Data", "Pasos", "Resultado Esperado"]],
        body: tableData,
        margin: { left: margin, right: margin },
        styles: {
          font: "helvetica",
          fontSize: 7,
          cellPadding: 3,
          fillColor: [255, 255, 255],
          textColor: [26, 31, 54],
          lineColor: [232, 235, 240],
          lineWidth: 0.2,
          overflow: "linebreak",
          valign: "top",
        },
        headStyles: {
          fillColor: [lc.r, lc.g, lc.b],
          textColor: [255, 255, 255],
          fontStyle: "bold",
          fontSize: 7,
          halign: "left",
        },
        columnStyles: {
          0: { cellWidth: 12 },
          1: { cellWidth: 30 },
          2: { cellWidth: 13 },
          3: { cellWidth: 30 },
          4: { cellWidth: 28 },
          5: { cellWidth: 35 },
          6: { cellWidth: 27 },
        },
        alternateRowStyles: { fillColor: [248, 249, 252] },
        didDrawPage: () => { y = 20; },
      });

      y = doc.lastAutoTable.finalY + 10;
    }
  });

  // ── Footer on all pages ──
  const totalPages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFillColor(248, 249, 252);
    doc.rect(0, 285, pageW, 12, "F");
    doc.setDrawColor(232, 235, 240);
    doc.line(0, 285, pageW, 285);
    doc.setTextColor(160, 174, 192);
    doc.setFontSize(7);
    doc.setFont("helvetica", "normal");
    doc.text("QA Test Plan Generator · Powered by Claude AI", margin, 291);
    doc.text(`Pagina ${i} / ${totalPages}`, pageW - margin, 291, { align: "right" });
  }

  doc.save(`test-plan-${Date.now()}.pdf`);
};
