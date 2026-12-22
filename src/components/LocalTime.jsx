import { useEffect, useState } from 'react';

const formatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Africa/Kampala',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
});

// Live Kampala clock so visitors know what time it is where I work.
export default function LocalTime() {
  const [time, setTime] = useState(() => formatter.format(new Date()));

  useEffect(() => {
    const id = setInterval(() => setTime(formatter.format(new Date())), 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <span className="inline-flex items-center gap-2 font-mono text-[10.5px] tracking-wide text-white/55">
      <span className="ping-dot relative inline-block h-1.5 w-1.5 rounded-full bg-primary-soft" />
      Kampala, UG <span className="text-primary-soft">·</span>
      <span className="tabular-nums text-white/85">{time}</span>
      <span className="text-white/35">EAT</span>
    </span>
  );
}
