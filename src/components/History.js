import React from "react";
import { PROJECT_TYPES } from "../constants";
import { deleteFromHistory, clearHistory } from "../utils/storage";

export default function History({ history, setHistory, onLoad }) {
  const handleDelete = (id) => setHistory(deleteFromHistory(id));
  const handleClear = () => {
    if (window.confirm("Borrar todo el historial?")) setHistory(clearHistory());
  };
  const typeIcon = (key) => PROJECT_TYPES.find(t => t.key === key)?.icon || "📄";
  const typeLabel = (key) => PROJECT_TYPES.find(t => t.key === key)?.label || key;

  return (
    <div style={{ background: "#fff", border: "1px solid #E8EBF0", borderRadius: "16px", padding: "20px", boxShadow: "0 1px 4px rgba(0,0,0,0.04)", position: "sticky", top: "80px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <div style={{ fontSize: "13px", fontWeight: "700", color: "#1a1f36" }}>Historial</div>
          <div style={{ background: "#ede9fe", color: "#7c3aed", borderRadius: "20px", padding: "1px 8px", fontSize: "11px", fontWeight: "700" }}>{history.length}</div>
        </div>
        {history.length > 0 && (
          <button onClick={handleClear} style={{ background: "none", border: "none", color: "#e53e3e", fontSize: "11px", fontWeight: "600", cursor: "pointer" }}>
            Limpiar
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div style={{ textAlign: "center", padding: "32px 0", color: "#a0aec0", fontSize: "13px" }}>
          Sin planes generados aun
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "8px", maxHeight: "600px", overflowY: "auto" }}>
          {history.map((entry) => (
            <div
              key={entry.id}
              style={{ background: "#F8F9FC", border: "1px solid #E8EBF0", borderRadius: "10px", padding: "12px", cursor: "pointer", transition: "all 0.2s" }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = "#a5b4fc"; e.currentTarget.style.background = "#f5f3ff"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = "#E8EBF0"; e.currentTarget.style.background = "#F8F9FC"; }}
              onClick={() => onLoad(entry)}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "6px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <span style={{ fontSize: "16px" }}>{typeIcon(entry.projectType)}</span>
                  <span style={{ fontSize: "10px", fontWeight: "600", color: "#6366f1", background: "#ede9fe", borderRadius: "4px", padding: "1px 6px" }}>{typeLabel(entry.projectType)}</span>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); handleDelete(entry.id); }}
                  style={{ background: "none", border: "none", color: "#cbd5e0", fontSize: "16px", cursor: "pointer", lineHeight: "1", padding: "0" }}
                >x</button>
              </div>
              <div style={{ fontSize: "11px", color: "#4a5568", lineHeight: "1.5", marginBottom: "6px" }}>
                {entry.ticket}
              </div>
              <div style={{ fontSize: "10px", color: "#a0aec0" }}>{entry.date}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
