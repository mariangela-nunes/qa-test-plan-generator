import React, { useState, useEffect } from "react";
import { buildSystemPrompt } from "./constants";
import { saveToHistory, loadHistory } from "./utils/storage";
import { exportToPDF } from "./utils/pdfExport";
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

  useEffect(() => { setHistory(loadHistory()); }, []);

  const generate = async () => {
    if (!ticket.trim()) return;
    setLoading(true);
    setError("");
    setPlan(null);
    try {
      const response = await fetch(API_URL + "/api/generate-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ticket, systemPrompt: buildSystemPrompt(projectType) }),
      });
      const data = await response.json();
      if (data.error) throw new Error(data.error);
      setPlan(data.plan);
      setHistory(saveToHistory(data.plan, ticket, projectType));
    } catch (err) {
      setError("Error al generar el plan. Revisá la descripción e intentá nuevamente.");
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
    try { exportToPDF(plan, projectType, ticket); }
    catch (e) { console.error(e); }
    finally { setTimeout(() => setExporting(false), 1500); }
  };

  const loadFromHistory = (entry) => {
    setPlan(entry.plan);
    setProjectType(entry.projectType);
    setError("");
    setShowHistory(false);
  };

  return (
    <div style={{ minHeight: "100vh", background: "#080C10", fontFamily: "'IBM Plex Mono', monospace", color: "#E0E6ED" }}>
      <div style={{ borderBottom: "1px solid #1a2a3a", padding: "20px 32px", display: "flex", alignItems: "center", justifyContent: "space-between", background: "rgba(0,229,255,0.03)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
          <div style={{ width: "34px", height: "34px", background: "#00E5FF", borderRadius: "4px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "17px" }}>🧪</div>
          <div>
            <div style={{ fontSize: "16px", fontWeight: "700", letterSpacing: "0.06em", color: "#fff" }}>QA TEST PLAN GENERATOR</div>
            <div style={{ fontSize: "10px", color: "#4a6a8a", letterSpacing: "0.12em" }}>AI-POWERED · TODOS LOS NIVELES DE PRUEBA</div>
          </div>
        </div>
        <button onClick={() => setShowHistory(!showHistory)} style={{ background: showHistory ? "rgba(0,229,255,0.1)" : "#0d1520", border: "1px solid " + (showHistory ? "#00E5FF" : "#1a2e42"), borderRadius: "6px", color: showHistory ? "#00E5FF" : "#4a6a8a", fontSize: "11px", fontFamily: "'IBM Plex Mono', monospace", letterSpacing: "0.1em", padding: "8px 16px", cursor: "pointer" }}>
          HISTORIAL {history.length > 0 && "(" + history.length + ")"}
        </button>
      </div>

      <div style={{ padding: "32px", maxWidth: "1200px", margin: "0 auto", display: "grid", gridTemplateColumns: showHistory ? "1fr 280px" : "1fr", gap: "24px", alignItems: "start" }}>
        <div>
          <ProjectTypeSelector value={projectType} onChange={setProjectType} />
          <div style={{ marginBottom: "20px" }}>
            <label style={{ display: "block", fontSize: "11px", color: "#4a6a8a", letterSpacing: "0.15em", marginBottom: "10px" }}>DESCRIPCION DEL TICKET / REQUERIMIENTO</label>
            <textarea
              value={ticket}
              onChange={(e) => setTicket(e.target.value)}
              placeholder="Ej: Como usuario quiero poder filtrar productos por categoria y precio..."
              rows={5}
              style={{ width: "100%", background: "#0d1520", border: "1px solid #1a2e42", borderRadius: "6px", color: "#C8D8E8", fontSize: "13px", fontFamily: "'IBM Plex Mono', monospace", padding: "16px", resize: "vertical", outline: "none", lineHeight: "1.7", boxSizing: "border-box" }}
              onFocus={e => e.target.style.borderColor = "#00E5FF"}
              onBlur={e => e.target.style.borderColor = "#1a2e42"}
            />
          </div>

          <div style={{ display: "flex", gap: "10px", marginBottom: "32px", flexWrap: "wrap" }}>
            <button onClick={generate} disabled={loading || !ticket.trim()} style={{ background: loading || !ticket.trim() ? "#0d2030" : "#00E5FF", color: loading || !ticket.trim() ? "#2a4a6a" : "#080C10", border: "none", borderRadius: "6px", padding: "12px 28px", fontSize: "12px", fontWeight: "700", fontFamily: "'IBM Plex Mono', monospace", letterSpacing: "0.12em", cursor: loading || !ticket.trim() ? "not-allowed" : "pointer" }}>
              {loading ? "GENERANDO..." : "GENERAR TEST PLAN"}
            </button>
            {plan && (
              <>
                <button onClick={copyMarkdown} style={{ background: copied ? "#0a2a1a" : "#0d1520", border: "1px solid " + (copied ? "#69FF47" : "#1a2e42"), borderRadius: "6px", color: copied ? "#69FF47" : "#4a6a8a", fontSize: "11px", fontFamily: "'IBM Plex Mono', monospace", padding: "10px 16px", cursor: "pointer" }}>
                  {copied ? "COPIADO" : "COPIAR MD"}
                </button>
                <button onClick={handleExportPDF} disabled={exporting} style={{ background: "#0d1520", border: "1px solid #1a2e42", borderRadius: "6px", color: "#4a6a8a", fontSize: "11px", fontFamily: "'IBM Plex Mono', monospace", padding: "10px 16px", cursor: "pointer" }}>
                  {exporting ? "EXPORTANDO..." : "EXPORTAR PDF"}
                </button>
              </>
            )}
          </div>

          {error && (
            <div style={{ background: "#1a0a0a", border: "1px solid #FF6B6B", borderRadius: "6px", padding: "14px 18px", color: "#FF6B6B", fontSize: "13px", marginBottom: "24px" }}>
              {error}
            </div>
          )}

          {plan && (
            <div style={{ background: "rgba(0,229,255,0.05)", border: "1px solid rgba(0,229,255,0.2)", borderRadius: "8px", padding: "16px 20px", marginBottom: "20px" }}>
              <div style={{ fontSize: "10px", color: "#00E5FF", letterSpacing: "0.15em", marginBottom: "6px" }}>RESUMEN</div>
              <div style={{ fontSize: "13px", color: "#C8D8E8", lineHeight: "1.6" }}>{plan.summary}</div>
            </div>
          )}

          {plan && <TestPlanViewer plan={plan} />}
        </div>
        {showHistory && <History history={history} setHistory={setHistory} onLoad={loadFromHistory} />}
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;600;700&display=swap');
        * { box-sizing: border-box; }
        textarea::placeholder { color: #2a4a6a; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: #080C10; }
        ::-webkit-scrollbar-thumb { background: #1a2e42; border-radius: 3px; }
      `}</style>
    </div>
  );
}
