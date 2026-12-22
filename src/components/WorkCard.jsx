import { ArrowRight, Link2 } from 'lucide-react';
import { ICONS } from './icons';

export default function WorkCard({ project, onClick, featured = false }) {
  const Icon = ICONS[project.icon] || ICONS.code;
  return (
    <article
      onClick={onClick}
      className={`group flex h-full overflow-hidden rounded-[20px] border border-line bg-surface shadow-[0_4px_18px_rgba(43,20,16,.04)] transition hover:-translate-y-1.5 hover:shadow-[0_20px_44px_rgba(43,20,16,.13)] ${
        featured ? 'flex-col sm:flex-row' : 'flex-col'
      } ${onClick ? 'cursor-pointer' : ''}`}
    >
      <div
        className={`work-thumb relative flex items-center justify-center overflow-hidden ${
          featured ? 'h-[186px] sm:h-auto sm:w-[44%] sm:min-h-[200px]' : 'h-[168px]'
        }`}
        style={{ '--ga': project.from, '--gb': project.to }}
      >
        <span className="absolute left-3 top-3 z-[2] rounded-full bg-white/95 px-2.5 py-1 text-[9.5px] font-semibold uppercase tracking-wider text-ink">
          {project.category}
        </span>
        {project.links?.length > 0 && (
          <span
            title={`${project.links.length} link${project.links.length > 1 ? 's' : ''}`}
            className="absolute right-3 top-3 z-[2] inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[9.5px] font-semibold text-ink"
          >
            <Link2 size={11} /> {project.links.length}
          </span>
        )}
        {project.image ? (
          <img
            src={project.image}
            alt={project.title}
            loading="lazy"
            className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <span className="relative z-[1] text-white/95 drop-shadow-[0_8px_18px_rgba(0,0,0,.25)] transition duration-300 group-hover:-rotate-6 group-hover:scale-110">
            <Icon size={44} strokeWidth={1.6} />
          </span>
        )}
      </div>
      {featured ? (
        <div className="flex flex-1 flex-col justify-center gap-2.5 px-6 py-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h5 className="text-[17px] font-bold tracking-tight">{project.title}</h5>
              <p className="text-[11.5px] text-muted">{project.stack}</p>
            </div>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] bg-surface-2 text-primary transition group-hover:-rotate-45 group-hover:bg-primary group-hover:text-white">
              <ArrowRight size={15} />
            </span>
          </div>
          {project.description && (
            <p className="max-w-[380px] text-[12.5px] leading-[1.65] text-muted">{project.description}</p>
          )}
        </div>
      ) : (
        <div className="flex items-center justify-between gap-2.5 px-[18px] pb-[18px] pt-4">
          <div>
            <h5 className="text-[13.5px] font-semibold">{project.title}</h5>
            <p className="text-[11px] text-muted">{project.stack}</p>
          </div>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-surface-2 text-primary transition group-hover:-rotate-45 group-hover:bg-primary group-hover:text-white">
            <ArrowRight size={14} />
          </span>
        </div>
      )}
    </article>
  );
}
