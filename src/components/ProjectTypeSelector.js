import React from "react";
import { PROJECT_TYPES } from "../constants";

export default function ProjectTypeSelector({ value, onChange }) {
  return (
    <div style={{ marginBottom: "20px" }}>
      <div style={{ fontSize: "12px", fontWeight: "600", color: "#4a5568", marginBottom: "10px" }}>
        Tipo de proyecto
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: "8px" }}>
        {PROJECT_TYPES.map(({ key, label, icon, desc }) => {
          const active = value === key;
          return (
            <button
              key={key}
              onClick={() => onChange(key)}
              style={{
                background: active ? "linear-gradient(135deg, #ede9fe, #e0e7ff)" : "#F8F9FC",
                border: "1px solid " + (active ? "#a5b4fc" : "#E8EBF0"),
                borderRadius: "12px",
                padding: "14px 12px",
                cursor: "pointer",
                textAlign: "left",
                transition: "all 0.2s",
                boxShadow: active ? "0 2px 8px rgba(99,102,241,0.15)" : "none",
              }}
            >
              <div style={{ fontSize: "22px", marginBottom: "6px" }}>{icon}</div>
              <div style={{ fontSize: "12px", fontWeight: "700", color: active ? "#4f46e5" : "#1a1f36", marginBottom: "3px" }}>
                {label}
              </div>
              <div style={{ fontSize: "10px", color: active ? "#6366f1" : "#8792a2", lineHeight: "1.4" }}>
                {desc}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
