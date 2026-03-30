import React from "react";
import { PROJECT_TYPES } from "../constants";
import { deleteFromHistory, clearHistory } from "../utils/storage";

export default function History({ history, setHistory, onLoad }) {
  const handleDelete = (id) => {
    setHistory(deleteFromHistory(id));
  };

  const handleClear = () => {
    if (window.confirm("¿Borrar todo el historial?")) {
      setHistory(clearHistory());
    }
  };

  const typeIcon = (key) => PROJECT_TYPES.find(t => t.key === key)?.icon || "📄";

  return (
    <div style={{ background: "#0a1018", border: "1px solid #1a2e42", borderRadius: "10px", padding: "20px", height: "fit-content" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
        <div style={{ fontSize: "11px", color: "#4a6a8a", letterSpacing: "0.15em", fontFamily: "'IBM Plex Mono', monospace" }}>
          HISTORIAL
          <span style={{ marginLeft: "8px", background: "#1a2e42", color: "#00E5FF", borderRadius: "3px", padding: "1px 6px", fontSize: "10px" }}>
            {history.length}
          </span>
        </div>
        {history.length > 0 && (
          <button onClick={handleClear} style={{ background: "none", border: "none", color: "#FF6B6B", fontSize: "10px", cursor: "pointer", fontFamily: "'IBM Plex Mono', monospace", letterSpacing: "0.08em" }}>
            LIMPIAR
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div style={{ fontSize: "11px", color: "#2a4a6a", textAlign: "center", padding: "24px 0", fontFamily: "'IBM Plex Mono', monospace" }}>
          Sin planes generados aún
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "8px", maxHeight: "600px", overflowY: "auto" }}>
          {history.map((entry) => (
            <div
              key={entry.id}
              style={{ background: "#0d1520", border: "1px solid #1a2e42", borderRadius: "6px", padding: "12px", cursor: "pointer", transition: "border-color 0.2s" }}
              onMouseEnter={e => e.currentTarget.style.borderColor = "#00E5FF40"}
              onMouseLeave={e => e.currentTarget.style.borderColor = "#1a2e42"}
              onClick={() => onLoad(entry)}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "6px" }}>
                <span style={{ fontSize: "16px" }}>{typeIcon(entry.projectType)}</span>
                <button
                  onClick={(e) => { e.stopPropagation(); handleDelete(entry.id); }}
                  style={{ background: "none", border: "none", color: "#2a4a6a", fontSize: "12px", cursor: "pointer", padding: "0", lineHeight: "1" }}
                  title="Eliminar"
                >✕</button>
              </div>
              <div style={{ fontSize: "11px", color: "#8aabb0", fontFamily: "'IBM Plex Mono', monospace", lineHeight: "1.5", marginBottom: "6px" }}>
                {entry.ticket}
              </div>
              <div style={{ fontSize: "9px", color: "#2a4a6a", fontFamily: "'IBM Plex Mono', monospace" }}>
                {entry.date}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
