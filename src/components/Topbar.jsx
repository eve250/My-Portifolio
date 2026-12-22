import { Link, NavLink } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import { NAV_LINKS } from '../nav';

export default function Topbar({ onMenu }) {
  const { profile } = useContent();
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-bg/80 backdrop-blur-xl">
      <div className="mx-auto flex h-[70px] max-w-[1080px] items-center gap-4 px-4 sm:px-6 lg:px-10">
        <button
          onClick={onMenu}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface text-ink lg:hidden"
          aria-label="Open menu"
        >
          <Menu size={19} />
        </button>

        <Link to="/" className="mr-auto flex items-center gap-2.5 text-[15px] font-bold tracking-wide">
          <span className="brand-grad flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px] text-[13px] font-extrabold text-white shadow-[0_6px_16px_rgba(222,100,73,.26)]">
            {profile.initials}
          </span>
          <span className="hidden sm:inline">
            {profile.name}
            <em className="not-italic text-primary">.</em>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `rounded-full px-3.5 py-2 text-[12.5px] font-medium transition ${
                  isActive
                    ? 'brand-grad text-white shadow-[0_6px_16px_rgba(222,100,73,.26)]'
                    : 'text-muted hover:bg-surface-2 hover:text-ink'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
