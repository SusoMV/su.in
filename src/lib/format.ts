export const monthNamesGl = [
  "Xaneiro","Febreiro","Marzo","Abril","Maio","Xuño",
  "Xullo","Agosto","Setembro","Outubro","Novembro","Decembro"
] as const;

export const formatCurrency = (value: number) =>
  new Intl.NumberFormat("gl-ES", { style: "currency", currency: "EUR", minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(value || 0);

export const parseCurrencyInput = (raw: string): number => {
  if (!raw) return 0;
  const normalized = raw.replace(/\./g, "").replace(/,/g, ".").replace(/[^0-9.-]/g, "");
  const n = Number(normalized);
  return isNaN(n) ? 0 : Math.max(0, n);
};

export const formatDateGl = (d: Date) =>
  new Intl.DateTimeFormat("gl-ES", { day: "2-digit", month: "2-digit", year: "numeric" }).format(d);

export const thisYear = new Date().getFullYear();
export const thisMonth = new Date().getMonth() + 1; // 1-12
