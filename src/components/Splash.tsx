import { useEffect } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, ArrowLeftRight } from 'lucide-react';

const ease = [0.22, 1, 0.36, 1] as const;

// etiquetas tributárias que flutuam ao fundo (decorativo)
const ETIQUETAS = [
  { t: 'ICMS 12%', cls: 'left-[6%] top-[16%]', dx: 14, dy: -18, d: 7 },
  { t: 'ICMS 18%', cls: 'right-[7%] top-[22%]', dx: -12, dy: 16, d: 8 },
  { t: 'PIS/COFINS', cls: 'left-[10%] bottom-[20%] hidden sm:block', dx: 10, dy: 14, d: 9 },
  { t: 'CBS', cls: 'right-[12%] bottom-[16%] hidden sm:block', dx: -14, dy: -12, d: 6.5 },
  { t: 'Margem bruta', cls: 'left-[38%] top-[7%] hidden md:block', dx: 8, dy: 12, d: 8.5 },
  { t: 'Custo', cls: 'right-[34%] bottom-[8%] hidden md:block', dx: -8, dy: -12, d: 7.5 },
];

export default function Splash({ onEnter }: { onEnter: () => void }) {
  const calmo = useReducedMotion();

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
        e.preventDefault();
        onEnter();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [onEnter]);

  const flutuar = (dx: number, dy: number, dur: number) =>
    calmo ? {} : { x: [0, dx, 0], y: [0, dy, 0], transition: { duration: dur, repeat: Infinity, ease: 'easeInOut' as const } };

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Abertura: comparativo de compras da Farma Campos"
      onClick={onEnter}
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.06, filter: 'blur(12px)', transition: { duration: 0.7, ease } }}
      className="fixed inset-0 z-[100] cursor-pointer print:hidden overflow-y-auto overflow-x-hidden bg-teal-950 text-white"
    >
      {/* fundo */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_100%,#066276_0%,#03323c_55%,#021f26_100%)]" />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.16]"
        style={{ backgroundImage: 'radial-gradient(rgba(255,255,255,.55) 1px, transparent 1px)', backgroundSize: '30px 30px', maskImage: 'radial-gradient(70% 60% at 50% 50%, #000 20%, transparent 80%)' }}
      />
      <motion.div animate={flutuar(50, 30, 13)} className="pointer-events-none absolute -left-20 top-1/3 h-[380px] w-[380px] rounded-full bg-fc-yellow/20 blur-[110px]" />
      <motion.div animate={flutuar(-50, -30, 16)} className="pointer-events-none absolute -right-16 top-0 h-[420px] w-[420px] rounded-full bg-fc-red/20 blur-[120px]" />

      {ETIQUETAS.map((e, i) => (
        <motion.span
          key={e.t}
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1, ...(calmo ? {} : { x: [0, e.dx, 0], y: [0, e.dy, 0] }) }}
          transition={{
            opacity: { duration: 0.8, delay: 1.2 + i * 0.1 },
            scale: { duration: 0.8, delay: 1.2 + i * 0.1, ease },
            x: { duration: e.d, repeat: Infinity, ease: 'easeInOut' },
            y: { duration: e.d, repeat: Infinity, ease: 'easeInOut' },
          }}
          className={`pointer-events-none absolute rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[11px] font-semibold tracking-wide text-teal-100/80 backdrop-blur ${e.cls}`}
        >
          {e.t}
        </motion.span>
      ))}

      <div className="relative mx-auto flex min-h-full max-w-3xl flex-col items-center justify-center px-5 py-10 text-center">
        <motion.p
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1, ease }}
          className="text-[10px] font-bold uppercase tracking-[0.32em] text-fc-yellow sm:text-xs"
        >
          Resilcon Contabilidade Consultiva apresenta
        </motion.p>

        {/* logos lado a lado, num cartão só */}
        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.25, ease }}
          className="mt-7 flex flex-col items-center gap-3 rounded-[1.75rem] bg-white px-6 py-5 shadow-[0_30px_70px_-20px_rgba(0,0,0,0.7)] sm:flex-row sm:gap-6 sm:px-8"
        >
          <motion.img
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.5, ease }}
            src="./brand/farma-campos.png"
            alt="Farma Campos"
            className="h-12 w-auto sm:h-14"
          />
          <motion.span
            initial={{ opacity: 0, scaleY: 0 }}
            animate={{ opacity: 1, scaleY: 1 }}
            transition={{ duration: 0.6, delay: 0.9, ease }}
            className="hidden h-10 w-px bg-teal-900/15 sm:block"
          />
          <motion.img
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.65, ease }}
            src="./brand/logo-horizontal.png"
            alt="Resilcon Contabilidade Consultiva"
            className="h-10 w-auto sm:h-12"
          />
        </motion.div>

        {/* título */}
        <h1 className="mt-8 font-display text-3xl font-semibold leading-[1.08] sm:text-5xl">
          {['Comparativo', 'de', 'Compras'].map((w, i) => (
            <motion.span
              key={w}
              initial={{ opacity: 0, y: 30, filter: 'blur(10px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 0.8, delay: 0.95 + i * 0.1, ease }}
              className="mr-3 inline-block last:mr-0"
            >
              {w}
            </motion.span>
          ))}
        </h1>

        {/* o duelo: fora do estado × São Paulo */}
        <div className="mt-6 flex items-center gap-3 sm:gap-4">
          <motion.span
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 1.35, ease }}
            className="rounded-full border border-fc-red/50 bg-fc-red/15 px-4 py-1.5 text-sm font-semibold text-white sm:text-base"
          >
            Fora do estado
          </motion.span>
          <motion.span
            initial={{ opacity: 0, scale: 0, rotate: -180 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 0.7, delay: 1.55, ease }}
            className="grid h-9 w-9 place-items-center rounded-full bg-fc-yellow text-teal-950"
          >
            <ArrowLeftRight size={18} strokeWidth={2.4} />
          </motion.span>
          <motion.span
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 1.35, ease }}
            className="rounded-full border border-fc-yellow/50 bg-fc-yellow/15 px-4 py-1.5 text-sm font-semibold text-white sm:text-base"
          >
            São Paulo
          </motion.span>
        </div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 1.8 }}
          className="mt-4 max-w-md text-sm text-teal-100/75"
        >
          Onde comprar rende mais margem bruta, já com ICMS, PIS/COFINS e CBS.
        </motion.p>

        <motion.button
          autoFocus
          onClick={onEnter}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 2, ease }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.97 }}
          className="pulse-ring group mt-8 flex items-center gap-3 rounded-full bg-fc-yellow px-7 py-3 text-base font-bold text-teal-950 shadow-[0_20px_50px_-12px_rgba(255,223,26,0.6)] outline-none focus-visible:ring-4 focus-visible:ring-fc-yellow/50"
        >
          Clique para começar
          <motion.span animate={calmo ? {} : { x: [0, 6, 0] }} transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}>
            <ArrowRight size={20} strokeWidth={2.6} />
          </motion.span>
        </motion.button>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.4, duration: 0.8 }} className="mt-3 text-xs text-teal-200/60">
          ou pressione Enter
        </motion.p>
      </div>
    </motion.div>
  );
}
