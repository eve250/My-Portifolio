export default function SectionHead({ eyebrow, title, subtitle, action }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <span className="mb-2 inline-flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-primary">
          <span className="h-0.5 w-[18px] rounded-sm bg-linear-to-r from-primary via-accent to-primary-2" />
          {eyebrow}
        </span>
        <h3 className="text-[26px] font-bold tracking-tight">{title}</h3>
        {subtitle && <p className="mt-1.5 max-w-[520px] text-[12.5px] text-muted">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
