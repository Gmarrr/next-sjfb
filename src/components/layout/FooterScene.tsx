/**
 * Animated fish-port sunset for the bottom of the footer (pure SVG + CSS, no image download).
 * Sun over the bay, drifting clouds, the fish port's market halls, gulls, rolling waves and a
 * fleet of moving boats: little paddle boats, bancas, motor bancas, trawlers and a fish carrier.
 * Animations live in globals.css (.fs-*) and stop for visitors who prefer reduced motion.
 */
import type { CSSProperties } from 'react';

const NAVY = '#1f365c';
const NAVY2 = '#2c4772';
const CREAM = '#f6eee2';
const ORANGE = '#fb923c';
const SAIL = '#f8b26a';

type Kind = 'tiny' | 'small' | 'medium' | 'large' | 'xl';

/** Every vessel is drawn facing right, with (0,0) at the waterline centre. */
function Vessel({ kind }: { kind: Kind }) {
  switch (kind) {
    case 'tiny': // little paddle boat with a fisherman
      return (
        <g>
          <path d="M-26 -6 C-18 4 18 4 28 -8 L22 -4 C10 0 -14 0 -22 -6 Z" fill={NAVY} />
          <circle cx="2" cy="-17" r="3.4" fill={NAVY} />
          <path d="M0 -14 L-2 -5 H6 Z" fill={NAVY} />
          <path d="M6 -12 L22 4" stroke={NAVY} strokeWidth="1.6" strokeLinecap="round" />
          <path d="M-3 -20 H8" stroke={SAIL} strokeWidth="2.2" strokeLinecap="round" />
        </g>
      );
    case 'small': // banca with outriggers and a sail
      return (
        <g>
          <path d="M-62 6 H58" stroke={NAVY} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M-30 -9 L-40 6 M24 -9 L34 6" stroke={NAVY} strokeWidth="2" strokeLinecap="round" />
          <path d="M-66 -12 C-52 4 44 6 70 -18 L62 -10 C30 -2 -40 -2 -60 -14 Z" fill={NAVY} />
          <path d="M-58 -10 C-40 -4 34 -4 60 -12" stroke={ORANGE} strokeWidth="2" fill="none" />
          <path d="M-14 -8 V-22 H18 V-8" fill={NAVY2} />
          <path d="M-18 -22 H22" stroke={NAVY} strokeWidth="3" strokeLinecap="round" />
          <path d="M30 -10 V-54" stroke={NAVY} strokeWidth="2" strokeLinecap="round" />
          <path d="M30 -52 L50 -22 H30 Z" fill={SAIL} />
        </g>
      );
    case 'medium': // motor banca with a long cabin roof
      return (
        <g>
          <path d="M-92 8 H88" stroke={NAVY} strokeWidth="3" strokeLinecap="round" />
          <path d="M-52 -10 L-64 8 M-10 -10 L-16 8 M38 -10 L48 8" stroke={NAVY} strokeWidth="2.4" strokeLinecap="round" />
          <path d="M-96 -16 C-78 6 70 8 104 -24 L92 -12 C44 -2 -60 -2 -88 -18 Z" fill={NAVY} />
          <path d="M-86 -14 C-60 -6 50 -6 90 -16" stroke={ORANGE} strokeWidth="2.6" fill="none" />
          <rect x="-46" y="-36" width="70" height="24" rx="3" fill={CREAM} />
          {[-38, -22, -6, 10].map((wx) => <rect key={wx} x={wx} y="-30" width="9" height="7" rx="1.5" fill={NAVY2} />)}
          <path d="M-54 -38 H34" stroke={NAVY} strokeWidth="4" strokeLinecap="round" />
          <path d="M50 -14 V-62 M50 -60 L76 -30" stroke={NAVY} strokeWidth="2" strokeLinecap="round" />
          <path d="M-72 -14 V-44" stroke={NAVY} strokeWidth="2" strokeLinecap="round" />
          <path d="M-72 -44 L-60 -40 L-72 -36 Z" fill={ORANGE} />
        </g>
      );
    case 'large': // commercial trawler: steel hull, wheelhouse, gantry and nets
      return (
        <g>
          <path d="M-120 -30 H112 L132 -34 L118 0 C40 6 -80 6 -112 0 Z" fill={NAVY} />
          <rect x="-118" y="-22" width="240" height="5" fill={ORANGE} />
          <path d="M-8 -30 V-62 H50 L58 -30 Z" fill={CREAM} />
          {[0, 14, 28, 42].map((wx) => <rect key={wx} x={wx} y="-56" width="9" height="8" rx="1.5" fill={NAVY2} />)}
          <rect x="-12" y="-68" width="62" height="7" rx="2" fill={NAVY2} />
          <path d="M20 -68 V-104 M12 -92 H28" stroke={NAVY} strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="20" cy="-106" r="2.6" fill={ORANGE} />
          <path d="M-100 -30 V-82 H-64 V-30" stroke={NAVY} strokeWidth="4" fill="none" strokeLinejoin="round" />
          <path d="M-82 -82 L-40 -30 M-82 -82 L-120 -30" stroke={NAVY} strokeWidth="1.4" opacity=".7" />
          <path d="M-96 -44 Q-82 -36 -68 -44 Q-82 -52 -96 -44" fill={SAIL} opacity=".9" />
          <path d="M70 -30 V-48 H96 V-30" fill={NAVY2} />
        </g>
      );
    case 'xl': // fish carrier / mothership with a funnel and cranes
      return (
        <g>
          <path d="M-210 -40 H196 L232 -50 L206 0 C80 8 -140 8 -198 0 L-214 -36 Z" fill={NAVY} />
          <rect x="-208" y="-30" width="420" height="6" fill={ORANGE} />
          {Array.from({ length: 14 }, (_, i) => -180 + i * 26).map((px) => <circle key={px} cx={px} cy="-14" r="2.6" fill={CREAM} opacity=".8" />)}
          <path d="M60 -40 V-84 H150 L160 -40 Z" fill={CREAM} />
          <path d="M74 -84 V-112 H140 L146 -84 Z" fill={CREAM} />
          {[70, 88, 106, 124, 142].map((wx) => <rect key={wx} x={wx} y="-72" width="11" height="9" rx="2" fill={NAVY2} />)}
          {[84, 102, 120].map((wx) => <rect key={wx} x={wx} y="-104" width="11" height="9" rx="2" fill={NAVY2} />)}
          <rect x="70" y="-118" width="80" height="7" rx="2" fill={NAVY2} />
          <path d="M162 -40 V-92 H184 L180 -40 Z" fill={NAVY2} />
          <rect x="160" y="-96" width="26" height="9" rx="2" fill={ORANGE} />
          <path d="M110 -118 V-148 M100 -136 H120" stroke={NAVY} strokeWidth="3" strokeLinecap="round" />
          <circle cx="110" cy="-150" r="3" fill={ORANGE} />
          <path d="M-150 -40 V-100 M-150 -98 L-90 -60 M-60 -40 V-92 M-60 -90 L-4 -56" stroke={NAVY} strokeWidth="4" strokeLinecap="round" />
          <path d="M-90 -60 V-46 M-4 -56 V-46" stroke={NAVY} strokeWidth="1.5" />
          <rect x="-188" y="-56" width="40" height="16" rx="2" fill={SAIL} />
          <rect x="-140" y="-56" width="40" height="16" rx="2" fill={CREAM} />
          <rect x="-40" y="-56" width="40" height="16" rx="2" fill={SAIL} />
        </g>
      );
  }
}

/** Faint mirrored reflection under a vessel. */
const Reflection = ({ kind }: { kind: Kind }) => (
  <g transform="scale(1 -0.45)" opacity=".16"><Vessel kind={kind} /></g>
);

type Boat = { kind: Kind; y: number; s: number; dir: 1 | -1; dur: number; delay: number; bob: number };

// Lanes: farther = higher on the water, smaller and slower. Negative delays spread boats across the bay.
const FLEET: Boat[] = [
  { kind: 'xl', y: 290, s: 0.55, dir: -1, dur: 150, delay: -60, bob: 7 },
  { kind: 'large', y: 296, s: 0.6, dir: 1, dur: 110, delay: -20, bob: 6 },
  { kind: 'small', y: 284, s: 0.42, dir: 1, dur: 120, delay: -95, bob: 5 },
  { kind: 'medium', y: 312, s: 0.75, dir: -1, dur: 90, delay: -10, bob: 5.5 },
  { kind: 'tiny', y: 306, s: 0.8, dir: 1, dur: 95, delay: -70, bob: 4 },
  { kind: 'small', y: 332, s: 1, dir: 1, dur: 70, delay: -45, bob: 4.5 },
  { kind: 'large', y: 352, s: 0.95, dir: -1, dur: 85, delay: -55, bob: 6.5 },
  { kind: 'tiny', y: 368, s: 1.2, dir: -1, dur: 60, delay: -18, bob: 3.5 },
  { kind: 'medium', y: 384, s: 1.15, dir: 1, dur: 75, delay: -5, bob: 5 },
];

const SHIMMER: [number, number, number][] = [
  [80, 296, 70], [260, 312, 46], [410, 340, 90], [640, 300, 54], [700, 352, 80], [1150, 318, 60], [1300, 362, 96],
  [180, 378, 60], [930, 384, 70], [1390, 322, 40], [500, 286, 36], [1200, 284, 44], [40, 340, 50], [860, 330, 30],
];

/** A seamless wave strip two viewBoxes wide, so translating it by -1440 loops perfectly. */
const wave = (y: number, amp: number, len: number) => {
  let d = `M0 ${y}`;
  for (let x = 0; x < 2880; x += len) d += ` q${len / 4} ${-amp} ${len / 2} 0 t${len / 2} 0`;
  return `${d} V400 H0 Z`;
};

const v = (o: Record<string, string | number>) => o as CSSProperties;

export default function FooterScene() {
  return (
    <svg
      viewBox="0 0 1440 400"
      preserveAspectRatio="xMidYMax slice"
      className="footer-scene block h-[clamp(200px,28vw,400px)] w-full"
      role="img"
      aria-label="Illustration: fishing boats of every size sailing past the fish port at sunset"
    >
      <defs>
        <radialGradient id="fs-sun" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#fff4d6" />
          <stop offset=".55" stopColor="#fec27a" />
          <stop offset="1" stopColor="#fb923c" />
        </radialGradient>
        <linearGradient id="fs-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f8cfa8" />
          <stop offset=".35" stopColor="#d9b6c4" />
          <stop offset=".7" stopColor="#8796c8" />
          <stop offset="1" stopColor="#3f5e8c" />
        </linearGradient>
        <linearGradient id="fs-glow" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd6a5" stopOpacity="0" />
          <stop offset="1" stopColor="#ffc58f" stopOpacity=".75" />
        </linearGradient>
        <clipPath id="fs-sea"><rect x="0" y="268" width="1440" height="132" /></clipPath>
      </defs>

      {/* sky haze + drifting clouds */}
      <rect x="0" y="150" width="1440" height="120" fill="url(#fs-glow)" />
      <g fill="#fff6ea" opacity=".75">
        <g className="fs-cloud" style={v({ '--dur': '160s', '--delay': '-40s' })}><ellipse cx="0" cy="150" rx="90" ry="10" /><ellipse cx="40" cy="142" rx="50" ry="9" /></g>
        <g className="fs-cloud" style={v({ '--dur': '210s', '--delay': '-150s' })}><ellipse cx="0" cy="190" rx="120" ry="8" /><ellipse cx="-50" cy="183" rx="60" ry="7" /></g>
        <g className="fs-cloud" style={v({ '--dur': '180s', '--delay': '-95s' })}><ellipse cx="0" cy="120" rx="70" ry="7" /></g>
      </g>

      {/* sun */}
      <circle className="fs-sun" cx="900" cy="262" r="128" fill="url(#fs-sun)" opacity=".95" />

      {/* distant islands */}
      <path d="M0 268 L0 238 C60 226 120 214 190 226 C250 236 300 206 370 212 C430 218 470 240 540 236 L620 268 Z" fill="#e9b9a3" opacity=".75" />
      <path d="M980 268 C1030 230 1090 206 1150 214 C1210 222 1250 196 1310 200 C1370 204 1410 224 1440 222 L1440 268 Z" fill="#c9a8c4" opacity=".8" />
      <path d="M1120 268 C1170 244 1230 232 1290 238 C1350 244 1400 236 1440 240 L1440 268 Z" fill="#9f9cc9" opacity=".85" />

      {/* fish port: market halls, ice plant, light tower and crane */}
      <g fill={NAVY2} opacity=".92">
        <path d="M120 268 V246 L150 234 L180 246 L210 234 L240 246 L270 234 L300 246 L330 234 L360 246 L390 234 L420 246 V268 Z" />
        <path d="M430 268 V240 Q470 222 510 240 Q550 222 590 240 V268 Z" />
        <rect x="600" y="226" width="44" height="42" />
        <rect x="612" y="206" width="8" height="22" />
        <rect x="96" y="214" width="12" height="54" />
        <path d="M90 214 H114 L108 204 H96 Z" />
        <path d="M660 268 V212 M660 214 L720 196 M700 202 V236" stroke={NAVY2} strokeWidth="4" fill="none" strokeLinecap="round" />
      </g>
      <circle className="fs-beacon" cx="102" cy="200" r="4" fill={ORANGE} />
      <g fill="#ffd9a8" opacity=".85">
        {[150, 190, 230, 270, 310, 350, 390, 460, 520, 560].map((wx) => <rect key={wx} x={wx} y="254" width="10" height="5" rx="1" />)}
      </g>
      <rect x="80" y="266" width="600" height="4" fill={NAVY} opacity=".9" />

      {/* sea */}
      <rect x="0" y="268" width="1440" height="132" fill="url(#fs-water)" />
      <rect x="0" y="268" width="1440" height="2" fill="#fff1dd" opacity=".8" />

      <g clipPath="url(#fs-sea)">
        {/* sun path on the water */}
        <g fill="#ffe2b8">
          {[[272, 220, .9], [282, 190, .8], [294, 160, .7], [308, 130, .6], [324, 104, .5], [342, 80, .42], [362, 60, .34], [384, 40, .26]].map(([yy, w, op], i) => (
            <rect key={yy} className="fs-glint" style={v({ '--delay': `${-i * 0.45}s` })} x={900 - w / 2} y={yy} width={w} height="4" rx="2" opacity={op} />
          ))}
        </g>

        {/* rolling swell */}
        <path className="fs-wave" style={v({ '--dur': '38s' })} d={wave(300, 3, 120)} fill="#ffffff" opacity=".08" />
        <path className="fs-wave fs-wave-rev" style={v({ '--dur': '30s' })} d={wave(340, 4, 160)} fill="#ffffff" opacity=".07" />

        {/* shimmer */}
        <g stroke="#ffffff" strokeLinecap="round" strokeWidth="2">
          {SHIMMER.map(([sx, sy, w], i) => (
            <path key={`${sx}-${sy}`} className="fs-shimmer" style={v({ '--delay': `${-(i * 0.9) % 6}s` })} d={`M${sx} ${sy} h${w}`} />
          ))}
        </g>
      </g>

      {/* the fleet (outside the sea clip so masts can rise above the horizon) */}
      <g>
        {FLEET.map((b, i) => (
          <g key={i} className={b.dir === 1 ? 'fs-drift' : 'fs-drift fs-drift-rev'} style={v({ '--dur': `${b.dur}s`, '--delay': `${b.delay}s` })}>
            <g transform={`translate(0 ${b.y}) scale(${b.dir * b.s} ${b.s})`}>
              <Reflection kind={b.kind} />
              <g className="fs-bob" style={v({ '--bob': `${b.bob}s`, '--delay': `${-i * 0.7}s` })}>
                <Vessel kind={b.kind} />
              </g>
            </g>
          </g>
        ))}

      </g>

      {/* front swell in front of the near boats */}
      <path className="fs-wave" style={v({ '--dur': '24s' })} d={wave(392, 5, 140)} fill="#2c4772" opacity=".35" />

      {/* gulls */}
      <g stroke={NAVY2} strokeWidth="2.2" fill="none" strokeLinecap="round" opacity=".7">
        <g className="fs-gull" style={v({ '--dur': '70s', '--delay': '-10s' })}><path className="fs-flap" d="M0 150 q8 -8 16 0 q8 -8 16 0" /></g>
        <g className="fs-gull" style={v({ '--dur': '85s', '--delay': '-40s' })}><path className="fs-flap" style={v({ '--delay': '-.3s' })} d="M0 126 q6 -6 12 0 q6 -6 12 0" /></g>
        <g className="fs-gull" style={v({ '--dur': '95s', '--delay': '-70s' })}><path className="fs-flap" style={v({ '--delay': '-.6s' })} d="M0 172 q7 -7 14 0 q7 -7 14 0" /></g>
      </g>
    </svg>
  );
}
