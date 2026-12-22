import { Link } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { useContent } from '../context/ContentContext';
import TechMarquee from './TechMarquee';

export default function Footer() {
  const { profile } = useContent();
  return (
    <footer className="pb-9">
      <div className="opacity-90">
        <TechMarquee />
      </div>
      <div className="px-5 pt-6 text-center text-[11.5px] text-muted">
        © 2026 <b className="font-semibold text-ink">{profile.name}</b>. All rights reserved.
        <span className="mx-2 text-line">·</span>
        <Link
          to="/admin"
          className="inline-flex items-center gap-1 align-middle text-[11px] text-muted/70 transition hover:text-primary"
        >
          <Lock size={11} /> Admin
        </Link>
      </div>
    </footer>
  );
}
