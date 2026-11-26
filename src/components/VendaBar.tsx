import { motion } from 'motion/react';
import clsx from 'clsx';
import { Eraser, Package, Pill, Sparkles, Tag } from 'lucide-react';
import NumField from './NumField';
import { PRODUTOS, type Produto, type VendaEntrada } from '../lib/engine';

type Props = {
  nome: string;
  onNome: (n: string) => void;
  produto: Produto;
  venda: VendaEntrada;
  onProduto: (p: Produto) => void;
  onVenda: (patch: Partial<VendaEntrada>) => void;
  onLimpar: () => void;
};

const ICONE: Record<Produto, typeof Pill> = { Medicamento: Pill, 'Perfumaria-Outros': Sparkles };
const ease = [0.22, 1, 0.36, 1] as const;

function Linha({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-[13px] text-stone-brand">{label}</span>
      <div className="w-[7.5rem] shrink-0">{children}</div>
    </div>
  );
}

export default function VendaBar({ nome, onNome, produto, venda, onProduto, onVenda, onLimpar }: Props) {
  return (
    <motion.aside
      initial={{ opacity: 0, x: -24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.7, ease }}
      className="card p-4 shadow-[0_2px_4px_rgb(3_50_60/0.05),0_20px_44px_-18px_rgb(3_50_60/0.35)] lg:sticky lg:top-4"
    >
      <label className="block">
        <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-teal-700">
          <Package size={13} /> Nome do produto
        </span>
        <input
          type="text"
          value={nome}
          maxLength={80}
          onChange={(ev) => onNome(ev.target.value)}
          placeholder="Ex.: Dipirona 500 mg"
          className="field mt-2 w-full px-3 py-2 text-[13px] font-semibold text-teal-900 placeholder:font-normal placeholder:text-stone-brand/60"
        />
      </label>

      {/* preço de venda em destaque */}
      <div className="mt-4 rounded-xl border border-coral-200 bg-coral-50 p-3">
        <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-coral-700">
          <Tag size={13} /> Preço de venda
        </p>
        <div className="mt-2">
          <NumField grande kind="brl" label="Preço de venda" value={venda.preco} onChange={(n) => onVenda({ preco: n })} />
        </div>
        <p className="mt-1.5 text-[11px] text-stone-brand">Vale para as duas compras.</p>
      </div>

      <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.18em] text-teal-700">Produto</p>
      <div role="radiogroup" aria-label="Tipo de produto" className="relative mt-2 grid grid-cols-2 gap-1 rounded-xl bg-teal-50 p-1 lg:grid-cols-1">
        {PRODUTOS.map((p) => {
          const Icon = ICONE[p];
          const ativo = p === produto;
          return (
            <button
              key={p}
              role="radio"
              aria-checked={ativo}
              onClick={() => onProduto(p)}
              className={clsx(
                'relative flex items-center gap-2 rounded-lg px-3 py-2 text-left text-[13px] font-semibold transition-colors duration-300 active:scale-[0.97]',
                ativo ? 'text-white' : 'text-teal-800 hover:bg-white/70',
              )}
            >
              {ativo && (
                <motion.span
                  layoutId="produto-ativo"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  className="absolute inset-0 rounded-lg bg-teal-700 shadow-md shadow-teal-900/25"
                />
              )}
              <Icon size={15} className="relative" />
              <span className="relative">{p === 'Perfumaria-Outros' ? 'Perfumaria / Outros' : p}</span>
            </button>
          );
        })}
      </div>
      <motion.p
        key={produto}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-2 text-[11.5px] leading-snug text-stone-brand"
      >
        {produto === 'Medicamento' ? 'PIS/COFINS zerado (compra e venda). Dá para editar.' : 'PIS/COFINS em 9,25%. Dá para editar.'}
      </motion.p>

      <div className="my-3.5 h-px bg-teal-900/10" />

      <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-teal-700">Impostos da venda</p>
      <div className="mt-2.5 space-y-2">
        <Linha label="ICMS">
          <NumField kind="pct" label="ICMS da venda" value={venda.icms} onChange={(n) => onVenda({ icms: n })} />
        </Linha>
        <Linha label="PIS/COFINS">
          <NumField kind="pct" label="PIS/COFINS da venda" value={venda.pisCofins} onChange={(n) => onVenda({ pisCofins: n })} />
        </Linha>
        <Linha label="IBS">
          <NumField kind="pct" label="IBS da venda" value={venda.ibs} onChange={(n) => onVenda({ ibs: n })} />
        </Linha>
        <Linha label="CBS">
          <NumField kind="pct" label="CBS da venda" value={venda.cbs} onChange={(n) => onVenda({ cbs: n })} />
        </Linha>
      </div>
      <p className="mt-2 text-[11px] leading-snug text-stone-brand">IBS e CBS acompanham o que for digitado na compra. Dá para ajustar aqui.</p>

      <motion.button
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.96 }}
        onClick={onLimpar}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-full border border-coral-300 bg-white py-2 text-[13px] font-semibold text-coral-700 shadow-sm transition-colors duration-300 hover:border-coral-500 hover:bg-coral-50 hover:shadow-md"
      >
        <Eraser size={15} /> Limpar lançamentos
      </motion.button>
    </motion.aside>
  );
}
