import React, { useState } from "react";
import { LEVELS } from "../constants";

const TYPE_STYLES = {
  positive: { bg: "#ecfdf5", text: "#059669", border: "#6ee7b7", label: "Positivo" },
  negative: { bg: "#fff5f5", text: "#c53030", border: "#feb2b2", label: "Negativo" },
  edge:     { bg: "#fffbeb", text: "#b45309", border: "#fcd34d", label: "Borde" },
};

const LEVEL_STYLES = {
  unit:        { light: "#eff6ff", accent: "#3b82f6", dark: "#1d4ed8" },
  integration: { light: "#f0fdf4", accent: "#22c55e", dark: "#15803d" },
  system:      { light: "#fff5f5", accent: "#ef4444", dark: "#b91c1c" },
  acceptance:  { light: "#fffbeb", accent: "#f59e0b", dark: "#b45309" },
  regression:  { light: "#faf5ff", accent: "#a855f7", dark: "#7e22ce" },
};

export default function TestPlanViewer({ plan }) {
  const [activeLevel, setActiveLevel] = useState("unit");
  const activeData = plan[activeLevel];
  const style = LEVEL_STYLES[activeLevel] || LEVEL_STYLES.unit;

  return (
    <div style={{ animation: "fadeIn 0.4s ease" }}>

      {/* Risks */}
      {plan.risks && plan.risks.length > 0 && (
        <div style={{ background: "#fff5f5", border: "1px solid #fed7d7", borderRadius: "14px", padding: "18px 20px", marginBottom: "20px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "12px" }}>
            <span style={{ fontSize: "16px" }}>⚠️</span>
            <div style={{ fontSize: "12px", fontWeight: "700", color: "#c53030", letterSpacing: "0.05em", textTransform: "uppercase" }}>Riesgos de negocio identificados</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {plan.risks.map((risk, i) => (
              <div key={i} style={{ display: "flex", gap: "10px", alignItems: "flex-start" }}>
                <div style={{ width: "20px", height: "20px", borderRadius: "50%", background: "#fff5f5", border: "1px solid #feb2b2", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "10px", color: "#c53030", fontWeight: "700", flexShrink: 0, marginTop: "1px" }}>{i + 1}</div>
                <span style={{ fontSize: "13px", color: "#742a2a", lineHeight: "1.6" }}>{risk}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Level Tabs */}
      <div style={{ background: "#fff", border: "1px solid #E8EBF0", borderRadius: "14px", padding: "6px", marginBottom: "20px", display: "flex", gap: "4px", flexWrap: "wrap", boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}>
        {LEVELS.map(({ key, label, icon }) => {
          const s = LEVEL_STYLES[key];
          const active = activeLevel === key;
          return (
            <button
              key={key}
              onClick={() => setActiveLevel(key)}
              style={{
                background: active ? s.light : "transparent",
                border: "1px solid " + (active ? s.accent + "40" : "transparent"),
                borderRadius: "9px",
                color: active ? s.dark : "#8792a2",
                fontSize: "12px",
                fontWeight: active ? "700" : "500",
                fontFamily: "inherit",
                padding: "8px 14px",
                cursor: "pointer",
                transition: "all 0.2s",
                display: "flex",
                alignItems: "center",
                gap: "6px",
                flex: 1,
                justifyContent: "center",
              }}
            >
              <span>{icon}</span>
              <span>{label}</span>
              <span style={{
                background: active ? s.accent : "#E8EBF0",
                color: active ? "#fff" : "#8792a2",
                borderRadius: "20px",
                padding: "1px 7px",
                fontSize: "10px",
                fontWeight: "700",
              }}>
                {plan[key]?.cases?.length || 0}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active level */}
      {activeData && (
        <div>
          <div style={{ background: style.light, border: "1px solid " + style.accent + "30", borderRadius: "10px", padding: "12px 16px", marginBottom: "16px", fontSize: "13px", color: style.dark, lineHeight: "1.6" }}>
            {activeData.description}
            {activeData.areas && (
              <div style={{ marginTop: "8px", display: "flex", flexWrap: "wrap", gap: "6px", alignItems: "center" }}>
                <span style={{ fontSize: "12px", color: style.dark, fontWeight: "600" }}>Areas afectadas:</span>
                {activeData.areas.map((a, i) => (
                  <span key={i} style={{ background: "#fff", border: "1px solid " + style.accent + "40", borderRadius: "20px", padding: "2px 10px", fontSize: "11px", color: style.dark, fontWeight: "500" }}>{a}</span>
                ))}
              </div>
            )}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {activeData.cases?.map((c) => {
              const typeStyle = TYPE_STYLES[c.type] || TYPE_STYLES.positive;
              return (
                <div
                  key={c.id}
                  style={{ background: "#fff", border: "1px solid #E8EBF0", borderRadius: "14px", padding: "20px 22px", transition: "all 0.2s", boxShadow: "0 1px 4px rgba(0,0,0,0.04)" }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = style.accent + "60"; e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.08)"; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = "#E8EBF0"; e.currentTarget.style.boxShadow = "0 1px 4px rgba(0,0,0,0.04)"; }}
                >
                  {/* Card header */}
                  <div style={{ display: "flex", alignItems: "flex-start", gap: "12px", marginBottom: "16px" }}>
                    <div style={{ background: style.light, color: style.accent, fontSize: "11px", fontWeight: "700", padding: "4px 8px", borderRadius: "6px", whiteSpace: "nowrap", flexShrink: 0 }}>
                      {c.id}
                    </div>
                    <div style={{ fontSize: "14px", fontWeight: "600", color: "#1a1f36", flex: 1, lineHeight: "1.4" }}>{c.title}</div>
                    <span style={{ fontSize: "11px", fontWeight: "600", padding: "3px 10px", borderRadius: "20px", background: typeStyle.bg, color: typeStyle.text, border: "1px solid " + typeStyle.border, whiteSpace: "nowrap", flexShrink: 0 }}>
                      {typeStyle.label}
                    </span>
                  </div>

                  {/* Objective */}
                  {c.objective && (
                    <div style={{ background: "#f8f9fc", borderLeft: "3px solid " + style.accent, borderRadius: "0 8px 8px 0", padding: "10px 14px", marginBottom: "12px" }}>
                      <div style={{ fontSize: "10px", fontWeight: "700", color: style.dark, letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: "4px" }}>Objetivo</div>
                      <div style={{ fontSize: "12px", color: "#4a5568", lineHeight: "1.6" }}>{c.objective}</div>
                    </div>
                  )}

                  {/* Test Data */}
                  {c.test_data && (
                    <div style={{ background: "#fffbeb", border: "1px solid #fcd34d", borderRadius: "8px", padding: "10px 14px", marginBottom: "12px" }}>
                      <div style={{ fontSize: "10px", fontWeight: "700", color: "#b45309", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: "4px" }}>Test Data</div>
                      <div style={{ fontSize: "12px", color: "#78350f", lineHeight: "1.6", fontFamily: "monospace" }}>{c.test_data}</div>
                    </div>
                  )}

                  {/* Steps */}
                  {c.steps?.length > 0 && (
                    <div style={{ marginBottom: "12px" }}>
                      <div style={{ fontSize: "10px", fontWeight: "700", color: "#8792a2", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: "8px" }}>Pasos</div>
                      {c.steps.map((s, i) => (
                        <div key={i} style={{ display: "flex", gap: "12px", fontSize: "13px", color: "#4a5568", lineHeight: "1.6", marginBottom: "6px", alignItems: "flex-start" }}>
                          <div style={{ width: "22px", height: "22px", borderRadius: "50%", background: style.light, border: "1px solid " + style.accent + "40", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "10px", color: style.dark, fontWeight: "700", flexShrink: 0 }}>{i + 1}</div>
                          <span style={{ paddingTop: "2px" }}>{s}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Expected */}
                  <div style={{ background: "#ecfdf5", border: "1px solid #6ee7b7", borderRadius: "8px", padding: "10px 14px", display: "flex", gap: "10px", alignItems: "flex-start" }}>
                    <span style={{ fontSize: "14px", flexShrink: 0 }}>✓</span>
                    <div>
                      <div style={{ fontSize: "10px", fontWeight: "700", color: "#059669", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: "3px" }}>Resultado esperado</div>
                      <div style={{ fontSize: "13px", color: "#065f46", lineHeight: "1.6" }}>{c.expected}</div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
