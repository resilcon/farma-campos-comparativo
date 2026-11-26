import { useEffect, useState } from 'react';
import { parseNum } from '../lib/format';

type Props = {
  value: number; // pct → fração (0,0925); brl → reais
  onChange: (n: number) => void;
  kind: 'pct' | 'brl';
  label: string;
  grande?: boolean;
};

const fmt = (v: number, kind: 'pct' | 'brl') => {
  const x = Number((kind === 'pct' ? v * 100 : v).toPrecision(12));
  return x.toLocaleString('pt-BR', { minimumFractionDigits: kind === 'brl' ? 2 : 0, maximumFractionDigits: kind === 'brl' ? 4 : 2 });
};

export default function NumField({ value, onChange, kind, label, grande }: Props) {
  const [txt, setTxt] = useState(() => fmt(value, kind));
  const [foco, setFoco] = useState(false);

  // mudanças externas (troca de produto, redefinir) refletem no campo quando ele não está em edição
  useEffect(() => {
    if (!foco) setTxt(fmt(value, kind));
  }, [value, kind, foco]);

  return (
    <label className={grande ? 'field field-lg' : 'field'}>
      {kind === 'brl' && <span>R$</span>}
      <input
        inputMode="decimal"
        aria-label={label}
        value={txt}
        onFocus={(e) => { setFoco(true); e.currentTarget.select(); }}
        onBlur={() => { setFoco(false); setTxt(fmt(value, kind)); }}
        onChange={(e) => {
          const raw = e.target.value;
          setTxt(raw);
          const n = parseNum(raw);
          if (n === null) return onChange(0);
          const v = kind === 'pct' ? Math.min(Math.max(n, 0), 100) / 100 : Math.max(n, 0);
          onChange(v);
        }}
      />
      {kind === 'pct' && <span>%</span>}
    </label>
  );
}
