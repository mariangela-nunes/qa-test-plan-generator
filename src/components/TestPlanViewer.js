import React, { useState } from "react";
import { LEVELS, TAG_COLORS } from "../constants";

export default function TestPlanViewer({ plan }) {
  const [activeLevel, setActiveLevel] = useState("unit");
  const activeData = plan[activeLevel];

  return (
    <div style={{ animation: "fadeIn 0.4s ease" }}>
      <div style={{ display: "flex", gap: "8px", marginBottom: "20px", flexWrap: "wrap" }}>
        {LEVELS.map(({ key, label, icon, color }) => (
          <button
            key={key}
            onClick={() => setActiveLevel(key)}
            style={{
              background: activeLevel === key ? `${color}18` : "#0d1520",
              border: `1px solid ${activeLevel === key ? color : "#1a2e42"}`,
              borderRadius: "6px",
              color: activeLevel === key ? color : "#4a6a8a",
              fontSize: "11px",
              fontFamily: "'IBM Plex Mono', monospace",
              letterSpacing: "0.08em",
              padding: "8px 14px",
              cursor: "pointer",
              transition: "all 0.2s",
              display: "flex",
              alignItems: "center",
              gap: "6px",
            }}
          >
            <span>{icon}</span>
            {label.toUpperCase()}
            <span style={{
              background: activeLevel === key ? color : "#1a2e42",
              color: activeLevel === key ? "#080C10" : "#4a6a8a",
              borderRadius: "3px",
              padding: "1px 5px",
              fontSize: "10px",
              fontWeight: "700",
            }}>
              {plan[key]?.cases?.length || 0}
            </span>
          </button>
        ))}
      </div>

      {activeData && (
        <div>
          <div style={{ marginBottom: "16px", fontSize: "12px", color: "#4a6a8a", lineHeight: "1.6", borderLeft: `2px solid ${LEVELS.find(l => l.key === activeLevel)?.color}`, paddingLeft: "12px" }}>
            {activeData.description}
            {activeData.areas && (
              <div style={{ marginTop: "8px" }}>
                <span style={{ color: "#C8D8E8" }}>Áreas afectadas: </span>
                {activeData.areas.map((a, i) => (
                  <span key={i} style={{ background: "#1a1a2a", border: "1px solid #2a2a4a", borderRadius: "3px", padding: "2px 8px", fontSize: "11px", marginLeft: "4px", color: "#C77DFF" }}>{a}</span>
                ))}
              </div>
            )}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {activeData.cases?.map((c) => (
              <div
                key={c.id}
                style={{ background: "#0d1520", border: "1px solid #1a2e42", borderRadius: "8px", padding: "18px 20px", transition: "border-color 0.2s" }}
                onMouseEnter={e => e.currentTarget.style.borderColor = (LEVELS.find(l => l.key === activeLevel)?.color || "#00E5FF") + "60"}
                onMouseLeave={e => e.currentTarget.style.borderColor = "#1a2e42"}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "10px", marginBottom: "12px", flexWrap: "wrap" }}>
                  <span style={{ fontSize: "11px", color: "#4a6a8a", fontWeight: "700" }}>{c.id}</span>
                  <span style={{ fontSize: "13px", color: "#E0E6ED", fontWeight: "600", flex: 1 }}>{c.title}</span>
                  <span style={{
                    fontSize: "10px", fontWeight: "700", letterSpacing: "0.1em",
                    padding: "3px 8px", borderRadius: "3px",
                    background: TAG_COLORS[c.type]?.bg || "#1a1a2a",
                    color: TAG_COLORS[c.type]?.text || "#C8D8E8",
                    border: `1px solid ${TAG_COLORS[c.type]?.border || "#2a2a4a"}`,
                  }}>
                    {c.type?.toUpperCase()}
                  </span>
                </div>

                {c.steps?.length > 0 && (
                  <div style={{ marginBottom: "10px" }}>
                    <div style={{ fontSize: "10px", color: "#4a6a8a", letterSpacing: "0.12em", marginBottom: "6px" }}>PASOS</div>
                    {c.steps.map((s, i) => (
                      <div key={i} style={{ display: "flex", gap: "10px", fontSize: "12px", color: "#8aabb0", lineHeight: "1.6", marginBottom: "3px" }}>
                        <span style={{ color: "#2a4a5a", minWidth: "18px" }}>{i + 1}.</span>
                        <span>{s}</span>
                      </div>
                    ))}
                  </div>
                )}

                <div style={{ borderTop: "1px solid #0a1e2e", paddingTop: "10px", display: "flex", gap: "8px", alignItems: "flex-start" }}>
                  <span style={{ fontSize: "10px", color: "#4a6a8a", letterSpacing: "0.1em", whiteSpace: "nowrap", marginTop: "2px" }}>EXPECTED</span>
                  <span style={{ fontSize: "12px", color: "#69FF47", lineHeight: "1.6" }}>{c.expected}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
