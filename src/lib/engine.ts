// Motor de cálculo — reproduz fielmente a planilha "Comparativo de Compras.xlsx" (aba Planilha1).
// Cada fórmula abaixo traz a célula de origem da coluna "Compra fora do estado" (a coluna de São Paulo é idêntica, em I/H).

export type Produto = 'Medicamento' | 'Perfumaria-Outros';
export const PRODUTOS: Produto[] = ['Medicamento', 'Perfumaria-Outros'];
export type Origem = 'fora' | 'sp';

/** Entradas editáveis (células azuis) de cada coluna de compra. */
export interface CompraEntrada {
  preco: number; // E5 / I5
  icms: number; // D6 / H6 (fração: 0,12 = 12%)
  pisCofins: number; // D7 / H7
  cbs: number; // D8 / H8
  ibs: number; // não existe na planilha; tratado como o CBS (gera crédito)
}

/** Entradas da venda. */
export interface VendaEntrada {
  preco: number; // E12 / I12
  icms: number; // D13 / H13
  pisCofins: number; // D14 / H14
  ibs: number;
  cbs: number; // D15 / H15 (na planilha vinha da compra, D8; aqui é preenchido a partir da compra e pode ser editado)
}

export interface Entrada {
  nome: string; // nome livre do produto (só identificação, não entra no cálculo)
  produto: Produto;
  fora: CompraEntrada;
  sp: CompraEntrada;
  venda: VendaEntrada;
}

export interface Lado {
  icmsCompra: number; // E6  = E5*D6
  pisCofinsCompra: number; // E7  = (E5-E6)*D7
  cbsCompra: number; // E8  = E5*D8
  ibsCompra: number; // IBS% x preço de compra (tratado como o CBS)
  custo: number; // E9  = E5-E6-E7-E8  (custo líquido, depois dos créditos)
  icmsVenda: number; // E13 = E12*ICMS venda
  pisCofinsVenda: number; // E14 = (E12-E13)*D14
  cbsVenda: number; // E15 = D15*E12
  ibsVenda: number; // IBS% x preço de venda
  aPagarIcms: number; // E18 = E13-E6
  aPagarPisCofins: number; // E19 = E14-E7
  aPagarCbs: number; // E20 = E15-E8
  aPagarIbs: number; // igual ao CBS (venda - compra)
  aPagarTotal: number; // E21 = SUM(E18:E20) + IBS
  receita: number; // E24
  impostos: number; // E25 = -E21: impostos a pagar
  custoNeg: number; // E26 = E5*-1: fornecedor (preço de compra)
  margem: number; // E27 = SUM(E24:E26)
}

export interface Resultado {
  fora: Lado;
  sp: Lado;
  melhor: Origem; // D30 = IF(E27>I27, fora, SP): empate fica com São Paulo
  vantagem: number; // margem do melhor - margem do outro (>= 0)
  vantagemPct: number; // vantagem sobre a margem da compra perdedora
  /** D32: preço de compra em São Paulo que iguala o custo líquido da compra fora do estado (null se não existir). */
  equilibrio: number | null;
}

export const PIS_COFINS_PADRAO = 0.0925;

/** Regra pedida pelo cliente: Medicamento zera PIS/COFINS (compra e venda, nas duas colunas); Perfumaria-Outros volta a 9,25%. */
export function pisCofinsDoProduto(p: Produto): number {
  return p === 'Medicamento' ? 0 : PIS_COFINS_PADRAO;
}

export function aplicarProduto(e: Entrada, produto: Produto): Entrada {
  const pc = pisCofinsDoProduto(produto);
  return {
    nome: e.nome,
    produto,
    fora: { ...e.fora, pisCofins: pc },
    sp: { ...e.sp, pisCofins: pc },
    venda: { ...e.venda, pisCofins: pc },
  };
}

/** Valores de abertura = células da planilha (que está com 9,25%), por isso abre em Perfumaria-Outros. */
export const ENTRADA_INICIAL: Entrada = {
  nome: '',
  produto: 'Perfumaria-Outros',
  fora: { preco: 6.05, icms: 0.12, pisCofins: PIS_COFINS_PADRAO, cbs: 0, ibs: 0 },
  sp: { preco: 6.95, icms: 0.18, pisCofins: PIS_COFINS_PADRAO, cbs: 0, ibs: 0 },
  venda: { preco: 8.5, icms: 0.18, pisCofins: PIS_COFINS_PADRAO, ibs: 0, cbs: 0 },
};

/** Botão "Limpar": zera preços de compra e de venda e todas as alíquotas de compra; mantém as alíquotas da venda e o produto. */
export function limparLancamentos(e: Entrada): Entrada {
  const zera = (c: CompraEntrada): CompraEntrada => ({ preco: 0, icms: 0, pisCofins: 0, cbs: 0, ibs: 0 });
  return { nome: '', produto: e.produto, fora: zera(e.fora), sp: zera(e.sp), venda: { ...e.venda, preco: 0 } };
}

export function calcularLado(c: CompraEntrada, v: VendaEntrada): Lado {
  // Compra: o PIS/COFINS incide sobre o preço sem o ICMS; CBS e IBS da compra geram crédito (E7, E8, E9)
  const icmsCompra = c.preco * c.icms;
  const pisCofinsCompra = (c.preco - icmsCompra) * c.pisCofins;
  const cbsCompra = c.preco * c.cbs;
  const ibsCompra = c.preco * c.ibs;
  const custo = c.preco - icmsCompra - pisCofinsCompra - cbsCompra - ibsCompra;

  // Venda: ICMS pelo % editável (E13); PIS/COFINS sobre o preço sem o ICMS (E14)
  const icmsVenda = v.preco * v.icms;
  const pisCofinsVenda = (v.preco - icmsVenda) * v.pisCofins;
  const cbsVenda = v.cbs * v.preco;
  const ibsVenda = v.ibs * v.preco;

  // Impostos a pagar = imposto da venda - crédito da compra (E18:E21)
  const aPagarIcms = icmsVenda - icmsCompra;
  const aPagarPisCofins = pisCofinsVenda - pisCofinsCompra;
  const aPagarCbs = cbsVenda - cbsCompra;
  const aPagarIbs = ibsVenda - ibsCompra;
  const aPagarTotal = aPagarIcms + aPagarPisCofins + aPagarCbs + aPagarIbs;

  // DRE (E24:E27): receita - impostos a pagar (E25 = -E21) - fornecedor (preço de compra, E26)
  const receita = v.preco;
  const impostos = -aPagarTotal;
  const custoNeg = -c.preco;
  const margem = receita + impostos + custoNeg;

  return {
    icmsCompra, pisCofinsCompra, cbsCompra, ibsCompra, custo,
    icmsVenda, pisCofinsVenda, cbsVenda, ibsVenda,
    aPagarIcms, aPagarPisCofins, aPagarCbs, aPagarIbs, aPagarTotal,
    receita, impostos, custoNeg, margem,
  };
}

export function calcular(e: Entrada): Resultado {
  const fora = calcularLado(e.fora, e.venda);
  const sp = calcularLado(e.sp, e.venda);
  const melhor: Origem = fora.margem > sp.margem ? 'fora' : 'sp';
  const [a, b] = melhor === 'fora' ? [fora, sp] : [sp, fora];
  const vantagem = a.margem - b.margem;
  const vantagemPct = b.margem !== 0 ? vantagem / Math.abs(b.margem) : 0;
  // D32 = E9/(1-H6-(1-H6)*H7-H8); o IBS entra junto com o CBS
  const fator = 1 - e.sp.icms - (1 - e.sp.icms) * e.sp.pisCofins - e.sp.cbs - e.sp.ibs;
  const equilibrio = fator > 0 ? fora.custo / fator : null;
  return { fora, sp, melhor, vantagem, vantagemPct, equilibrio };
}
