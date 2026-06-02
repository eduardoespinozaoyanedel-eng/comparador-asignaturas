import { useState, useCallback, useRef, useEffect } from "react";
import { FileUpload } from "@/components/FileUpload";
import { SummaryTable } from "@/components/SummaryTable";
import { CongruenceTable } from "@/components/CongruenceTable";
import { ValidationCard } from "@/components/ValidationCard";
import { HistoryPanel } from "@/components/HistoryPanel";
import { CanvasBackground } from "@/components/CanvasBackground";

import { Button } from "@/components/ui/button";
import { extractTextFromFile } from "@/lib/file-extract";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import type { ComparisonResult, ComparisonRecord } from "@/types/comparison";
import { ArrowRight, Loader2, RotateCcw, Download, History, Sparkles, BookOpen, BarChart3, FileDown, AlertTriangle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface DuplicateAlert {
  code: string;
  record: ComparisonRecord;
  field: "recent" | "old";
}

const Index = () => {
  const [recentFile, setRecentFile] = useState<File | null>(null);
  const [oldFile, setOldFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ComparisonResult | null>(null);
  const [refreshHistory, setRefreshHistory] = useState(0);
  const [showHistory, setShowHistory] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [existingCodes, setExistingCodes] = useState<ComparisonRecord[]>([]);
  const [duplicateAlert, setDuplicateAlert] = useState<DuplicateAlert | null>(null);
  const resultsRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  // Fetch existing comparison codes on mount and after new comparisons
  useEffect(() => {
    const fetchExistingCodes = async () => {
      const { data } = await supabase
        .from("comparisons")
        .select("id, recent_subject_code, old_subject_code, summary_data, congruence_details, average_congruence, validation_decision, created_at")
        .order("created_at", { ascending: false });
      if (data) {
        setExistingCodes(data as unknown as ComparisonRecord[]);
      }
    };
    fetchExistingCodes();
  }, [refreshHistory]);

  // Check filename for known subject codes
  const checkForDuplicate = useCallback((file: File, field: "recent" | "old") => {
    const filename = file.name.toUpperCase().replace(/[._\-\s]/g, " ");
    for (const record of existingCodes) {
      const recentCode = record.recent_subject_code?.toUpperCase();
      const oldCode = record.old_subject_code?.toUpperCase();
      if (recentCode && filename.includes(recentCode)) {
        setDuplicateAlert({ code: recentCode, record, field });
        return;
      }
      if (oldCode && filename.includes(oldCode)) {
        setDuplicateAlert({ code: oldCode, record, field });
        return;
      }
    }
    setDuplicateAlert(null);
  }, [existingCodes]);

  const handleRecentFile = useCallback((file: File | null) => {
    setRecentFile(file);
    setDuplicateAlert(null);
    if (file) checkForDuplicate(file, "recent");
  }, [checkForDuplicate]);

  const handleOldFile = useCallback((file: File | null) => {
    setOldFile(file);
    setDuplicateAlert(null);
    if (file) checkForDuplicate(file, "old");
  }, [checkForDuplicate]);

  const handleViewExistingReport = useCallback(() => {
    if (!duplicateAlert) return;
    const record = duplicateAlert.record;
    setResult({
      id: record.id,
      summary: record.summary_data,
      congruence: record.congruence_details,
      average_congruence: record.average_congruence,
      validation_decision: record.validation_decision,
      justificacion: "",
      recent_code: record.recent_subject_code,
      recent_name: record.recent_subject_name,
      old_code: record.old_subject_code,
      old_name: record.old_subject_name,
    });
    setDuplicateAlert(null);
  }, [duplicateAlert]);

  const handleCompare = useCallback(async () => {
    if (!recentFile || !oldFile) {
      toast({ title: "Faltan archivos", description: "Seleccione ambas asignaturas.", variant: "destructive" });
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const [recentContent, oldContent] = await Promise.all([
        extractTextFromFile(recentFile),
        extractTextFromFile(oldFile),
      ]);

      const { data, error } = await supabase.functions.invoke("compare-subjects", {
        body: { recentContent, oldContent },
      });

      if (error) throw error;
      if (data?.error) throw new Error(data.error);

      setResult(data as ComparisonResult);
      setRefreshHistory((p) => p + 1);
      toast({ title: "Análisis completado", description: `${data.recent_code} → ${data.old_code}` });
    } catch (err: unknown) {
      console.error("Comparison error:", err);
      toast({
        title: "Error en el análisis",
        description: err instanceof Error ? err.message : "Error desconocido",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [recentFile, oldFile, toast]);

  const handleSelectHistory = (record: ComparisonRecord) => {
    setResult({
      id: record.id,
      summary: record.summary_data,
      congruence: record.congruence_details,
      average_congruence: record.average_congruence,
      validation_decision: record.validation_decision,
      justificacion: "",
      recent_code: record.recent_subject_code,
      recent_name: record.recent_subject_name,
      old_code: record.old_subject_code,
      old_name: record.old_subject_name,
    });
    setShowHistory(false);
  };

  const handleReset = () => {
    setRecentFile(null);
    setOldFile(null);
    setResult(null);
  };

  const handleExportCSV = () => {
    if (!result) return;
    const details = result.congruence?.congruence_details || [];
    const header = "Resultado de Aprendizaje,Nivel Congruencia,Clasificación,Argumento\n";
    const rows = details.map((d) =>
      `"${d.resultado_aprendizaje.replace(/"/g, '""')}",${d.nivel_congruencia},"${d.clasificacion}","${d.argumento.replace(/"/g, '""')}"`
    ).join("\n");
    const csv = header + rows + `\n\nPromedio,${result.average_congruence}%\nDecisión,"${result.validation_decision}"`;
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Comparacion_${result.recent_code}_${result.old_code}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportPDF = useCallback(async () => {
    if (!result) return;
    setExportingPdf(true);
    try {
      const { exportResultToPDF } = await import("@/lib/pdf-export");
      await exportResultToPDF(result);
      toast({ title: "PDF exportado", description: "El archivo se descargó correctamente." });
    } catch (err: unknown) {
      console.error("PDF export error:", err);
      toast({ title: "Error al exportar PDF", description: err instanceof Error ? err.message : "Error", variant: "destructive" });
    } finally {
      setExportingPdf(false);
    }
  }, [result, toast]);

  return (
    <div className="min-h-screen relative">
      <CanvasBackground />

      {/* Header */}
      <header className="sticky top-0 z-20 surface-glass border-b border-border/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: "var(--gradient-hero)" }}>
              <BookOpen className="h-4.5 w-4.5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-base font-bold text-foreground tracking-tight font-display">
                Comparador de Asignaturas
              </h1>
              <p className="text-[10px] text-muted-foreground tracking-wide uppercase">Análisis con IA · Taxonomía de Bloom</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowHistory(!showHistory)}
              className="gap-2 rounded-xl"
            >
              <History className="h-4 w-4" />
              <span className="hidden sm:inline">Historial</span>
            </Button>
          </div>
        </div>
      </header>

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-6">
          {/* Main content */}
          <div className="flex-1 min-w-0 space-y-8">
            <AnimatePresence mode="wait">
              {/* Upload Section */}
              {!result && !loading && (
                <motion.div
                  key="upload"
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.5 }}
                  className="space-y-8"
                >
                  {/* Hero */}
                  <div className="text-center space-y-4 pt-4">
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.6, delay: 0.1 }}
                    >
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">
                        <Sparkles className="h-3 w-3" />
                        Análisis Inteligente de Currículos
                      </span>
                    </motion.div>
                    <motion.h2
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.6, delay: 0.2 }}
                      className="text-3xl sm:text-4xl font-bold font-display tracking-tight"
                    >
                      Compara Asignaturas con{" "}
                      <span className="text-gradient">Precisión IA</span>
                    </motion.h2>
                    <motion.p
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.6, delay: 0.3 }}
                      className="text-body max-w-lg mx-auto"
                    >
                      Analiza la congruencia entre programas académicos usando la taxonomía de Bloom.
                    </motion.p>
                  </div>

                  {/* Feature cards */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.4 }}
                    className="grid grid-cols-1 sm:grid-cols-3 gap-4"
                  >
                    {[
                      { icon: BookOpen, title: "Análisis Documental", desc: "Procesa PDF y DOCX automáticamente", color: "primary" },
                      { icon: Sparkles, title: "Taxonomía de Bloom", desc: "Evalúa niveles cognitivos de cada RA", color: "accent" },
                      { icon: BarChart3, title: "Resultados Precisos", desc: "Porcentajes de congruencia detallados", color: "primary" },
                    ].map((feat, i) => (
                      <div key={i} className="surface-glass p-5 flex flex-col items-center text-center gap-3 group hover:glow-primary transition-shadow duration-300">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${feat.color === "accent" ? "bg-accent/10 text-accent" : "bg-primary/10 text-primary"}`}>
                          <feat.icon className="h-5 w-5" />
                        </div>
                        <h3 className="text-sm font-semibold text-foreground font-display">{feat.title}</h3>
                        <p className="text-data text-xs">{feat.desc}</p>
                      </div>
                    ))}
                  </motion.div>

                  {/* Upload area */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.5 }}
                    className="surface-elevated p-6 sm:p-8 space-y-6"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                        <BookOpen className="h-4 w-4 text-primary" />
                      </div>
                      <div>
                        <h3 className="text-sm font-semibold text-foreground font-display">Cargar Documentos</h3>
                        <p className="text-data">Suba los programas de asignatura a comparar</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <FileUpload
                        label="Asignatura Reciente"
                        sublabel="Programa actualizado (base de referencia)"
                        file={recentFile}
                        onFileChange={handleRecentFile}
                        accentColor="primary"
                      />
                      <FileUpload
                        label="Asignatura Antigua"
                        sublabel="Programa anterior a comparar"
                        file={oldFile}
                        onFileChange={handleOldFile}
                        accentColor="accent"
                      />
                    </div>

                    {/* Duplicate alert */}
                    <AnimatePresence>
                      {duplicateAlert && (
                        <motion.div
                          initial={{ opacity: 0, y: -10, height: 0 }}
                          animate={{ opacity: 1, y: 0, height: "auto" }}
                          exit={{ opacity: 0, y: -10, height: 0 }}
                          className="surface-glass border border-yellow-500/30 bg-yellow-500/5 p-4 rounded-xl flex flex-col sm:flex-row items-start sm:items-center gap-3"
                        >
                          <div className="flex items-center gap-3 flex-1 min-w-0">
                            <div className="w-9 h-9 rounded-lg bg-yellow-500/10 flex items-center justify-center shrink-0">
                              <AlertTriangle className="h-4.5 w-4.5 text-yellow-500" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-foreground font-display">
                                Asignatura ya analizada
                              </p>
                              <p className="text-data text-xs mt-0.5">
                                La sigla <span className="font-mono font-semibold text-yellow-400">{duplicateAlert.code}</span> ya fue revisada anteriormente.
                              </p>
                            </div>
                          </div>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={handleViewExistingReport}
                            className="gap-2 rounded-xl border-yellow-500/30 hover:bg-yellow-500/10 text-yellow-400 shrink-0"
                          >
                            <BarChart3 className="h-3.5 w-3.5" />
                            Ver informe existente
                          </Button>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div className="flex justify-center pt-2">
                      <Button
                        onClick={handleCompare}
                        disabled={!recentFile || !oldFile || loading}
                        size="lg"
                        className="gap-2 rounded-xl px-8 font-display font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
                        style={{ background: "var(--gradient-hero)" }}
                      >
                        <Sparkles className="h-4 w-4" />
                        Comparar Asignaturas
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </motion.div>
                </motion.div>
              )}

              {/* Loading state */}
              {loading && (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="surface-elevated p-12 text-center space-y-6"
                >
                  <div className="relative mx-auto w-20 h-20">
                    <div className="absolute inset-0 rounded-full border-4 border-muted" />
                    <div className="absolute inset-0 rounded-full border-4 border-t-primary border-r-transparent border-b-transparent border-l-transparent animate-spin" />
                    <div className="absolute inset-2 rounded-full border-4 border-t-transparent border-r-accent border-b-transparent border-l-transparent animate-spin" style={{ animationDirection: "reverse", animationDuration: "1.5s" }} />
                    <Sparkles className="absolute inset-0 m-auto h-6 w-6 text-primary animate-pulse" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-foreground font-display">Analizando documentos</h3>
                    <p className="text-body mt-2">Extrayendo datos y evaluando congruencia con IA...</p>
                    <p className="text-data mt-1 animate-pulse-subtle">Esto puede tomar hasta 60 segundos</p>
                  </div>
                </motion.div>
              )}

              {/* Results */}
              {result && (
                <motion.div
                  key="results"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-6"
                >
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                  >
                    <div>
                      <h2 className="text-2xl font-bold font-display tracking-tight">
                        <span className="text-gradient">{result.recent_code}</span>
                        <span className="text-muted-foreground mx-2">→</span>
                        <span className="text-gradient">{result.old_code}</span>
                      </h2>
                      <p className="text-data mt-1">Análisis de congruencia curricular</p>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={handleExportPDF} disabled={exportingPdf} className="gap-2 rounded-xl">
                        {exportingPdf ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <FileDown className="h-3.5 w-3.5" />}
                        PDF
                      </Button>
                      <Button variant="outline" size="sm" onClick={handleExportCSV} className="gap-2 rounded-xl">
                        <Download className="h-3.5 w-3.5" />
                        CSV
                      </Button>
                      <Button variant="outline" size="sm" onClick={handleReset} className="gap-2 rounded-xl">
                        <RotateCcw className="h-3.5 w-3.5" />
                        Nueva
                      </Button>
                    </div>
                  </motion.div>

                  <div ref={resultsRef} className="space-y-6">
                    <SummaryTable data={result.summary?.summary || []} />

                    {/* Gauge + Radar row */}
                    <div>
                      <ValidationCard
                        averageCongruence={result.average_congruence}
                        decision={result.validation_decision}
                        justificacion={result.justificacion}
                        recentName={result.recent_name || result.summary?.summary?.find(s => s.tipo === "Reciente")?.sigla as string | undefined}
                        recentCode={result.recent_code}
                        oldName={result.old_name || result.summary?.summary?.find(s => s.tipo === "Antigua")?.sigla as string | undefined}
                        oldCode={result.old_code}
                        raCount={(result.congruence?.congruence_details || []).length}
                      />
                    </div>

                    <CongruenceTable data={result.congruence?.congruence_details || []} />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* History sidebar */}
          {showHistory && (
            <motion.aside
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="w-72 shrink-0 hidden lg:block"
            >
              <div className="surface-glass p-4 sticky top-24">
                <h3 className="text-sm font-semibold text-foreground font-display mb-3">Historial</h3>
                <HistoryPanel onSelect={handleSelectHistory} refreshTrigger={refreshHistory} />
              </div>
            </motion.aside>
          )}
        </div>
      </div>

      {/* Mobile history drawer */}
      <AnimatePresence>
        {showHistory && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="lg:hidden fixed inset-0 z-50 bg-background/60 backdrop-blur-sm"
            onClick={() => setShowHistory(false)}
          >
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="absolute right-0 top-0 h-full w-80 bg-card border-l border-border p-5 overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-sm font-semibold text-foreground font-display mb-3">Historial de Comparaciones</h3>
              <HistoryPanel onSelect={handleSelectHistory} refreshTrigger={refreshHistory} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Index;
