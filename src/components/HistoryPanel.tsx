import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { ComparisonRecord } from "@/types/comparison";
import { formatDate, getCongruenceColor } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, ChevronRight, Inbox, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

interface HistoryPanelProps {
  onSelect: (record: ComparisonRecord) => void;
  refreshTrigger?: number;
}

function DecisionBadge({ decision }: { decision: string }) {
  const d = (decision || "").toUpperCase();
  if (d.includes("NO") && (d.includes("VÁLIDA") || d.includes("VALIDA")))
    return <Badge variant="novalida" className="text-[10px] px-1.5 py-0">NO VÁLIDA</Badge>;
  if (d.includes("OBSERVADA"))
    return <Badge variant="observada" className="text-[10px] px-1.5 py-0">OBSERVADA</Badge>;
  return <Badge variant="valida" className="text-[10px] px-1.5 py-0">VÁLIDA</Badge>;
}

function HistorySkeleton() {
  return (
    <div className="space-y-2 p-1">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="rounded-xl border border-border/30 p-3 space-y-2">
          <div className="flex items-center gap-2">
            <Skeleton className="w-2 h-2 rounded-full" />
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-3 w-10 ml-auto" />
          </div>
          <Skeleton className="h-2.5 w-24 ml-4" />
        </div>
      ))}
    </div>
  );
}

export function HistoryPanel({ onSelect, refreshTrigger }: HistoryPanelProps) {
  const [records, setRecords] = useState<ComparisonRecord[]>([]);
  const [loading, setLoading]   = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);

    const { data, error } = await supabase
      .from("comparisons")
      .select("id, recent_subject_code, recent_subject_name, old_subject_code, old_subject_name, summary_data, congruence_details, average_congruence, validation_decision, created_at")
      .order("created_at", { ascending: false })
      .limit(50);

    if (!error && data) setRecords(data as unknown as ComparisonRecord[]);
    setLoading(false);
    setRefreshing(false);
  };

  useEffect(() => { load(); }, [refreshTrigger]);

  if (loading) return <HistorySkeleton />;

  if (!records.length) {
    return (
      <div className="flex flex-col items-center justify-center py-12 gap-3 text-center px-4">
        <div className="w-12 h-12 rounded-2xl bg-muted/30 flex items-center justify-center">
          <Inbox className="h-5 w-5 text-muted-foreground/50" />
        </div>
        <div>
          <p className="text-sm font-medium text-muted-foreground">Sin comparaciones</p>
          <p className="text-xs text-muted-foreground/60 mt-1">
            Las comparaciones guardadas aparecerán aquí
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-1">
      {/* Header with count + refresh */}
      <div className="flex items-center justify-between mb-3 px-1">
        <p className="text-[11px] text-muted-foreground">
          {records.length} comparacion{records.length !== 1 ? "es" : ""}
        </p>
        <button
          onClick={() => load(true)}
          disabled={refreshing}
          className="text-muted-foreground/60 hover:text-muted-foreground transition-colors"
        >
          <RefreshCw className={cn("h-3.5 w-3.5", refreshing && "animate-spin")} />
        </button>
      </div>

      <div className="space-y-1 max-h-[calc(100vh-220px)] overflow-y-auto scrollbar-thin pr-0.5">
        <AnimatePresence initial={false}>
          {records.map((record, i) => (
            <motion.button
              key={record.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.025, duration: 0.2 }}
              onClick={() => onSelect(record)}
              className={cn(
                "w-full text-left rounded-xl p-3 group transition-all duration-150",
                "hover:bg-muted/40 border border-transparent hover:border-border/40",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-1.5 h-1.5 rounded-full shrink-0"
                      style={{ background: getCongruenceColor(record.average_congruence) }}
                    />
                    <span className="text-xs font-mono font-semibold text-foreground">
                      {record.recent_subject_code}
                      <span className="text-muted-foreground mx-1">→</span>
                      {record.old_subject_code}
                    </span>
                  </div>
                  {record.recent_subject_name && (
                    <p className="text-[11px] text-muted-foreground/60 truncate mt-0.5 ml-3.5">
                      {record.recent_subject_name}
                    </p>
                  )}
                </div>
                <ChevronRight className="h-3.5 w-3.5 text-muted-foreground/30 group-hover:text-muted-foreground/60 shrink-0 mt-0.5 transition-colors" />
              </div>

              <div className="flex items-center justify-between mt-2 ml-3.5">
                <div className="flex items-center gap-1 text-[10px] text-muted-foreground/60">
                  <Clock className="h-2.5 w-2.5" />
                  {formatDate(record.created_at)}
                </div>
                <div className="flex items-center gap-2">
                  <DecisionBadge decision={record.validation_decision} />
                  <span
                    className="text-[11px] font-mono font-bold tabular-nums"
                    style={{ color: getCongruenceColor(record.average_congruence) }}
                  >
                    {record.average_congruence}%
                  </span>
                </div>
              </div>
            </motion.button>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
