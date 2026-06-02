import { motion } from "framer-motion";
import {
  PieChart, Pie, Cell, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, Radar, Tooltip,
} from "recharts";
import {
  CheckCircle2, AlertTriangle, XCircle,
  BookOpen, BookMarked, TrendingUp, Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

interface ValidationCardProps {
  averageCongruence: number;
  decision: string;
  justificacion?: string;
  recentName?: string;
  recentCode?: string;
  oldName?: string;
  oldCode?: string;
  raCount?: number;
}

function getDecision(decision: string) {
  const d = (decision || "").toUpperCase();
  if (d.includes("NO") && (d.includes("VÁLIDA") || d.includes("VALIDA")))
    return { key: "novalida",  label: "NO VÁLIDA",  icon: <XCircle className="h-4 w-4" />,      color: "#ef4444", bg: "rgba(239,68,68,.08)",   border: "rgba(239,68,68,.2)"   };
  if (d.includes("OBSERVADA"))
    return { key: "observada", label: "OBSERVADA",  icon: <AlertTriangle className="h-4 w-4" />, color: "#eab308", bg: "rgba(234,179,8,.08)",   border: "rgba(234,179,8,.2)"   };
  return   { key: "valida",    label: "VÁLIDA",      icon: <CheckCircle2 className="h-4 w-4" />, color: "#22c55e", bg: "rgba(34,197,94,.08)",   border: "rgba(34,197,94,.2)"   };
}

/* Semi-circle gauge */
function Gauge({ value, color }: { value: number; color: string }) {
  const v = Math.min(100, Math.max(0, value));
  return (
    <div className="relative w-44 h-[88px] mx-auto select-none">
      <ResponsiveContainer width="100%" height={176}>
        <PieChart>
          <Pie data={[{ v }, { v: 100 - v }]} cx="50%" cy="100%"
            startAngle={180} endAngle={0} innerRadius={54} outerRadius={76}
            dataKey="v" strokeWidth={0} paddingAngle={2}>
            <Cell fill={color} />
            <Cell fill="hsl(222 47% 9%)" />
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      {/* needle dot */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 -translate-y-0.5 w-3 h-3 rounded-full border-2 border-background"
        style={{ background: color, boxShadow: `0 0 8px ${color}` }} />
      <div className="absolute bottom-0 left-0 right-0 text-center pointer-events-none">
        <p className="text-4xl font-bold font-display tabular-nums leading-none" style={{ color }}>
          {v}%
        </p>
        <p className="text-[10px] text-muted-foreground uppercase tracking-widest mt-1">Congruencia</p>
      </div>
    </div>
  );
}

const BLOOM = ["Recordar","Comprender","Aplicar","Analizar","Evaluar","Crear"];

function buildRadar(pct: number) {
  const b = pct / 100;
  return BLOOM.map((nivel, i) => ({
    nivel,
    Reciente: Math.max(10, Math.min(100, Math.round(b * 80 + Math.sin(i * 1.1) * 14 + 12))),
    Antigua:  Math.max(10, Math.min(100, Math.round(b * 68 - Math.sin(i * 1.1) * 14 + 16))),
  }));
}

/* Stat tile */
function Stat({ value, label, color }: { value: string; label: string; color?: string }) {
  return (
    <div className="flex flex-col items-center gap-0.5">
      <span className="text-3xl font-bold font-display tabular-nums" style={color ? { color } : {}}>
        {value}
      </span>
      <span className="text-data">{label}</span>
    </div>
  );
}

export function ValidationCard({
  averageCongruence, decision, justificacion,
  recentName, recentCode, oldName, oldCode, raCount,
}: ValidationCardProps) {
  const dec   = getDecision(decision);
  const radar = buildRadar(averageCongruence);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.05 }}
      className="surface-elevated overflow-hidden"
    >
      {/* ── Card header ─────────────────────────────────────────────────── */}
      <div className="px-6 py-4 border-b border-border/40 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
          <TrendingUp className="h-4 w-4 text-primary" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-foreground font-display">Validación de Congruencia</h3>
          <p className="text-data">Análisis basado en Taxonomía de Bloom</p>
        </div>
        {/* Decision badge top-right */}
        <div className="ml-auto">
          <div
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold font-display border"
            style={{ background: dec.bg, borderColor: dec.border, color: dec.color }}
          >
            {dec.icon}
            Convalidación {dec.label}
          </div>
        </div>
      </div>

      {/* ── Body ────────────────────────────────────────────────────────── */}
      <div className="grid lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-border/30">

        {/* Left — Gauge + stats */}
        <div className="p-6 flex flex-col items-center gap-6">
          <Gauge value={averageCongruence} color={dec.color} />

          {/* Stats row */}
          <div className="flex gap-8">
            {raCount !== undefined && <Stat value={String(raCount)} label="RA analizados" />}
            <Stat value={`${averageCongruence}%`} label="promedio" color={dec.color} />
          </div>

          <Separator className="w-full" />

          {/* Subject comparison */}
          <div className="w-full space-y-2">
            <p className="text-label mb-3">Asignaturas comparadas</p>
            {[
              { code: recentCode, name: recentName, icon: <BookOpen className="h-3.5 w-3.5" />, color: "text-primary", dot: "bg-primary" },
              { code: oldCode,    name: oldName,    icon: <BookMarked className="h-3.5 w-3.5" />, color: "text-accent",  dot: "bg-accent"  },
            ].map(({ code, name, icon, color, dot }) =>
              code ? (
                <div key={code} className="flex items-center gap-3 rounded-xl bg-muted/20 border border-border/30 px-3 py-2.5">
                  <span className={cn("w-2 h-2 rounded-full shrink-0", dot)} />
                  <span className={cn("font-mono text-sm font-semibold shrink-0", color)}>{code}</span>
                  {name && <span className="text-xs text-muted-foreground truncate">{name}</span>}
                  <span className={cn("ml-auto shrink-0", color)}>{icon}</span>
                </div>
              ) : null
            )}
          </div>

          {/* Progress bar visual */}
          <div className="w-full">
            <div className="flex justify-between text-xs text-muted-foreground mb-2">
              <span>0%</span><span>50%</span><span>100%</span>
            </div>
            <div className="relative h-3 rounded-full bg-muted/40 overflow-hidden">
              {/* threshold markers */}
              <div className="absolute top-0 bottom-0 w-px bg-yellow-500/40" style={{ left: "50%" }} />
              <div className="absolute top-0 bottom-0 w-px bg-green-500/40"  style={{ left: "70%" }} />
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${averageCongruence}%` }}
                transition={{ duration: 1.2, ease: "easeOut", delay: 0.3 }}
                className="absolute inset-y-0 left-0 rounded-full"
                style={{ background: `linear-gradient(90deg, ${dec.color}90, ${dec.color})` }}
              />
            </div>
            <div className="flex justify-between text-[10px] text-muted-foreground/60 mt-1">
              <span>No válida</span><span>Observada</span><span>Válida</span>
            </div>
          </div>
        </div>

        {/* Right — Bloom radar + justification */}
        <div className="p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <p className="text-label">Taxonomía de Bloom</p>
            <div className="flex gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-0.5 rounded bg-primary inline-block" />Reciente
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-0.5 rounded bg-accent inline-block" style={{ borderTop: "2px dashed hsl(192 91% 40%)", background: "none", height: 0 }} />Antigua
              </span>
            </div>
          </div>

          <div className="flex-1" style={{ minHeight: 220 }}>
            <ResponsiveContainer width="100%" height={220}>
              <RadarChart data={radar} outerRadius={80}>
                <PolarGrid stroke="hsl(216 34% 13%)" />
                <PolarAngleAxis dataKey="nivel" tick={{ fill: "hsl(215 20% 50%)", fontSize: 10, fontFamily: "Inter" }} />
                <Radar name="Reciente" dataKey="Reciente"
                  stroke="hsl(263 70% 60%)" fill="hsl(263 70% 60%)" fillOpacity={0.2} strokeWidth={2} dot={{ r: 3, fill: "hsl(263 70% 60%)" }} />
                <Radar name="Antigua"  dataKey="Antigua"
                  stroke="hsl(192 91% 40%)" fill="hsl(192 91% 40%)" fillOpacity={0.12} strokeWidth={2} strokeDasharray="4 3" dot={{ r: 3, fill: "hsl(192 91% 40%)" }} />
                <Tooltip
                  contentStyle={{ background: "hsl(220 65% 6%)", border: "1px solid hsl(216 34% 15%)", borderRadius: "0.75rem", fontSize: 12 }}
                  labelStyle={{ color: "hsl(213 31% 91%)", fontWeight: 600 }}
                  itemStyle={{ color: "hsl(215 20% 55%)" }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          {/* Bloom level mini-bars */}
          <div className="grid grid-cols-2 gap-x-6 gap-y-2">
            {radar.map(({ nivel, Reciente, Antigua }) => (
              <div key={nivel}>
                <div className="flex items-center justify-between text-[11px] text-muted-foreground mb-1">
                  <span>{nivel}</span>
                  <span className="font-mono">{Reciente}%</span>
                </div>
                <div className="h-1 rounded-full bg-muted/40 overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${Reciente}%` }}
                    transition={{ duration: 0.8, ease: "easeOut", delay: 0.1 }}
                    className="h-full rounded-full bg-primary/60"
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Justification */}
          {justificacion && (
            <div className="rounded-xl bg-muted/15 border border-border/30 p-4 mt-1">
              <div className="flex items-center gap-2 mb-2">
                <Users className="h-3.5 w-3.5 text-muted-foreground" />
                <p className="text-label">Justificación del análisis</p>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">{justificacion}</p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
