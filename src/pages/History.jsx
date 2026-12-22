import { Briefcase, Download, GraduationCap } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import Reveal from '../components/Reveal';

function Timeline({ title, icon: Icon, items, color }) {
  return (
    <div style={{ '--tc': color }}>
      <h4 className="mb-5 flex items-center gap-2.5 text-[13px] font-semibold">
        <Icon size={17} style={{ color }} />
        {title}
      </h4>
      <div className="timeline">
        {items.map((item) => (
          <div key={item.title} className="relative pb-5 last:pb-0">
            <span className="tl-dot" />
            <span className="tl-when mb-1.5 inline-block rounded-full px-2.5 py-0.5 text-[10px] font-semibold tracking-wide">
              {item.when}
            </span>
            <h5 className="text-[13.5px] font-semibold">{item.title}</h5>
            <span className="mb-1 block text-[11.5px] text-muted">{item.place}</span>
            <p className="text-[11.5px] leading-[1.7] text-muted">{item.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function History() {
  const { profile } = useContent();
  return (
    <>
      <div className="mb-9 flex flex-wrap items-end justify-between gap-5">
        <div>
          <span className="mb-2 inline-flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-primary">
            <span className="h-0.5 w-[18px] rounded-sm bg-linear-to-r from-primary via-accent to-primary-2" />
            Resume
          </span>
          <h2 className="text-[30px] font-bold tracking-tight">My History</h2>
          <p className="mt-1.5 max-w-[520px] text-[12.5px] text-muted">
            A short overview of my experience and education.
          </p>
        </div>
        <a
          href={profile.cvUrl}
          className="brand-grad inline-flex items-center gap-2 rounded-[14px] px-5 py-3 text-[12px] font-semibold text-white shadow-[0_10px_26px_rgba(222,100,73,.3)] transition hover:-translate-y-0.5"
        >
          <Download size={15} /> Download CV
        </a>
      </div>

      <div className="grid gap-9 md:grid-cols-2">
        <Reveal>
          <Timeline title="Experience" icon={Briefcase} items={profile.experience} color="#DE6449" />
        </Reveal>
        <Reveal delay={80}>
          <Timeline title="Education" icon={GraduationCap} items={profile.education} color="#EE9663" />
        </Reveal>
      </div>
    </>
  );
}
