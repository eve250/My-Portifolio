import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, ExternalLink, FolderKanban, GraduationCap, Layers, LogOut, UserRound } from 'lucide-react';
import { ICONS } from '../components/icons';
import ItemsManager from './ItemsManager';
import ProfileForm from './ProfileForm';

const ICON_OPTIONS = Object.keys(ICONS);

const PROJECT_FIELDS = [
  { key: 'title', label: 'Title', required: true },
  { key: 'category', label: 'Category', required: true, placeholder: 'Frontend / Full-Stack / Backend' },
  { key: 'stack', label: 'Stack', placeholder: 'React · Django' },
  { key: 'icon', label: 'Icon (used when there is no image)', type: 'select', options: ICON_OPTIONS, default: 'code' },
  { key: 'from', label: 'Gradient from', type: 'color', default: '#DE6449' },
  { key: 'to', label: 'Gradient to', type: 'color', default: '#EE9663' },
  { key: 'description', label: 'Description', type: 'textarea', rows: 3 },
  { key: 'links', label: 'Links (e.g. Live demo, GitHub repo)', type: 'links' },
  { key: 'image', label: 'Project image', type: 'image' },
  { key: 'order', label: 'Order (lower shows first)', type: 'number' },
];

const SERVICE_FIELDS = [
  { key: 'title', label: 'Title', required: true },
  { key: 'icon', label: 'Icon', type: 'select', options: ICON_OPTIONS, default: 'code' },
  { key: 'color', label: 'Accent colour', type: 'color', default: '#DE6449' },
  { key: 'text', label: 'Text', type: 'textarea', rows: 3 },
  { key: 'order', label: 'Order (lower shows first)', type: 'number' },
];

const TIMELINE_FIELDS = [
  { key: 'when', label: 'When', required: true, placeholder: '2026 — Present' },
  { key: 'title', label: 'Title', required: true },
  { key: 'place', label: 'Place', required: true, placeholder: 'Company / School' },
  { key: 'text', label: 'Description', type: 'textarea', rows: 3 },
  { key: 'order', label: 'Order (lower shows first)', type: 'number' },
];

const TABS = [
  { id: 'profile', label: 'Profile', icon: UserRound },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'services', label: 'Services', icon: Layers },
  { id: 'experience', label: 'Experience', icon: Briefcase },
  { id: 'education', label: 'Education', icon: GraduationCap },
];

export default function Dashboard({ user, onLogout }) {
  const [tab, setTab] = useState('profile');

  return (
    <div className="min-h-screen bg-bg pb-16">
      <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[920px] flex-wrap items-center gap-3 px-4 py-4 sm:px-6">
          <span className="brand-grad flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] text-[13px] font-extrabold text-white shadow-[0_6px_16px_rgba(222,100,73,.26)]">
            ZE
          </span>
          <div className="mr-auto">
            <h1 className="text-[15px] font-bold leading-tight tracking-tight">Admin panel</h1>
            <p className="text-[11px] text-muted">Signed in as {user.username}</p>
          </div>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 py-2 text-[11.5px] font-medium text-muted transition hover:border-primary/40 hover:text-ink"
          >
            <ExternalLink size={13} /> View site
          </Link>
          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 py-2 text-[11.5px] font-medium text-muted transition hover:border-[#FCA5A5] hover:text-[#B91C1C]"
          >
            <LogOut size={13} /> Log out
          </button>
        </div>

        <div className="mx-auto max-w-[920px] overflow-x-auto px-4 pb-3 sm:px-6">
          <div className="flex w-max gap-1.5">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-2 text-[12px] font-medium transition ${
                  tab === id
                    ? 'brand-grad text-white shadow-[0_6px_16px_rgba(222,100,73,.26)]'
                    : 'border border-line bg-surface text-muted hover:text-ink'
                }`}
              >
                <Icon size={14} /> {label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[920px] px-4 pt-7 sm:px-6">
        {tab === 'profile' && <ProfileForm />}
        {tab === 'projects' && (
          <ItemsManager
            resource="projects"
            singular="Project"
            fields={PROJECT_FIELDS}
            emptyText="No projects yet. Add your first project to show it on the site."
          />
        )}
        {tab === 'services' && (
          <ItemsManager resource="services" singular="Service" fields={SERVICE_FIELDS} />
        )}
        {tab === 'experience' && (
          <ItemsManager resource="experience" singular="Experience entry" fields={TIMELINE_FIELDS} />
        )}
        {tab === 'education' && (
          <ItemsManager resource="education" singular="Education entry" fields={TIMELINE_FIELDS} />
        )}
      </main>
    </div>
  );
}
