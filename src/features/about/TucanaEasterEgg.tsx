import { Sparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { triggerHaptic } from '../../utils/haptics';

const TUCANA_CALL_STEPS = [
  { line: 'Toque no Brasão Manoi...', sub: 'Segredo entre o Sul e Brasília' },
  { line: 'A-a...', sub: 'Mais um toque!' },
  { line: 'i-i...', sub: 'Quase lá, pitica...' },
  { line: 'tuc-tuc...', sub: 'Responde agora!' },
  {
    line: 'TEU PRIMO!!',
    sub: 'Go Again, minha Tucana · (um cheiro na Bicha Pinga também)',
  },
] as const;

/**
 * Interactive Manoi crest easter egg celebrating the "A-a, i-i, tuc-tuc... teu primo!" inside joke.
 */
export function TucanaEasterEgg() {
  const [step, setStep] = useState(0);
  const current = TUCANA_CALL_STEPS[step] ?? TUCANA_CALL_STEPS[0];
  const isFinale = step === TUCANA_CALL_STEPS.length - 1;

  const handleTap = () => {
    const nextStep = (step + 1) % TUCANA_CALL_STEPS.length;
    triggerHaptic(nextStep === TUCANA_CALL_STEPS.length - 1 ? 45 : 15);
    setStep(nextStep);
  };

  return (
    <div className="flex flex-col items-center rounded-2xl border border-gold/30 bg-obsidian/70 px-4 py-4 text-center">
      <motion.button
        type="button"
        onClick={handleTap}
        whileTap={{ scale: 0.92 }}
        animate={isFinale ? { rotate: [0, -6, 6, -3, 0], scale: [1, 1.08, 1] } : undefined}
        transition={{ duration: 0.45 }}
        aria-label="Brasão Manoi — tocar para revelar o segredo da Tucana"
        className="relative rounded-2xl p-0.5 shadow-jewel touch-manipulation"
      >
        <img
          src="/icons/icon-192.png"
          alt="Brasão Manoi"
          className="h-20 w-20 rounded-2xl border border-gold/55 object-cover"
        />
        {isFinale && (
          <motion.span
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="absolute -top-2 -right-2 flex h-7 w-7 items-center justify-center rounded-full bg-gold text-obsidian shadow-tactile"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </motion.span>
        )}
      </motion.button>

      <div className="mt-3 min-h-[3.25rem]">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
          >
            <p
              className={`font-serif text-lg font-bold ${
                isFinale ? 'text-gold' : 'text-cashmere'
              }`}
            >
              {current.line}
            </p>
            <p className="mt-0.5 text-xs text-rose">{current.sub}</p>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
