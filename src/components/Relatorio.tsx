import { brl, dec, pct } from '../lib/format';
import type { Entrada, Lado, Resultado } from '../lib/engine';

// Modelo do relatório em PDF (A4 retrato). Só aparece na impressão; recebe os dados da tela.
// Para mudar o layout do PDF, é aqui.

const NOME = { fora: 'Compra fora do estado', sp: 'Compra em São Paulo' } as const;

function Secao({ children }: { children: string }) {
  return (
    <tr>
      <td colSpan={3} className="bg-teal-800 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-white">{children}</td>
    </tr>
  );
}

function Linha({ label, a, b, forte, neg, sub }: { label: string; a: string; b: string; forte?: boolean; neg?: boolean; sub?: [string, string] }) {
  const cel = (v: string, s?: string) => (
    <td className={`px-3 py-[3px] text-right tabular-nums ${neg ? 'text-coral-600' : ''}`}>
      {v}
      {s && <span className="ml-1.5 text-[10px] font-normal text-stone-brand">{s}</span>}
    </td>
  );
  return (
    <tr className={`border-b border-teal-900/10 ${forte ? 'bg-teal-50 font-bold text-teal-900' : ''}`}>
      <td className="px-3 py-[3px]">{label}</td>
      {cel(a, sub?.[0])}
      {cel(b, sub?.[1])}
    </tr>
  );
}

function Barra({ l }: { l: Lado }) {
  const p = (v: number) => `${Math.max(0, Math.min(100, (v / (l.receita || 1)) * 100))}%`;
  return (
    <div className="flex h-2.5 overflow-hidden rounded-full bg-teal-50">
      <i className="block bg-teal-200" style={{ width: p(-l.custoNeg) }} />
      <i className="block bg-coral-400" style={{ width: p(-l.impostos) }} />
      <i className="block bg-teal-600" style={{ width: p(l.margem) }} />
    </div>
  );
}

export default function Relatorio({ e, r }: { e: Entrada; r: Resultado }) {
  const data = new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
  const f = r.fora, s = r.sp;
  const empate = Math.abs(r.vantagem) < 0.005;
  const outro = r.melhor === 'sp' ? NOME.fora : NOME.sp;

  return (
    <div className="relatorio hidden text-[11.5px] leading-snug text-ink print:block">
      {/* cabeçalho */}
      <div className="flex items-center justify-between border-b-2 border-teal-700 pb-3">
        <img src="./brand/logo-horizontal.png" alt="Resilcon Contabilidade Consultiva" className="h-11 w-auto" />
        <img src="./brand/farma-campos.png" alt="Farma Campos" className="h-9 w-auto" />
      </div>

      <div className="mt-5">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-coral-600">Relatório</p>
        <h1 className="mt-0.5 font-display text-2xl font-semibold text-teal-900">Comparativo de Compras</h1>
        <p className="mt-0.5 text-sm text-stone-brand">Compra fora do estado × compra em São Paulo · valores por unidade</p>
        {e.nome.trim() && (
          <p className="mt-2 text-base font-semibold text-coral-600">
            <span className="mr-2 text-[10px] font-bold uppercase tracking-[0.16em] text-teal-700">Produto</span>
            {e.nome.trim()}
          </p>
        )}
      </div>

      {/* parâmetros */}
      <div className="mt-4 grid grid-cols-4 gap-2">
        {[
          ['Data', data],
          ['Tipo de produto', e.produto === 'Perfumaria-Outros' ? 'Perfumaria / Outros' : e.produto],
          ['Preço de venda', brl(e.venda.preco)],
          ['Impostos da venda', `ICMS ${pct(e.venda.icms)} · PIS/COFINS ${pct(e.venda.pisCofins)}`],
        ].map(([k, v]) => (
          <div key={k} className="rounded-lg border border-teal-900/10 bg-teal-50 px-3 py-2">
            <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-teal-700">{k}</p>
            <p className="mt-0.5 text-[12px] font-semibold text-teal-900">{v}</p>
          </div>
        ))}
      </div>

      {/* resultado */}
      <div className="mt-4 rounded-xl bg-gradient-to-r from-teal-900 to-teal-700 px-5 py-4 text-white">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-fc-yellow">Melhor compra</p>
        <div className="mt-1 flex items-end justify-between gap-4">
          <p className="font-display text-xl font-semibold">{NOME[r.melhor]}</p>
          <div className="text-right">
            <p className="text-[10px] text-teal-200">Margem bruta por unidade</p>
            <p className="font-display text-xl font-semibold">{brl(r[r.melhor].margem)}</p>
          </div>
        </div>
        <p className="mt-1 text-[11px] text-teal-100">
          {empate ? 'Margens iguais nas duas compras.' : `${brl(r.vantagem)} a mais por unidade que a ${outro.toLowerCase()} (${pct(r.vantagemPct, 1)}).`}
        </p>
        <p className="mt-1 text-[11px] text-teal-100">
          Ponto de equilíbrio: {r.equilibrio === null ? '—' : brl(r.equilibrio)} (preço de compra em São Paulo que iguala o custo da compra fora do estado).
        </p>
      </div>

      {/* tabela comparativa */}
      <table className="mt-4 w-full border-collapse overflow-hidden rounded-lg border border-teal-900/15 text-[11.5px]">
        <thead>
          <tr className="bg-teal-900 text-white">
            <th className="px-3 py-2 text-left text-[10px] font-bold uppercase tracking-[0.14em]">Item</th>
            {(['fora', 'sp'] as const).map((k) => (
              <th key={k} className="px-3 py-2 text-right text-[11px] font-bold">
                {NOME[k]}
                {r.melhor === k && <span className="ml-2 rounded-full bg-fc-yellow px-2 py-0.5 text-[9px] font-bold uppercase text-teal-950">Melhor</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <Secao>Compra</Secao>
          <Linha label="Preço de compra" a={brl(e.fora.preco)} b={brl(e.sp.preco)} forte />
          <Linha label="(−) ICMS" a={dec(f.icmsCompra)} b={dec(s.icmsCompra)} sub={[pct(e.fora.icms), pct(e.sp.icms)]} />
          <Linha label="(−) PIS/COFINS" a={dec(f.pisCofinsCompra)} b={dec(s.pisCofinsCompra)} sub={[pct(e.fora.pisCofins), pct(e.sp.pisCofins)]} />
          <Linha label="IBS" a={f.ibsCompra === 0 ? '—' : dec(f.ibsCompra)} b={s.ibsCompra === 0 ? '—' : dec(s.ibsCompra)} sub={[pct(e.fora.ibs), pct(e.sp.ibs)]} />
          <Linha label="CBS" a={f.cbsCompra === 0 ? '—' : dec(f.cbsCompra)} b={s.cbsCompra === 0 ? '—' : dec(s.cbsCompra)} sub={[pct(e.fora.cbs), pct(e.sp.cbs)]} />
          <Linha label="Custo" a={brl(f.custo)} b={brl(s.custo)} forte />

          <Secao>Venda</Secao>
          <Linha label="Preço de venda" a={brl(e.venda.preco)} b={brl(e.venda.preco)} forte />
          <Linha label="ICMS" a={dec(f.icmsVenda)} b={dec(s.icmsVenda)} sub={[pct(e.venda.icms), pct(e.venda.icms)]} />
          <Linha label="PIS/COFINS" a={dec(f.pisCofinsVenda)} b={dec(s.pisCofinsVenda)} sub={[pct(e.venda.pisCofins), pct(e.venda.pisCofins)]} />
          <Linha label="IBS" a={f.ibsVenda === 0 ? '—' : dec(f.ibsVenda)} b={s.ibsVenda === 0 ? '—' : dec(s.ibsVenda)} sub={[pct(e.venda.ibs), pct(e.venda.ibs)]} />
          <Linha label="CBS" a={f.cbsVenda === 0 ? '—' : dec(f.cbsVenda)} b={s.cbsVenda === 0 ? '—' : dec(s.cbsVenda)} sub={[pct(e.venda.cbs), pct(e.venda.cbs)]} />

          <Secao>Impostos a pagar (venda − compra)</Secao>
          <Linha label="ICMS" a={dec(f.aPagarIcms)} b={dec(s.aPagarIcms)} />
          <Linha label="PIS/COFINS" a={dec(f.aPagarPisCofins)} b={dec(s.aPagarPisCofins)} />
          <Linha label="IBS" a={f.aPagarIbs === 0 ? '—' : dec(f.aPagarIbs)} b={s.aPagarIbs === 0 ? '—' : dec(s.aPagarIbs)} />
          <Linha label="CBS" a={f.aPagarCbs === 0 ? '—' : dec(f.aPagarCbs)} b={s.aPagarCbs === 0 ? '—' : dec(s.aPagarCbs)} />
          <Linha label="Total de impostos" a={brl(f.aPagarTotal)} b={brl(s.aPagarTotal)} forte />

          <Secao>Fluxo de caixa</Secao>
          <Linha label="Receita" a={brl(f.receita)} b={brl(s.receita)} />
          <Linha label="(−) Impostos s/ venda" a={brl(f.impostos)} b={brl(s.impostos)} neg />
          <Linha label="(−) Fornecedor" a={brl(f.custoNeg)} b={brl(s.custoNeg)} neg />
          <Linha label="Margem bruta" a={brl(f.margem)} b={brl(s.margem)} forte />
        </tbody>
      </table>

      {/* para onde vai cada real */}
      <div className="mt-4 grid grid-cols-2 gap-4">
        {(['fora', 'sp'] as const).map((k) => (
          <div key={k}>
            <p className="mb-1 text-[10px] font-semibold text-stone-brand">{NOME[k]}: destino da receita de {brl(r[k].receita)}</p>
            <Barra l={r[k]} />
          </div>
        ))}
      </div>
      <p className="mt-1.5 flex gap-4 text-[10px] text-stone-brand">
        <span><i className="mr-1 inline-block h-2 w-2 rounded-full bg-teal-200" />Custo</span>
        <span><i className="mr-1 inline-block h-2 w-2 rounded-full bg-coral-400" />Impostos</span>
        <span><i className="mr-1 inline-block h-2 w-2 rounded-full bg-teal-600" />Margem bruta</span>
      </p>

      <p className="mt-4 border-t border-teal-900/15 pt-2 text-[9.5px] text-stone-brand">
        Resilcon Contabilidade Consultiva · para a Farma Campos · {data}. Simulação por unidade; IBS e CBS da compra geram crédito.
      </p>
    </div>
  );
}
