import type { SummaryItem } from "@/types/comparison";
import { motion } from "framer-motion";
import { BookOpen, Clock, Award, Layers } from "lucide-react";

interface SummaryTableProps {
  data: SummaryItem[];
}

const FIELD_CONFIG: { key: string; label: string; icon?: React.ReactNode }[] = [
  { key: "sigla", label: "Sigla / Código" },
  { key: "nombre", label: "Nombre de Asignatura" },
  { key: "creditos", label: "Créditos", icon: <Award className="h-3.5 w-3.5" /> },
  { key: "horas_totales", label: "Horas Totales", icon: <Clock className="h-3.5 w-3.5" /> },
  { key: "horas_teoricas", label: "Horas Teóricas" },
  { key: "horas_practicas", label: "Horas Prácticas" },
  { key: "semestre", label: "Semestre" },
  { key: "nivel", label: "Nivel", icon: <Layers className="h-3.5 w-3.5" /> },
  { key: "cantidad_ra", label: "Cantidad de RA" },
  { key: "descripcion", label: "Descripción" },
];

export function SummaryTable({ data }: SummaryTableProps) {
  const recent = data.find((s) => s.tipo === "Reciente");
  const old = data.find((s) => s.tipo === "Antigua");

  if (!recent && !old) return null;

  const visibleFields = FIELD_CONFIG.filter(
    ({ key }) =>
      (recent?.[key] !== undefined && recent[key] !== null && recent[key] !== "") ||
      (old?.[key] !== undefined && old[key] !== null && old[key] !== "")
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="surface-elevated overflow-hidden"
    >
      {/* Header */}
      <div className="px-6 py-4 border-b border-border/40 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
          <BookOpen className="h-4 w-4 text-primary" />
        </div>
        <div>
          <h3 className="text-sm font-semibold text-foreground font-display">
            Resumen de Asignaturas
          </h3>
          <p className="text-data">Información extraída de los programas</p>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border/30">
              <th className="text-left px-6 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider w-1/4">
                Campo
              </th>
              <th className="text-left px-6 py-3 text-xs font-semibold uppercase tracking-wider w-[37.5%]">
                <span className="inline-flex items-center gap-1.5 text-primary/80">
                  <span className="w-2 h-2 rounded-full bg-primary inline-block" />
                  Asignatura Reciente
                </span>
              </th>
              <th className="text-left px-6 py-3 text-xs font-semibold uppercase tracking-wider w-[37.5%]">
                <span className="inline-flex items-center gap-1.5 text-accent/80">
                  <span className="w-2 h-2 rounded-full bg-accent inline-block" />
                  Asignatura Antigua
                </span>
              </th>
            </tr>
          </thead>
          <tbody>
            {visibleFields.map(({ key, label, icon }, i) => {
              const rv = recent?.[key];
              const ov = old?.[key];
              const differ = String(rv ?? "") !== String(ov ?? "") && rv !== undefined && ov !== undefined;

              return (
                <tr
                  key={key}
                  className={`border-b border-border/20 transition-colors hover:bg-muted/20 ${
                    i % 2 === 0 ? "" : "bg-muted/5"
                  }`}
                >
                  <td className="px-6 py-3 text-xs text-muted-foreground font-medium">
                    <span className="inline-flex items-center gap-1.5">
                      {icon}
                      {label}
                    </span>
                  </td>
                  <td className="px-6 py-3 text-sm text-foreground">
                    {rv !== undefined && rv !== null && rv !== ""
                      ? String(rv)
                      : <span className="text-muted-foreground/40 italic">—</span>}
                  </td>
                  <td className="px-6 py-3 text-sm">
                    <span className={differ ? "text-yellow-400" : "text-foreground"}>
                      {ov !== undefined && ov !== null && ov !== ""
                        ? String(ov)
                        : <span className="text-muted-foreground/40 italic">—</span>}
                    </span>
                    {differ && (
                      <span className="ml-2 text-[10px] text-yellow-500/70 font-mono bg-yellow-500/10 px-1.5 py-0.5 rounded">
                        diferente
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Competencies */}
      {(recent?.competencias?.length || old?.competencias?.length) ? (
        <div className="px-6 py-4 border-t border-border/30 grid md:grid-cols-2 gap-4">
          {[
            { label: "Asignatura Reciente", items: recent?.competencias, color: "primary" },
            { label: "Asignatura Antigua", items: old?.competencias, color: "accent" },
          ].map(({ label, items, color }) =>
            items?.length ? (
              <div key={label}>
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                  Competencias — {label}
                </p>
                <ul className="space-y-1.5">
                  {items.map((c, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-muted-foreground">
                      <span
                        className={`mt-1 w-1.5 h-1.5 rounded-full shrink-0 ${
                          color === "primary" ? "bg-primary" : "bg-accent"
                        }`}
                      />
                      {c}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null
          )}
        </div>
      ) : null}
    </motion.div>
  );
}
