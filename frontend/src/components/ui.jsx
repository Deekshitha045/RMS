import clsx from 'clsx';
import { Link } from 'react-router-dom';

export function Panel({ className = '', children }) {
  return (
    <div className={clsx('bg-white border border-slate-100 shadow-premium rounded-[24px] sm:rounded-3xl p-5 sm:p-8 transition-all hover:shadow-premium-hover', className)}>
      {children}
    </div>
  );
}

export function SectionTitle({ eyebrow, title, description, actions }) {
  return (
    <div className="mb-8 sm:mb-10 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
      <div>
        {eyebrow ? <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.2em] text-purple-600/80">{eyebrow}</p> : null}
        <h3 className="text-3xl font-bold tracking-tight text-slate-900">{title}</h3>
        {description ? <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-slate-500 font-medium">{description}</p> : null}
      </div>
      {actions ? <div className="flex items-center gap-3">{actions}</div> : null}
    </div>
  );
}

export function Input({ label, error, prefix: PrefixIcon, suffix, className = '', ...props }) {
  return (
    <label className={clsx('block', className)}>
      {label && <span className="mb-2 block text-[13px] font-semibold text-slate-600 ml-1">{label}</span>}
      <div className="relative group">
        {PrefixIcon && (
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-purple-600 transition-colors">
            <PrefixIcon size={18} />
          </div>
        )}
        <input
          {...props}
          className={clsx(
            'w-full rounded-2xl border border-slate-300 bg-white py-4 text-sm font-semibold text-slate-900 outline-none transition-all focus:border-purple-600 focus:ring-4 focus:ring-purple-50',
            PrefixIcon ? 'pl-12' : 'px-5',
            suffix && 'pr-12',
            error && 'border-rose-500 bg-rose-50'
          )}
        />
        {suffix ? <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">{suffix}</div> : null}
      </div>
      {error ? <span className="mt-2 block text-xs font-bold text-rose-600 ml-1">{error}</span> : null}
    </label>
  );
}

export function Select({ label, error, children, className = '', ...props }) {
  return (
    <label className={clsx('block', className)}>
      {label && <span className="mb-2 block text-[13px] font-semibold text-slate-600 ml-1">{label}</span>}
      <div className="relative">
        <select
          {...props}
          className={clsx(
            'w-full appearance-none rounded-2xl border border-slate-300 bg-white px-5 py-4 pr-10 text-sm font-semibold text-slate-900 outline-none transition-all focus:border-purple-600 focus:ring-4 focus:ring-purple-50',
            error && 'border-rose-500 bg-rose-50'
          )}
        >
          {children}
        </select>
        <div className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-slate-400">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 9l-7 7-7-7" /></svg>
        </div>
      </div>
      {error ? <span className="mt-2 block text-xs font-bold text-rose-600 ml-1">{error}</span> : null}
    </label>
  );
}

export function Textarea({ label, error, className = '', ...props }) {
  return (
    <label className={clsx('block', className)}>
      {label && <span className="mb-2 block text-[13px] font-semibold text-slate-600 ml-1">{label}</span>}
      <textarea
        {...props}
        className={clsx(
          'min-h-32 w-full rounded-2xl border border-slate-300 bg-white px-5 py-4 text-sm font-semibold text-slate-900 outline-none transition-all focus:border-purple-600 focus:ring-4 focus:ring-purple-50 resize-y',
          error && 'border-rose-500 bg-rose-50'
        )}
      />
      {error ? <span className="mt-2 block text-xs font-bold text-rose-600 ml-1">{error}</span> : null}
    </label>
  );
}

export function Button({ variant = 'primary', as: Component = 'button', className = '', ...props }) {
  const styles = {
    primary: 'bg-purple-600 text-white hover:bg-purple-700 shadow-md',
    secondary: 'bg-white text-slate-900 border border-slate-300 hover:bg-slate-50',
    soft: 'bg-purple-50 text-purple-700 font-bold hover:bg-purple-100'
  };

  return (
    <Component {...props} className={clsx('inline-flex items-center justify-center rounded-2xl px-7 py-4 text-sm font-bold transition-all tracking-tight', styles[variant], className)} />
  );
}

export function StatCard({ label, value, tone = 'slate', suffix }) {
  const tones = {
    slate: 'bg-white border border-slate-100 text-slate-900 shadow-premium',
    sky: 'bg-purple-600 text-white shadow-md',
    amber: 'bg-amber-500 text-white shadow-md'
  };

  return (
    <div className={clsx('relative overflow-hidden rounded-3xl p-8 transition-all hover:shadow-premium-hover duration-300', tones[tone])}>
      <p className="text-[10px] font-bold uppercase tracking-[0.2em] mb-4 opacity-80">{label}</p>
      <div className="flex items-baseline gap-2">
        <strong className="text-4xl font-bold tracking-tight">{value}</strong>
        {suffix ? <span className="pb-1 text-sm font-semibold opacity-70">{suffix}</span> : null}
      </div>
    </div>
  );
}

export function ActionCard({ to, title, description, icon: Icon, className = '' }) {
  return (
    <Link
      to={to}
      className={clsx("group flex flex-col items-center text-center p-6 sm:p-10 bg-white rounded-[24px] sm:rounded-3xl border border-slate-100 shadow-premium transition-all hover:shadow-premium-hover", className)}
    >
      <div className="mb-8 flex h-20 w-20 items-center justify-center rounded-2xl bg-purple-50 text-purple-600 group-hover:bg-purple-600 group-hover:text-white transition-all duration-300">
        <Icon size={32} strokeWidth={1.5} />
      </div>
      <h3 className="text-lg font-bold text-slate-900 mb-2 tracking-tight">{title}</h3>
      <p className="text-[13px] font-medium text-slate-500 max-w-[200px] leading-relaxed">{description}</p>
    </Link>
  );
}

export function Table({ columns, rows, emptyMessage = 'No records found yet.' }) {
  return (
    <div className="bg-white rounded-3xl border border-slate-100 shadow-premium overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm whitespace-nowrap">
          <thead className="bg-purple-50 text-slate-900 border-b border-slate-100">
            <tr>
              {columns.map((column) => (
                <th key={column.key} className="px-8 py-5 text-[10px] font-bold uppercase tracking-[0.2em] opacity-60">{column.label}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.length ? rows : (
              <tr>
                <td className="px-8 py-12 text-center text-slate-400 font-bold" colSpan={columns.length}>
                  {emptyMessage}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}