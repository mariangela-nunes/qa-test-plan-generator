import React, { useState, useEffect, useRef } from "react";
import { buildSystemPrompt } from "./constants";
import { saveToHistory, loadHistory } from "./utils/storage";
import { exportToPDF } from "./utils/pdfExport";
import { exportToXLSX } from "./utils/xlsxExport";
import { exportToXray } from "./utils/xrayExport";
import ProjectTypeSelector from "./components/ProjectTypeSelector";
import TestPlanViewer from "./components/TestPlanViewer";
import History from "./components/History";

const API_URL = "http://localhost:3001";

export default function App() {
  const [ticket, setTicket] = useState("");
  const [projectType, setProjectType] = useState("frontend");
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [history, setHistory] = useState([]);
  const [exporting, setExporting] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [pdfFile, setPdfFile] = useState(null);
  const [inputMode, setInputMode] = useState("text");
  const [showExportMenu, setShowExportMenu] = useState(false);
  const fileInputRef = useRef(null);

  useEffect(() => { setHistory(loadHistory()); }, []);

  const handlePdfChange = (e) => {
    const file = e.target.files[0];
    if (file && file.type === "application/pdf") {
      setPdfFile(file);
      setTicket("");
    } else {
      setError("Por favor selecciona un archivo PDF valido.");
    }
  };

  const removePdf = () => {
    setPdfFile(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const generate = async () => {
    if (!ticket.trim() && !pdfFile) return;
    setLoading(true);
    setError("");
    setPlan(null);

    try {
      let data;
      if (pdfFile) {
        const formData = new FormData();
        formData.append("pdf", pdfFile);
        formData.append("systemPrompt", buildSystemPrompt(projectType));
        const response = await fetch(API_URL + "/api/generate-plan-pdf", { method: "POST", body: formData });
        data = await response.json();
      } else {
        const response = await fetch(API_URL + "/api/generate-plan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ticket, systemPrompt: buildSystemPrompt(projectType) }),
        });
        data = await response.json();
      }
      if (data.error) throw new Error(data.error);
      setPlan(data.plan);
      setHistory(saveToHistory(data.plan, pdfFile ? pdfFile.name : ticket, projectType));
    } catch (err) {
      setError("Error al generar el plan. Revisa la descripcion e intenta nuevamente.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const copyMarkdown = () => {
    if (!plan) return;
    let md = "# Test Plan\n\n**Resumen:** " + plan.summary + "\n**Tipo:** " + projectType + "\n\n";
    ["unit", "integration", "system", "acceptance", "regression"].forEach((key) => {
      const labels = { unit: "Unit Tests", integration: "Integration Tests", system: "System Tests", acceptance: "Acceptance (UAT)", regression: "Regression" };
      const section = plan[key];
      if (!section) return;
      md += "## " + labels[key] + "\n" + section.description + "\n\n";
      if (section.areas) md += "**Areas afectadas:** " + section.areas.join(", ") + "\n\n";
      section.cases && section.cases.forEach((c) => {
        md += "### " + c.id + " - " + c.title + " [" + c.type + "]\n";
        if (c.objective) md += "**Objetivo:** " + c.objective + "\n";
        if (c.test_data) md += "**Test Data:** " + c.test_data + "\n";
        if (c.steps && c.steps.length) md += "**Pasos:**\n" + c.steps.map((s, i) => (i + 1) + ". " + s).join("\n") + "\n";
        md += "**Resultado esperado:** " + c.expected + "\n\n";
      });
    });
    navigator.clipboard.writeText(md);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportPDF = async () => {
    if (!plan) return;
    setExporting(true);
    setShowExportMenu(false);
    try { exportToPDF(plan, projectType, ticket); }
    catch (e) { console.error(e); }
    finally { setTimeout(() => setExporting(false), 1500); }
  };

  const handleExportXLSX = () => {
    if (!plan) return;
    setShowExportMenu(false);
    try { exportToXLSX(plan, projectType); }
    catch (e) { console.error(e); }
  };

  const handleExportXray = () => {
    if (!plan) return;
    setShowExportMenu(false);
    try { exportToXray(plan, projectType); }
    catch (e) { console.error(e); }
  };

  const loadFromHistory = (entry) => {
    setPlan(entry.plan);
    setProjectType(entry.projectType);
    setError("");
    setShowHistory(false);
  };

  const canGenerate = !loading && (ticket.trim() || pdfFile);

  return (
    <div style={{ minHeight: "100vh", background: "#F8F9FC", fontFamily: "'Inter', -apple-system, sans-serif", color: "#1a1f36" }}>

      {/* Header */}
      <div style={{ background: "#fff", borderBottom: "1px solid #E8EBF0", padding: "0 32px", display: "flex", alignItems: "center", justifyContent: "space-between", height: "64px", position: "sticky", top: 0, zIndex: 100, boxShadow: "0 1px 3px rgba(0,0,0,0.06)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <div style={{ width: "36px", height: "36px", background: "linear-gradient(135deg, #6366f1, #8b5cf6)", borderRadius: "10px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px", boxShadow: "0 2px 8px rgba(99,102,241,0.3)" }}>🧪</div>
          <div>
            <div style={{ fontSize: "15px", fontWeight: "700", color: "#1a1f36", letterSpacing: "-0.01em" }}>QA Test Plan Generator</div>
            <div style={{ fontSize: "11px", color: "#8792a2" }}>Powered by Claude AI</div>
          </div>
        </div>
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
          {plan && (
            <>
              <button onClick={copyMarkdown} style={{ background: copied ? "#ecfdf5" : "#f4f5f7", border: "1px solid " + (copied ? "#6ee7b7" : "#E8EBF0"), borderRadius: "8px", color: copied ? "#059669" : "#4a5568", fontSize: "12px", fontWeight: "600", padding: "7px 14px", cursor: "pointer", transition: "all 0.2s" }}>
                {copied ? "✓ Copiado" : "Copiar MD"}
              </button>

              {/* Export dropdown */}
              <div style={{ position: "relative" }}>
                <button
                  onClick={() => setShowExportMenu(!showExportMenu)}
                  style={{ background: "#f4f5f7", border: "1px solid #E8EBF0", borderRadius: "8px", color: "#4a5568", fontSize: "12px", fontWeight: "600", padding: "7px 14px", cursor: "pointer", display: "flex", alignItems: "center", gap: "6px" }}>
                  {exporting ? "Exportando..." : "Exportar ↓"}
                </button>
                {showExportMenu && (
                  <div style={{ position: "absolute", right: 0, top: "38px", background: "#fff", border: "1px solid #E8EBF0", borderRadius: "10px", boxShadow: "0 8px 24px rgba(0,0,0,0.12)", padding: "6px", minWidth: "180px", zIndex: 200 }}>
                    <button onClick={handleExportPDF} style={{ width: "100%", background: "none", border: "none", borderRadius: "6px", padding: "9px 12px", cursor: "pointer", textAlign: "left", fontSize: "13px", color: "#1a1f36", display: "flex", alignItems: "center", gap: "10px" }}
                      onMouseEnter={e => e.currentTarget.style.background = "#F8F9FC"}
                      onMouseLeave={e => e.currentTarget.style.background = "none"}>
                      <span>📄</span> Exportar PDF
                    </button>
                    <button onClick={handleExportXLSX} style={{ width: "100%", background: "none", border: "none", borderRadius: "6px", padding: "9px 12px", cursor: "pointer", textAlign: "left", fontSize: "13px", color: "#1a1f36", display: "flex", alignItems: "center", gap: "10px" }}
                      onMouseEnter={e => e.currentTarget.style.background = "#F8F9FC"}
                      onMouseLeave={e => e.currentTarget.style.background = "none"}>
                      <span>📊</span> Exportar Excel (.xlsx)
                    </button>
                    <div style={{ height: "1px", background: "#E8EBF0", margin: "4px 0" }} />
                    <button onClick={handleExportXray} style={{ width: "100%", background: "none", border: "none", borderRadius: "6px", padding: "9px 12px", cursor: "pointer", textAlign: "left", fontSize: "13px", color: "#1a1f36", display: "flex", alignItems: "center", gap: "10px" }}
                      onMouseEnter={e => e.currentTarget.style.background = "#F8F9FC"}
                      onMouseLeave={e => e.currentTarget.style.background = "none"}>
                      <span>🔗</span> Exportar para Xray (JSON)
                    </button>
                  </div>
                )}
              </div>
            </>
          )}
          <button onClick={() => setShowHistory(!showHistory)} style={{ background: showHistory ? "#ede9fe" : "#f4f5f7", border: "1px solid " + (showHistory ? "#c4b5fd" : "#E8EBF0"), borderRadius: "8px", color: showHistory ? "#7c3aed" : "#4a5568", fontSize: "12px", fontWeight: "600", padding: "7px 14px", cursor: "pointer", transition: "all 0.2s" }}>
            Historial {history.length > 0 && "(" + history.length + ")"}
          </button>
        </div>
      </div>

      {/* Body */}
      <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "32px 24px", display: "grid", gridTemplateColumns: showHistory ? "1fr 300px" : "1fr", gap: "24px", alignItems: "start" }}>
        <div>
          {/* Input card */}
          <div style={{ background: "#fff", borderRadius: "16px", border: "1px solid #E8EBF0", padding: "28px", marginBottom: "24px", boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
            <h2 style={{ fontSize: "14px", fontWeight: "700", color: "#1a1f36", marginBottom: "20px", letterSpacing: "-0.01em" }}>Configurar requerimiento</h2>

            <ProjectTypeSelector value={projectType} onChange={setProjectType} />

            {/* Input mode */}
            <div style={{ marginBottom: "16px" }}>
              <div style={{ fontSize: "12px", fontWeight: "600", color: "#4a5568", marginBottom: "8px" }}>Fuente del requerimiento</div>
              <div style={{ display: "flex", background: "#F8F9FC", border: "1px solid #E8EBF0", borderRadius: "10px", padding: "4px", width: "fit-content", gap: "2px" }}>
                <button
                  onClick={() => { setInputMode("text"); removePdf(); }}
                  style={{ background: inputMode === "text" ? "#fff" : "transparent", border: "none", borderRadius: "7px", color: inputMode === "text" ? "#6366f1" : "#8792a2", fontSize: "12px", fontWeight: "600", padding: "6px 16px", cursor: "pointer", boxShadow: inputMode === "text" ? "0 1px 3px rgba(0,0,0,0.1)" : "none", transition: "all 0.2s" }}>
                  Texto
                </button>
                <button
                  onClick={() => { setInputMode("pdf"); fileInputRef.current?.click(); }}
                  style={{ background: inputMode === "pdf" ? "#fff" : "transparent", border: "none", borderRadius: "7px", color: inputMode === "pdf" ? "#6366f1" : "#8792a2", fontSize: "12px", fontWeight: "600", padding: "6px 16px", cursor: "pointer", boxShadow: inputMode === "pdf" ? "0 1px 3px rgba(0,0,0,0.1)" : "none", transition: "all 0.2s" }}>
                  Subir PDF
                </button>
                <input ref={fileInputRef} type="file" accept="application/pdf" onChange={handlePdfChange} style={{ display: "none" }} />
              </div>
            </div>

            {/* PDF indicator */}
            {pdfFile && (
              <div style={{ background: "#ede9fe", border: "1px solid #c4b5fd", borderRadius: "10px", padding: "12px 16px", marginBottom: "16px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <div style={{ width: "36px", height: "36px", background: "#7c3aed", borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "16px" }}>📄</div>
                  <div>
                    <div style={{ fontSize: "13px", fontWeight: "600", color: "#4c1d95" }}>{pdfFile.name}</div>
                    <div style={{ fontSize: "11px", color: "#7c3aed" }}>{(pdfFile.size / 1024).toFixed(1)} KB</div>
                  </div>
                </div>
                <button onClick={removePdf} style={{ background: "none", border: "none", color: "#7c3aed", fontSize: "20px", cursor: "pointer", lineHeight: "1" }}>×</button>
              </div>
            )}

            {/* Textarea */}
            {!pdfFile && (
              <div style={{ marginBottom: "20px" }}>
                <div style={{ fontSize: "12px", fontWeight: "600", color: "#4a5568", marginBottom: "8px" }}>Descripcion del ticket / requerimiento</div>
                <textarea
                  value={ticket}
                  onChange={(e) => setTicket(e.target.value)}
                  placeholder="Ej: Como usuario quiero poder iniciar sesion con email y contrasena. El sistema debe validar las credenciales, mostrar error si son incorrectas y redirigir al dashboard si son correctas..."
                  rows={5}
                  style={{ width: "100%", background: "#F8F9FC", border: "1px solid #E8EBF0", borderRadius: "10px", color: "#1a1f36", fontSize: "13px", fontFamily: "inherit", padding: "14px 16px", resize: "vertical", outline: "none", lineHeight: "1.7", boxSizing: "border-box", transition: "border-color 0.2s" }}
                  onFocus={e => e.target.style.borderColor = "#6366f1"}
                  onBlur={e => e.target.style.borderColor = "#E8EBF0"}
                />
              </div>
            )}

            <button
              onClick={generate}
              disabled={!canGenerate}
              style={{ background: !canGenerate ? "#E8EBF0" : "linear-gradient(135deg, #6366f1, #8b5cf6)", color: !canGenerate ? "#a0aec0" : "#fff", border: "none", borderRadius: "10px", padding: "12px 28px", fontSize: "13px", fontWeight: "700", cursor: !canGenerate ? "not-allowed" : "pointer", letterSpacing: "-0.01em", boxShadow: !canGenerate ? "none" : "0 4px 12px rgba(99,102,241,0.35)", transition: "all 0.2s", display: "flex", alignItems: "center", gap: "8px" }}>
              {loading ? <><span style={{ display: "inline-block", animation: "spin 1s linear infinite" }}>⟳</span> Generando plan...</> : "Generar Test Plan →"}
            </button>
          </div>

          {error && (
            <div style={{ background: "#fff5f5", border: "1px solid #fed7d7", borderRadius: "10px", padding: "14px 18px", color: "#c53030", fontSize: "13px", marginBottom: "20px" }}>
              ⚠ {error}
            </div>
          )}

          {/* Summary */}
          {plan && (
            <div style={{ background: "linear-gradient(135deg, #ede9fe, #e0e7ff)", border: "1px solid #c4b5fd", borderRadius: "16px", padding: "20px 24px", marginBottom: "24px" }}>
              <div style={{ fontSize: "11px", fontWeight: "700", color: "#7c3aed", letterSpacing: "0.08em", marginBottom: "8px", textTransform: "uppercase" }}>Resumen del requerimiento</div>
              <div style={{ fontSize: "14px", color: "#1a1f36", lineHeight: "1.7" }}>{plan.summary}</div>
            </div>
          )}

          {plan && <TestPlanViewer plan={plan} />}
        </div>

        {showHistory && <History history={history} setHistory={setHistory} onLoad={loadFromHistory} />}
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        textarea::placeholder { color: #a0aec0; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: #F8F9FC; }
        ::-webkit-scrollbar-thumb { background: #E8EBF0; border-radius: 3px; }
      `}</style>
    </div>
  );
}
