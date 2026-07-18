// Reusable BenefitRow Component
export function BenefitRow({ icon, title, description }: { icon: string; title: string; description: string }) {
  return (
    <div className="flex gap-4">
      <div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-container/10">
        <span className="material-symbols-outlined text-2xl text-primary-container">
          {icon}
        </span>
      </div>
      <div>
        <h3 className="font-semibold text-on-surface">{title}</h3>
        <p className="text-sm text-secondary mt-1">{description}</p>
      </div>
    </div>
  );
}

// Field Component (assumed)
export function Field({ id, label, type, placeholder }: { id: string; label: string; type: string; placeholder: string }) {
  return (
    <div className="space-y-2">
      <label htmlFor={id} className="px-1 text-xs font-bold uppercase tracking-widest text-on-secondary-container">
        {label}
      </label>
      <input
        id={id}
        type={type}
        placeholder={placeholder}
        className="input-focus-ring w-full rounded-xl border border-white/10 bg-surface-container-lowest px-4 py-3 text-on-surface transition-all duration-300 placeholder:text-on-secondary-container/40"
      />
    </div>
  );
}
