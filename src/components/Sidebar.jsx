import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Check, Download, Mail, X } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { NAV_LINKS } from '../nav';
import LocalTime from './LocalTime';
import WhatsappIcon from './WhatsappIcon';

// Brand marks drawn as inline SVG (no raster assets).
function GithubMark(props) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16" aria-hidden="true" {...props}>
      <path d="M12 .5C5.73.5.5 5.73.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.55v-1.94c-3.2.7-3.88-1.54-3.88-1.54-.53-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11 11 0 0 1 5.79 0c2.2-1.49 3.17-1.18 3.17-1.18.64 1.59.24 2.76.12 3.05.74.81 1.19 1.84 1.19 3.1 0 4.43-2.7 5.4-5.26 5.69.41.36.78 1.06.78 2.14v3.17c0 .3.21.66.8.55A11.5 11.5 0 0 0 23.5 12C23.5 5.73 18.27.5 12 .5Z" />
    </svg>
  );
}

function LinkedinMark(props) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16" aria-hidden="true" {...props}>
      <path d="M4.98 3.5A2.5 2.5 0 1 0 5 8.5a2.5 2.5 0 0 0-.02-5ZM3 9.75h4v10.75H3V9.75Zm6.5 0h3.83v1.47h.05c.53-.95 1.84-1.95 3.79-1.95 4.05 0 4.8 2.5 4.8 5.76v6.47h-4v-5.74c0-1.37-.03-3.13-1.95-3.13-1.95 0-2.25 1.48-2.25 3.02v5.85h-4V9.75Z" />
    </svg>
  );
}

function TwitterMark(props) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" width="16" height="16" aria-hidden="true" {...props}>
      <path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.22-6.82-5.96 6.82H1.66l7.73-8.84L1.23 2.25H8l4.71 6.23 5.53-6.23Zm-1.16 17.52h1.83L7.01 4.13H5.05l12.03 15.64Z" />
    </svg>
  );
}

const SOCIAL_ICONS = {
  github: GithubMark,
  linkedin: LinkedinMark,
  twitter: TwitterMark,
  mail: Mail,
  whatsapp: WhatsappIcon,
};
const RING_COLORS = ['var(--color-primary)', 'var(--color-accent)', 'var(--color-primary-2)'];

function Ring({ label, level, color }) {
  const C = 2 * Math.PI * 24;
  return (
    <div className="flex-1 text-center">
      <div className="relative mx-auto mb-1.5 h-14 w-14">
        <svg viewBox="0 0 56 56" className="h-14 w-14 -rotate-90">
          <circle cx="28" cy="28" r="24" fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="5" />
          <circle
            cx="28"
            cy="28"
            r="24"
            fill="none"
            stroke={color}
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={C}
            strokeDashoffset={C * (1 - level / 100)}
          />
        </svg>
        <b className="absolute inset-0 flex items-center justify-center text-[11px] font-semibold text-white">
          {level}%
        </b>
      </div>
      <h6 className="text-[11px] font-medium text-white/70">{label}</h6>
    </div>
  );
}

function Avatar({ profile }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="relative mx-auto mb-3.5 h-[104px] w-[104px]">
      <div
        className="h-full w-full rounded-full p-[3px]"
        style={{
          background:
            'conic-gradient(from 200deg, var(--color-primary), var(--color-accent), var(--color-primary-2), var(--color-primary-soft), var(--color-primary))',
        }}
      >
        <div
          className="flex h-full w-full items-center justify-center overflow-hidden rounded-full text-[30px] font-extrabold tracking-wide"
          style={{ background: 'linear-gradient(160deg, var(--color-sidebar-1), var(--color-sidebar-2))' }}
        >
          {profile.avatar && !failed ? (
            <img
              src={profile.avatar}
              alt={profile.name}
              className="h-full w-full object-cover"
              style={{ objectPosition: '50% 0%', transform: 'scale(1.9)', transformOrigin: '50% 41%' }}
              onError={() => setFailed(true)}
            />
          ) : (
            profile.initials
          )}
        </div>
      </div>
      {profile.available && (
        <span
          className="absolute bottom-1.5 right-1.5 h-[15px] w-[15px] rounded-full border-[3px] border-sidebar-1 bg-[#2EE59D]"
          title="Available for freelance hire"
        />
      )}
    </div>
  );
}

export default function Sidebar({ open, onClose }) {
  const { profile } = useContent();
  return (
    <>
      <aside
        className={`sidebar-grad sidebar-scroll fixed left-0 top-0 z-50 h-screen w-[300px] shrink-0 overflow-y-auto px-6 pb-8 pt-9 text-white shadow-[8px_0_40px_rgba(10,8,25,.18)] transition-transform duration-300 lg:sticky lg:z-40 lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-[105%]'
        }`}
      >
        <div className="mb-4 flex items-center justify-between lg:hidden">
          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/45">Menu</span>
          <button
            onClick={onClose}
            aria-label="Close menu"
            className="rounded-lg p-2 text-white/70 transition hover:bg-white/10 hover:text-white"
          >
            <X size={18} />
          </button>
        </div>

        {/* Mobile navigation */}
        <nav className="mb-5 flex flex-col gap-1 border-b border-white/10 pb-5 lg:hidden">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              onClick={onClose}
              className={({ isActive }) =>
                `rounded-xl px-3.5 py-2.5 text-[12.5px] font-medium tracking-wide transition ${
                  isActive ? 'brand-grad text-white' : 'text-white/70 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <Avatar profile={profile} />

        {profile.available && (
          <div className="mx-auto mb-3.5 flex w-max items-center gap-1.5 rounded-full border border-white/10 bg-white/10 px-3 py-1 text-[10.5px] font-medium tracking-wide text-white/85">
            <span className="h-1.5 w-1.5 rounded-full bg-[#2EE59D]" />
            Available for freelance hire
          </div>
        )}

        <h1 className="text-center text-[20px] font-bold leading-snug tracking-wide">{profile.name}</h1>
        <div className="mb-3 mt-1 text-center">
          {profile.roles.map((role) => (
            <p key={role} className="text-[12.5px] font-medium leading-[1.7] text-primary-soft">
              {role}
            </p>
          ))}
        </div>

        <div className="mb-4 flex justify-center">
          <LocalTime />
        </div>

        <div className="mb-5 flex justify-center gap-2.5">
          {profile.socials.map((social) => {
            const Icon = SOCIAL_ICONS[social.icon] || Mail;
            return (
              <a
                key={social.name}
                href={social.url}
                target={social.url.startsWith('http') ? '_blank' : undefined}
                rel="noreferrer"
                aria-label={social.name}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/10 text-white/85 transition hover:-translate-y-0.5 hover:border-transparent hover:bg-primary hover:text-white"
              >
                <Icon size={16} />
              </a>
            );
          })}
        </div>

        <ul className="mb-5 space-y-2 text-[12.5px] text-white/85">
          <li className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary-soft" />
            <span className="text-white/50">Residence:</span> {profile.residence}
          </li>
          <li className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary-soft" />
            <span className="text-white/50">City:</span> {profile.city}
          </li>
          <li className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-primary-soft" />
            <span className="text-white/50">Age:</span> {profile.age}
          </li>
        </ul>

        <div className="mb-5 border-t border-white/10 pt-5">
          <h4 className="mb-3.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/45">Languages</h4>
          <div className="flex justify-between gap-2">
            {profile.languages.map((lang, i) => (
              <Ring
                key={lang.name}
                label={lang.name}
                level={lang.level}
                color={RING_COLORS[i % RING_COLORS.length]}
              />
            ))}
          </div>
        </div>

        <div className="border-t border-white/10 pt-5">
          <h4 className="mb-3.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/45">Skills</h4>
          {profile.skills.map((skill, i) => (
            <div key={skill.name} className="mb-3">
              <div className="mb-1.5 flex justify-between text-[11.5px] font-medium text-white/85">
                <span>{skill.name}</span>
                <em className="not-italic text-white/45">{skill.level}%</em>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                <i
                  className="block h-full rounded-full"
                  style={{
                    width: `${skill.level}%`,
                    background: 'linear-gradient(90deg, var(--color-primary), var(--color-accent) 52%, var(--color-primary-2))',
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="mb-5 mt-4 border-t border-white/10 pt-5">
          <h4 className="mb-3.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/45">Tools I use</h4>
          <ul className="space-y-2.5 text-[12px] text-white/85">
            {profile.tools.map((tool) => (
              <li key={tool} className="flex items-center gap-2.5">
                <Check size={14} className="shrink-0 text-primary-soft" strokeWidth={3} />
                {tool}
              </li>
            ))}
          </ul>
        </div>

        <a
          href={profile.cvUrl}
          className="brand-grad flex w-full items-center justify-center gap-2.5 rounded-[14px] px-4 py-3 text-[12.5px] font-semibold tracking-wide text-white shadow-[0_10px_26px_rgba(222,100,73,.3)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(222,100,73,.4)]"
        >
          <Download size={15} />
          Download CV
        </a>
      </aside>

      {open && <div className="fixed inset-0 z-40 bg-[#2B1216]/45 lg:hidden" onClick={onClose} />}
    </>
  );
}
