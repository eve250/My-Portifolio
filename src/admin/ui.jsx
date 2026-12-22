// Shared style tokens for the admin screens.
// FIELD has no width utility on purpose: combining `w-full` with another width class
// (e.g. w-[86px]) is order-dependent in the generated CSS, so `w-full` would win.
export const FIELD =
  'rounded-xl border border-line bg-bg px-3.5 py-2.5 text-[12.5px] text-ink outline-none transition placeholder:text-muted/60 focus:border-primary focus:ring-2 focus:ring-primary/20';

export const INPUT = `${FIELD} w-full`;

export const LABEL =
  'mb-1.5 block text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted';

export const BTN_PRIMARY =
  'brand-grad inline-flex items-center justify-center gap-2 rounded-[12px] px-4 py-2.5 text-[12px] font-semibold text-white shadow-[0_8px_20px_rgba(222,100,73,.28)] transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60';

export const BTN_GHOST =
  'inline-flex items-center justify-center gap-2 rounded-[12px] border border-line bg-surface px-4 py-2.5 text-[12px] font-semibold text-ink transition hover:border-primary/40 disabled:opacity-60';

export const BTN_ICON =
  'flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-line bg-surface text-muted transition hover:border-primary/40 hover:text-primary disabled:opacity-50';

export const CARD =
  'rounded-3xl border border-line bg-surface p-6 shadow-[0_12px_34px_rgba(43,20,16,.06)] sm:p-8';

export function Notice({ kind = 'error', children }) {
  if (!children) return null;
  const tone =
    kind === 'error'
      ? 'border-[#FCA5A5] bg-[#FEF2F2] text-[#B91C1C]'
      : 'border-[#86EFAC] bg-[#F0FDF4] text-[#15803D]';
  return (
    <p role="status" className={`rounded-xl border px-3.5 py-2.5 text-[11.5px] leading-relaxed ${tone}`}>
      {children}
    </p>
  );
}
