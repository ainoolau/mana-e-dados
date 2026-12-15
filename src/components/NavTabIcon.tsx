import { motion } from 'motion/react';
import type { AppTab } from '../stores/useAppStore';

interface NavTabIconProps {
  tab: AppTab;
  animateKey: number;
  isActive: boolean;
}

/**
 * Custom micro-animated SVG icons for each bottom navigation tab:
 * clashing swords (Mesa), shuffling cards (Cartas), turning book pages (Diário), shaking d20 (Dados).
 */
export function NavTabIcon({ tab, animateKey, isActive }: NavTabIconProps) {
  if (tab === 'table') {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="relative z-10 h-5 w-5 overflow-visible"
      >
        <motion.g
          key={`sword-l-${animateKey}`}
          style={{ originX: '12px', originY: '12px' }}
          initial={false}
          animate={isActive ? { rotate: [0, -18, 8, 0], x: [0, -1.5, 1, 0] } : { rotate: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
        >
          <path d="M5 19 L18.5 5.5" />
          <path d="M14.5 5.5 L18.5 5.5 L18.5 9.5" />
          <path d="M6.5 14.5 L9.5 17.5" />
          <path d="M4 20 L6.5 17.5" />
        </motion.g>

        <motion.g
          key={`sword-r-${animateKey}`}
          style={{ originX: '12px', originY: '12px' }}
          initial={false}
          animate={isActive ? { rotate: [0, 18, -8, 0], x: [0, 1.5, -1, 0] } : { rotate: 0 }}
          transition={{ duration: 0.45, ease: 'easeOut' }}
        >
          <path d="M19 19 L5.5 5.5" />
          <path d="M9.5 5.5 L5.5 5.5 L5.5 9.5" />
          <path d="M17.5 14.5 L14.5 17.5" />
          <path d="M20 20 L17.5 17.5" />
        </motion.g>

        <motion.path
          key={`spark-${animateKey}`}
          d="M12 7.5 L12.7 10.3 L15.5 11 L12.7 11.7 L12 14.5 L11.3 11.7 L8.5 11 L11.3 10.3 Z"
          fill="currentColor"
          stroke="none"
          style={{ originX: '12px', originY: '11px' }}
          initial={{ scale: 0, opacity: 0 }}
          animate={
            isActive
              ? { scale: [0, 1.35, 0], opacity: [0, 1, 0] }
              : { scale: 0, opacity: 0 }
          }
          transition={{ duration: 0.42, delay: 0.12 }}
        />
      </svg>
    );
  }

  if (tab === 'cards') {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="relative z-10 h-5 w-5 overflow-visible"
      >
        <motion.rect
          key={`card-back-${animateKey}`}
          x="5.5"
          y="4.5"
          width="11"
          height="15"
          rx="2"
          style={{ originX: '11px', originY: '19px' }}
          initial={false}
          animate={
            isActive
              ? { x: [0, -3.5, 0], rotate: [0, -14, 0] }
              : { x: 0, rotate: 0 }
          }
          transition={{ duration: 0.48, ease: 'easeInOut' }}
        />
        <motion.rect
          key={`card-mid-${animateKey}`}
          x="7.5"
          y="4.5"
          width="11"
          height="15"
          rx="2"
          fill="var(--bg-slate)"
          style={{ originX: '13px', originY: '19px' }}
          initial={false}
          animate={
            isActive
              ? { y: [0, -2.5, 0], rotate: [0, 2, 0] }
              : { y: 0, rotate: 0 }
          }
          transition={{ duration: 0.42, ease: 'easeInOut' }}
        />
        <motion.g
          key={`card-front-${animateKey}`}
          style={{ originX: '14px', originY: '19px' }}
          initial={false}
          animate={
            isActive
              ? { x: [0, 3.5, 0], y: [0, -1.5, 0], rotate: [0, 13, 0] }
              : { x: 0, y: 0, rotate: 0 }
          }
          transition={{ duration: 0.48, ease: 'easeInOut' }}
        >
          <rect x="8.5" y="5.5" width="10.5" height="14" rx="2" fill="var(--bg-elevated)" />
          <path d="M11.5 10.5 H16" strokeWidth="1.5" />
          <path d="M11.5 14 H14.5" strokeWidth="1.5" />
        </motion.g>
      </svg>
    );
  }

  if (tab === 'journal') {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="relative z-10 h-5 w-5 overflow-visible"
      >
        <path d="M2.5 6.5 C5.5 5.2, 9 5.5, 12 7.5 C15 5.5, 18.5 5.2, 21.5 6.5 V19 C18.5 17.8, 15 18, 12 19.8 C9 18, 5.5 17.8, 2.5 19 Z" />
        <path d="M12 7.5 V19.8" />
        <motion.path
          key={`page-flip-${animateKey}`}
          d="M12 7.5 C14.8 5.9, 17.6 5.8, 19.6 6.8 V17.2 C17.6 16.3, 14.8 16.4, 12 18.2 Z"
          fill="var(--bg-elevated)"
          style={{ originX: '12px', originY: '13px' }}
          initial={false}
          animate={
            isActive
              ? { scaleX: [1, 0.12, -0.92, 0.12, 1] }
              : { scaleX: 1 }
          }
          transition={{ duration: 0.56, ease: 'easeInOut' }}
        />
      </svg>
    );
  }

  return (
    <motion.svg
      key={`dice-shake-${animateKey}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      initial={false}
      animate={
        isActive
          ? {
              rotate: [0, -22, 20, -14, 8, 0],
              y: [0, -2.5, 1, -1.5, 0],
            }
          : { rotate: 0, y: 0 }
      }
      transition={{ duration: 0.52, ease: 'easeInOut' }}
      className="relative z-10 h-5 w-5 overflow-visible"
    >
      <polygon points="12,2.5 20.5,7.3 20.5,16.7 12,21.5 3.5,16.7 3.5,7.3" />
      <polygon points="12,6.2 17.5,15.4 6.5,15.4" strokeWidth="1.4" />
      <path d="M12 2.5 L12 6.2 M20.5 16.7 L17.5 15.4 M3.5 16.7 L6.5 15.4" strokeWidth="1.3" />
    </motion.svg>
  );
}
