import { useEffect, useRef, useState } from 'react';
import { Terminal as TerminalIcon } from 'lucide-react';
import { useContent } from '../context/ContentContext';

function bootLines(profile) {
  return [
    { kind: 'input', text: 'whoami' },
    {
      kind: 'output',
      text: `${profile.name}\n${profile.roles.join(' · ')} · ${profile.city}, ${profile.residence}`,
    },
    { kind: 'output', text: "Type 'help' to explore. Use ↑ ↓ for command history." },
  ];
}

const QUICK = ['help', 'whoami', 'skills', 'projects', 'contact', 'sudo hire-me'];

function bar(level) {
  const filled = Math.round(level / 10);
  return '█'.repeat(filled) + '░'.repeat(Math.max(0, 10 - filled));
}

function runCommand(raw, profile) {
  const parts = raw.trim().split(/\s+/);
  const cmd = parts[0].toLowerCase();
  const rest = parts.slice(1).join(' ');

  switch (cmd) {
    case 'help':
      return [
        'Available commands',
        '  whoami      Who I am',
        '  skills      Technical skills with levels',
        '  projects    Things I have built',
        '  services    What I can do for you',
        '  experience  Work and education',
        '  contact     How to reach me',
        '  socials     Social profiles',
        '  ls          List files',
        '  date        Current date and time',
        '  echo <text> Print text back',
        '  clear       Clear the terminal',
        '  sudo hire-me  Try it',
      ];

    case 'whoami':
      return [
        profile.name,
        profile.roles.join(' · '),
        `${profile.city}, ${profile.residence}`,
      ];

    case 'skills':
      return profile.skills.map(
        (skill) => `${skill.name.padEnd(20)} ${bar(skill.level)} ${skill.level}%`
      );

    case 'services':
      return [
        'What I can do for you',
        ...profile.services.map((service) => `  • ${service.title} — ${service.text}`),
        "→ Need one? Type 'contact'.",
      ];

    case 'projects':
      return [
        'Selected projects',
        ...profile.projects.map(
          (project, i) => `  ${String(i + 1).padStart(2, '0')}. ${project.title} — ${project.stack}`
        ),
        '→ Open the Projects page for the full list.',
      ];

    case 'experience':
      return [
        'EXPERIENCE',
        ...profile.experience.map((item) => `  ${item.when}  ${item.title} @ ${item.place}`),
        '',
        'EDUCATION',
        ...profile.education.map((item) => `  ${item.when}  ${item.title} @ ${item.place}`),
      ];

    case 'contact':
      return [
        `Email     ${profile.email}`,
        `Phone     ${profile.phone}`,
        `Location  ${profile.city}, ${profile.residence}`,
        '→ Open the Contact page to send a message.',
      ];

    case 'socials':
      return profile.socials.map((social) => {
        const url = social.url.startsWith('mailto:')
          ? social.url.replace('mailto:', '')
          : social.url.startsWith('http')
            ? social.url
            : 'coming soon';
        return `${social.name.padEnd(10)} ${url}`;
      });

    case 'ls':
      return ['about.txt   projects/   skills.json   contact.txt   secrets.env'];

    case 'date':
      return [new Date().toString()];

    case 'echo':
      return [rest];

    case 'sudo':
      if (rest.toLowerCase() === 'hire-me') {
        return [
          '[sudo] password for guest: ********',
          "Access granted. Let's build something great together.",
          `✉  ${profile.email}`,
          '→ Open the Contact page to get started.',
        ];
      }
      return ['guest is not in the sudoers file. This incident will be reported.'];

    default:
      return [`command not found: ${cmd}`, "Type 'help' for a list of commands."];
  }
}

export default function Terminal() {
  const { profile } = useContent();
  const [lines, setLines] = useState(() => bootLines(profile));
  const [input, setInput] = useState('');
  const [history, setHistory] = useState([]);
  const [histPos, setHistPos] = useState(null);
  const outRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const el = outRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines]);

  function execute(raw) {
    const cmd = raw.trim();
    if (!cmd) return;
    setHistory((h) => [...h, cmd]);
    setHistPos(null);
    setInput('');

    if (cmd.toLowerCase() === 'clear') {
      setLines([]);
      return;
    }

    const output = runCommand(cmd, profile);
    setLines((prev) => [
      ...prev,
      { kind: 'input', text: cmd },
      ...output.map((text) => ({ kind: 'output', text })),
    ]);
  }

  function onKeyDown(e) {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!history.length) return;
      const next = histPos === null ? history.length - 1 : Math.max(0, histPos - 1);
      setHistPos(next);
      setInput(history[next]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (histPos === null) return;
      const next = histPos + 1;
      if (next >= history.length) {
        setHistPos(null);
        setInput('');
      } else {
        setHistPos(next);
        setInput(history[next]);
      }
    }
  }

  return (
    <div>
      <div className="terminal relative overflow-hidden rounded-[18px] border border-white/10 bg-[#1A0A0E] shadow-[0_18px_44px_rgba(43,14,18,.32)]">
        {/* window chrome */}
        <div className="flex items-center gap-1.5 border-b border-white/10 bg-white/[.04] px-3.5 py-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-primary" />
          <span className="h-2.5 w-2.5 rounded-full bg-primary-2" />
          <span className="h-2.5 w-2.5 rounded-full bg-white/25" />
          <span className="ml-2 flex items-center gap-1.5 font-mono text-[11px] text-white/50">
            <TerminalIcon size={12} /> eve@portfolio — zsh
          </span>
          <span className="ml-auto hidden font-mono text-[10px] text-white/30 sm:inline">
            try `help`
          </span>
        </div>

        {/* body */}
        <div
          ref={outRef}
          onClick={() => inputRef.current?.focus()}
          className="terminal-scroll h-[228px] cursor-text overflow-y-auto px-4 py-3.5"
        >
          {lines.map((line, i) =>
            line.kind === 'input' ? (
              <p key={i} className="whitespace-pre-wrap font-mono text-[12px] leading-[1.75]">
                <span className="text-accent">➜ </span>
                <span className="text-[#E5B592]">~ </span>
                <span className="font-semibold text-white">{line.text}</span>
              </p>
            ) : (
              <p
                key={i}
                className={`whitespace-pre-wrap break-words font-mono text-[12px] leading-[1.75] ${
                  line.text.startsWith('→') ? 'text-[#E9BFA4]' : 'text-white/80'
                }`}
              >
                {line.text}
              </p>
            )
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              execute(input);
            }}
            className="mt-1.5 flex items-center gap-1.5 font-mono text-[12px]"
          >
            <span className="text-accent">➜</span>
            <span className="text-[#E5B592]">~</span>
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              aria-label="Terminal command"
              spellCheck="false"
              autoComplete="off"
              autoCapitalize="off"
              placeholder="type a command…"
              className="min-w-0 flex-1 bg-transparent text-white caret-accent outline-none placeholder:text-white/25"
            />
          </form>
        </div>
      </div>

      <div className="mt-3.5 flex flex-wrap items-center gap-1.5">
        <span className="font-mono text-[11px] text-muted">try:</span>
        {QUICK.map((cmd) => (
          <button
            key={cmd}
            type="button"
            onClick={() => {
              execute(cmd);
              inputRef.current?.focus();
            }}
            className="rounded-lg border border-line bg-surface px-2.5 py-1.5 font-mono text-[11px] text-muted transition hover:-translate-y-0.5 hover:border-primary/40 hover:text-primary"
          >
            {cmd}
          </button>
        ))}
      </div>
    </div>
  );
}
