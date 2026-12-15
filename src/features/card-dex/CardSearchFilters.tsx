import { Search } from 'lucide-react';
import type { FormEvent } from 'react';
import type { CardLegality, PitchValue } from '../../types/fab';

interface CardSearchFiltersProps {
  name: string;
  cardClass: string;
  cardType: string;
  pitch: PitchValue | '';
  legalIn: CardLegality | '';
  onNameChange: (value: string) => void;
  onClassChange: (value: string) => void;
  onTypeChange: (value: string) => void;
  onPitchChange: (value: PitchValue | '') => void;
  onLegalInChange: (value: CardLegality | '') => void;
  onSubmit: (event: FormEvent) => void;
}

const FAB_CLASSES = [
  'Runeblade',
  'Assassin',
  'Brute',
  'Guardian',
  'Illusionist',
  'Mechanologist',
  'Ninja',
  'Ranger',
  'Warrior',
  'Wizard',
  'Generic',
];

const FAB_TYPES: ReadonlyArray<{ value: string; label: string }> = [
  { value: 'Hero', label: 'Heróis' },
  { value: 'Weapon', label: 'Armas' },
  { value: 'Equipment', label: 'Equipamentos' },
  { value: 'Action', label: 'Ações' },
  { value: 'Attack', label: 'Ataques' },
  { value: 'Instant', label: 'Instantâneas' },
  { value: 'Defense Reaction', label: 'Reação de Defesa' },
  { value: 'Attack Reaction', label: 'Reação de Ataque' },
  { value: 'Lightning', label: 'Talento: Lightning (Aurora)' },
  { value: 'Elemental', label: 'Talento: Elemental' },
  { value: 'Earth', label: 'Talento: Earth' },
  { value: 'Ice', label: 'Talento: Ice' },
  { value: 'Light', label: 'Talento: Light' },
  { value: 'Shadow', label: 'Talento: Shadow' },
  { value: 'Mystic', label: 'Talento: Mystic' },
  { value: 'Draconic', label: 'Talento: Draconic' },
];

/**
 * Search input and type/talent, class, pitch, and format filter controls for GoAgain card queries.
 */
export function CardSearchFilters({
  name,
  cardClass,
  cardType,
  pitch,
  legalIn,
  onNameChange,
  onClassChange,
  onTypeChange,
  onPitchChange,
  onLegalInChange,
  onSubmit,
}: CardSearchFiltersProps) {
  return (
    <form
      onSubmit={onSubmit}
      className="flex flex-col gap-3 rounded-2xl border border-cashmere/10 bg-slate p-4 shadow-tactile"
    >
      <div className="flex gap-2">
        <label htmlFor="card-search-name" className="sr-only">
          Nome da carta
        </label>
        <input
          id="card-search-name"
          type="search"
          value={name}
          onChange={(event) => onNameChange(event.target.value)}
          placeholder="Buscar carta por nome (ex.: Arc Lightning)..."
          className="min-h-12 min-w-0 flex-1 rounded-xl border border-cashmere/15 bg-elevated px-3 text-sm text-cashmere placeholder:text-muted"
        />
        <button
          type="submit"
          className="inline-flex min-h-12 min-w-12 shrink-0 items-center justify-center gap-2 rounded-xl border border-gold/30 bg-thyme px-4 text-sm font-semibold text-cashmere transition-colors duration-100 hover:bg-thyme-hover active:scale-95 touch-manipulation"
        >
          <Search className="h-4 w-4 text-gold" aria-hidden="true" />
          <span>Buscar</span>
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <select
          aria-label="Filtrar por tipo ou talento"
          value={cardType}
          onChange={(event) => onTypeChange(event.target.value)}
          className="min-h-12 rounded-xl border border-cashmere/15 bg-elevated px-3 text-xs font-medium text-cashmere sm:text-sm"
        >
          <option value="">Tipo: Todos</option>
          {FAB_TYPES.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>

        <select
          aria-label="Filtrar por classe"
          value={cardClass}
          onChange={(event) => onClassChange(event.target.value)}
          className="min-h-12 rounded-xl border border-cashmere/15 bg-elevated px-3 text-xs font-medium text-cashmere sm:text-sm"
        >
          <option value="">Classe: Todas</option>
          {FAB_CLASSES.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <select
          aria-label="Filtrar por Pitch"
          value={pitch}
          onChange={(event) => {
            const raw = event.target.value;
            onPitchChange(raw === '1' ? 1 : raw === '2' ? 2 : raw === '3' ? 3 : '');
          }}
          className="min-h-12 rounded-xl border border-cashmere/15 bg-elevated px-3 text-xs font-medium text-cashmere sm:text-sm"
        >
          <option value="">Pitch: Todos</option>
          <option value="1">Pitch 1 (Vermelho)</option>
          <option value="2">Pitch 2 (Amarelo)</option>
          <option value="3">Pitch 3 (Azul)</option>
        </select>

        <select
          aria-label="Filtrar por formato"
          value={legalIn}
          onChange={(event) => onLegalInChange(event.target.value as CardLegality | '')}
          className="min-h-12 rounded-xl border border-cashmere/15 bg-elevated px-3 text-xs font-medium text-cashmere sm:text-sm"
        >
          <option value="">Formato: Todos</option>
          <option value="cc">Classic Constructed</option>
          <option value="blitz">Blitz</option>
          <option value="ll">Living Legend</option>
        </select>
      </div>
    </form>
  );
}
