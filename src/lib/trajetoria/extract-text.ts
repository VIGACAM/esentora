/**
 * Browser-only text extraction for résumé import (PDF, DOCX, TXT).
 * Libraries are loaded dynamically so they never enter SSR.
 */
export async function extractResumeText(file: File): Promise<string> {
  const name = file.name.toLowerCase();
  if (file.size > 10 * 1024 * 1024) throw new Error("O arquivo deve ter até 10 MB.");

  if (name.endsWith(".pdf") || file.type === "application/pdf") {
    const pdfjs = await import("pdfjs-dist");
    const worker = await import("pdfjs-dist/build/pdf.worker.min.mjs?url");
    pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
    const pdf = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
    const pages: string[] = [];
    for (let i = 1; i <= Math.min(pdf.numPages, 15); i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      let line = "";
      const lines: string[] = [];
      for (const item of content.items) {
        if (!("str" in item)) continue;
        line += item.str;
        if (item.hasEOL) {
          lines.push(line);
          line = "";
        } else line += " ";
      }
      if (line.trim()) lines.push(line);
      pages.push(lines.join("\n"));
    }
    return clean(pages.join("\n\n"));
  }

  if (name.endsWith(".docx")) {
    const mammoth = await import("mammoth");
    const lib = (mammoth as unknown as { default?: typeof mammoth }).default ?? mammoth;
    const res = await lib.extractRawText({ arrayBuffer: await file.arrayBuffer() });
    return clean(res.value);
  }

  if (name.endsWith(".doc")) {
    throw new Error(
      "Arquivos .doc antigos não podem ser lidos no navegador. Abra no Word ou Google Docs e salve como .docx ou PDF.",
    );
  }

  if (name.endsWith(".txt") || file.type.startsWith("text/")) return clean(await file.text());

  throw new Error("Formato não suportado. Envie PDF, DOCX ou TXT.");
}

function clean(text: string) {
  return text
    .replace(/\r/g, "")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, 30000);
}
