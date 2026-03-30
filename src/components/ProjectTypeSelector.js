import React from "react";
import { PROJECT_TYPES } from "../constants";

export default function ProjectTypeSelector({ value, onChange }) {
  return (
    <div style={{ marginBottom: "24px" }}>
      <label style={{ display: "block", fontSize: "11px", color: "#4a6a8a", letterSpacing: "0.15em", marginBottom: "10px" }}>
        TIPO DE PROYECTO
      </label>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "8px" }}>
        {PROJECT_TYPES.map(({ key, label, icon, desc }) => {
          const active = value === key;
          return (
            <button
              key={key}
              onClick={() => onChange(key)}
              style={{
                background: active ? "rgba(0,229,255,0.08)" : "#0d1520",
                border: `1px solid ${active ? "#00E5FF" : "#1a2e42"}`,
                borderRadius: "8px",
                padding: "12px 14px",
                cursor: "pointer",
                textAlign: "left",
                transition: "all 0.2s",
              }}
            >
              <div style={{ fontSize: "18px", marginBottom: "4px" }}>{icon}</div>
              <div style={{ fontSize: "12px", fontWeight: "700", color: active ? "#00E5FF" : "#C8D8E8", fontFamily: "'IBM Plex Mono', monospace", marginBottom: "3px" }}>
                {label}
              </div>
              <div style={{ fontSize: "10px", color: "#4a6a8a", fontFamily: "'IBM Plex Mono', monospace", lineHeight: "1.4" }}>
                {desc}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
