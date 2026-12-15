import { motion } from 'motion/react';
import type { AppTab } from '../stores/useAppStore';

interface NavTabIconProps {
  tab: AppTab;
  animateKey: number;
  isActive: boolean;
}

const SVG_BASE = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.85,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true as const,
  className: 'relative z-10 h-5 w-5 overflow-visible',
};

const origin = (x: string, y: string) => ({
  transformOrigin: `${x} ${y}`,
  transformBox: 'view-box' as const,
});

/**
 * Custom micro-animated SVG icons for each bottom navigation tab:
 * clashing swords (Mesa), shuffling cards (Cartas), turning book pages (Diário), shaking d20 (Dados).
 */
export function NavTabIcon({ tab, animateKey, isActive }: NavTabIconProps) {
  const play = isActive && animateKey > 0;

  if (tab === 'table') {
    return (
      <svg {...SVG_BASE}>
        <motion.g
          key={`sword-l-${animateKey}`}
          style={origin('12px', '12px')}
          initial={{ rotate: 0, x: 0 }}
          animate={play ? { rotate: [0, -26, 10, 0], x: [0, -2, 1.2, 0] } : { rotate: 0, x: 0 }}
          transition={{ duration: 0.52, ease: 'easeInOut' }}
        >
          <path d="M5 19 L18.5 5.5 M14.5 5.5 L18.5 5.5 L18.5 9.5 M6.5 14.5 L9.5 17.5 M4 20 L6.5 17.5" />
        </motion.g>

        <motion.g
          key={`sword-r-${animateKey}`}
          style={origin('12px', '12px')}
          initial={{ rotate: 0, x: 0 }}
          animate={play ? { rotate: [0, 26, -10, 0], x: [0, 2, -1.2, 0] } : { rotate: 0, x: 0 }}
          transition={{ duration: 0.52, ease: 'easeInOut' }}
        >
          <path d="M19 19 L5.5 5.5 M9.5 5.5 L5.5 5.5 L5.5 9.5 M17.5 14.5 L14.5 17.5 M20 20 L17.5 17.5" />
        </motion.g>

        <motion.path
          key={`spark-${animateKey}`}
          d="M12 6.5 L12.9 10.1 L16.5 11 L12.9 11.9 L12 15.5 L11.1 11.9 L7.5 11 L11.1 10.1 Z"
          fill="var(--accent-gold)"
          stroke="none"
          style={origin('12px', '11px')}
          initial={{ scale: 0, opacity: 0 }}
          animate={play ? { scale: [0, 1.45, 0], opacity: [0, 1, 0] } : { scale: 0, opacity: 0 }}
          transition={{ duration: 0.45, delay: 0.16, ease: 'easeOut' }}
        />
      </svg>
    );
  }

  if (tab === 'cards') {
    return (
      <svg {...SVG_BASE}>
        <motion.rect
          key={`card-b-${animateKey}`}
          x="5.5"
          y="4.5"
          width="11"
          height="15"
          rx="2"
          style={origin('11px', '19px')}
          initial={{ x: 0, rotate: 0 }}
          animate={play ? { x: [0, -4.5, 0], rotate: [0, -18, 0] } : { x: 0, rotate: 0 }}
          transition={{ duration: 0.54, ease: 'easeInOut' }}
        />
        <motion.rect
          key={`card-m-${animateKey}`}
          x="7.5"
          y="4.5"
          width="11"
          height="15"
          rx="2"
          fill="var(--bg-slate)"
          style={origin('13px', '19px')}
          initial={{ y: 0, rotate: 0 }}
          animate={play ? { y: [0, -3.5, 0], rotate: [0, 3, 0] } : { y: 0, rotate: 0 }}
          transition={{ duration: 0.48, ease: 'easeInOut' }}
        />
        <motion.g
          key={`card-f-${animateKey}`}
          style={origin('14px', '19px')}
          initial={{ x: 0, y: 0, rotate: 0 }}
          animate={
            play
              ? { x: [0, 4.5, 0], y: [0, -2, 0], rotate: [0, 18, 0] }
              : { x: 0, y: 0, rotate: 0 }
          }
          transition={{ duration: 0.54, ease: 'easeInOut' }}
        >
          <rect x="8.5" y="5.5" width="10.5" height="14" rx="2" fill="var(--bg-elevated)" />
          <path d="M11.5 10.5 H16 M11.5 14 H14.5" strokeWidth="1.5" />
        </motion.g>
      </svg>
    );
  }

  if (tab === 'journal') {
    return (
      <svg {...SVG_BASE}>
        <path d="M2.5 6.5 C5.5 5.2, 9 5.5, 12 7.5 C15 5.5, 18.5 5.2, 21.5 6.5 V19 C18.5 17.8, 15 18, 12 19.8 C9 18, 5.5 17.8, 2.5 19 Z M12 7.5 V19.8" />
        <motion.path
          key={`page-a-${animateKey}`}
          d="M12 7.5 C14.8 5.9, 17.6 5.8, 19.6 6.8 V17.2 C17.6 16.3, 14.8 16.4, 12 18.2 Z"
          fill="var(--bg-elevated)"
          style={origin('12px', '13px')}
          initial={{ scaleX: 1 }}
          animate={play ? { scaleX: [1, 0.08, -0.95, 0.08, 1] } : { scaleX: 1 }}
          transition={{ duration: 0.62, ease: 'easeInOut' }}
        />
        <motion.path
          key={`page-b-${animateKey}`}
          d="M12 7.5 C9.2 5.9, 6.4 5.8, 4.4 6.8 V17.2 C6.4 16.3, 9.2 16.4, 12 18.2 Z"
          fill="var(--bg-slate)"
          fillOpacity="0.6"
          style={origin('12px', '13px')}
          initial={{ scaleX: 1 }}
          animate={play ? { scaleX: [1, 0.85, 0.2, 1] } : { scaleX: 1 }}
          transition={{ duration: 0.54, delay: 0.12, ease: 'easeInOut' }}
        />
      </svg>
    );
  }

  return (
    <motion.svg
      key={`dice-${animateKey}`}
      {...SVG_BASE}
      initial={{ rotate: 0, y: 0, scale: 1 }}
      animate={
        play
          ? {
              rotate: [0, -28, 24, -16, 10, 0],
              y: [0, -4, 1.5, -2, 0],
              scale: [1, 1.14, 0.96, 1.06, 1],
            }
          : { rotate: 0, y: 0, scale: 1 }
      }
      transition={{ duration: 0.58, ease: 'easeInOut' }}
    >
      <polygon points="12,2.5 20.5,7.3 20.5,16.7 12,21.5 3.5,16.7 3.5,7.3" />
      <polygon points="12,6.2 17.5,15.4 6.5,15.4" strokeWidth="1.4" />
      <path d="M12 2.5 L12 6.2 M20.5 16.7 L17.5 15.4 M3.5 16.7 L6.5 15.4" strokeWidth="1.3" />
    </motion.svg>
  );
}
