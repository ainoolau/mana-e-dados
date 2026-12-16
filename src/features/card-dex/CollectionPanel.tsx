import { BookOpen, Minus, Plus, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useCollectionStore } from '../../stores/useCollectionStore';
import type { PitchValue } from '../../types/fab';
import { triggerHaptic } from '../../utils/haptics';
import { getPitchMeta } from './pitchStyles';

interface CollectionPanelProps {
  onGoToSearch: () => void;
}

type PitchFilter = 'all' | PitchValue | 'none';

const PITCH_FILTERS: Array<{ value: PitchFilter; label: string }> = [
  { value: 'all', label: 'Todos' },
  { value: 1, label: 'Pitch 1' },
  { value: 2, label: 'Pitch 2' },
  { value: 3, label: 'Pitch 3' },
  { value: 'none', label: 'Sem Pitch' },
];

/**
 * Displays the user's owned Flesh and Blood cards with search, pitch filter, and -1/+1 controls.
 */
export function CollectionPanel({ onGoToSearch }: CollectionPanelProps) {
  const itemsMap = useCollectionStore((state) => state.items);
  const adjustOwnedQuantity = useCollectionStore((state) => state.adjustOwnedQuantity);
  const [query, setQuery] = useState('');
  const [pitchFilter, setPitchFilter] = useState<PitchFilter>('all');

  const allItems = useMemo(
    () =>
      Object.entries(itemsMap)
        .map(([key, item]) => ({ key, ...item }))
        .sort((a, b) => a.card.name.localeCompare(b.card.name, 'pt-BR')),
    [itemsMap],
  );

  const totalCopies = useMemo(
    () => allItems.reduce((sum, item) => sum + item.ownedQuantity, 0),
    [allItems],
  );

  const filteredItems = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return allItems.filter(({ card }) => {
      const matchesName =
        normalizedQuery === '' || card.name.toLowerCase().includes(normalizedQuery);
      const matchesPitch =
        pitchFilter === 'all'
          ? true
          : pitchFilter === 'none'
            ? card.pitch === null
            : card.pitch === pitchFilter;
      return matchesName && matchesPitch;
    });
  }, [allItems, query, pitchFilter]);

  if (allItems.length === 0) {
    return (
      <div className="rounded-xl border border-cashmere/10 bg-slate p-6 text-center shadow-tactile">
        <BookOpen className="mx-auto h-8 w-8 text-gold/80" aria-hidden="true" />
        <p className="mt-2 font-display text-base font-semibold text-cashmere">
          Sua coleção ainda está vazia
        </p>
        <p className="mt-1 text-sm leading-relaxed text-muted">
          Marque quantas cópias você possui direto na aba Buscar ou nos seus Decks para
          acompanhar o que falta montar.
        </p>
        <button
          type="button"
          onClick={onGoToSearch}
          className="mt-4 inline-flex min-h-12 items-center justify-center rounded-lg bg-thyme px-5 text-sm font-semibold text-cashmere transition-colors hover:bg-thyme-hover touch-manipulation"
        >
          Buscar cartas
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <section className="flex flex-col gap-3 rounded-xl border border-cashmere/10 bg-slate p-4 shadow-tactile">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-base font-semibold tracking-tight text-cashmere">
            Minha Coleção
          </h2>
          <p className="text-xs text-muted tabular-nums">
            <strong className="text-cashmere">{allItems.length}</strong> cartas únicas ·{' '}
            <strong className="text-gold">{totalCopies}</strong> cópias
          </p>
        </div>

        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Filtrar por nome da carta..."
            aria-label="Filtrar cartas da minha coleção por nome"
            className="min-h-12 w-full rounded-lg border border-cashmere/15 bg-elevated pl-9 pr-3 text-sm text-cashmere placeholder:text-muted"
          />
        </div>

        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrar por pitch">
          {PITCH_FILTERS.map((option) => {
            const active = pitchFilter === option.value;
            return (
              <button
                key={String(option.value)}
                type="button"
                onClick={() => setPitchFilter(option.value)}
                aria-pressed={active}
                className={`min-h-10 rounded-lg border px-3 text-xs font-semibold transition-colors touch-manipulation ${
                  active
                    ? 'border-gold/50 bg-elevated text-gold'
                    : 'border-cashmere/10 bg-obsidian/60 text-muted hover:text-cashmere'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </section>

      {filteredItems.length === 0 ? (
        <div className="rounded-xl border border-cashmere/10 bg-slate p-5 text-center text-sm text-muted">
          Nenhuma carta da sua coleção corresponde ao filtro atual.
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {filteredItems.map(({ key, card, ownedQuantity }) => {
            const pitchMeta = getPitchMeta(card.pitch);
            return (
              <li
                key={key}
                className="flex items-center justify-between gap-2 overflow-hidden rounded-xl border border-cashmere/10 bg-slate pr-2 shadow-tactile"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <span className={`h-14 w-1.5 shrink-0 ${pitchMeta.barClass}`} aria-hidden="true" />
                  <div className="min-w-0 flex-1 py-2">
                    <p className="truncate text-sm font-semibold text-cashmere">{card.name}</p>
                    <p className="truncate text-xs text-muted">
                      {pitchMeta.label} · {card.types.join(' · ') || 'Carta FaB'}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic(15);
                      adjustOwnedQuantity(card, -1);
                    }}
                    aria-label={`Remover uma cópia de ${card.name} da coleção`}
                    className="flex min-h-12 min-w-12 items-center justify-center rounded-lg bg-elevated text-cashmere transition-colors hover:bg-obsidian touch-manipulation"
                  >
                    <Minus className="h-4 w-4" aria-hidden="true" />
                  </button>

                  <span className="min-w-8 text-center font-display text-sm font-bold text-gold tabular-nums">
                    {ownedQuantity}
                  </span>

                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic(15);
                      adjustOwnedQuantity(card, 1);
                    }}
                    aria-label={`Adicionar uma cópia de ${card.name} à coleção`}
                    className="flex min-h-12 min-w-12 items-center justify-center rounded-lg bg-elevated text-cashmere transition-colors hover:bg-obsidian touch-manipulation"
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
