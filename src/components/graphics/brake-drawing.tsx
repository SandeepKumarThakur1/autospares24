// Technical line drawing of a drilled brake disc and caliper, used as the
// home-page hero graphic. Pure SVG, inherits colour from `currentColor`.
const holes = Array.from({ length: 24 }, (_, i) => {
  const a = (i / 24) * Math.PI * 2;
  const r = i % 2 ? 150 : 168;
  return { x: 260 + Math.cos(a) * r, y: 260 + Math.sin(a) * r };
});
const lugs = Array.from({ length: 5 }, (_, i) => {
  const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
  return { x: 260 + Math.cos(a) * 44, y: 260 + Math.sin(a) * 44 };
});

export function BrakeDrawing({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 560 560" fill="none" className={className} aria-hidden>
      <g stroke="currentColor" strokeWidth="1.25" opacity="0.55">
        {/* centre lines */}
        <path d="M20 260h480M260 20v480" strokeDasharray="14 5 3 5" opacity="0.6" />
        {/* disc */}
        <circle cx="260" cy="260" r="210" />
        <circle cx="260" cy="260" r="196" opacity="0.5" />
        <circle cx="260" cy="260" r="122" />
        <circle cx="260" cy="260" r="88" />
        <circle cx="260" cy="260" r="26" />
        {lugs.map((l, i) => <circle key={i} cx={l.x} cy={l.y} r="9" />)}
        {holes.map((h, i) => <circle key={i} cx={h.x} cy={h.y} r="5.5" opacity="0.8" />)}
        {/* vent slots */}
        {Array.from({ length: 36 }, (_, i) => {
          const a = (i / 36) * Math.PI * 2;
          return (
            <path key={i} d={`M${260 + Math.cos(a) * 126} ${260 + Math.sin(a) * 126}L${260 + Math.cos(a + 0.05) * 134} ${260 + Math.sin(a + 0.05) * 134}`} opacity="0.5" />
          );
        })}
        {/* dimension: diameter */}
        <path d="M50 520h420M50 510v20M470 510v20M50 520l12-5v10zM470 520l-12-5v10z" />
        <path d="M50 470v40M470 470v40" strokeDasharray="3 4" opacity="0.6" />
      </g>
      {/* caliper, accent colour */}
      <g className="text-accent-600" stroke="currentColor" strokeWidth="2">
        <path d="M398 92c52 34 88 88 98 150l-58 10c-8-44-32-82-68-108z" fill="currentColor" fillOpacity="0.14" />
        <path d="M414 120l30 20M436 150l26 22" opacity="0.7" />
        <circle cx="452" cy="232" r="7" />
      </g>
      <g fill="currentColor" fontFamily="var(--font-display)" fontSize="15" letterSpacing="2">
        <text x="232" y="548" opacity="0.7">Ø 330 MM</text>
        <text x="476" y="84" className="fill-accent-500">CALIPER · 4-POT</text>
        <path d="M470 90l-22 14" stroke="currentColor" strokeWidth="1" opacity="0.6" />
      </g>
    </svg>
  );
}
