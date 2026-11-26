import { useCallback, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import Splash from './components/Splash';
import Header from './components/Header';
import VendaBar from './components/VendaBar';
import Verdict from './components/Verdict';
import CompraCard from './components/CompraCard';
import Relatorio from './components/Relatorio';
import { ENTRADA_INICIAL, aplicarProduto, calcular, limparLancamentos, type CompraEntrada, type Entrada, type Origem, type Produto, type VendaEntrada } from './lib/engine';

export default function App() {
  // a abertura só volta com F5 (estado em memória, sem persistência)
  const [splash, setSplash] = useState(true);
  const fechar = useCallback(() => setSplash(false), []);

  const [e, setE] = useState<Entrada>(ENTRADA_INICIAL);
  const r = useMemo(() => calcular(e), [e]);

  const setProduto = (p: Produto) => setE((x) => aplicarProduto(x, p));
  const setVenda = (patch: Partial<VendaEntrada>) => setE((x) => ({ ...x, venda: { ...x.venda, ...patch } }));
  // IBS e CBS digitados na compra aparecem automaticamente na venda (que ainda pode ser ajustada depois)
  const setCompra = (o: Origem) => (patch: Partial<CompraEntrada>) =>
    setE((x) => ({
      ...x,
      [o]: { ...x[o], ...patch },
      venda: {
        ...x.venda,
        ...(patch.ibs !== undefined ? { ibs: patch.ibs } : {}),
        ...(patch.cbs !== undefined ? { cbs: patch.cbs } : {}),
      },
    }));
  const setNome = (nome: string) => setE((x) => ({ ...x, nome }));
  const limpar = () => setE((x) => limparLancamentos(x));

  return (
    <>
      <AnimatePresence>{splash && <Splash key="splash" onEnter={fechar} />}</AnimatePresence>

      <Relatorio e={e} r={r} />

      <div className="relative min-h-screen overflow-x-clip print:hidden">
        {/* luzes suaves ao fundo */}
        <motion.div aria-hidden animate={{ x: [0, 60, 0], y: [0, 40, 0] }} transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }} className="pointer-events-none absolute -left-24 top-40 h-[360px] w-[360px] rounded-full bg-teal-300/20 blur-[100px]" />
        <motion.div aria-hidden animate={{ x: [0, -50, 0], y: [0, 50, 0] }} transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }} className="pointer-events-none absolute -right-24 top-96 h-[380px] w-[380px] rounded-full bg-fc-yellow/20 blur-[110px]" />
        <Header />

        {/* título em destaque */}
        <div className="relative mx-auto max-w-[1180px] px-4 pt-6 sm:px-6">
          <motion.h1
            initial={{ opacity: 0, y: 18, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.8, delay: splash ? 0.4 : 0.05, ease: [0.22, 1, 0.36, 1] }}
            className="font-display text-3xl font-bold leading-tight text-teal-900 sm:text-[2.6rem]"
          >
            Comparativo de <span className="bg-gradient-to-r from-coral-500 to-coral-600 bg-clip-text text-transparent">Compras</span>
          </motion.h1>
          <motion.span
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.9, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: 'left' }}
            className="mt-1.5 block h-1.5 w-24 rounded-full bg-fc-yellow shadow-[0_4px_12px_-2px_rgb(255_223_26/0.8)]"
          />
          <p className="mt-2 text-sm text-stone-brand">Compra fora do estado × compra em São Paulo · valores por unidade</p>
        </div>
        <main className="relative mx-auto grid max-w-[1180px] gap-4 px-4 py-4 sm:px-6 lg:grid-cols-[17.5rem_1fr] lg:items-start">
          <VendaBar nome={e.nome} onNome={setNome} produto={e.produto} venda={e.venda} onProduto={setProduto} onVenda={setVenda} onLimpar={limpar} />

          <div className="min-w-0 space-y-4">
            <Verdict r={r} />
            <div className="grid gap-4 md:grid-cols-2">
              <CompraCard origem="fora" entrada={e.fora} lado={r.fora} vencedor={r.melhor === 'fora'} onChange={setCompra('fora')} delay={0.1} />
              <CompraCard origem="sp" entrada={e.sp} lado={r.sp} vencedor={r.melhor === 'sp'} onChange={setCompra('sp')} delay={0.18} />
            </div>
            <p className="px-1 text-[11px] leading-relaxed text-stone-brand">
              Valores por unidade. Os campos em azul-claro são editáveis. Resilcon Contabilidade Consultiva · para a Farma Campos.
            </p>
          </div>
        </main>
      </div>
    </>
  );
}
