import { useId, type ReactElement } from 'react';
import type { SymbolId } from '../game/constants';

interface IconProps {
  readonly uid: string;
}

const SVG_PROPS = {
  viewBox: '0 0 64 64',
  'aria-hidden': true,
  focusable: 'false',
} as const;

function CandleIcon({ uid }: IconProps): ReactElement {
  return (
    <svg {...SVG_PROPS}>
      <defs>
        <radialGradient id={`${uid}-glow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffd36b" stopOpacity="0.85" />
          <stop offset="55%" stopColor="#ff8a2a" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#ff8a2a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-wax`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fbf3dd" />
          <stop offset="55%" stopColor="#d9c7a0" />
          <stop offset="100%" stopColor="#9c8660" />
        </linearGradient>
        <linearGradient id={`${uid}-flame`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff8c4" />
          <stop offset="45%" stopColor="#ffc24d" />
          <stop offset="100%" stopColor="#ff5f1f" />
        </linearGradient>
        <linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffe9a3" />
          <stop offset="50%" stopColor="#d8a23f" />
          <stop offset="100%" stopColor="#7c5318" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="20" r="18" fill={`url(#${uid}-glow)`} />
      <path d="M16 52 H48 L45 58 H19 Z" fill={`url(#${uid}-gold)`} />
      <rect x="22" y="40" width="20" height="13" rx="4" fill={`url(#${uid}-gold)`} />
      <rect x="24" y="26" width="16" height="28" rx="5" fill={`url(#${uid}-wax)`} />
      <path d="M24 31 C22 35 24 39 26 39 C27 36 26 33 27 30 Z" fill="#f5ecd6" />
      <path d="M38 28 C41 32 40 37 39 41 C37 38 38 33 36 29 Z" fill="#c9b58c" />
      <rect x="31" y="20" width="2" height="8" rx="1" fill="#3b2a1c" />
      <path
        d="M32 5 C36 12 41 16 41 23 C41 30 37 34 32 34 C27 34 23 30 23 23 C23 16 28 12 32 5 Z"
        fill={`url(#${uid}-flame)`}
      />
      <path
        d="M32 15 C34 19 37 21 37 25.5 C37 29.5 34.8 32 32 32 C29.2 32 27 29.5 27 25.5 C27 21 30 19 32 15 Z"
        fill="#fff3b0"
        opacity="0.9"
      />
    </svg>
  );
}

function RavenIcon({ uid }: IconProps): ReactElement {
  return (
    <svg {...SVG_PROPS}>
      <defs>
        <linearGradient id={`${uid}-body`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#52437f" />
          <stop offset="55%" stopColor="#221838" />
          <stop offset="100%" stopColor="#090611" />
        </linearGradient>
        <linearGradient id={`${uid}-wing`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#7c5cff" />
          <stop offset="100%" stopColor="#2a1a55" />
        </linearGradient>
      </defs>
      <ellipse cx="32" cy="57" rx="20" ry="3.5" fill="#000" opacity="0.35" />
      <path d="M18 42 L6 52 L10 42 L3 39 L17 35 Z" fill="#231a38" />
      <path d="M29 48 L28 56 M34 48 L35 55 M24 56 H32 M31 55 H39" stroke="#d8a23f" strokeWidth="1.6" strokeLinecap="round" />
      <ellipse cx="30" cy="38" rx="14.5" ry="11" transform="rotate(-18 30 38)" fill={`url(#${uid}-body)`} />
      <circle cx="44" cy="26" r="7.5" fill={`url(#${uid}-body)`} />
      <path d="M50 24 L61 29 L50 32 Z" fill="#3a3550" />
      <path d="M51 27 L60 29 L51 30 Z" fill="#6a6488" opacity="0.7" />
      <circle cx="46" cy="24.5" r="1.9" fill="#ff4d5e" />
      <circle cx="46.6" cy="24" r="0.6" fill="#ffd0d5" />
      <path d="M40 34 C46 33 52 36 55 42 C49 43 44 41 40 38 Z" fill="#2a1c47" />
      <path
        d="M35 28 C26 26 17 32 14 42 C22 44 32 40 38 33 C40 31 39 29 35 28 Z"
        fill={`url(#${uid}-wing)`}
      />
      <path
        d="M20 40 C25 36 30 34 36 32 M24 42 C29 39 33 37 37 35"
        stroke="#b9a5ff"
        strokeOpacity="0.35"
        strokeWidth="1"
        fill="none"
      />
    </svg>
  );
}

function SkullIcon({ uid }: IconProps): ReactElement {
  return (
    <svg {...SVG_PROPS}>
      <defs>
        <radialGradient id={`${uid}-glow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#a855f7" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#a855f7" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-bone`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fffaf0" />
          <stop offset="55%" stopColor="#e3d8bd" />
          <stop offset="100%" stopColor="#a8997c" />
        </linearGradient>
        <radialGradient id={`${uid}-socket`} cx="50%" cy="45%" r="60%">
          <stop offset="0%" stopColor="#2b1650" />
          <stop offset="100%" stopColor="#08050f" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="26" fill={`url(#${uid}-glow)`} />
      <path
        d="M32 7 C19 7 11 16 11 28 C11 36 16 41 22 44 L22 51 C22 54 24 56 27 56 L37 56 C40 56 42 54 42 51 L42 44 C48 41 53 36 53 28 C53 16 45 7 32 7 Z"
        fill={`url(#${uid}-bone)`}
        stroke="#5b4d6e"
        strokeWidth="1.2"
      />
      <ellipse cx="24" cy="29" rx="6.3" ry="7.2" fill={`url(#${uid}-socket)`} />
      <ellipse cx="40" cy="29" rx="6.3" ry="7.2" fill={`url(#${uid}-socket)`} />
      <circle cx="24.5" cy="30" r="2.4" fill="#b388ff" />
      <circle cx="39.5" cy="30" r="2.4" fill="#b388ff" />
      <circle cx="24" cy="29.2" r="0.8" fill="#f0e6ff" />
      <circle cx="39" cy="29.2" r="0.8" fill="#f0e6ff" />
      <path d="M32 34 L28 42 L36 42 Z" fill="#1a1026" />
      <path
        d="M26 46 V55 M30 46 V55 M34 46 V55 M38 46 V55"
        stroke="#5a4b70"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M15 22 C19 14 25 10 32 10"
        stroke="#ffffff"
        strokeOpacity="0.5"
        strokeWidth="1.4"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}

function BoneIcon({ uid }: IconProps): ReactElement {
  const knobs = [
    { cx: 12, cy: 24 },
    { cx: 12, cy: 40 },
    { cx: 52, cy: 24 },
    { cx: 52, cy: 40 },
  ];
  return (
    <svg {...SVG_PROPS}>
      <defs>
        <linearGradient id={`${uid}-bone`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fffaf0" />
          <stop offset="55%" stopColor="#e3d8bd" />
          <stop offset="100%" stopColor="#a8997c" />
        </linearGradient>
        <linearGradient id={`${uid}-bone-dark`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e6dcc4" />
          <stop offset="55%" stopColor="#c2b597" />
          <stop offset="100%" stopColor="#8a7c62" />
        </linearGradient>
      </defs>
      <g transform="rotate(45 32 32)">
        <rect x="10" y="27" width="44" height="10" rx="5" fill={`url(#${uid}-bone-dark)`} stroke="#4c3f60" strokeWidth="1" />
        {knobs.map((knob) => (
          <circle key={`dark-${knob.cx}-${knob.cy}`} cx={knob.cx} cy={knob.cy} r="5" fill={`url(#${uid}-bone-dark)`} stroke="#4c3f60" strokeWidth="1" />
        ))}
      </g>
      <g transform="rotate(-45 32 32)">
        <rect x="10" y="27" width="44" height="10" rx="5" fill={`url(#${uid}-bone)`} stroke="#4c3f60" strokeWidth="1" />
        {knobs.map((knob) => (
          <circle key={`light-${knob.cx}-${knob.cy}`} cx={knob.cx} cy={knob.cy} r="5" fill={`url(#${uid}-bone)`} stroke="#4c3f60" strokeWidth="1" />
        ))}
        <path d="M19 32 H45" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="1.6" strokeLinecap="round" />
      </g>
      <circle cx="32" cy="32" r="3.4" fill="#5b4d6e" opacity="0.35" />
    </svg>
  );
}

function GhostIcon({ uid }: IconProps): ReactElement {
  return (
    <svg {...SVG_PROPS}>
      <defs>
        <radialGradient id={`${uid}-glow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-body`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#e0f2fe" />
          <stop offset="50%" stopColor="#7dd3fc" />
          <stop offset="100%" stopColor="#3b82f6" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="27" fill={`url(#${uid}-glow)`} />
      <path
        d="M13 31 C13 16 21 7 32 7 C43 7 51 16 51 31 L51 54 C51 58 47 59 44 56 L41 53 C40 52 38 52 37 54 L34 57 C33 58 31 58 30 57 L27 54 C26 52 24 52 23 53 L20 56 C17 59 13 58 13 54 Z"
        fill={`url(#${uid}-body)`}
        stroke="#dbeafe"
        strokeOpacity="0.55"
        strokeWidth="1.2"
      />
      <path
        d="M17 30 C18 20 24 12 32 11"
        stroke="#ffffff"
        strokeOpacity="0.65"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
      <ellipse cx="24" cy="28" rx="4.2" ry="6" fill="#1e1b4b" />
      <ellipse cx="40" cy="28" rx="4.2" ry="6" fill="#1e1b4b" />
      <circle cx="25" cy="26" r="1.4" fill="#7dd3fc" />
      <circle cx="39" cy="26" r="1.4" fill="#7dd3fc" />
      <ellipse cx="32" cy="41" rx="3.6" ry="5" fill="#1e1b4b" />
      <circle cx="45" cy="46" r="3" fill="#0ea5e9" opacity="0.5" />
      <circle cx="19" cy="47" r="2.2" fill="#0ea5e9" opacity="0.4" />
    </svg>
  );
}

function VampireIcon({ uid }: IconProps): ReactElement {
  return (
    <svg {...SVG_PROPS}>
      <defs>
        <linearGradient id={`${uid}-cape`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2a1445" />
          <stop offset="100%" stopColor="#0f0718" />
        </linearGradient>
        <linearGradient id={`${uid}-red`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#b91c3c" />
          <stop offset="100%" stopColor="#4c0817" />
        </linearGradient>
        <linearGradient id={`${uid}-skin`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff4ec" />
          <stop offset="60%" stopColor="#e3cfd8" />
          <stop offset="100%" stopColor="#a892b8" />
        </linearGradient>
      </defs>
      <path
        d="M6 57 C6 43 13 34 21 31 L32 46 L43 31 C51 34 58 43 58 57 Z"
        fill={`url(#${uid}-cape)`}
        stroke="#7c3aed"
        strokeOpacity="0.45"
        strokeWidth="1"
      />
      <path d="M13 56 C14 46 18 40 23 37 L32 48 L41 37 C46 40 50 46 51 56 Z" fill={`url(#${uid}-red)`} />
      <path
        d="M20 27 C20 16 25 10 32 10 C39 10 44 16 44 27 C44 38 38 47 32 49 C26 47 20 38 20 27 Z"
        fill={`url(#${uid}-skin)`}
        stroke="#3a2540"
        strokeWidth="1.1"
      />
      <path
        d="M18 27 C17 14 24 7 32 7 C40 7 47 14 46 27 L43 22 C40 17 36 15 32 15 C28 15 24 17 21 22 Z"
        fill="#140c20"
      />
      <path d="M32 15 L29 22 L32 19 L35 22 Z" fill="#140c20" />
      <ellipse cx="26" cy="28" rx="3.4" ry="2.2" fill="#ff3355" />
      <ellipse cx="38" cy="28" rx="3.4" ry="2.2" fill="#ff3355" />
      <circle cx="26" cy="28" r="1" fill="#ffe0e6" />
      <circle cx="38" cy="28" r="1" fill="#ffe0e6" />
      <path d="M23 33 L27 35 M41 33 L37 35" stroke="#4a2c55" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M28 42 L32 44 L36 42" stroke="#7a1020" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      <path d="M28.5 43 L29.5 47.5 L31 43.6 Z" fill="#ffffff" />
      <path d="M35.5 43 L34.5 47.5 L33 43.6 Z" fill="#ffffff" />
      <circle cx="32" cy="53" r="2.6" fill="#ff3355" stroke="#ffd0d5" strokeWidth="0.8" />
    </svg>
  );
}

function LichIcon({ uid }: IconProps): ReactElement {
  return (
    <svg {...SVG_PROPS}>
      <defs>
        <radialGradient id={`${uid}-glow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#34d399" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#34d399" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-hood`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5b21b6" />
          <stop offset="55%" stopColor="#2e1065" />
          <stop offset="100%" stopColor="#100719" />
        </linearGradient>
        <linearGradient id={`${uid}-bone`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fffaf0" />
          <stop offset="55%" stopColor="#ddd2b8" />
          <stop offset="100%" stopColor="#9c8f74" />
        </linearGradient>
        <linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff0b3" />
          <stop offset="50%" stopColor="#f2c14e" />
          <stop offset="100%" stopColor="#9a651a" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="34" r="27" fill={`url(#${uid}-glow)`} />
      <path
        d="M11 57 C9 37 15 15 32 5 C49 15 55 37 53 57 Z"
        fill={`url(#${uid}-hood)`}
        stroke="#8b5cf6"
        strokeOpacity="0.5"
        strokeWidth="1.2"
      />
      <path
        d="M18 36 C18 25 24 17 32 17 C40 17 46 25 46 36 C46 42 43 46 39 48 L39 51 L25 51 L25 48 C21 46 18 42 18 36 Z"
        fill={`url(#${uid}-bone)`}
        stroke="#4a3c60"
        strokeWidth="1"
      />
      <ellipse cx="25.5" cy="33" rx="5" ry="5.6" fill="#0b1f15" />
      <ellipse cx="38.5" cy="33" rx="5" ry="5.6" fill="#0b1f15" />
      <circle cx="25.5" cy="33" r="2.2" fill="#7dffb2" />
      <circle cx="38.5" cy="33" r="2.2" fill="#7dffb2" />
      <circle cx="25" cy="32.3" r="0.8" fill="#eafff4" />
      <circle cx="38" cy="32.3" r="0.8" fill="#eafff4" />
      <path d="M32 36 L29 42 L35 42 Z" fill="#10241a" />
      <path d="M28 47 V51 M32 47 V51 M36 47 V51" stroke="#5a4b70" strokeWidth="1.3" strokeLinecap="round" />
      <path
        d="M19 18 L21 7 L26.5 13 L32 3 L37.5 13 L43 7 L45 18 Z"
        fill={`url(#${uid}-gold)`}
        stroke="#6b4a12"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <circle cx="21" cy="7" r="1.8" fill="#fff3c4" />
      <circle cx="32" cy="3.5" r="1.8" fill="#fff3c4" />
      <circle cx="43" cy="7" r="1.8" fill="#fff3c4" />
      <circle cx="32" cy="13" r="1.8" fill="#a78bfa" stroke="#2e1065" strokeWidth="0.6" />
    </svg>
  );
}

function DragonIcon({ uid }: IconProps): ReactElement {
  return (
    <svg {...SVG_PROPS}>
      <defs>
        <radialGradient id={`${uid}-glow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#34d399" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#34d399" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-bone`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#fffaf0" />
          <stop offset="55%" stopColor="#ddd2b8" />
          <stop offset="100%" stopColor="#93856a" />
        </linearGradient>
        <linearGradient id={`${uid}-horn`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#d9ccb0" />
          <stop offset="100%" stopColor="#6b5f48" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="28" fill={`url(#${uid}-glow)`} />
      <path
        d="M19 19 C14 11 9 8 4 9 C9 13 11 19 13 26 Z"
        fill={`url(#${uid}-horn)`}
        stroke="#3f3550"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <path
        d="M45 19 C50 11 55 8 60 9 C55 13 53 19 51 26 Z"
        fill={`url(#${uid}-horn)`}
        stroke="#3f3550"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      <path
        d="M16 25 C16 15 23 9 32 9 C41 9 48 15 48 25 C48 31 46 35 42 39 L42 50 L39 50 L38 43 L35 43 L34 50 L30 50 L29 43 L26 43 L25 50 L22 50 L22 39 C18 35 16 31 16 25 Z"
        fill={`url(#${uid}-bone)`}
        stroke="#4c3f60"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <ellipse cx="24.5" cy="26" rx="5.5" ry="4" transform="rotate(18 24.5 26)" fill="#0b0614" />
      <ellipse cx="39.5" cy="26" rx="5.5" ry="4" transform="rotate(-18 39.5 26)" fill="#0b0614" />
      <circle cx="25" cy="26" r="2" fill="#7dffb2" />
      <circle cx="39" cy="26" r="2" fill="#7dffb2" />
      <circle cx="24.4" cy="25.4" r="0.7" fill="#eafff4" />
      <circle cx="38.4" cy="25.4" r="0.7" fill="#eafff4" />
      <ellipse cx="30" cy="36" rx="1.4" ry="2" fill="#1a1026" />
      <ellipse cx="34" cy="36" rx="1.4" ry="2" fill="#1a1026" />
      <path d="M32 10 L30 15 L33 18 L31 22" stroke="#4c3f60" strokeOpacity="0.6" strokeWidth="1.2" fill="none" strokeLinecap="round" />
      <path d="M18 33 L21 36 M46 33 L43 36" stroke="#4c3f60" strokeOpacity="0.5" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

function WildCrownIcon({ uid }: IconProps): ReactElement {
  return (
    <svg {...SVG_PROPS}>
      <defs>
        <linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff0b3" />
          <stop offset="50%" stopColor="#f2c14e" />
          <stop offset="100%" stopColor="#9a651a" />
        </linearGradient>
        <linearGradient id={`${uid}-flame`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#c6ffe4" />
          <stop offset="50%" stopColor="#34d399" />
          <stop offset="100%" stopColor="#065f46" />
        </linearGradient>
      </defs>
      <path
        d="M11 52 C3 42 8 31 15 28 C11 18 20 9 27 14 C29 3 39 3 41 13 C49 8 57 17 53 27 C59 33 58 44 50 52 Z"
        fill={`url(#${uid}-flame)`}
        opacity="0.55"
      />
      <path
        d="M15 47 L11 25 L22 34 L32 19 L42 34 L53 25 L49 47 Z"
        fill={`url(#${uid}-gold)`}
        stroke="#5c3d0e"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <rect x="15" y="44" width="34" height="9" rx="3" fill="#b9822c" stroke="#5c3d0e" strokeWidth="1.2" />
      <rect x="17" y="45.5" width="30" height="2.2" rx="1.1" fill="#ffe9a3" opacity="0.7" />
      <circle cx="11" cy="25" r="3" fill="#fff3c4" stroke="#5c3d0e" strokeWidth="1" />
      <circle cx="32" cy="19" r="3.2" fill="#fff3c4" stroke="#5c3d0e" strokeWidth="1" />
      <circle cx="53" cy="25" r="3" fill="#fff3c4" stroke="#5c3d0e" strokeWidth="1" />
      <circle cx="24" cy="48.5" r="2" fill="#7dffb2" />
      <circle cx="32" cy="48.5" r="2.4" fill="#c084fc" />
      <circle cx="40" cy="48.5" r="2" fill="#7dffb2" />
      <circle cx="8" cy="12" r="1.2" fill="#c6ffe4" opacity="0.8" />
      <circle cx="56" cy="14" r="1" fill="#c6ffe4" opacity="0.7" />
      <circle cx="7" cy="44" r="0.9" fill="#7dffb2" opacity="0.7" />
    </svg>
  );
}

function BookIcon({ uid }: IconProps): ReactElement {
  return (
    <svg {...SVG_PROPS}>
      <defs>
        <radialGradient id={`${uid}-glow`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#34d399" stopOpacity="0.5" />
          <stop offset="100%" stopColor="#34d399" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}-cover`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4c1d95" />
          <stop offset="55%" stopColor="#2e1065" />
          <stop offset="100%" stopColor="#12081f" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="34" r="28" fill={`url(#${uid}-glow)`} />
      <path
        d="M9 17 C16 13 25 13 32 17 C39 13 48 13 55 17 L55 52 C48 48 39 48 32 53 C25 48 16 48 9 52 Z"
        fill={`url(#${uid}-cover)`}
        stroke="#e3b24c"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M32 17 V53" stroke="#e3b24c" strokeWidth="1.4" />
      <path
        d="M15 24 H24 M15 29 H22 M15 34 H24 M41 24 H49 M43 29 H49 M41 34 H49"
        stroke="#b9a5ff"
        strokeOpacity="0.5"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <ellipse cx="32" cy="28" rx="4.6" ry="5.6" fill="none" stroke="#7dffb2" strokeWidth="2.4" />
      <path d="M32 33.6 V45 M25.5 37 H38.5" stroke="#7dffb2" strokeWidth="2.6" strokeLinecap="round" />
      <path
        d="M9 22 V17 H15 M55 22 V17 H49 M9 47 V52 H15 M55 47 V52 H49"
        stroke="#ffe08a"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
      <circle cx="52" cy="8" r="1.2" fill="#7dffb2" opacity="0.8" />
      <circle cx="10" cy="8" r="1" fill="#7dffb2" opacity="0.6" />
      <circle cx="58" cy="31" r="0.9" fill="#c6ffe4" opacity="0.7" />
    </svg>
  );
}

const ICONS: Record<SymbolId, (props: IconProps) => ReactElement> = {
  candle: CandleIcon,
  raven: RavenIcon,
  skull: SkullIcon,
  bone: BoneIcon,
  ghost: GhostIcon,
  vampire: VampireIcon,
  lich: LichIcon,
  dragon: DragonIcon,
  wild: WildCrownIcon,
  scatter: BookIcon,
};

interface SymbolIconProps {
  readonly symbol: SymbolId;
  readonly className?: string;
}

export default function SymbolIcon({ symbol, className }: SymbolIconProps): ReactElement {
  const uid = `sym${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const Icon = ICONS[symbol];
  return (
    <span className={className === undefined ? 'symbol-icon' : `symbol-icon ${className}`}>
      <Icon uid={uid} />
    </span>
  );
}
