import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BarChart3, TrendingUp, TrendingDown, Minus, X, ChevronDown, ChevronUp, Filter } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import type { CongruenceDetail } from "@/types/comparison";

interface CongruenceTableProps {
  data: CongruenceDetail[];
}

type Filter = "all" | "Alta" | "Media" | "Baja" | "Nula";

const CLASS_CONFIG = {
  Alta:  { icon: <TrendingUp  className="h-3 w-3" />, bar: "from-green-500  to-emerald-400", text: "text-green-400"  },
  Media: { icon: <Minus        className="h-3 w-3" />, bar: "from-yellow-500 to-amber-400",   text: "text-yellow-400" },
  Baja:  { icon: <TrendingDown className="h-3 w-3" />, bar: "from-orange-500 to-orange-400",  text: "text-orange-400" },
  Nula:  { icon: <X            className="h-3 w-3" />, bar: "from-red-500    to-red-400",      text: "text-red-400"    },
} as const;

function CongruenceBar({ level, cls }: { level: number; cls: keyof typeof CLASS_CONFIG }) {
  const { bar, text } = CLASS_CONFIG[cls] ?? CLASS_CONFIG.Baja;
  return (
    <div className="flex items-center gap-2.5 min-w-[100px]">
      <div className="flex-1 h-1.5 rounded-full bg-muted/40 overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${level}%` }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className={cn("h-full rounded-full bg-gradient-to-r", bar)}
        />
      </div>
      <span className={cn("text-xs font-mono font-semibold tabular-nums w-8 text-right shrink-0", text)}>
        {level}%
      </span>
    </div>
  );
}

function ExpandableRow({ d, i }: { d: CongruenceDetail; i: number }) {
  const [open, setOpen] = useState(false);
  const cfg = CLASS_CONFIG[d.clasificacion as keyof typeof CLASS_CONFIG] ?? CLASS_CONFIG.Baja;

  return (
    <>
      <motion.tr
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: i * 0.04 }}
        className={cn(
          "border-b border-border/20 cursor-pointer transition-colors group",
          open ? "bg-muted/20" : "hover:bg-muted/10"
        )}
        onClick={() => setOpen(!open)}
      >
        {/* # */}
        <td className="px-5 py-3.5 text-[11px] font-mono text-muted-foreground/40 w-10">
          {String(i + 1).padStart(2, "0")}
        </td>
        {/* RA text */}
        <td className="px-5 py-3.5">
          <p className="text-sm text-foreground leading-relaxed line-clamp-2 group-hover:line-clamp-none transition-all">
            {d.resultado_aprendizaje}
          </p>
        </td>
        {/* Bar */}
        <td className="px-5 py-3.5 w-40">
          <CongruenceBar level={d.nivel_congruencia} cls={d.clasificacion as keyof typeof CLASS_CONFIG} />
        </td>
        {/* Badge */}
        <td className="px-5 py-3.5 w-28">
          <Badge variant={d.clasificacion.toLowerCase() as "alta" | "media" | "baja" | "nula"} className="gap-1">
            {cfg.icon}{d.clasificacion}
          </Badge>
        </td>
        {/* Expand */}
        <td className="px-4 py-3.5 w-8">
          {open
            ? <ChevronUp  className="h-3.5 w-3.5 text-muted-foreground/60" />
            : <ChevronDown className="h-3.5 w-3.5 text-muted-foreground/30 group-hover:text-muted-foreground/60 transition-colors" />}
        </td>
      </motion.tr>

      {/* Expanded argument row */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.tr
            key="arg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
          >
            <td colSpan={5} className="border-b border-border/20 bg-muted/10">
              <div className="px-5 pb-4 pt-1 flex items-start gap-3">
                <div className="w-0.5 self-stretch rounded-full bg-border/60 ml-10 shrink-0" />
                <p className="text-xs text-muted-foreground leading-relaxed py-1">{d.argumento}</p>
              </div>
            </td>
          </motion.tr>
        )}
      </AnimatePresence>
    </>
  );
}

export function CongruenceTable({ data }: CongruenceTableProps) {
  const [filter, setFilter] = useState<Filter>("all");

  if (!data.length) return null;

  const counts = data.reduce((a, d) => {
    a[d.clasificacion] = (a[d.clasificacion] || 0) + 1;
    return a;
  }, {} as Record<string, number>);

  const avg = Math.round(data.reduce((s, d) => s + d.nivel_congruencia, 0) / data.length);
  const filtered = filter === "all" ? data : data.filter(d => d.clasificacion === filter);

  const filterOptions: { key: Filter; label: string; variant: string }[] = [
    { key: "all",    label: `Todos (${data.length})`, variant: "default"  },
    { key: "Alta",   label: `Alta (${counts.Alta  || 0})`, variant: "alta"   },
    { key: "Media",  label: `Media (${counts.Media || 0})`, variant: "media"  },
    { key: "Baja",   label: `Baja (${counts.Baja  || 0})`, variant: "baja"   },
    { key: "Nula",   label: `Nula (${counts.Nula  || 0})`, variant: "nula"   },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className="surface-elevated overflow-hidden"
    >
      {/* Header */}
      <div className="px-6 py-4 border-b border-border/40">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center shrink-0">
              <BarChart3 className="h-4 w-4 text-accent" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-foreground font-display">
                Congruencia por Resultado de Aprendizaje
              </h3>
              <p className="text-data">
                {data.length} resultados analizados · Promedio: <span className="font-mono font-semibold">{avg}%</span>
              </p>
            </div>
          </div>

          {/* Mini donut distribution */}
          <div className="flex items-center gap-3">
            {(["Alta","Media","Baja","Nula"] as const).map(cls =>
              counts[cls] ? (
                <div key={cls} className="flex flex-col items-center gap-0.5">
                  <span className={cn("text-lg font-bold font-display", CLASS_CONFIG[cls].text)}>
                    {counts[cls]}
                  </span>
                  <span className="text-[10px] text-muted-foreground">{cls}</span>
                </div>
              ) : null
            )}
          </div>
        </div>

        <Separator className="my-3" />

        {/* Filter bar */}
        <div className="flex items-center gap-2 flex-wrap">
          <Filter className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
          {filterOptions.map(({ key, label, variant }) => (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={cn(
                "px-3 py-1 rounded-full text-xs font-medium transition-all border",
                filter === key
                  ? "bg-primary/15 text-primary border-primary/30"
                  : "bg-transparent text-muted-foreground border-border/40 hover:border-border/70 hover:text-foreground"
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border/30">
              <th className="text-left px-5 py-3 text-label w-10">#</th>
              <th className="text-left px-5 py-3 text-label">Resultado de Aprendizaje</th>
              <th className="text-left px-5 py-3 text-label w-40">Congruencia</th>
              <th className="text-left px-5 py-3 text-label w-28">Clasificación</th>
              <th className="w-8" />
            </tr>
          </thead>
          <tbody>
            <AnimatePresence initial={false}>
              {filtered.map((d, i) => (
                <ExpandableRow key={`${d.resultado_aprendizaje}-${i}`} d={d} i={i} />
              ))}
            </AnimatePresence>
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div className="py-12 text-center text-muted-foreground text-sm">
            No hay resultados con clasificación "{filter}"
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-6 py-3 border-t border-border/30 flex items-center justify-between bg-muted/5">
        <p className="text-[11px] text-muted-foreground">
          Haz clic en cada fila para ver el argumento completo
        </p>
        <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
          <span>Promedio total:</span>
          <span className="font-mono font-semibold text-foreground">{avg}%</span>
        </div>
      </div>
    </motion.div>
  );
}
