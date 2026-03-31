import * as XLSX from "xlsx";
import { LEVELS } from "../constants";

export const exportToXLSX = (plan, projectType) => {
  const wb = XLSX.utils.book_new();

  // ── Summary sheet ──
  const summaryData = [
    ["QA TEST PLAN GENERATOR"],
    [""],
    ["Resumen", plan.summary],
    ["Tipo de proyecto", projectType],
    ["Fecha", new Date().toLocaleString("es-AR")],
    [""],
    ["RIESGOS DE NEGOCIO"],
    ...(plan.risks || []).map((r, i) => [`Riesgo ${i + 1}`, r]),
  ];
  const wsSummary = XLSX.utils.aoa_to_sheet(summaryData);
  wsSummary["!cols"] = [{ wch: 25 }, { wch: 80 }];
  XLSX.utils.book_append_sheet(wb, wsSummary, "Resumen");

  // ── One sheet per level ──
  LEVELS.forEach(({ key, label }) => {
    const section = plan[key];
    if (!section || !section.cases?.length) return;

    const headers = ["ID", "Titulo", "Tipo", "Objetivo", "Test Data", "Pasos", "Resultado Esperado"];
    const rows = section.cases.map((c) => [
      c.id || "",
      c.title || "",
      c.type?.toUpperCase() || "",
      c.objective || "",
      c.test_data || "",
      c.steps?.join("\n") || "",
      c.expected || "",
    ]);

    const wsData = [
      [label],
      [section.description],
      [],
      headers,
      ...rows,
    ];

    if (section.areas?.length) {
      wsData.splice(2, 0, ["Areas afectadas:", section.areas.join(", ")]);
    }

    const ws = XLSX.utils.aoa_to_sheet(wsData);
    ws["!cols"] = [
      { wch: 10 }, { wch: 35 }, { wch: 12 },
      { wch: 40 }, { wch: 35 }, { wch: 50 }, { wch: 40 }
    ];
    XLSX.utils.book_append_sheet(wb, ws, label.slice(0, 31));
  });

  // ── All cases sheet ──
  const allHeaders = ["Nivel", "ID", "Titulo", "Tipo", "Objetivo", "Test Data", "Pasos", "Resultado Esperado"];
  const allRows = [];
  LEVELS.forEach(({ key, label }) => {
    const section = plan[key];
    if (!section?.cases?.length) return;
    section.cases.forEach((c) => {
      allRows.push([
        label,
        c.id || "",
        c.title || "",
        c.type?.toUpperCase() || "",
        c.objective || "",
        c.test_data || "",
        c.steps?.join("\n") || "",
        c.expected || "",
      ]);
    });
  });

  const wsAll = XLSX.utils.aoa_to_sheet([allHeaders, ...allRows]);
  wsAll["!cols"] = [
    { wch: 18 }, { wch: 10 }, { wch: 35 }, { wch: 12 },
    { wch: 40 }, { wch: 35 }, { wch: 50 }, { wch: 40 }
  ];
  XLSX.utils.book_append_sheet(wb, wsAll, "Todos los casos");

  XLSX.writeFile(wb, `test-plan-${Date.now()}.xlsx`);
};
