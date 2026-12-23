import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { profile as fallbackProfile } from '../data/profile';
import { getContent } from '../lib/api';

const ContentContext = createContext(null);

/** Map the flat API payload onto the same shape the site components already use. */
function normalize(data) {
  const api = data?.profile || {};
  const fb = fallbackProfile;
  return {
    name: api.name ?? fb.name,
    initials: api.initials ?? fb.initials,
    roles: api.roles ?? fb.roles,
    avatar: api.avatar ?? fb.avatar,
    available: api.available ?? fb.available,
    age: api.age ?? fb.age,
    city: api.city ?? fb.city,
    residence: api.residence ?? fb.residence,
    languages: api.languages ?? fb.languages,
    skills: api.skills ?? fb.skills,
    tools: api.tools ?? fb.tools,
    socials: api.socials ?? fb.socials,
    cvUrl: api.cvUrl ?? fb.cvUrl,
    email: api.email ?? fb.email,
    phone: api.phone ?? fb.phone,
    whatsapp: api.whatsapp ?? fb.whatsapp,
    hero: {
      eyebrow: api.heroEyebrow ?? fb.hero.eyebrow,
      phrases: api.heroPhrases ?? fb.hero.phrases,
    },
    reviewUrl: api.reviewUrl ?? fb.reviewUrl,
    brands: api.brands ?? fb.brands,
    services: data?.services ?? fb.services,
    projects: (data?.projects ?? fb.projects).map((p) => ({
      ...p,
      links: Array.isArray(p.links) ? p.links.filter((l) => l && l.url) : [],
    })),
    experience: data?.experience ?? fb.experience,
    education: data?.education ?? fb.education,
  };
}

export function ContentProvider({ children }) {
  const [profile, setProfile] = useState(() => normalize(null));
  const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'offline'

  const refresh = useCallback(async () => {
    try {
      const data = await getContent();
      setProfile(normalize(data));
      setStatus('ready');
      return true;
    } catch {
      // Keep showing the static fallback so the public site never breaks.
      setStatus('offline');
      return false;
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  // Pick up changes made in another tab (e.g. the admin panel) when this tab is focused again.
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible') refresh();
    };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', onVisible);
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', onVisible);
    };
  }, [refresh]);

  const value = useMemo(() => ({ profile, status, refresh }), [profile, status, refresh]);

  return <ContentContext.Provider value={value}>{children}</ContentContext.Provider>;
}

export function useContent() {
  const ctx = useContext(ContentContext);
  if (!ctx) throw new Error('useContent must be used inside <ContentProvider>');
  return ctx;
}
