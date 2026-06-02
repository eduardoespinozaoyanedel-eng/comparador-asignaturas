import { useRef, useState, useCallback } from "react";
import { Upload, File, X, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "framer-motion";

interface FileUploadProps {
  label: string;
  sublabel?: string;
  file: File | null;
  onFileChange: (file: File | null) => void;
  accentColor?: "primary" | "accent";
}

const ACCEPTED = [".pdf", ".docx", ".doc"];

export function FileUpload({
  label,
  sublabel,
  file,
  onFileChange,
  accentColor = "primary",
}: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const isPrimary = accentColor === "primary";
  const colorClass = isPrimary ? "primary" : "accent";

  const handleFiles = useCallback(
    (files: FileList | null) => {
      if (!files || files.length === 0) return;
      const f = files[0];
      const ext = "." + f.name.split(".").pop()?.toLowerCase();
      if (!ACCEPTED.includes(ext)) return;
      onFileChange(f);
    },
    [onFileChange]
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      handleFiles(e.dataTransfer.files);
    },
    [handleFiles]
  );

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(true);
  };

  const onDragLeave = () => setDragging(false);

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <div
          className={cn(
            "w-2 h-2 rounded-full",
            isPrimary ? "bg-primary" : "bg-accent"
          )}
        />
        <span className="text-sm font-semibold text-foreground font-display">{label}</span>
      </div>
      {sublabel && <p className="text-data pl-4">{sublabel}</p>}

      <AnimatePresence mode="wait">
        {!file ? (
          <motion.div
            key="dropzone"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            onClick={() => inputRef.current?.click()}
            onDrop={onDrop}
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            className={cn(
              "relative cursor-pointer rounded-xl border-2 border-dashed p-6 transition-all duration-200 group",
              "flex flex-col items-center justify-center gap-3 text-center min-h-[140px]",
              dragging
                ? isPrimary
                  ? "border-primary bg-primary/10"
                  : "border-accent bg-accent/10"
                : "border-border/50 hover:border-border hover:bg-muted/30",
              `hover:border-${colorClass}/50 hover:bg-${colorClass}/5`
            )}
          >
            <div
              className={cn(
                "w-12 h-12 rounded-xl flex items-center justify-center transition-colors",
                isPrimary
                  ? "bg-primary/10 group-hover:bg-primary/20"
                  : "bg-accent/10 group-hover:bg-accent/20"
              )}
            >
              <Upload
                className={cn(
                  "h-5 w-5",
                  isPrimary ? "text-primary" : "text-accent"
                )}
              />
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">
                Arrastra el archivo aquí
              </p>
              <p className="text-data mt-0.5">
                o{" "}
                <span
                  className={cn(
                    "underline underline-offset-2",
                    isPrimary ? "text-primary" : "text-accent"
                  )}
                >
                  haz click para buscar
                </span>
              </p>
              <p className="text-data mt-1">PDF, DOCX · Máx. 20 MB</p>
            </div>
            <input
              ref={inputRef}
              type="file"
              accept=".pdf,.docx,.doc"
              className="hidden"
              onChange={(e) => handleFiles(e.target.files)}
            />
          </motion.div>
        ) : (
          <motion.div
            key="file-preview"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className={cn(
              "rounded-xl border p-4 flex items-center gap-3",
              isPrimary
                ? "border-primary/30 bg-primary/5"
                : "border-accent/30 bg-accent/5"
            )}
          >
            <div
              className={cn(
                "w-10 h-10 rounded-lg flex items-center justify-center shrink-0",
                isPrimary ? "bg-primary/15" : "bg-accent/15"
              )}
            >
              <File
                className={cn(
                  "h-5 w-5",
                  isPrimary ? "text-primary" : "text-accent"
                )}
              />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-foreground truncate">
                {file.name}
              </p>
              <p className="text-data">{formatSize(file.size)}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <CheckCircle2
                className={cn(
                  "h-4 w-4",
                  isPrimary ? "text-primary" : "text-accent"
                )}
              />
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onFileChange(null);
                }}
                className="w-6 h-6 rounded-md flex items-center justify-center hover:bg-muted/50 text-muted-foreground hover:text-foreground transition-colors"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
