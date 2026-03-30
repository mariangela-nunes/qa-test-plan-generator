# 🧪 QA Test Plan Generator

Herramienta AI que genera planes de prueba completos a partir de la descripción de un ticket o requerimiento. Cubre los 5 niveles de prueba: Unit, Integration, System, UAT y Regression.

---

## ✨ Funcionalidades

- Selección de tipo de proyecto (Frontend, API, Mobile, Full Stack)
- Generación automática de casos de prueba con IA
- 5 niveles de prueba con casos positivos, negativos y de borde
- Historial de planes generados
- Exportar a PDF
- Copiar en formato Markdown

---

## 🚀 Cómo ejecutarlo localmente

### Requisitos previos
- [Node.js](https://nodejs.org) v18 o superior
- Una API Key de [Anthropic](https://console.anthropic.com)

### Paso 1 — Cloná el repositorio
```bash
git clone https://github.com/mariangela-nunes/qa-test-plan-generator.git
cd qa-test-plan-generator
```

### Paso 2 — Configurá el servidor
```bash
cd server
npm install
```

Creá el archivo de variables de entorno:
```bash
cp .env.example .env
```

Abrí el archivo `.env` y reemplazá `TU_API_KEY` con tu key de Anthropic:
```
ANTHROPIC_API_KEY=sk-ant-...
PORT=3001
```

### Paso 3 — Iniciá el servidor
```bash
npm start
```
Deberías ver: `Servidor corriendo en puerto 3001`

### Paso 4 — Iniciá el frontend
Abrí una nueva terminal y ejecutá:
```bash
cd qa-test-plan-generator
npm install
npm start
```

La app se abre automáticamente en **http://localhost:3000** 🎉

---

## 🏗️ Estructura del proyecto

```
qa-test-plan-generator/
├── public/
│   └── index.html
├── src/
│   ├── App.js
│   ├── constants.js
│   ├── index.js
│   ├── components/
│   │   ├── History.js
│   │   ├── ProjectTypeSelector.js
│   │   └── TestPlanViewer.js
│   └── utils/
│       ├── pdfExport.js
│       └── storage.js
├── server/
│   ├── index.js
│   ├── package.json
│   └── .env.example
└── package.json
```

---

## 🔒 Seguridad

La API Key de Anthropic vive únicamente en el servidor (`server/.env`) y nunca se expone al frontend. El archivo `.env` está incluido en `.gitignore` para que no se suba al repositorio.

---

## 🛠️ Stack técnico

- **Frontend:** React 18
- **Backend:** Node.js + Express
- **IA:** Claude Sonnet (Anthropic API)
- **PDF:** jsPDF + jsPDF-AutoTable

---

## 📋 Cómo usarla

1. Seleccioná el **tipo de proyecto** (Frontend, API, Mobile o Full Stack)
2. Pegá la **descripción del ticket** o requerimiento
3. Hacé click en **Generar Test Plan**
4. Navegá los 5 niveles de prueba
5. Exportá a **PDF** o copiá en **Markdown**
