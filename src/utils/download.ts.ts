// Fica separado de spreadsheet.ts para a vitrine não carregar a biblioteca xlsx
export function triggerBrowserDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob); // endereço temporário do arquivo
  const a = document.createElement('a'); // link invisível
  a.href = url;
  a.download = filename;                 // nome do arquivo baixado
  document.body.appendChild(a);
  a.click();                             // dispara o download
  a.remove();
  URL.revokeObjectURL(url);              // libera a memória
}