const brlF = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: 2, maximumFractionDigits: 2 });
const numF = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// Excel arredonda em 15 dígitos significativos antes de exibir (2,70499999… aparece como 2,71);
// reproduzimos isso para o painel bater com a planilha.
const limpa = (n: number) => Number(n.toPrecision(12)) + 0;

export const brl = (n: number) => brlF.format(limpa(n));
export const dec = (n: number) => numF.format(limpa(n));
export const pct = (n: number, d = 2) =>
  `${(limpa(n) * 100).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d })}%`;

/** Texto editável → número (aceita "9,25", "9.25", "R$ 6,05"). */
export function parseNum(s: string): number | null {
  const t = s.replace(/[^\d,.-]/g, '').replace(/\./g, (m, i, all) => (all.indexOf(',') >= 0 ? '' : m)).replace(',', '.');
  if (t === '' || t === '-' || t === '.') return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}
