import { Cloud, Code2, Database, Layers, Lightbulb, Server, ShieldCheck } from 'lucide-react';

// A code-drawn "digital solutions" scene: a glowing idea at the centre,
// surrounded by orbiting tech layers. No images, no headline text.
const C1 = 'var(--color-primary)';
const C2 = 'var(--color-primary-2)';
const C3 = 'var(--color-accent)';
const CHIPS = [
  { Icon: Code2, className: 'left-[4%] top-[12%]', delay: '0s', color: C1 },
  { Icon: Database, className: 'right-[6%] top-[4%]', delay: '0.6s', color: C2 },
  { Icon: Server, className: '-right-[2%] top-[46%]', delay: '1.2s', color: C3 },
  { Icon: ShieldCheck, className: 'bottom-[8%] right-[12%]', delay: '1.8s', color: C1 },
  { Icon: Cloud, className: 'bottom-[4%] left-[10%]', delay: '2.4s', color: C2 },
  { Icon: Layers, className: '-left-[2%] top-[42%]', delay: '3s', color: C3 },
];

export default function HeroVisual() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[300px]" aria-hidden="true">
      {/* soft glow behind the core */}
      <div className="absolute inset-[18%] rounded-full bg-primary-2/30 blur-3xl" />
      <div className="absolute inset-[26%] rounded-full bg-accent/25 blur-2xl" />
      <div className="absolute inset-[32%] rounded-full bg-primary/15 blur-2xl" />

      {/* orbiting rings */}
      <span className="orbit-ring inset-[4%]" />
      <span
        className="orbit-ring inset-[20%]"
        style={{ animationDuration: '19s', animationDirection: 'reverse' }}
      />

      {/* central idea / solution core */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="hero-core relative flex h-[94px] w-[94px] items-center justify-center rounded-[30px] border border-white/45 bg-white/20 backdrop-blur-md">
          <span className="absolute inset-0 rounded-[30px] bg-linear-to-br from-white/35 to-transparent" />
          <Lightbulb size={42} strokeWidth={1.7} className="relative text-white drop-shadow-[0_6px_18px_rgba(222,100,73,.55)]" />
          <span className="ping-dot absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-accent" />
        </div>
      </div>

      {/* floating solution layers */}
      {CHIPS.map(({ Icon, className, delay, color }) => (
        <span
          key={className}
          className={`orbit-chip absolute z-10 flex h-9 w-9 items-center justify-center rounded-[13px] border border-white/70 bg-white/95 shadow-[0_8px_20px_rgba(0,0,0,.24)] ${className}`}
          style={{ animationDelay: delay }}
        >
          <Icon size={16} strokeWidth={1.9} style={{ color }} />
        </span>
      ))}
    </div>
  );
}
