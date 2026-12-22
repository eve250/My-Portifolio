import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Mail, Star, Terminal as TerminalIcon } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { ICONS } from '../components/icons';
import Reveal from '../components/Reveal';
import SectionHead from '../components/SectionHead';
import WorkCard from '../components/WorkCard';
import HeroVisual from '../components/HeroVisual';
import Terminal from '../components/Terminal';

function TypingCode({ phrases }) {
  const [text, setText] = useState('');
  const [index, setIndex] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const word = phrases[index % phrases.length];
    let delay = deleting ? 40 : 75;
    if (!deleting && text === word) delay = 1600;
    else if (deleting && text === '') delay = 350;

    const timer = setTimeout(() => {
      if (!deleting && text === word) {
        setDeleting(true);
        return;
      }
      if (deleting && text === '') {
        setDeleting(false);
        setIndex((i) => (i + 1) % phrases.length);
        return;
      }
      setText(word.slice(0, text.length + (deleting ? -1 : 1)));
    }, delay);
    return () => clearTimeout(timer);
  }, [text, deleting, index, phrases]);

  return (
    <>
      {text}
      <span className="animate-blink ml-[3px] inline-block h-[17px] w-[2px] translate-y-[3px] bg-accent" />
    </>
  );
}

export default function Home() {
  const { profile } = useContent();
  const shown = profile.projects.slice(0, 3);
  const heroGlow = useRef(null);

  function onHeroMove(e) {
    const glow = heroGlow.current;
    if (!glow) return;
    const rect = e.currentTarget.getBoundingClientRect();
    glow.style.setProperty('--x', `${((e.clientX - rect.left) / rect.width) * 100}%`);
    glow.style.setProperty('--y', `${((e.clientY - rect.top) / rect.height) * 100}%`);
    glow.style.opacity = '1';
  }

  function onHeroLeave() {
    if (heroGlow.current) heroGlow.current.style.opacity = '0';
  }

  function trackPointer(e) {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${((e.clientX - rect.left) / rect.width) * 100}%`);
    el.style.setProperty('--my', `${((e.clientY - rect.top) / rect.height) * 100}%`);
  }

  return (
    <>
      {/* HERO */}
      <section
        onMouseMove={onHeroMove}
        onMouseLeave={onHeroLeave}
        className="hero-grad relative mb-8 overflow-hidden rounded-[26px] px-6 pb-11 pt-12 text-white shadow-[0_24px_60px_rgba(92,36,56,.24)] sm:px-10 sm:pb-12 sm:pt-14 lg:px-14"
      >
        <div
          className="pointer-events-none absolute -right-24 -top-32 h-[340px] w-[340px] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(124,53,80,.45), transparent 70%)', filter: 'blur(10px)' }}
        />
        <div
          className="pointer-events-none absolute -bottom-36 -left-28 h-[300px] w-[300px] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(222,100,73,.28), transparent 70%)', filter: 'blur(10px)' }}
        />
        <div
          className="pointer-events-none absolute -bottom-28 right-8 h-[260px] w-[260px] rounded-full"
          style={{ background: 'radial-gradient(circle, rgba(238,150,99,.26), transparent 70%)', filter: 'blur(10px)' }}
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-50"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.06) 1px, transparent 1px)',
            backgroundSize: '44px 44px',
            WebkitMaskImage: 'radial-gradient(ellipse at 30% 40%, black, transparent 75%)',
            maskImage: 'radial-gradient(ellipse at 30% 40%, black, transparent 75%)',
          }}
        />
        <div ref={heroGlow} className="hero-spotlight pointer-events-none absolute inset-0 opacity-0" />

        <div className="relative z-10 grid items-center gap-7 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <span className="mb-[18px] inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-white/90">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              {profile.hero.eyebrow}
            </span>

            <div className="mb-7 inline-flex max-w-full flex-wrap items-center rounded-2xl border border-white/10 bg-black/30 px-5 py-4 font-mono text-[clamp(14px,1.3vw,18px)] font-semibold text-white shadow-[0_14px_34px_rgba(0,0,0,.18)]">
              <span className="text-[#F2C0AF]">&lt;code&gt;</span>
              <span className="whitespace-pre"> I build </span>
              <TypingCode phrases={profile.hero.phrases} />
              <span className="whitespace-pre"> </span>
              <span className="text-[#F2C0AF]">&lt;/code&gt;</span>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/portfolio"
                className="inline-flex items-center gap-2 rounded-[14px] bg-white px-6 py-3.5 text-[13px] font-semibold text-ink shadow-[0_12px_28px_rgba(0,0,0,.22)] transition hover:-translate-y-0.5"
              >
                Explore my work <ArrowRight size={15} />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-[14px] border border-white/20 bg-white/10 px-6 py-3.5 text-[13px] font-semibold text-white transition hover:-translate-y-0.5 hover:bg-white/20"
              >
                Contact me <Mail size={15} />
              </Link>
            </div>
          </div>

          <HeroVisual />
        </div>
      </section>

      {/* FEATURED WORK */}
      <section className="mb-16">
        <Reveal>
          <SectionHead
            eyebrow="Projects"
            title="Selected Work"
            subtitle="A few projects that show what I can do."
            action={
              <Link
                to="/portfolio"
                className="group inline-flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2 text-[11.5px] font-semibold text-ink shadow-[0_4px_14px_rgba(43,20,16,.04)] transition hover:border-primary/40 hover:text-primary"
              >
                View all projects
                <ArrowRight size={13} className="transition group-hover:translate-x-0.5" />
              </Link>
            }
          />
        </Reveal>
        <div
          className={`grid gap-4 ${
            shown.length >= 3 ? 'sm:grid-cols-2 lg:grid-cols-3' : shown.length === 2 ? 'sm:grid-cols-2' : ''
          }`}
        >
          {shown.map((project, i) => (
            <Reveal key={project.title} delay={i * 80} className="h-full">
              <Link to="/portfolio" className="block h-full" aria-label={`View ${project.title}`}>
                <WorkCard project={project} featured={shown.length === 1} />
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* SERVICES */}
      <section className="mb-16">
        <Reveal>
          <SectionHead
            eyebrow="What I do"
            title="My Services"
            subtitle="Things I can help you build and improve."
          />
        </Reveal>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {profile.services.map((service, i) => {
            const Icon = ICONS[service.icon] || ICONS.code;
            return (
              <Reveal key={service.title} delay={i * 60} className="h-full">
                <article
                  onMouseMove={trackPointer}
                  className="service-card group relative h-full overflow-hidden rounded-[20px] border border-line bg-surface p-6 shadow-[0_4px_18px_rgba(43,20,16,.04)]"
                  style={{ '--tile': service.color }}
                >
                  <div className="tile-icon mb-[18px] flex h-[52px] w-[52px] items-center justify-center rounded-2xl">
                    <Icon size={24} />
                  </div>
                  <h5 className="mb-1.5 text-[15px] font-semibold">{service.title}</h5>
                  <p className="mb-4 text-[12px] leading-[1.75] text-muted">{service.text}</p>
                  <Link
                    to="/contact"
                    className="service-link inline-flex items-center gap-1.5 text-[11.5px] font-semibold"
                  >
                    Order now <ArrowRight size={13} className="transition group-hover:translate-x-1" />
                  </Link>
                </article>
              </Reveal>
            );
          })}
        </div>
      </section>

      {/* SPICES — recommendation nudge + terminal */}
      <section className="mb-16">
        <div className="grid items-stretch gap-4 lg:grid-cols-[0.82fr_1.18fr]">
          <Reveal delay={80} className="h-full">
            <div
              className="relative flex h-full flex-col justify-center overflow-hidden rounded-[22px] border border-line p-7 shadow-[0_12px_34px_rgba(43,20,16,.06)] sm:p-8"
              style={{ background: 'linear-gradient(135deg, #fff 0%, #FDECE3 100%)' }}
            >
              <div className="relative z-10">
                <span className="mb-2 inline-flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-primary">
                  <span className="h-0.5 w-[18px] rounded-sm bg-linear-to-r from-primary via-accent to-primary-2" />
                  Recommendations
                </span>
                <h3 className="mb-1.5 text-[clamp(18px,1.9vw,23px)] font-bold tracking-tight">
                  Worked with me? Share your experience.
                </h3>
                <p className="text-[12.5px] leading-[1.8] text-muted">
                  Your feedback helps me improve and lets future clients know what to expect.
                </p>
              </div>
              <a
                href={profile.reviewUrl}
                target={profile.reviewUrl.startsWith('http') ? '_blank' : undefined}
                rel={profile.reviewUrl.startsWith('http') ? 'noreferrer' : undefined}
                className="brand-grad relative z-10 mt-6 inline-flex items-center gap-2 self-start rounded-[14px] px-5 py-3 text-[12.5px] font-semibold text-white shadow-[0_12px_28px_rgba(222,100,73,.32)] transition hover:-translate-y-0.5"
              >
                <Star size={14} fill="currentColor" /> Give a review
              </a>
            </div>
          </Reveal>

          <Reveal className="h-full">
            <div className="flex h-full flex-col">
              <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] bg-[#1A0A0E] text-accent shadow-[0_6px_16px_rgba(43,14,18,.22)]">
                    <TerminalIcon size={15} />
                  </span>
                  <div>
                    <h3 className="text-[15px] font-bold tracking-tight">Open my terminal</h3>
                    <p className="text-[11px] text-muted">Not a fan of pages? Ask me anything here.</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-primary">
                  <span className="h-0.5 w-[18px] rounded-sm bg-linear-to-r from-primary via-accent to-primary-2" />
                  Interactive
                </span>
              </div>
              <Terminal />
            </div>
          </Reveal>
        </div>
      </section>

      {/* CTA */}
      <section>
        <Reveal>
          <div className="hero-grad relative flex flex-wrap items-center justify-between gap-7 overflow-hidden rounded-[26px] p-8 text-white shadow-[0_24px_60px_rgba(92,36,56,.22)] sm:p-12">
            <div
              className="pointer-events-none absolute -right-20 -top-28 h-[300px] w-[300px] rounded-full"
              style={{ background: 'radial-gradient(circle, rgba(124,53,80,.45), transparent 70%)' }}
            />
            <div className="relative z-10">
              <h3 className="mb-1.5 text-[clamp(22px,2.6vw,30px)] font-bold tracking-tight">
                Have a project in mind?
              </h3>
              <p className="text-[12.5px] text-white/80">Let's talk about how I can help bring it to life.</p>
            </div>
            <Link
              to="/contact"
              className="relative z-10 inline-flex items-center gap-2 rounded-[14px] bg-white px-6 py-3.5 text-[13px] font-semibold text-ink shadow-[0_12px_28px_rgba(0,0,0,.22)] transition hover:-translate-y-0.5"
            >
              Get in touch <ArrowRight size={15} />
            </Link>
          </div>
        </Reveal>
      </section>
    </>
  );
}
