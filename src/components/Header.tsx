import { Printer } from 'lucide-react';

export default function Header() {
  return (
    <header className="relative z-40 border-b border-teal-900/10 bg-white">
      <div className="mx-auto flex max-w-[1180px] items-center justify-between gap-3 px-4 py-2 sm:px-6">
        <div className="flex min-w-0 items-center gap-3 sm:gap-4">
          <img src="./brand/logo-horizontal.png" alt="Resilcon Contabilidade Consultiva" className="h-8 w-auto sm:h-10" />
          <span className="hidden h-7 w-px bg-teal-900/15 sm:block" />
          <img src="./brand/farma-campos.png" alt="Farma Campos" className="hidden h-7 w-auto sm:block" />
        </div>
        <button
          onClick={() => window.print()}
          className="no-print flex items-center gap-2 rounded-full bg-coral-500 px-3.5 py-1.5 text-sm font-semibold text-white shadow-lg shadow-coral-500/30 transition duration-300 hover:-translate-y-0.5 hover:bg-coral-600 hover:shadow-xl hover:shadow-coral-500/40 active:scale-95"
        >
          <Printer size={15} /> <span className="hidden sm:inline">Imprimir / PDF</span>
        </button>
      </div>
    </header>
  );
}
