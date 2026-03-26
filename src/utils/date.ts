/**
 * Converte string "YYYY-MM-DD" para Date no fuso local (evita UTC).
 */
export const toLocalDate = (dateStr: string): Date => {
  const s = (dateStr || "").slice(0, 10); // garante "YYYY-MM-DD"
  const [y, m, d] = s.split("-").map((x) => parseInt(x, 10));
  if (!y || !m || !d) return new Date(NaN);
  return new Date(y, m - 1, d);
};

/**
 * Formata "YYYY-MM-DD" para data em pt-BR ("dd/mm/aaaa").
 */
export const formatDateBR = (dateStr: string): string => {
  const dt = toLocalDate(dateStr);
  if (isNaN(dt.getTime())) return dateStr; // fallback se inválida
  return dt.toLocaleDateString("pt-BR");
};
