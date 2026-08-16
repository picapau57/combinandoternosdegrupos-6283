import { formatLista, formatTerno, type SeparadorKey, type Terno } from "./bicho";

function baixarArquivo(nome: string, conteudo: string, tipo: string) {
  const blob = new Blob([conteudo], { type: tipo });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nome;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function stamp(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${p(d.getDate())}-${p(d.getMonth() + 1)}-${d.getFullYear()}_${p(d.getHours())}h${p(d.getMinutes())}`;
}

export function salvarTxt(ternos: Terno[], sep: SeparadorKey) {
  baixarArquivo(
    `ternos_${stamp()}.txt`,
    `${formatLista(ternos, sep)}\n`,
    "text/plain;charset=utf-8",
  );
}

export async function copiarTernos(ternos: Terno[], sep: SeparadorKey): Promise<boolean> {
  const texto = formatLista(ternos, sep);
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    const ta = document.createElement("textarea");
    ta.value = texto;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  }
}

export async function salvarPdf(ternos: Terno[], sep: SeparadorKey) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });

  const pageW = 210;
  const pageH = 297;
  const marginX = 16;
  const top = 18;
  const bottom = 14;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.text("TERNOS DE GRUPOS", marginX, top);

  const d = new Date();
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(110);
  doc.text(d.toLocaleString("pt-BR"), pageW - marginX, top, { align: "right" });
  doc.setTextColor(20);

  const cols = 4;
  const colW = (pageW - marginX * 2) / cols;
  const lineH = 7;
  let startY = top + 12;
  let col = 0;
  let y = startY;

  doc.setFont("courier", "bold");
  doc.setFontSize(13);

  for (const t of ternos) {
    if (y > pageH - bottom) {
      col++;
      y = startY;
      if (col >= cols) {
        doc.addPage();
        col = 0;
        startY = top;
        y = startY;
      }
    }
    doc.text(formatTerno(t, sep), marginX + col * colW, y);
    y += lineH;
  }

  doc.save(`ternos_${stamp()}.pdf`);
}
