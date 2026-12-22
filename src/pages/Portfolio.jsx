import { useEffect, useMemo, useState } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { ICONS } from '../components/icons';
import Reveal from '../components/Reveal';
import WorkCard from '../components/WorkCard';

export default function Portfolio() {
  const { profile } = useContent();
  const [filter, setFilter] = useState('all');
  const [selected, setSelected] = useState(null);

  const categories = useMemo(
    () => ['all', ...new Set(profile.projects.map((p) => p.category))],
    [profile.projects]
  );
  const projects = profile.projects.filter((p) => filter === 'all' || p.category === filter);

  useEffect(() => {
    if (!selected) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected]);

  const SelectedIcon = selected ? ICONS[selected.icon] || ICONS.code : null;

  return (
    <>
      <div className="mb-8">
        <span className="mb-2 inline-flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-primary">
          <span className="h-0.5 w-[18px] rounded-sm bg-linear-to-r from-primary via-accent to-primary-2" />
          Projects
        </span>
        <h2 className="text-[30px] font-bold tracking-tight">Selected Work</h2>
        <p className="mt-1.5 max-w-[520px] text-[12.5px] text-muted">
          A collection of projects I have built with React, Django, Tailwind CSS and more.
        </p>
      </div>

      <div className="mb-5 flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`rounded-full border px-4 py-2 text-[11.5px] font-medium transition ${
              filter === cat
                ? 'border-ink bg-ink text-white'
                : 'border-line bg-surface text-muted hover:border-primary/40 hover:text-ink'
            }`}
          >
            {cat === 'all' ? 'All' : cat}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((project, i) => (
          <Reveal key={project.id ?? project.title} delay={i * 50} className="h-full">
            <WorkCard project={project} onClick={() => setSelected(project)} />
          </Reveal>
        ))}
      </div>

      {selected && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#2B1216]/60 p-5 backdrop-blur-sm"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-lg overflow-hidden rounded-3xl border border-line bg-surface shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className="work-thumb relative flex h-44 items-center justify-center overflow-hidden"
              style={{ '--ga': selected.from, '--gb': selected.to }}
            >
              <span className="absolute left-3 top-3 z-[2] rounded-full bg-white/95 px-2.5 py-1 text-[9.5px] font-semibold uppercase tracking-wider text-ink">
                {selected.category}
              </span>
              {selected.image ? (
                <img
                  src={selected.image}
                  alt={selected.title}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              ) : (
                SelectedIcon && (
                  <SelectedIcon size={52} strokeWidth={1.6} className="relative z-[1] text-white/95 drop-shadow-lg" />
                )
              )}
            </div>
            <div className="p-6">
              <div className="mb-2 flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-[18px] font-bold">{selected.title}</h3>
                  <p className="text-[11.5px] text-muted">{selected.stack}</p>
                </div>
                <button
                  onClick={() => setSelected(null)}
                  aria-label="Close"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-line bg-surface-2 text-muted transition hover:text-ink"
                >
                  <X size={16} />
                </button>
              </div>
              <p className="text-[12.5px] leading-[1.8] text-muted">{selected.description}</p>
              {selected.links?.length > 0 && (
                <div className="mt-5 flex flex-wrap gap-2 border-t border-line pt-5">
                  {selected.links.map((link, i) => (
                    <a
                      key={`${link.url}-${i}`}
                      href={link.url}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface-2 px-3.5 py-2 text-[11.5px] font-semibold text-ink transition hover:border-primary/40 hover:text-primary"
                    >
                      {link.label || link.url.replace(/^https?:\/\//, '').replace(/\/$/, '')}
                      <ExternalLink size={13} />
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
