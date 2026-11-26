import { motion } from 'motion/react';
import clsx from 'clsx';
import { Check, MapPin, Truck } from 'lucide-react';
import NumField from './NumField';
import AnimatedNumber from './AnimatedNumber';
import { brl, dec } from '../lib/format';
import type { CompraEntrada, Lado, Origem } from '../lib/engine';

type Props = {
  origem: Origem;
  entrada: CompraEntrada;
  lado: Lado;
  vencedor: boolean;
  onChange: (patch: Partial<CompraEntrada>) => void;
  delay?: number;
};

const TITULO: Record<Origem, string> = { fora: 'Compra fora do estado', sp: 'Compra em São Paulo' };

function Secao({ children }: { children: React.ReactNode }) {
  return <p className="mb-1.5 mt-3.5 text-[11px] font-bold uppercase tracking-[0.18em] text-teal-700 first:mt-0">{children}</p>;
}

function Linha({ label, campo, valor, forte, tom, i = 0, base = 0 }: { label: string; campo?: React.ReactNode; valor: React.ReactNode; forte?: boolean; tom?: 'neg'; i?: number; base?: number }) {
  return (
    <div style={{ animationDelay: `${0.3 + base + i * 0.035}s` }} className={clsx('linha row-in flex min-h-7 items-center gap-2 text-[13px]', forte && 'font-semibold')}>
      <span className="flex-1 text-stone-brand">{label}</span>
      {campo && <div className="w-[6.25rem] shrink-0">{campo}</div>}
      <span className={clsx('num w-[4.75rem] shrink-0 text-right', tom === 'neg' ? 'text-coral-600' : 'text-ink')}>{valor}</span>
    </div>
  );
}

export default function CompraCard({ origem, entrada, lado, vencedor, onChange, delay = 0 }: Props) {
  const Icone = origem === 'fora' ? Truck : MapPin;
  const parte = (v: number) => `${Math.max(0, Math.min(100, (v / (lado.receita || 1)) * 100))}%`;
  const rotulo = TITULO[origem];
  let k = 0;
  const d = () => ({ i: k++, base: delay });

  return (
    <motion.section
      layout="position"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -4 }}
      className={clsx('card relative p-4 shadow-[0_2px_4px_rgb(3_50_60/0.05),0_16px_36px_-16px_rgb(3_50_60/0.3)]', vencedor ? 'glow border-teal-500/60' : 'opacity-[0.97]')}
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 font-display text-[15px] font-semibold text-teal-900">
          <span className={clsx('grid h-7 w-7 place-items-center rounded-lg', origem === 'fora' ? 'bg-coral-100 text-coral-600' : 'bg-fc-yellow/40 text-teal-900')}>
            <Icone size={15} />
          </span>
          {rotulo}
        </h3>
        {vencedor && (
          <motion.span
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 400, damping: 22 }}
            className="flex items-center gap-1 rounded-full bg-teal-600 px-2.5 py-0.5 text-[11px] font-bold text-white"
          >
            <Check size={12} strokeWidth={3} /> Melhor
          </motion.span>
        )}
      </div>

      <div className="mt-3">
        <Secao>Compra</Secao>
        <Linha {...d()}label="Preço de compra" campo={<NumField kind="brl" label={`Preço de compra, ${rotulo}`} value={entrada.preco} onChange={(n) => onChange({ preco: n })} />} valor={brl(entrada.preco)} forte />
        <Linha {...d()}label="ICMS" campo={<NumField kind="pct" label={`ICMS da compra, ${rotulo}`} value={entrada.icms} onChange={(n) => onChange({ icms: n })} />} valor={dec(lado.icmsCompra)} />
        <Linha {...d()}label="PIS/COFINS" campo={<NumField kind="pct" label={`PIS/COFINS da compra, ${rotulo}`} value={entrada.pisCofins} onChange={(n) => onChange({ pisCofins: n })} />} valor={dec(lado.pisCofinsCompra)} />
        <Linha {...d()} label="IBS" campo={<NumField kind="pct" label={`IBS, ${rotulo}`} value={entrada.ibs} onChange={(n) => onChange({ ibs: n })} />} valor={lado.ibsCompra === 0 ? '—' : dec(lado.ibsCompra)} />
        <Linha {...d()} label="CBS" campo={<NumField kind="pct" label={`CBS, ${rotulo}`} value={entrada.cbs} onChange={(n) => onChange({ cbs: n })} />} valor={lado.cbsCompra === 0 ? '—' : dec(lado.cbsCompra)} />
        <div className="mt-1 flex items-center justify-between rounded-lg bg-teal-50 px-2.5 py-1.5 shadow-[inset_0_0_0_1px_rgb(15_138_162/0.12)]">
          <span className="text-[13px] font-bold text-teal-900">Custo líquido</span>
          <span className="font-display text-base font-semibold text-teal-900"><AnimatedNumber value={lado.custo} format={brl} /></span>
        </div>
        <p className="mt-1 text-[11px] text-stone-brand">ICMS, PIS/COFINS, IBS e CBS da compra viram crédito e reduzem o custo.</p>

        <Secao>Impostos a pagar</Secao>
        <Linha {...d()}label="ICMS (venda − compra)" valor={dec(lado.aPagarIcms)} />
        <Linha {...d()}label="PIS/COFINS (venda − compra)" valor={dec(lado.aPagarPisCofins)} />
        <Linha {...d()} label="IBS (venda − compra)" valor={lado.aPagarIbs === 0 ? '—' : dec(lado.aPagarIbs)} />
        <Linha {...d()} label="CBS (venda − compra)" valor={lado.aPagarCbs === 0 ? '—' : dec(lado.aPagarCbs)} />
        <Linha {...d()}label="Total" valor={brl(lado.aPagarTotal)} forte />

        <Secao>Fluxo de caixa</Secao>
        <Linha {...d()}label="Receita" valor={brl(lado.receita)} />
        <Linha {...d()}label="(−) Impostos s/ venda" valor={brl(lado.impostos)} tom="neg" />
        <Linha {...d()}label="(−) Custo líquido" valor={brl(lado.custoNeg)} tom="neg" />

        {/* barra: para onde vai cada real da receita */}
        <div className="mt-1.5 flex h-2 overflow-hidden rounded-full bg-teal-50" aria-hidden>
          <motion.i animate={{ width: parte(-lado.custoNeg) }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }} className="block bg-teal-200" />
          <motion.i animate={{ width: parte(-lado.impostos) }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }} className="block bg-coral-400" />
          <motion.i animate={{ width: parte(lado.margem) }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }} className="block bg-teal-600" />
        </div>
        <div className="shimmer mt-2 flex items-center justify-between rounded-lg bg-gradient-to-r from-teal-900 to-teal-700 px-2.5 py-2 text-white shadow-[0_12px_24px_-10px_rgb(3_50_60/0.7)]">
          <span className="text-[13px] font-bold">Margem bruta</span>
          <span className="font-display text-lg font-semibold"><AnimatedNumber value={lado.margem} format={brl} /></span>
        </div>
      </div>
    </motion.section>
  );
}
