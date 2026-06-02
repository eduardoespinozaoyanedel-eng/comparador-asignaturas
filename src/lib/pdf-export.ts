import type { ComparisonResult } from "@/types/comparison";

export async function exportResultToPDF(result: ComparisonResult): Promise<void> {
  const { default: jsPDF } = await import("jspdf");
  const { default: autoTable } = await import("jspdf-autotable");

  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const margin = 15;

  // ── Header ──────────────────────────────────────────────────────────────
  doc.setFillColor(45, 20, 90);
  doc.rect(0, 0, pageW, 32, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.text("Comparador de Asignaturas", margin, 13);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.text("Análisis con IA · Taxonomía de Bloom", margin, 21);

  const dateStr = new Intl.DateTimeFormat("es-CL", { dateStyle: "full" }).format(new Date());
  doc.text(dateStr, pageW - margin, 21, { align: "right" });

  // Subject codes
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text(`${result.recent_code}  →  ${result.old_code}`, margin, 29);

  // ── Decision badge ──────────────────────────────────────────────────────
  let badgeColor: [number, number, number] = [34, 197, 94];
  const dec = (result.validation_decision || "").toUpperCase();
  if (dec.includes("OBSERVADA")) badgeColor = [234, 179, 8];
  if (dec.includes("NO") && dec.includes("VÁLIDA")) badgeColor = [239, 68, 68];

  doc.setFillColor(...badgeColor);
  doc.roundedRect(pageW - margin - 52, 6, 52, 10, 3, 3, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text(result.validation_decision || "", pageW - margin - 26, 13, { align: "center" });

  let y = 40;

  // ── Congruence summary ──────────────────────────────────────────────────
  doc.setTextColor(30, 30, 60);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.text("Resumen de Congruencia", margin, y);
  y += 5;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(80, 80, 100);
  doc.text(`Promedio: ${result.average_congruence}%`, margin, y + 5);
  if (result.justificacion) {
    const lines = doc.splitTextToSize(result.justificacion, pageW - margin * 2);
    doc.text(lines, margin, y + 11);
    y += 11 + lines.length * 4;
  } else {
    y += 10;
  }

  y += 4;

  // ── Summary table ───────────────────────────────────────────────────────
  const summaryItems = result.summary?.summary || [];
  const recent = summaryItems.find((s) => s.tipo === "Reciente");
  const old = summaryItems.find((s) => s.tipo === "Antigua");

  if (recent || old) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(30, 30, 60);
    doc.text("Información de Asignaturas", margin, y);
    y += 4;

    const fields: [string, string][] = [
      ["Sigla", "sigla"],
      ["Nombre", "nombre"],
      ["Créditos", "creditos"],
      ["Horas totales", "horas_totales"],
      ["Semestre", "semestre"],
      ["Nivel", "nivel"],
    ];

    const tableData = fields
      .map(([label, key]) => {
        const rv = recent?.[key] ?? "—";
        const ov = old?.[key] ?? "—";
        return [label, String(rv), String(ov)];
      })
      .filter(([, rv, ov]) => rv !== "—" || ov !== "—");

    autoTable(doc, {
      startY: y,
      head: [["Campo", "Asignatura Reciente", "Asignatura Antigua"]],
      body: tableData,
      margin: { left: margin, right: margin },
      styles: { fontSize: 8, cellPadding: 3 },
      headStyles: { fillColor: [45, 20, 90], textColor: 255, fontStyle: "bold" },
      alternateRowStyles: { fillColor: [245, 245, 255] },
    });

    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;
  }

  // ── Congruence details table ────────────────────────────────────────────
  const details = result.congruence?.congruence_details || [];
  if (details.length > 0) {
    if (y > 230) {
      doc.addPage();
      y = 20;
    }

    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.setTextColor(30, 30, 60);
    doc.text("Detalle de Congruencia por Resultado de Aprendizaje", margin, y);
    y += 4;

    autoTable(doc, {
      startY: y,
      head: [["Resultado de Aprendizaje", "Nivel", "Clasificación", "Argumento"]],
      body: details.map((d) => [
        d.resultado_aprendizaje,
        `${d.nivel_congruencia}%`,
        d.clasificacion,
        d.argumento,
      ]),
      margin: { left: margin, right: margin },
      styles: { fontSize: 7.5, cellPadding: 3, overflow: "linebreak" },
      headStyles: { fillColor: [45, 20, 90], textColor: 255, fontStyle: "bold" },
      columnStyles: {
        0: { cellWidth: 55 },
        1: { cellWidth: 14, halign: "center" },
        2: { cellWidth: 22, halign: "center" },
        3: { cellWidth: "auto" },
      },
      didDrawCell: (data) => {
        if (data.section === "body" && data.column.index === 2) {
          const cls = String(data.cell.raw || "");
          let color: [number, number, number] = [100, 100, 100];
          if (cls === "Alta") color = [34, 197, 94];
          else if (cls === "Media") color = [234, 179, 8];
          else if (cls === "Baja") color = [249, 115, 22];
          else if (cls === "Nula") color = [239, 68, 68];
          doc.setTextColor(...color);
          doc.setFont("helvetica", "bold");
          doc.text(
            cls,
            data.cell.x + data.cell.width / 2,
            data.cell.y + data.cell.height / 2 + 0.5,
            { align: "center", baseline: "middle" }
          );
          doc.setFont("helvetica", "normal");
          doc.setTextColor(0, 0, 0);
          return false;
        }
      },
      alternateRowStyles: { fillColor: [245, 245, 255] },
    });
  }

  // ── Footer ──────────────────────────────────────────────────────────────
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7);
    doc.setTextColor(150, 150, 170);
    doc.text(
      `Comparador de Asignaturas · Análisis con IA · Página ${i} de ${pageCount}`,
      pageW / 2,
      doc.internal.pageSize.getHeight() - 8,
      { align: "center" }
    );
  }

  doc.save(`Comparacion_${result.recent_code}_${result.old_code}.pdf`);
}
