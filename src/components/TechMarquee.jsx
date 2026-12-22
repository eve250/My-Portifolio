import { useContent } from '../context/ContentContext';

function Group({ brands }) {
  return (
    <div className="flex shrink-0 items-center gap-10 pr-10">
      {brands.map((brand) => (
        <span
          key={brand}
          className="flex items-center gap-3 whitespace-nowrap text-[12px] font-semibold uppercase tracking-[0.2em] text-muted"
        >
          <span className="brand-grad h-1.5 w-1.5 rounded-full" />
          {brand}
        </span>
      ))}
    </div>
  );
}

// Infinite looping strip of the tech I work with. Pauses on hover.
export default function TechMarquee() {
  const { profile } = useContent();
  return (
    <div className="marquee relative overflow-hidden border-y border-line py-4">
      <div className="marquee-track flex w-max">
        <Group brands={profile.brands} />
        <Group brands={profile.brands} />
      </div>
    </div>
  );
}
