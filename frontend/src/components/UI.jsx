export function Button({ children, variant = 'primary', className = '', ...props }) {
  const base = 'inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed';

  const variants = {
    primary: 'bg-violet-500 text-white shadow-lg shadow-violet-500/20 hover:bg-violet-400 active:scale-[0.98]',
    secondary: 'bg-white/5 text-white border border-white/10 hover:bg-white/10 hover:border-white/20',
    danger: 'bg-red-500/15 text-red-400 border border-red-500/20 hover:bg-red-500/25',
    ghost: 'text-slate-400 hover:text-white hover:bg-white/5',
  };

  return (
    <button className={`${base} ${variants[variant]} ${className}`} {...props}>
      {children}
    </button>
  );
}

export function Input({ label, error, className = '', ...props }) {
  return (
    <div className={className}>
      {label && <label className="mb-2 block text-sm font-medium text-slate-300">{label}</label>}
      <input
        className={[
          'w-full rounded-xl border bg-white/5 px-4 py-3 text-sm text-white outline-none transition-all duration-200',
          'placeholder:text-slate-600',
          error
            ? 'border-red-500/50 focus:border-red-500 focus:ring-1 focus:ring-red-500/30'
            : 'border-white/10 focus:border-violet-400/50 focus:ring-1 focus:ring-violet-400/20',
        ].join(' ')}
        {...props}
      />
      {error && <p className="mt-1.5 text-xs text-red-400">{error}</p>}
    </div>
  );
}

export function Card({ children, className = '', hover = false }) {
  return (
    <div
      className={[
        'rounded-2xl border border-white/[0.09] bg-white/[0.035] backdrop-blur-sm',
        hover && 'transition-all duration-300 hover:-translate-y-1 hover:border-violet-400/30 hover:shadow-xl hover:shadow-violet-500/5',
        className,
      ].filter(Boolean).join(' ')}
    >
      {children}
    </div>
  );
}

export function StatCard({ icon: Icon, label, value, meta, tone }) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <div className={`grid h-10 w-10 place-items-center rounded-xl ${tone}`}>
          <Icon size={19} />
        </div>
        <span className="text-xs font-medium text-emerald-400">{meta}</span>
      </div>
      <p className="mt-5 text-sm text-slate-400">{label}</p>
      <p className="heading mt-1 text-2xl font-bold text-white">{value}</p>
    </Card>
  );
}

export function Badge({ children, color = 'violet' }) {
  const colors = {
    violet: 'bg-violet-500/15 text-violet-400 border-violet-500/30',
    blue: 'bg-blue-500/15 text-blue-400 border-blue-500/30',
    cyan: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30',
    amber: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    emerald: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    red: 'bg-red-500/15 text-red-400 border-red-500/30',
    purple: 'bg-purple-500/15 text-purple-400 border-purple-500/30',
  };

  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${colors[color]}`}>
      {children}
    </span>
  );
}

export function Spinner({ size = 20 }) {
  return (
    <svg
      className="animate-spin text-violet-400"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
    >
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
      />
    </svg>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-white/10 bg-white/[0.02] p-12 text-center">
      <Icon className="mb-5 text-violet-300" size={42} />
      <h2 className="heading text-2xl font-bold text-white">{title}</h2>
      <p className="mx-auto mt-3 max-w-md text-slate-400">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
