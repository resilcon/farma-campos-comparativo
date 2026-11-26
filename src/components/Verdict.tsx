import { AnimatePresence, motion } from 'motion/react';
import { Trophy } from 'lucide-react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import AnimatedNumber from './AnimatedNumber';
import { brl, pct } from '../lib/format';
import type { Resultado } from '../lib/engine';

const NOME = { fora: 'Compra fora do estado', sp: 'Compra em São Paulo' } as const;
const CURTO = { fora: 'Fora do estado', sp: 'São Paulo' } as const;

const COR = { custo: '#a8dbe5', impostos: '#f67c74', margem: '#0f8aa2' };

export default function Verdict({ r }: { r: Resultado }) {
  const vencedor = r[r.melhor];
  const empate = Math.abs(r.vantagem) < 0.005;
  const outro = r.melhor === 'sp' ? 'fora' : 'sp';

  // partes da receita de 1 unidade (cortadas em 0 só para o desenho)
  const dados = (['fora', 'sp'] as const).map((k) => ({
    nome: CURTO[k],
    custo: Math.max(0, -r[k].custoNeg),
    impostos: Math.max(0, -r[k].impostos),
    margem: Math.max(0, r[k].margem),
  }));

  return (
    <section className="card rise shimmer relative overflow-hidden border-0 bg-gradient-to-br from-teal-900 via-teal-800 to-teal-700 p-4 text-white shadow-[0_24px_50px_-18px_rgb(3_50_60/0.75)] sm:p-5" style={{ animationDelay: '.05s' }}>
      <motion.div animate={{ x: [0, -30, 0], y: [0, 20, 0] }} transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }} className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-fc-yellow/25 blur-3xl" />
      <motion.div animate={{ x: [0, 30, 0], y: [0, -16, 0] }} transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }} className="pointer-events-none absolute -bottom-24 left-10 h-48 w-48 rounded-full bg-coral-500/25 blur-3xl" />
      <div className="relative grid items-center gap-4 md:grid-cols-[1fr_minmax(0,22rem)]">
        <div>
          <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-fc-yellow">
            <Trophy size={14} className="bob" /> Melhor compra
          </p>
          <div className="relative mt-1.5 h-9 overflow-hidden sm:h-10">
            <AnimatePresence mode="wait" initial={false}>
              <motion.h2
                key={r.melhor}
                initial={{ opacity: 0, y: 22, filter: 'blur(6px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: -22, filter: 'blur(6px)' }}
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="absolute inset-0 font-display text-2xl font-semibold leading-9 sm:text-3xl sm:leading-10"
              >
                {NOME[r.melhor]}
              </motion.h2>
            </AnimatePresence>
          </div>

          <div className="mt-3 flex flex-wrap items-end gap-x-6 gap-y-2">
            <div>
              <p className="text-[11px] text-teal-200">Margem bruta por unidade</p>
              <p className="font-display text-2xl font-semibold leading-tight">
                <AnimatedNumber value={vencedor.margem} format={brl} />
              </p>
            </div>
            <div>
              <p className="text-[11px] text-teal-200">{empate ? 'Diferença' : `A mais que ${outro === 'sp' ? 'São Paulo' : 'fora do estado'}`}</p>
              <p className="font-display text-2xl font-semibold leading-tight text-fc-yellow">
                {empate ? 'R$ 0,00' : <>+<AnimatedNumber value={r.vantagem} format={brl} /></>}
                {!empate && <span className="ml-1.5 text-sm font-semibold text-teal-100">({pct(r.vantagemPct, 1)})</span>}
              </p>
            </div>
            <div title="Preço de compra em São Paulo que deixa o custo igual ao da compra fora do estado">
              <p className="text-[11px] text-teal-200">Ponto de equilíbrio</p>
              <p className="font-display text-2xl font-semibold leading-tight">
                {r.equilibrio === null ? '—' : <AnimatedNumber value={r.equilibrio} format={brl} />}
              </p>
            </div>
          </div>
          <p className="mt-1.5 text-[11px] text-teal-200">Equilíbrio: preço em São Paulo que iguala o custo da compra fora do estado.</p>
          {empate && <p className="mt-2 text-[11px] text-teal-200">Margens iguais: no empate, a indicação é São Paulo.</p>}
        </div>

        {/* de onde vem cada real da receita */}
        <div className="rounded-xl bg-white/[0.07] p-3 backdrop-blur">
          <div className="mb-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-teal-100">
            <span className="font-semibold text-white">Cada venda de {brl(r.fora.receita)}</span>
            {(['custo', 'impostos', 'margem'] as const).map((k) => (
              <span key={k} className="flex items-center gap-1">
                <i className="h-2 w-2 rounded-full" style={{ background: COR[k] }} />
                {k === 'custo' ? 'Custo' : k === 'impostos' ? 'Impostos' : 'Margem'}
              </span>
            ))}
          </div>
          <div className="h-[92px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dados} layout="vertical" margin={{ top: 2, right: 4, bottom: 0, left: 0 }} barCategoryGap={8}>
                <XAxis type="number" hide domain={[0, r.fora.receita || 1]} />
                <YAxis type="category" dataKey="nome" width={96} axisLine={false} tickLine={false} tick={{ fill: '#d3edf2', fontSize: 11 }} />
                <Tooltip
                  cursor={{ fill: 'rgba(255,255,255,0.06)' }}
                  formatter={(v, n) => [brl(Number(v)), String(n)]}
                  contentStyle={{ borderRadius: 10, border: 'none', fontSize: 12, boxShadow: '0 8px 24px rgba(0,0,0,.25)' }}
                />
                <Bar dataKey="custo" name="Custo" stackId="a" fill={COR.custo} animationDuration={600} />
                <Bar dataKey="impostos" name="Impostos" stackId="a" fill={COR.impostos} animationDuration={600} />
                <Bar dataKey="margem" name="Margem" stackId="a" fill={COR.margem} radius={[0, 6, 6, 0]} animationDuration={600} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </section>
  );
}
