import { useId } from 'react';

interface ManoiCrestProps {
  className?: string;
}

/**
 * Theme-reactive botanical toucan crest whose gradient and foil accents adapt to the active palette.
 */
export function ManoiCrest({ className = 'h-10 w-10' }: ManoiCrestProps) {
  const uid = useId();
  const bgId = `crest-bg-${uid}`;
  const foilId = `crest-foil-${uid}`;

  return (
    <svg
      viewBox="0 0 120 120"
      role="img"
      aria-label="Brasão do Grimório da Illy"
      className={className}
    >
      <defs>
        <radialGradient id={bgId} cx="50%" cy="42%" r="65%">
          <stop offset="0%" stopColor="var(--accent-thyme)" stopOpacity="0.95" />
          <stop offset="62%" stopColor="var(--bg-elevated)" />
          <stop offset="100%" stopColor="var(--bg-obsidian)" />
        </radialGradient>
        <linearGradient id={foilId} x1="15%" y1="10%" x2="85%" y2="90%">
          <stop offset="0%" stopColor="var(--accent-gold)" />
          <stop offset="55%" stopColor="var(--accent-rose)" />
          <stop offset="100%" stopColor="var(--accent-gold)" />
        </linearGradient>
      </defs>

      <rect width="120" height="120" rx="26" fill={`url(#${bgId})`} />
      <rect
        x="8"
        y="8"
        width="104"
        height="104"
        rx="20"
        fill="none"
        stroke={`url(#${foilId})`}
        strokeWidth="2.2"
        strokeOpacity="0.88"
      />
      <rect
        x="13"
        y="13"
        width="94"
        height="94"
        rx="16"
        fill="none"
        stroke="var(--accent-gold)"
        strokeWidth="1"
        strokeOpacity="0.45"
      />

      <g
        fill="none"
        stroke={`url(#${foilId})`}
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {/* Stylized toucan beak and head */}
        <path d="M53 41 C42 39, 31 44, 27 53 C35 51, 44 50, 52 51" />
        <path d="M34 45 C36 47, 36 49, 35 51" strokeOpacity="0.7" />
        <path d="M52 41 C61 40, 67 47, 65 56 C63 63, 59 69, 63 77 C55 76, 48 69, 49 58 C49 54, 50 52, 52 51" />
        <circle cx="55" cy="46.5" r="2.2" fill="var(--accent-gold)" stroke="none" />

        {/* Lifted arcane wing */}
        <path d="M62 55 C72 47, 83 41, 91 39 C88 48, 82 55, 73 60" />
        <path d="M65 60 C76 56, 85 52, 91 49 C86 58, 79 64, 68 66" />
        <path d="M64 65 C74 64, 81 62, 86 59 C81 67, 74 71, 64 71" />

        {/* Tail and branch with botanical leaves */}
        <path d="M63 77 L75 94 L66 95 L57 79" />
        <path d="M29 84 C43 81, 56 80, 72 79" strokeOpacity="0.85" />
        <path d="M35 82 C31 76, 33 70, 39 68 C40 74, 39 79, 35 82 Z" strokeWidth="1.7" />
        <path d="M45 81 C42 74, 45 69, 50 68 C51 74, 49 78, 45 81 Z" strokeWidth="1.7" />
        <path d="M77 77 C83 74, 88 70, 91 65 C84 66, 79 70, 77 77 Z" strokeWidth="1.7" />
      </g>

      {/* Four-point starlight and constellation dots */}
      <path
        d="M78 27 L79.8 31.2 L84 33 L79.8 34.8 L78 39 L76.2 34.8 L72 33 L76.2 31.2 Z"
        fill="var(--accent-gold)"
      />
      <path
        d="M36 59 L37.2 61.8 L40 63 L37.2 64.2 L36 67 L34.8 64.2 L32 63 L34.8 61.8 Z"
        fill="var(--accent-rose)"
      />
      <circle cx="66" cy="30" r="1.6" fill="var(--accent-aurora)" />
      <circle cx="88" cy="82" r="1.5" fill="var(--accent-rose)" />
      <circle cx="32" cy="91" r="1.5" fill="var(--accent-gold)" />
    </svg>
  );
}
