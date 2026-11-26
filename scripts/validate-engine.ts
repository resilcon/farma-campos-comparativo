// Valida o motor contra a planilha "Comparativo_de_Compras_corrigido - V-3.xlsx" (aba Planilha1).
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

// --- 1. valores de abertura = planilha corrigida ---
const r = calcular(ENTRADA_INICIAL);
const esperado = {
  fora: { icmsCompra: 0.726, pisCofinsCompra: 0.49246999999999996, cbsCompra: 0, custo: 4.83153, icmsVenda: 1.53, pisCofinsVenda: 0.644725, cbsVenda: 0,
    aPagarIcms: 0.804, aPagarPisCofins: 0.15225500000000003, aPagarCbs: 0, aPagarTotal: 0.9562550000000001, impostos: -0.9562550000000001, custoNeg: -6.05, margem: 1.4937449999999997 },
  sp: { icmsCompra: 1.251, pisCofinsCompra: 0.5271575, cbsCompra: 0, custo: 5.1718425, icmsVenda: 1.53, pisCofinsVenda: 0.644725, cbsVenda: 0,
    aPagarIcms: 0.27900000000000014, aPagarPisCofins: 0.11756750000000005, aPagarCbs: 0, aPagarTotal: 0.3965675000000002, impostos: -0.3965675000000002, custoNeg: -6.95, margem: 1.1534325 },
};
for (const lado of ['fora', 'sp'] as const) {
  for (const [campo, v] of Object.entries(esperado[lado])) eq(`${lado}.${campo}`, (r[lado] as Record<string, number>)[campo], v as number);
  eq(`${lado}.receita (E24/I24)`, r[lado].receita, 8.5);
}
igual('melhor compra (D30)', r.melhor, 'fora');

// --- 2. o que a planilha exibe (2 casas) ---
igual('fora custo líquido exibido', dec(r.fora.custo), '4,83');
igual('fora impostos a pagar exibido', dec(r.fora.aPagarTotal), '0,96');
igual('fora margem exibida', dec(r.fora.margem), '1,49');
igual('SP custo líquido exibido', dec(r.sp.custo), '5,17');
igual('SP impostos a pagar exibido', dec(r.sp.aPagarTotal), '0,40');
igual('SP margem exibida', dec(r.sp.margem), '1,15');
eq('ponto de equilíbrio (D32)', r.equilibrio ?? NaN, 6.492682926829267);
igual('moeda', brl(8.5).replace(/\s/g, ' '), 'R$ 8,50');

// --- 3. regras de negócio ---
// 3a. Medicamento zera PIS/COFINS (compra e venda, duas colunas); Perfumaria-Outros volta a 9,25%
const med = aplicarProduto(ENTRADA_INICIAL, 'Medicamento');
eq('Medicamento: PIS/COFINS compra fora', med.fora.pisCofins, 0);
eq('Medicamento: PIS/COFINS compra SP', med.sp.pisCofins, 0);
eq('Medicamento: PIS/COFINS venda', med.venda.pisCofins, 0);
const rm = calcular(med);
eq('Medicamento: custo líquido fora = 6,05 - ICMS', rm.fora.custo, 6.05 - 6.05 * 0.12);
eq('Medicamento: a pagar PIS/COFINS fora = 0', rm.fora.aPagarPisCofins, 0);
eq('Medicamento: margem fora = 8,50 - ICMS a pagar - 6,05', rm.fora.margem, 8.5 - (8.5 * 0.18 - 6.05 * 0.12) - 6.05);
const perf = aplicarProduto(med, 'Perfumaria-Outros');
eq('Perfumaria: PIS/COFINS volta a 9,25% (compra)', perf.fora.pisCofins, 0.0925);
eq('Perfumaria: PIS/COFINS volta a 9,25% (venda)', perf.venda.pisCofins, 0.0925);
eq('Perfumaria: margem fora idêntica à planilha', calcular(perf).fora.margem, 1.4937449999999997);
igual('troca de produto mantém o nome', aplicarProduto({ ...ENTRADA_INICIAL, nome: 'X' }, 'Medicamento').nome, 'X');
// 3b. percentuais continuam editáveis depois da troca de produto (PIS/COFINS sobre preço sem ICMS)
const edit = { ...med, fora: { ...med.fora, pisCofins: 0.0165 } };
eq('edição posterior de PIS/COFINS vale', calcular(edit).fora.pisCofinsCompra, (6.05 - 6.05 * 0.12) * 0.0165);

// 3c. ICMS da venda usa a célula editável (a planilha antiga tinha 0,18 fixo)
const v12 = calcular({ ...ENTRADA_INICIAL, venda: { ...ENTRADA_INICIAL.venda, icms: 0.12 } });
eq('ICMS venda com 12% = 8,50 x 12%', v12.fora.icmsVenda, 8.5 * 0.12);
eq('ICMS venda a pagar fora', v12.fora.aPagarIcms, 8.5 * 0.12 - 6.05 * 0.12);
eq('PIS/COFINS venda sobre preço sem ICMS', v12.fora.pisCofinsVenda, (8.5 - 8.5 * 0.12) * 0.0925);

// 3d. CBS/IBS: venda = preço x alíquota; compra gera crédito (reduz custo e o a pagar)
const cbs = calcular({ ...ENTRADA_INICIAL, fora: { ...ENTRADA_INICIAL.fora, cbs: 0.088, ibs: 0.17 }, venda: { ...ENTRADA_INICIAL.venda, cbs: 0.088, ibs: 0.17 } });
eq('CBS venda fora = 8,50 x 8,8%', cbs.fora.cbsVenda, 8.5 * 0.088);
eq('CBS compra fora = 6,05 x 8,8% (E8)', cbs.fora.cbsCompra, 6.05 * 0.088);
eq('CBS a pagar = venda - compra (E20)', cbs.fora.aPagarCbs, 8.5 * 0.088 - 6.05 * 0.088);
eq('IBS venda = 8,50 x 17%', cbs.fora.ibsVenda, 8.5 * 0.17);
eq('IBS a pagar = venda - compra', cbs.fora.aPagarIbs, 8.5 * 0.17 - 6.05 * 0.17);
eq('custo líquido desconta CBS e IBS da compra', cbs.fora.custo, r.fora.custo - 6.05 * 0.088 - 6.05 * 0.17);
eq('DRE: impostos = a pagar (E25 = -E21), com CBS e IBS', cbs.fora.impostos, -cbs.fora.aPagarTotal);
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
const spVence = calcular({ ...ENTRADA_INICIAL, sp: { ...ENTRADA_INICIAL.sp, preco: 5 } });
igual('SP mais barato vence', spVence.melhor, 'sp');
igual('vantagem positiva quando SP vence', spVence.vantagem > 0, true);
eq('vantagem fora na abertura', r.vantagem, 1.4937449999999997 - 1.1534325);
const sp1 = { ...ENTRADA_INICIAL, sp: { ...ENTRADA_INICIAL.sp, preco: r.equilibrio ?? 0 } };
eq('com SP no ponto de equilíbrio, os custos se igualam', calcular(sp1).sp.custo, r.fora.custo);
igual('equilíbrio sem alíquotas válidas', calcular({ ...ENTRADA_INICIAL, sp: { ...ENTRADA_INICIAL.sp, icms: 1 } }).equilibrio, null);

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
