import { useEffect, useRef, useState } from 'react';
import { Loader2, Plus, Save, Trash2, Upload } from 'lucide-react';
import { getProfile, updateProfile } from '../lib/api';
import { useContent } from '../context/ContentContext';
import { BTN_ICON, BTN_PRIMARY, CARD, FIELD, INPUT, LABEL, Notice } from './ui.jsx';

const SOCIAL_ICON_OPTIONS = ['github', 'linkedin', 'twitter', 'mail', 'whatsapp'];

const EMPTY = {
  name: '',
  initials: '',
  roles: '',
  available: true,
  age: '',
  city: '',
  residence: '',
  languages: [],
  skills: [],
  tools: '',
  socials: [],
  cvUrl: '',
  email: '',
  phone: '',
  whatsapp: '',
  heroEyebrow: '',
  heroPhrases: '',
  reviewUrl: '',
  brands: '',
  avatarUrl: '',
};

function fromApi(p) {
  return {
    name: p.name || '',
    initials: p.initials || '',
    roles: (p.roles || []).join('\n'),
    available: Boolean(p.available),
    age: p.age ?? '',
    city: p.city || '',
    residence: p.residence || '',
    languages: (p.languages || []).map((l) => ({ name: l.name || '', level: Number(l.level) || 0 })),
    skills: (p.skills || []).map((s) => ({ name: s.name || '', level: Number(s.level) || 0 })),
    tools: (p.tools || []).join('\n'),
    socials: (p.socials || []).map((s) => ({ name: s.name || '', icon: s.icon || 'mail', url: s.url || '' })),
    cvUrl: p.cvUrl || '',
    email: p.email || '',
    phone: p.phone || '',
    whatsapp: p.whatsapp || '',
    heroEyebrow: p.heroEyebrow || '',
    heroPhrases: (p.heroPhrases || []).join('\n'),
    reviewUrl: p.reviewUrl || '',
    brands: (p.brands || []).join('\n'),
    avatarUrl: p.avatar || '',
  };
}

const linesToArray = (text) =>
  text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

function Section({ title, children }) {
  return (
    <div className="border-t border-line pt-6 first:border-t-0 first:pt-0">
      <h3 className="mb-4 text-[13px] font-bold tracking-wide">{title}</h3>
      {children}
    </div>
  );
}

function LevelList({ label, items, onChange }) {
  const update = (i, key, value) =>
    onChange(items.map((item, idx) => (idx === i ? { ...item, [key]: value } : item)));

  return (
    <div>
      <span className={LABEL}>{label}</span>
      <div className="space-y-2">
        {items.map((item, i) => (
          <div key={i} className="flex items-center gap-2">
            <input
              className={`${FIELD} min-w-0 flex-1`}
              value={item.name}
              placeholder="Name"
              aria-label={`${label} name ${i + 1}`}
              onChange={(e) => update(i, 'name', e.target.value)}
            />
            <input
              type="number"
              min="0"
              max="100"
              className={`${FIELD} w-[78px] shrink-0 text-center`}
              value={item.level}
              aria-label={`${label} level ${i + 1}`}
              onChange={(e) => update(i, 'level', Number(e.target.value))}
            />
            <button
              type="button"
              aria-label={`Remove ${item.name || 'item'} ${i + 1}`}
              title="Remove"
              className={BTN_ICON}
              onClick={() => onChange(items.filter((_, idx) => idx !== i))}
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => onChange([...items, { name: '', level: 80 }])}
        className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-[11px] font-semibold text-muted transition hover:border-primary/40 hover:text-primary"
      >
        <Plus size={13} /> Add {label.toLowerCase()} item
      </button>
    </div>
  );
}

function SocialsList({ items, onChange }) {
  const update = (i, key, value) =>
    onChange(items.map((item, idx) => (idx === i ? { ...item, [key]: value } : item)));

  return (
    <div>
      <span className={LABEL}>Social links</span>
      <div className="space-y-2">
        {items.map((item, i) => (
          <div key={i} className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
            <input
              className={`${FIELD} w-full shrink-0 sm:w-[120px]`}
              value={item.name}
              placeholder="Name"
              aria-label={`Social name ${i + 1}`}
              onChange={(e) => update(i, 'name', e.target.value)}
            />
            <select
              className={`${FIELD} w-full shrink-0 sm:w-[110px]`}
              value={item.icon}
              aria-label={`Social icon ${i + 1}`}
              onChange={(e) => update(i, 'icon', e.target.value)}
            >
              {SOCIAL_ICON_OPTIONS.map((icon) => (
                <option key={icon} value={icon}>
                  {icon}
                </option>
              ))}
            </select>
            <input
              className={`${FIELD} min-w-0 flex-1`}
              value={item.url}
              placeholder="https://… or mailto:…"
              aria-label={`Social url ${i + 1}`}
              onChange={(e) => update(i, 'url', e.target.value)}
            />
            <button
              type="button"
              aria-label={`Remove ${item.name || 'social link'} ${i + 1}`}
              title="Remove"
              className={BTN_ICON}
              onClick={() => onChange(items.filter((_, idx) => idx !== i))}
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => onChange([...items, { name: '', icon: 'twitter', url: '' }])}
        className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-[11px] font-semibold text-muted transition hover:border-primary/40 hover:text-primary"
      >
        <Plus size={13} /> Add social link
      </button>
    </div>
  );
}

export default function ProfileForm() {
  const { refresh } = useContent();
  const [form, setForm] = useState(null);
  const [avatarFile, setAvatarFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState('');
  const fileRef = useRef(null);

  const [objectUrl, setObjectUrl] = useState('');

  useEffect(() => {
    if (!avatarFile) {
      setObjectUrl('');
      return undefined;
    }
    const url = URL.createObjectURL(avatarFile);
    setObjectUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [avatarFile]);

  const preview = objectUrl || form?.avatarUrl || '';

  useEffect(() => {
    let alive = true;
    getProfile()
      .then((p) => {
        if (alive) setForm(fromApi(p));
      })
      .catch((err) => {
        if (alive) setError(err.message || 'Could not load your profile.');
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  const set = (key) => (e) => {
    const value = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setForm((f) => ({ ...f, [key]: value }));
  };

  async function onSubmit(e) {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    setError('');
    setSaved('');
    try {
      const payload = {
        name: form.name.trim(),
        initials: form.initials.trim(),
        roles: linesToArray(form.roles),
        available: form.available,
        age: Number(form.age) || 0,
        city: form.city.trim(),
        residence: form.residence.trim(),
        languages: form.languages
          .filter((l) => l.name.trim())
          .map((l) => ({ name: l.name.trim(), level: Math.max(0, Math.min(100, Number(l.level) || 0)) })),
        skills: form.skills
          .filter((s) => s.name.trim())
          .map((s) => ({ name: s.name.trim(), level: Math.max(0, Math.min(100, Number(s.level) || 0)) })),
        tools: linesToArray(form.tools),
        socials: form.socials
          .filter((s) => s.name.trim())
          .map((s) => ({ name: s.name.trim(), icon: s.icon, url: s.url.trim() || '#' })),
        cvUrl: form.cvUrl.trim(),
        email: form.email.trim(),
        whatsapp: form.whatsapp.trim(),
        phone: form.phone.trim(),
        heroEyebrow: form.heroEyebrow.trim(),
        heroPhrases: linesToArray(form.heroPhrases),
        reviewUrl: form.reviewUrl.trim(),
        brands: linesToArray(form.brands),
      };
      if (avatarFile) payload.avatar = avatarFile;

      const updated = await updateProfile(payload);
      setForm((f) => ({ ...f, avatarUrl: updated.avatar || '' }));
      setAvatarFile(null);
      if (fileRef.current) fileRef.current.value = '';
      await refresh();
      setSaved('Profile saved. The public site now shows your changes.');
    } catch (err) {
      setError(err.message || 'Could not save the profile.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className={`${CARD} flex items-center gap-2.5 text-[12px] text-muted`}>
        <Loader2 size={15} className="animate-spin" /> Loading your profile…
      </div>
    );
  }

  if (!form) {
    return (
      <div className={CARD}>
        <Notice>{error || 'Could not load your profile.'}</Notice>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className={`${CARD} space-y-6`}>
      <Section title="Profile photo">
        <div className="flex flex-wrap items-center gap-5">
          <div className="flex h-[92px] w-[92px] shrink-0 items-center justify-center overflow-hidden rounded-full border border-line bg-bg text-[22px] font-extrabold text-muted">
            {preview ? (
              <img
                src={preview}
                alt="Current profile"
                className="h-full w-full object-cover"
                style={{ objectPosition: '50% 0%', transform: 'scale(1.9)', transformOrigin: '50% 41%' }}
              />
            ) : (
              form.initials || 'ZE'
            )}
          </div>
          <div className="min-w-0">
            <label className={BTN_PRIMARY + ' cursor-pointer'}>
              <Upload size={14} /> Choose new photo
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => setAvatarFile(e.target.files?.[0] || null)}
              />
            </label>
            <p className="mt-2 text-[11px] leading-relaxed text-muted">
              JPG or PNG. {avatarFile ? `Selected: ${avatarFile.name}` : 'Leave empty to keep the current photo.'}
            </p>
          </div>
        </div>
      </Section>

      <Section title="Basics">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block sm:col-span-2">
            <span className={LABEL}>Full name</span>
            <input className={INPUT} value={form.name} onChange={set('name')} required />
          </label>
          <label className="block">
            <span className={LABEL}>Initials (logo)</span>
            <input className={INPUT} value={form.initials} onChange={set('initials')} maxLength={4} />
          </label>
          <label className="block">
            <span className={LABEL}>Age</span>
            <input type="number" min="0" className={INPUT} value={form.age} onChange={set('age')} />
          </label>
          <label className="block">
            <span className={LABEL}>City</span>
            <input className={INPUT} value={form.city} onChange={set('city')} />
          </label>
          <label className="block">
            <span className={LABEL}>Residence / country</span>
            <input className={INPUT} value={form.residence} onChange={set('residence')} />
          </label>
          <label className="block">
            <span className={LABEL}>Email</span>
            <input type="email" className={INPUT} value={form.email} onChange={set('email')} />
          </label>
          <label className="block">
            <span className={LABEL}>Phone</span>
            <input className={INPUT} value={form.phone} onChange={set('phone')} />
          </label>
          <label className="block">
            <span className={LABEL}>WhatsApp number</span>
            <input
              className={INPUT}
              value={form.whatsapp}
              onChange={set('whatsapp')}
              placeholder="0709600953 or +256 709 600 953"
            />
          </label>
          <label className="block sm:col-span-2">
            <span className={LABEL}>Roles (one per line)</span>
            <textarea rows={2} className={INPUT} value={form.roles} onChange={set('roles')} />
          </label>
          <label className="flex items-center gap-2.5 sm:col-span-2">
            <input
              type="checkbox"
              checked={form.available}
              onChange={set('available')}
              className="h-4 w-4 accent-[#DE6449]"
            />
            <span className="text-[12.5px] font-medium">Available for freelance hire</span>
          </label>
        </div>
      </Section>

      <Section title="Hero & links">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className={LABEL}>Hero eyebrow</span>
            <input className={INPUT} value={form.heroEyebrow} onChange={set('heroEyebrow')} />
          </label>
          <label className="block">
            <span className={LABEL}>CV link</span>
            <input className={INPUT} value={form.cvUrl} onChange={set('cvUrl')} placeholder="/cv.pdf or a URL" />
          </label>
          <label className="block sm:col-span-2">
            <span className={LABEL}>Hero phrases — “I build …” (one per line)</span>
            <textarea rows={4} className={INPUT} value={form.heroPhrases} onChange={set('heroPhrases')} />
          </label>
          <label className="block sm:col-span-2">
            <span className={LABEL}>Review link (mailto: or Google Form URL)</span>
            <input className={INPUT} value={form.reviewUrl} onChange={set('reviewUrl')} />
          </label>
          <label className="block sm:col-span-2">
            <span className={LABEL}>Marquee brands (one per line)</span>
            <textarea rows={3} className={INPUT} value={form.brands} onChange={set('brands')} />
          </label>
        </div>
      </Section>

      <Section title="Skills, languages & tools">
        <div className="grid gap-5 sm:grid-cols-2">
          <LevelList
            label="Skills"
            items={form.skills}
            onChange={(skills) => setForm((f) => ({ ...f, skills }))}
          />
          <LevelList
            label="Languages"
            items={form.languages}
            onChange={(languages) => setForm((f) => ({ ...f, languages }))}
          />
          <label className="block sm:col-span-2">
            <span className={LABEL}>Tools I use (one per line)</span>
            <textarea rows={4} className={INPUT} value={form.tools} onChange={set('tools')} />
          </label>
        </div>
      </Section>

      <Section title="Social links">
        <SocialsList items={form.socials} onChange={(socials) => setForm((f) => ({ ...f, socials }))} />
      </Section>

      <div className="space-y-3 border-t border-line pt-6">
        <Notice>{error}</Notice>
        <Notice kind="success">{saved}</Notice>
        <button type="submit" disabled={saving} className={BTN_PRIMARY}>
          {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
          {saving ? 'Saving…' : 'Save profile'}
        </button>
      </div>
    </form>
  );
}
