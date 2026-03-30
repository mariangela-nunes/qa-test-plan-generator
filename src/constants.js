export const LEVELS = [
  { key: "unit",        label: "Unit Tests",        icon: "⚙️",  color: "#00E5FF" },
  { key: "integration", label: "Integration Tests",  icon: "🔗",  color: "#69FF47" },
  { key: "system",      label: "System Tests",       icon: "🖥️",  color: "#FF6B6B" },
  { key: "acceptance",  label: "Acceptance (UAT)",   icon: "✅",  color: "#FFD93D" },
  { key: "regression",  label: "Regression",         icon: "🔁",  color: "#C77DFF" },
];

export const PROJECT_TYPES = [
  { key: "frontend",  label: "Frontend / UI",   icon: "🎨", desc: "React, Vue, HTML/CSS, componentes visuales" },
  { key: "api",       label: "API / Backend",   icon: "⚡", desc: "REST, GraphQL, microservicios, endpoints" },
  { key: "mobile",    label: "Mobile",          icon: "📱", desc: "iOS, Android, React Native, Flutter" },
  { key: "fullstack", label: "Full Stack",      icon: "🧱", desc: "Frontend + Backend + Base de datos" },
];

export const TAG_COLORS = {
  positive: { bg: "#0a2a1a", text: "#69FF47", border: "#69FF47" },
  negative: { bg: "#2a0a0a", text: "#FF6B6B", border: "#FF6B6B" },
  edge:     { bg: "#1a1a0a", text: "#FFD93D", border: "#FFD93D" },
};

export const buildSystemPrompt = (projectType) => {
  const typeMap = {
    frontend:  "El proyecto es de tipo FRONTEND/UI (React, Vue, HTML/CSS). Enfocate en pruebas de renderizado, interacción de usuario, estados visuales, responsividad y accesibilidad.",
    api:       "El proyecto es de tipo API/BACKEND. Enfocate en contratos de endpoints, validaciones de input/output, códigos HTTP, autenticación, manejo de errores y performance.",
    mobile:    "El proyecto es de tipo MOBILE (iOS/Android). Enfocate en gestos, orientación, notificaciones push, offline, permisos del dispositivo y diferentes tamaños de pantalla.",
    fullstack: "El proyecto es FULL STACK. Cubrí tanto el frontend como la API y la base de datos, incluyendo flujos end-to-end completos.",
  };

  return `Eres un experto en QA con más de 15 años de experiencia en testing de software.
${typeMap[projectType] || ""}

Tu tarea es generar un plan de pruebas completo y estructurado a partir del requerimiento proporcionado.

Responde ÚNICAMENTE con un objeto JSON válido con exactamente esta estructura (sin backticks, sin texto extra):
{
  "summary": "Resumen de 1-2 oraciones del requerimiento",
  "unit": {
    "description": "Qué se prueba en este nivel para este tipo de proyecto",
    "cases": [
      {
        "id": "UT-001",
        "title": "Título descriptivo del caso",
        "type": "positive",
        "steps": ["Paso 1", "Paso 2", "Paso 3"],
        "expected": "Resultado esperado claro y verificable"
      }
    ]
  },
  "integration": {
    "description": "...",
    "cases": [...]
  },
  "system": {
    "description": "...",
    "cases": [...]
  },
  "acceptance": {
    "description": "...",
    "cases": [...]
  },
  "regression": {
    "description": "Áreas existentes que podrían verse afectadas por este cambio",
    "areas": ["Área afectada 1", "Área afectada 2"],
    "cases": [...]
  }
}

Reglas:
- Genera mínimo 3 casos por nivel de prueba
- Incluye casos positivos (happy path), negativos (errores) y de borde (edge cases)
- Los pasos deben ser concretos y reproducibles
- Los resultados esperados deben ser verificables
- Usa IDs correlativos: UT-001, IT-001, ST-001, AT-001, RT-001`;
};
