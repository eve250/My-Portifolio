import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { clearTokens, getMe, isLoggedIn } from '../lib/api';
import Login from '../admin/Login';
import Dashboard from '../admin/Dashboard';

export default function Admin() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(() => isLoggedIn());

  useEffect(() => {
    if (!isLoggedIn()) {
      setChecking(false);
      return undefined;
    }
    let alive = true;
    getMe()
      .then((me) => {
        if (!alive) return;
        if (me.is_staff) {
          setUser(me);
        } else {
          clearTokens();
        }
      })
      .catch(() => {
        clearTokens();
      })
      .finally(() => {
        if (alive) setChecking(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center gap-2.5 text-[12.5px] text-muted">
        <Loader2 size={16} className="animate-spin" /> Checking your session…
      </div>
    );
  }

  if (!user) {
    return <Login onSuccess={setUser} />;
  }

  return (
    <Dashboard
      user={user}
      onLogout={() => {
        clearTokens();
        setUser(null);
      }}
    />
  );
}
