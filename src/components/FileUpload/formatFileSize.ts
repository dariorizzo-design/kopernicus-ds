/** Dimensione del file in italiano: "820 B", "240 KB", "1,2 MB". */
export function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toLocaleString('it-IT', { maximumFractionDigits: 1 })} MB`;
}
