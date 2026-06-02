export interface SummaryItem {
  tipo: "Reciente" | "Antigua";
  sigla: string;
  nombre?: string;
  creditos?: number;
  horas_totales?: number;
  horas_teoricas?: number;
  horas_practicas?: number;
  semestre?: string | number;
  nivel?: string;
  descripcion?: string;
  cantidad_ra?: number;
  competencias?: string[];
  prerrequisitos?: string[];
  [key: string]: unknown;
}

export interface CongruenceDetail {
  resultado_aprendizaje: string;
  nivel_congruencia: number;
  clasificacion: "Alta" | "Media" | "Baja" | "Nula";
  argumento: string;
}

export interface BloomLevel {
  nivel: string;
  reciente: number;
  antigua: number;
}

export interface ComparisonResult {
  id?: string;
  summary: {
    summary: SummaryItem[];
  };
  congruence: {
    congruence_details: CongruenceDetail[];
  };
  average_congruence: number;
  validation_decision: string;
  justificacion: string;
  recent_code: string;
  recent_name?: string;
  old_code: string;
  old_name?: string;
  bloom_analysis?: BloomLevel[];
}

export interface ComparisonRecord {
  id: string;
  recent_subject_code: string;
  recent_subject_name?: string;
  old_subject_code: string;
  old_subject_name?: string;
  summary_data: ComparisonResult["summary"];
  congruence_details: ComparisonResult["congruence"];
  average_congruence: number;
  validation_decision: string;
  created_at: string;
}
