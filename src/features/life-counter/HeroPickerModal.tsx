import { AnimatePresence, motion } from 'motion/react';
import type { CuratedHero } from '../../domain/fabHeroes';
import type { PlayerSeat } from '../../types/fab';
import { HeroPickerGrid } from './HeroPickerGrid';

interface HeroPickerModalProps {
  isOpen: boolean;
  initialSeat: PlayerSeat;
  heroes: readonly CuratedHero[];
  isSyncing: boolean;
  onClose: () => void;
}

/**
 * Dedicated full-height hero selector sheet prioritizing player cards, search, and a large 3-column roster.
 */
export function HeroPickerModal({
  isOpen,
  initialSeat,
  heroes,
  isSyncing,
  onClose,
}: HeroPickerModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Selecionar heróis"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-end justify-center bg-obsidian/85 p-2 backdrop-blur-xs sm:items-center sm:p-4"
        >
          <motion.div
            initial={{ y: 28, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 24, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            onClick={(event) => event.stopPropagation()}
            className="flex h-[92dvh] w-full max-w-md flex-col overflow-hidden rounded-3xl border border-gold/35 bg-slate p-3 shadow-jewel"
          >
            <HeroPickerGrid
              key={initialSeat}
              initialSeat={initialSeat}
              heroes={heroes}
              isSyncing={isSyncing}
              onClose={onClose}
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
