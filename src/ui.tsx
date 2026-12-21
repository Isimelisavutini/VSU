import type { ReactNode } from 'react';

export type Col<T> = {
  key: keyof T & string;
  label: string;
  type?: 'text' | 'number' | 'select' | 'date' | 'month' | 'check' | 'long';
  options?: readonly string[];
  width?: string;
};

export function EditableTable<T extends { id: string }>(props: {
  rows: T[];
  cols: Col<T>[];
  onChange: (rows: T[]) => void;
  onAdd: () => T;
  addLabel: string;
  extra?: (row: T) => ReactNode;
  extraLabel?: string;
}) {
  const { rows, cols, onChange, onAdd, addLabel, extra, extraLabel } = props;
  const set = (id: string, key: keyof T, value: unknown) =>
    onChange(rows.map((r) => (r.id === id ? { ...r, [key]: value } : r)));
  return (
    <div className="table-wrap">
      <table className="grid">
        <thead>
          <tr>
            {cols.map((c) => <th key={c.key} style={{ width: c.width }}>{c.label}</th>)}
            {extra && <th>{extraLabel}</th>}
            <th aria-label="Remove" />
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              {cols.map((c) => {
                const v = r[c.key] as unknown;
                const label = `${c.label}`;
                let input: ReactNode;
                switch (c.type) {
                  case 'number':
                    input = <input aria-label={label} type="number" step="any" value={Number.isFinite(v as number) ? (v as number) : 0} onChange={(e) => set(r.id, c.key, e.target.value === '' ? 0 : Number(e.target.value))} />;
                    break;
                  case 'select':
                    input = <select aria-label={label} value={String(v)} onChange={(e) => set(r.id, c.key, e.target.value)}>{c.options!.map((o) => <option key={o}>{o}</option>)}</select>;
                    break;
                  case 'date':
                    input = <input aria-label={label} type="date" value={String(v ?? '')} onChange={(e) => set(r.id, c.key, e.target.value)} />;
                    break;
                  case 'month':
                    input = <input aria-label={label} type="month" value={String(v ?? '')} onChange={(e) => set(r.id, c.key, e.target.value)} />;
                    break;
                  case 'check':
                    input = <input aria-label={label} type="checkbox" checked={!!v} onChange={(e) => set(r.id, c.key, e.target.checked)} />;
                    break;
                  case 'long':
                    input = <textarea aria-label={label} rows={1} value={String(v ?? '')} onChange={(e) => set(r.id, c.key, e.target.value)} />;
                    break;
                  default:
                    input = <input aria-label={label} value={String(v ?? '')} onChange={(e) => set(r.id, c.key, e.target.value)} />;
                }
                return <td key={c.key} className={c.type === 'check' ? 'center' : undefined}>{input}</td>;
              })}
              {extra && <td className="num">{extra(r)}</td>}
              <td><button className="icon" title="Remove row" onClick={() => onChange(rows.filter((x) => x.id !== r.id))}>×</button></td>
            </tr>
          ))}
        </tbody>
      </table>
      <button className="add" onClick={() => onChange([...rows, onAdd()])}>+ {addLabel}</button>
    </div>
  );
}

export function Kpi({ label, value, hint, tone }: { label: string; value: string; hint?: string; tone?: 'good' | 'bad' | 'warn' }) {
  return (
    <div className={`kpi ${tone ?? ''}`}>
      <div className="kpi-label">{label}</div>
      <div className="kpi-value">{value}</div>
      {hint && <div className="kpi-hint">{hint}</div>}
    </div>
  );
}

export function Section({ title, children, actions }: { title: string; children: ReactNode; actions?: ReactNode }) {
  return (
    <section className="card">
      <header className="card-head"><h2>{title}</h2>{actions}</header>
      {children}
    </section>
  );
}

export function Bars({ rows }: { rows: { label: string; a: number; b: number }[] }) {
  const max = Math.max(1, ...rows.flatMap((r) => [Math.abs(r.a), Math.abs(r.b)]).filter(Number.isFinite));
  return (
    <div className="bars" role="img" aria-label="Monthly revenue and costs">
      {rows.map((r) => (
        <div className="bar-col" key={r.label} title={`${r.label}: revenue ${Math.round(r.a)}, costs ${Math.round(r.b)}`}>
          <div className="bar-pair">
            <div className="bar rev" style={{ height: `${(Math.max(0, r.a) / max) * 100}%` }} />
            <div className="bar cost" style={{ height: `${(Math.max(0, r.b) / max) * 100}%` }} />
          </div>
          <div className="bar-label">{r.label}</div>
        </div>
      ))}
    </div>
  );
}
