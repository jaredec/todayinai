/**
 * The site's mark: "TIA" in Roboto Slab Black, slanted, cut by eight bars like Paul Rand's IBM logo, with bars
 * trailing off to the right. The letters are the font's own outlines; src/app/icon.svg is its small form.
 */
const LETTERS =
  "M361 0V-205L513 -237V-1184H288L279 -1027H14V-1456H1367V-1027H1099L1091 -1184H864V-237L1016 -205V0ZM1399 0V-205L1550 -237V-1218L1399 -1250V-1456H2051V-1250L1900 -1218V-237L2051 -205V0ZM2094 0V-205L2196 -220L2630 -1456H3010L3445 -220L3547 -205V0H3003V-205L3098 -223L3054 -381H2586L2544 -223L2639 -205V0ZM2660 -627H2979L2837 -1068L2821 -1119H2815L2798 -1063Z";

/** The eight bars, as [top, height], over the cap height of 1456. */
const BARS = [
  [-1456, 123],
  [-1266, 123],
  [-1075, 123],
  [-885, 123],
  [-694, 123],
  [-504, 123],
  [-313, 123],
  [-123, 123],
];

export function Logo({ className, width }: { className?: string; width?: number }) {
  return (
    <svg
      className={className}
      viewBox="-40 -1500 5452 1540"
      width={width}
      height={width && (width * 1540) / 5452}
      role="img"
      aria-label="Today in AI"
    >
      <defs>
        <linearGradient id="tia-sheen" x1="0" y1="-1456" x2="0" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#4f79c4" />
          <stop offset="0.55" stopColor="#1d3461" />
          <stop offset="1" stopColor="#0d1a33" />
        </linearGradient>
        <linearGradient id="tia-trail" x1="3680" y1="0" x2="5130" y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#1d3461" />
          <stop offset="1" stopColor="#1d3461" stopOpacity="0" />
        </linearGradient>
        <mask id="tia-bars" maskUnits="userSpaceOnUse" x="-400" y="-1600" width="6252" height="1800">
          {BARS.map(([y, h]) => (
            <rect key={y} x="-400" y={y} width="6252" height={h} fill="#fff" />
          ))}
        </mask>
      </defs>
      <g transform="skewX(-10)" mask="url(#tia-bars)">
        <path d={LETTERS} fill="url(#tia-sheen)" />
        <rect x="3680" y="-1180" width="1450" height="900" fill="url(#tia-trail)" />
      </g>
    </svg>
  );
}
