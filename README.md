# Comparador de Asignaturas

> Análisis inteligente de congruencia curricular con IA y Taxonomía de Bloom

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Edge_Functions-3ECF8E?logo=supabase&logoColor=white)
![Claude](https://img.shields.io/badge/Claude-AI-D97757?logo=anthropic&logoColor=white)

Herramienta para comparar programas académicos y determinar su congruencia curricular, utilizando IA (Claude de Anthropic) y la Taxonomía de Bloom como marco de evaluación cognitiva.

---

## Características

- **Carga de documentos** — PDF y DOCX con extracción automática de texto
- **Análisis con IA** — Comparación profunda usando Claude API
- **Taxonomía de Bloom** — Evaluación por niveles cognitivos (Recordar → Crear)
- **Resultados detallados** — Porcentaje de congruencia por cada Resultado de Aprendizaje
- **Decisión de convalidación** — VÁLIDA / OBSERVADA / NO VÁLIDA
- **Exportación PDF/CSV** — Informes descargables
- **Historial** — Comparaciones guardadas en Supabase
- **Detección de duplicados** — Alerta si la asignatura ya fue analizada

---

## Stack Tecnológico

| Capa | Tecnología |
|------|-----------|
| Frontend | React 18 + TypeScript + Vite |
| Estilos | Tailwind CSS + shadcn/ui |
| Animaciones | Framer Motion |
| Gráficos | Recharts (Gauge + Radar) |
| Backend | Supabase (PostgreSQL + Edge Functions) |
| IA | Claude API (Anthropic) |
| PDF parsing | pdfjs-dist + mammoth |
| PDF export | jsPDF + jspdf-autotable |

---

## Instalación local

### Prerrequisitos
- Node.js 18+
- Cuenta en [Supabase](https://supabase.com)
- API key de [Anthropic](https://console.anthropic.com)

### Pasos

```bash
# 1. Clonar el repositorio
git clone https://github.com/eduardoespinozaoyanedel-eng/comparador-asignaturas.git
cd comparador-asignaturas

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
cp .env.example .env
# Editar .env con tus credenciales de Supabase

# 4. Crear la tabla en Supabase
# Ejecutar el SQL en supabase/migrations/20240101000000_create_comparisons.sql

# 5. Desplegar la Edge Function
supabase functions deploy compare-subjects
supabase secrets set ANTHROPIC_API_KEY=sk-ant-...

# 6. Iniciar el servidor de desarrollo
npm run dev
```

La app estará disponible en **http://localhost:5173**

---

## Variables de entorno

Copia `.env.example` a `.env` y completa:

```env
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu-anon-key
```

---

## Estructura del proyecto

```
comparador-asignaturas/
├── src/
│   ├── pages/
│   │   └── Index.tsx              # Página principal
│   ├── components/
│   │   ├── FileUpload.tsx         # Drag & drop PDF/DOCX
│   │   ├── SummaryTable.tsx       # Tabla comparativa de metadata
│   │   ├── CongruenceTable.tsx    # Tabla RA con barras de progreso
│   │   ├── ValidationCard.tsx     # Gauge + Radar Bloom + decisión
│   │   ├── HistoryPanel.tsx       # Historial desde Supabase
│   │   ├── CanvasBackground.tsx   # Fondo animado de partículas
│   │   └── ui/                    # Componentes shadcn/ui
│   ├── lib/
│   │   ├── file-extract.ts        # Extracción texto PDF/DOCX
│   │   └── pdf-export.ts          # Exportación a PDF
│   ├── hooks/
│   │   └── use-toast.ts
│   ├── integrations/supabase/
│   │   └── client.ts
│   └── types/
│       └── comparison.ts
└── supabase/
    ├── functions/compare-subjects/ # Edge Function → Claude API
    └── migrations/                 # SQL schema
```

---

## Deploy en Vercel

```bash
npm install -g vercel
vercel --prod
```

Agregar las variables de entorno en el dashboard de Vercel:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

---

## Licencia

Desarrollado para **Fundación Instituto Profesional Duoc UC** · 2026
