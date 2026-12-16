import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useId } from 'react';
import { useBrandIdentity } from '../hooks/useBrandIdentity';

interface SplashScreenProps {
  visible: boolean;
  onFinish: () => void;
}

const SPLASH_DURATION_MS = 1750;
const wingPivot = { transformOrigin: '60px 57px', transformBox: 'view-box' as const };

/**
 * Color-synchronized boutique PWA splash screen featuring a landing, wing-flapping toucan crest.
 */
export function SplashScreen({ visible, onFinish }: SplashScreenProps) {
  const uid = useId();
  const bgId = `splash-bg-${uid}`;
  const foilId = `splash-foil-${uid}`;
  const brand = useBrandIdentity();

  useEffect(() => {
    if (!visible) return;
    const timer = window.setTimeout(onFinish, SPLASH_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [visible, onFinish]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="status"
          aria-label={`Carregando ${brand.appTitle}`}
          onClick={onFinish}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.03 }}
          transition={{ duration: 0.42, ease: 'easeInOut' }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-obsidian px-6 select-none"
        >
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
            style={{
              background:
                'radial-gradient(circle at 50% 44%, var(--accent-glow) 0%, transparent 64%)',
            }}
            className="pointer-events-none absolute inset-0"
          />

          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="relative z-10 h-36 w-36 rounded-3xl shadow-jewel"
          >
            <svg viewBox="0 0 120 120" aria-hidden="true" className="h-full w-full overflow-visible">
              <defs>
                <radialGradient id={bgId} cx="50%" cy="42%" r="68%">
                  <stop offset="0%" stopColor="var(--bg-elevated)" />
                  <stop offset="62%" stopColor="var(--bg-slate)" />
                  <stop offset="100%" stopColor="var(--bg-obsidian)" />
                </radialGradient>
                <linearGradient id={foilId} x1="15%" y1="10%" x2="85%" y2="90%">
                  <stop offset="0%" stopColor="var(--accent-gold)" />
                  <stop offset="55%" stopColor="var(--accent-rose)" />
                  <stop offset="100%" stopColor="var(--accent-gold)" />
                </linearGradient>
              </defs>

              <rect width="120" height="120" rx="28" fill={`url(#${bgId})`} />
              <motion.rect
                x="8"
                y="8"
                width="104"
                height="104"
                rx="22"
                fill="none"
                stroke={`url(#${foilId})`}
                strokeWidth="2.1"
                initial={{ pathLength: 0.25, opacity: 0.4 }}
                animate={{ pathLength: 1, opacity: 0.92 }}
                transition={{ duration: 0.85, ease: 'easeOut' }}
              />
              <rect
                x="13"
                y="13"
                width="94"
                height="94"
                rx="17"
                fill="none"
                stroke="var(--accent-gold)"
                strokeWidth="0.9"
                strokeOpacity="0.4"
              />

              {/* Botanical perch branch & leaves */}
              <motion.g
                fill="none"
                stroke={`url(#${foilId})`}
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.12 }}
              >
                <path d="M29 84 C43 81, 56 80, 72 79" strokeWidth="2.1" strokeOpacity="0.85" />
                <path d="M35 82 C31 76, 33 70, 39 68 C40 74, 39 79, 35 82 Z" strokeWidth="1.6" />
                <path d="M45 81 C42 74, 45 69, 50 68 C51 74, 49 78, 45 81 Z" strokeWidth="1.6" />
                <path d="M77 77 C83 74, 88 70, 91 65 C84 66, 79 70, 77 77 Z" strokeWidth="1.6" />
              </motion.g>

              {/* Landing toucan with articulated flapping wing */}
              <motion.g
                fill="none"
                stroke={`url(#${foilId})`}
                strokeWidth="2.3"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ y: -22, x: -6, opacity: 0, scale: 0.9 }}
                animate={{ y: 0, x: 0, opacity: 1, scale: 1 }}
                transition={{ type: 'spring', stiffness: 170, damping: 16, delay: 0.08 }}
              >
                <path d="M53 41 C42 39, 31 44, 27 53 C35 51, 44 50, 52 51" />
                <path d="M34 45 C36 47, 36 49, 35 51" strokeOpacity="0.7" />
                <path d="M52 41 C61 40, 67 47, 65 56 C63 63, 59 69, 63 77 C55 76, 48 69, 49 58 C49 54, 50 52, 52 51" />
                <path d="M63 77 L75 94 L66 95 L57 79" />
                <circle cx="55" cy="46.5" r="2.2" fill="var(--accent-gold)" stroke="none" />

                <motion.g
                  style={wingPivot}
                  initial={{ rotate: -34 }}
                  animate={{ rotate: [-34, 16, -24, 10, -8, 0] }}
                  transition={{ duration: 1.05, delay: 0.08, ease: 'easeInOut' }}
                >
                  <path d="M62 55 C72 47, 83 41, 91 39 C88 48, 82 55, 73 60" />
                  <path d="M65 60 C76 56, 85 52, 91 49 C86 58, 79 64, 68 66" />
                  <path d="M64 65 C74 64, 81 62, 86 59 C81 67, 74 71, 64 71" />
                </motion.g>
              </motion.g>

              {/* Twinkling starlight */}
              <motion.path
                d="M78 26 L79.9 30.8 L84.8 32.7 L79.9 34.6 L78 39.4 L76.1 34.6 L71.2 32.7 L76.1 30.8 Z"
                fill="var(--accent-gold)"
                style={{ transformOrigin: '78px 32.7px', transformBox: 'view-box' }}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: [0, 1.3, 0.9, 1.05], opacity: [0, 1, 0.75, 1] }}
                transition={{ duration: 0.85, delay: 0.45 }}
              />
              <motion.path
                d="M36 59 L37.3 61.8 L40.2 63 L37.3 64.2 L36 67 L34.7 64.2 L31.8 63 L34.7 61.8 Z"
                fill="var(--accent-rose)"
                style={{ transformOrigin: '36px 63px', transformBox: 'view-box' }}
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: [0, 1.25, 0.95, 1], opacity: [0, 1, 0.8, 1] }}
                transition={{ duration: 0.75, delay: 0.62 }}
              />
              <motion.circle
                cx="66"
                cy="29"
                r="1.7"
                fill="var(--accent-aurora)"
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 1, 0.4, 1] }}
                transition={{ duration: 0.9, delay: 0.55 }}
              />
            </svg>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.48, ease: 'easeOut' }}
            className="relative z-10 mt-6 flex flex-col items-center text-center"
          >
            <h1 className="font-serif text-3xl font-bold tracking-wide text-cashmere">
              {brand.appTitle}
            </h1>
            <motion.div
              aria-hidden="true"
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.68, ease: 'easeOut' }}
              className="mt-2.5 h-px w-28 bg-gradient-to-r from-transparent via-gold to-transparent"
            />
            <p className="mt-2 text-xs font-semibold tracking-[0.22em] text-rose uppercase">
              Flesh &amp; Blood
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
