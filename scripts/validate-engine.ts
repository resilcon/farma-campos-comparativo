// Valida o motor contra a planilha "Comparativo de Compras.xlsx" (aba Planilha1).
// Os valores esperados abaixo são os valores calculados que o Excel guardou nas células (data_only).
import { calcular, calcularLado, aplicarProduto, limparLancamentos, ENTRADA_INICIAL } from '../src/lib/engine.ts';
import { brl, dec, parseNum } from '../src/lib/format.ts';

const TOL = 1e-9;
let checks = 0, bad = 0;
const eq = (nome: string, a: number, b: number, tol = TOL) => {
  checks++;
  if (Math.abs(a - b) > tol) { bad++; console.log('  DIVERGE', nome, 'app=' + a, 'planilha=' + b); }
};
const igual = (nome: string, a: unknown, b: unknown) => {
  checks++;
  if (a !== b) { bad++; console.log('  DIVERGE', nome, 'app=' + String(a), 'esperado=' + String(b)); }
};

// --- 1. valores de abertura = planilha ---
const r = calcular(ENTRADA_INICIAL);
const esperado = {
  fora: { icmsCompra: 0.726, pisCofinsCompra: 0.5596249999999999, custo: 4.764375, icmsVenda: 1.53, pisCofinsVenda: 0.78625, cbsVenda: 0,
    aPagarIcms: 0.804, aPagarPisCofins: 0.22662500000000008, aPagarCbs: 0, aPagarTotal: 1.0306250000000001, impostos: -1.0306250000000001, custoNeg: -4.764375, margem: 2.704999999999999 },
  sp: { icmsCompra: 1.251, pisCofinsCompra: 0.642875, custo: 5.056125, icmsVenda: 1.53, pisCofinsVenda: 0.78625, cbsVenda: 0,
    aPagarIcms: 0.27900000000000014, aPagarPisCofins: 0.14337500000000003, aPagarCbs: 0, aPagarTotal: 0.42237500000000017, impostos: -0.42237500000000017, custoNeg: -5.056125, margem: 3.0214999999999996 },
};
for (const lado of ['fora', 'sp'] as const) {
  for (const [campo, v] of Object.entries(esperado[lado])) eq(`${lado}.${campo}`, (r[lado] as Record<string, number>)[campo], v as number);
  eq(`${lado}.receita (E24/I24)`, r[lado].receita, 8.5);
}
igual('melhor compra (D30)', r.melhor, 'sp');

// --- 2. o que a planilha exibe (2 casas) ---
igual('fora custo exibido', dec(r.fora.custo), '4,76');
igual('fora impostos exibido', dec(r.fora.aPagarTotal), '1,03');
igual('fora margem exibida (2,705 → 2,71)', dec(r.fora.margem), '2,71');
igual('SP custo exibido', dec(r.sp.custo), '5,06');
igual('SP impostos exibido', dec(r.sp.aPagarTotal), '0,42');
igual('SP margem exibida', dec(r.sp.margem), '3,02');
igual('moeda', brl(8.5).replace(/\s/g, ' '), 'R$ 8,50');

// --- 3. regras de negócio ---
// 3a. Medicamento zera PIS/COFINS (compra e venda, duas colunas); Perfumaria-Outros volta a 9,25%
const med = aplicarProduto(ENTRADA_INICIAL, 'Medicamento');
eq('Medicamento: PIS/COFINS compra fora', med.fora.pisCofins, 0);
eq('Medicamento: PIS/COFINS compra SP', med.sp.pisCofins, 0);
eq('Medicamento: PIS/COFINS venda', med.venda.pisCofins, 0);
const rm = calcular(med);
eq('Medicamento: custo fora = 6,05 - ICMS', rm.fora.custo, 6.05 - 6.05 * 0.12);
eq('Medicamento: a pagar PIS/COFINS fora = 0', rm.fora.aPagarPisCofins, 0);
eq('Medicamento: margem fora', rm.fora.margem, 8.5 - 8.5 * 0.18 + 6.05 * 0.12 - (6.05 - 6.05 * 0.12));
const perf = aplicarProduto(med, 'Perfumaria-Outros');
eq('Perfumaria: PIS/COFINS volta a 9,25% (compra)', perf.fora.pisCofins, 0.0925);
eq('Perfumaria: PIS/COFINS volta a 9,25% (venda)', perf.venda.pisCofins, 0.0925);
eq('Perfumaria: margem fora idêntica à planilha', calcular(perf).fora.margem, 2.704999999999999);
// 3b. percentuais continuam editáveis depois da troca de produto
const edit = { ...med, fora: { ...med.fora, pisCofins: 0.0165 } };
eq('edição posterior de PIS/COFINS vale', calcular(edit).fora.pisCofinsCompra, 6.05 * 0.0165);

// 3c. ICMS da venda usa a célula editável (a planilha tinha 0,18 fixo)
const v12 = calcular({ ...ENTRADA_INICIAL, venda: { ...ENTRADA_INICIAL.venda, icms: 0.12 } });
eq('ICMS venda com 12% = 8,50 x 12%', v12.fora.icmsVenda, 8.5 * 0.12);
eq('ICMS venda a pagar fora', v12.fora.aPagarIcms, 8.5 * 0.12 - 6.05 * 0.12);

// 3d. CBS/IBS: venda = preço venda x alíquota da venda; compra NÃO gera crédito (custo igual)
const cbs = calcular({ ...ENTRADA_INICIAL, fora: { ...ENTRADA_INICIAL.fora, cbs: 0.088, ibs: 0.17 }, venda: { ...ENTRADA_INICIAL.venda, cbs: 0.088, ibs: 0.17 } });
eq('CBS venda fora = 8,50 x 8,8%', cbs.fora.cbsVenda, 8.5 * 0.088);
eq('CBS a pagar = CBS venda', cbs.fora.aPagarCbs, 8.5 * 0.088);
eq('IBS venda = 8,50 x 17%', cbs.fora.ibsVenda, 8.5 * 0.17);
eq('IBS a pagar = IBS venda', cbs.fora.aPagarIbs, 8.5 * 0.17);
eq('CBS/IBS da compra não mudam o custo', cbs.fora.custo, r.fora.custo);
eq('total inclui CBS e IBS', cbs.fora.aPagarTotal, r.fora.aPagarTotal + 8.5 * 0.088 + 8.5 * 0.17);
eq('venda sem CBS/IBS: a pagar 0', r.sp.aPagarIbs + r.sp.aPagarCbs, 0);

// 3d2. botão Limpar: zera preços e alíquotas de compra, mantém alíquotas da venda e o produto
const limpo = limparLancamentos(ENTRADA_INICIAL);
eq('limpar: preço compra fora', limpo.fora.preco, 0);
eq('limpar: preço compra SP', limpo.sp.preco, 0);
eq('limpar: preço de venda', limpo.venda.preco, 0);
eq('limpar: alíquotas de compra', limpo.fora.icms + limpo.fora.pisCofins + limpo.sp.icms + limpo.sp.pisCofins + limpo.fora.cbs + limpo.fora.ibs, 0);
eq('limpar: mantém ICMS da venda', limpo.venda.icms, 0.18);
eq('limpar: mantém PIS/COFINS da venda', limpo.venda.pisCofins, 0.0925);
igual('limpar: mantém produto', limpo.produto, ENTRADA_INICIAL.produto);
const rl = calcular(limpo);
eq('limpar: margens zeradas', rl.fora.margem + rl.sp.margem, 0);
igual('limpar: sem divisão por zero', Number.isFinite(rl.vantagemPct), true);

// 3e. empate vai para São Paulo; fora só vence se tiver margem estritamente maior
const mesmo = calcular({ ...ENTRADA_INICIAL, fora: { ...ENTRADA_INICIAL.sp } });
igual('empate → São Paulo', mesmo.melhor, 'sp');
eq('empate: vantagem 0', mesmo.vantagem, 0);
const foraVence = calcular({ ...ENTRADA_INICIAL, fora: { ...ENTRADA_INICIAL.fora, preco: 5 } });
igual('fora mais barato vence', foraVence.melhor, 'fora');
igual('vantagem positiva quando fora vence', foraVence.vantagem > 0, true);
eq('vantagem SP na abertura = 3,0215 - 2,705', r.vantagem, 3.0214999999999996 - 2.704999999999999);

// 3f. calcularLado é a mesma conta do calcular
eq('calcularLado = calcular.fora', calcularLado(ENTRADA_INICIAL.fora, ENTRADA_INICIAL.venda).margem, r.fora.margem);

// --- 4. leitura de números digitados ---
eq('parse "9,25"', parseNum('9,25') ?? NaN, 9.25);
eq('parse "9.25"', parseNum('9.25') ?? NaN, 9.25);
eq('parse "R$ 6,05"', parseNum('R$ 6,05') ?? NaN, 6.05);
eq('parse "1.234,5"', parseNum('1.234,5') ?? NaN, 1234.5);
igual('parse vazio', parseNum(''), null);

console.log(`\nConferidos ${checks} valores contra a planilha e as regras: ${bad ? bad + ' DIVERGÊNCIAS' : 'todos corretos'}`);
console.log(`Fora do estado → custo ${dec(r.fora.custo)} | impostos ${dec(r.fora.aPagarTotal)} | margem ${dec(r.fora.margem)}`);
console.log(`São Paulo      → custo ${dec(r.sp.custo)} | impostos ${dec(r.sp.aPagarTotal)} | margem ${dec(r.sp.margem)}`);
console.log(`Melhor compra: ${r.melhor === 'sp' ? 'COMPRA EM SÃO PAULO' : 'COMPRA FORA DO ESTADO'}`);
process.exit(bad ? 1 : 0);
