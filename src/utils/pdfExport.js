import jsPDF from "jspdf";
import "jspdf-autotable";
import { LEVELS } from "../constants";

export const exportToPDF = (plan, projectType, ticketText) => {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const margin = 15;
  let y = margin;

  const checkPage = (needed = 20) => {
    if (y + needed > 280) {
      doc.addPage();
      y = margin;
    }
  };

  doc.setFillColor(8, 12, 16);
  doc.rect(0, 0, pageW, 30, "F");
  doc.setTextColor(0, 229, 255);
  doc.setFontSize(16);
  doc.setFont("helvetica", "bold");
  doc.text("QA TEST PLAN GENERATOR", margin, 13);
  doc.setFontSize(8);
  doc.setTextColor(74, 106, 138);
  doc.text(`Generado: ${new Date().toLocaleString("es-AR")}  |  Tipo: ${projectType.toUpperCase()}`, margin, 22);
  y = 38;

  doc.setFillColor(13, 21, 32);
  doc.roundedRect(margin, y, pageW - margin * 2, 22, 2, 2, "F");
  doc.setTextColor(0, 229, 255);
  doc.setFontSize(7);
  doc.setFont("helvetica", "bold");
  doc.text("RESUMEN DEL REQUERIMIENTO", margin + 4, y + 6);
  doc.setTextColor(200, 216, 232);
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  const summaryLines = doc.splitTextToSize(plan.summary, pageW - margin * 2 - 8);
  doc.text(summaryLines, margin + 4, y + 13);
  y += 28;

  if (ticketText) {
    checkPage(18);
    doc.setTextColor(74, 106, 138);
    doc.setFontSize(7);
    doc.setFont("helvetica", "bold");
    doc.text("TICKET / REQUERIMIENTO ORIGINAL", margin, y);
    y += 4;
    doc.setFont("helvetica", "normal");
    doc.setTextColor(138, 171, 176);
    doc.setFontSize(8);
    const ticketShort = ticketText.length > 300 ? ticketText.slice(0, 300) + "..." : ticketText;
    const tLines = doc.splitTextToSize(ticketShort, pageW - margin * 2);
    doc.text(tLines, margin, y);
    y += tLines.length * 4 + 8;
  }

  const levelColors = {
    unit:        [0, 229, 255],
    integration: [105, 255, 71],
    system:      [255, 107, 107],
    acceptance:  [255, 217, 61],
    regression:  [199, 125, 255],
  };

  LEVELS.forEach(({ key, label }) => {
    const section = plan[key];
    if (!section) return;
    checkPage(30);

    const [r, g, b] = levelColors[key] || [200, 200, 200];
    doc.setFillColor(r, g, b);
    doc.rect(margin, y, 3, 8, "F");
    doc.setFillColor(13, 21, 32);
    doc.rect(margin + 3, y, pageW - margin * 2 - 3, 8, "F");
    doc.setTextColor(r, g, b);
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text(label.toUpperCase(), margin + 7, y + 5.5);
    const count = section.cases?.length || 0;
    doc.setFontSize(8);
    doc.setTextColor(74, 106, 138);
    doc.text(`${count} casos`, pageW - margin - 2, y + 5.5, { align: "right" });
    y += 11;

    checkPage(10);
    doc.setTextColor(138, 171, 176);
    doc.setFontSize(8);
    doc.setFont("helvetica", "italic");
    const descLines = doc.splitTextToSize(section.description, pageW - margin * 2);
    doc.text(descLines, margin, y);
    y += descLines.length * 4 + 3;

    if (section.areas?.length) {
      checkPage(8);
      doc.setFont("helvetica", "bold");
      doc.setTextColor(199, 125, 255);
      doc.setFontSize(7.5);
      doc.text("Áreas afectadas: " + section.areas.join(" · "), margin, y);
      y += 6;
    }

    if (section.cases?.length) {
      checkPage(20);
      const tableData = section.cases.map((c) => [
        c.id,
        c.title,
        c.type?.toUpperCase() || "",
        c.steps?.join("\n") || "",
        c.expected || "",
      ]);

      doc.autoTable({
        startY: y,
        head: [["ID", "Título", "Tipo", "Pasos", "Resultado Esperado"]],
        body: tableData,
        margin: { left: margin, right: margin },
        styles: {
          font: "helvetica",
          fontSize: 7.5,
          cellPadding: 3,
          fillColor: [13, 21, 32],
          textColor: [200, 216, 232],
          lineColor: [26, 46, 66],
          lineWidth: 0.2,
          overflow: "linebreak",
        },
        headStyles: {
          fillColor: [8, 12, 16],
          textColor: [r, g, b],
          fontStyle: "bold",
          fontSize: 7,
          halign: "left",
        },
        columnStyles: {
          0: { cellWidth: 14 },
          1: { cellWidth: 38 },
          2: { cellWidth: 16 },
          3: { cellWidth: 55 },
          4: { cellWidth: 45 },
        },
        alternateRowStyles: { fillColor: [10, 16, 24] },
        didDrawPage: () => { y = margin; },
      });

      y = doc.lastAutoTable.finalY + 8;
    }
  });

  const totalPages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFillColor(8, 12, 16);
    doc.rect(0, 287, pageW, 10, "F");
    doc.setTextColor(74, 106, 138);
    doc.setFontSize(7);
    doc.setFont("helvetica", "normal");
    doc.text("QA Test Plan Generator · AI-Powered", margin, 293);
    doc.text(`Página ${i} / ${totalPages}`, pageW - margin, 293, { align: "right" });
  }

  doc.save(`test-plan-${Date.now()}.pdf`);
};
