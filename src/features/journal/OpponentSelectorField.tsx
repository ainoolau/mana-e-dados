import type { OpponentProfile } from '../../types/journal';

interface OpponentSelectorFieldProps {
  opponents: OpponentProfile[];
  opponentId: string;
  newOpponentName: string;
  onOpponentIdChange: (value: string) => void;
  onNewOpponentNameChange: (value: string) => void;
}

const INPUT_CLASS =
  'min-h-12 rounded-lg border border-cashmere/15 bg-elevated px-3 text-sm text-cashmere placeholder:text-muted';

/**
 * Renders either an opponent dropdown or an inline new-opponent input when none exist yet.
 */
export function OpponentSelectorField({
  opponents,
  opponentId,
  newOpponentName,
  onOpponentIdChange,
  onNewOpponentNameChange,
}: OpponentSelectorFieldProps) {
  if (opponents.length === 0) {
    return (
      <div className="flex flex-col gap-1">
        <label htmlFor="matchup-new-opponent" className="text-xs font-medium text-cashmere">
          Nome do oponente *
        </label>
        <input
          id="matchup-new-opponent"
          type="text"
          required
          value={newOpponentName}
          onChange={(event) => onNewOpponentNameChange(event.target.value)}
          placeholder="Ex.: Lucas (cria ficha automaticamente)"
          className={INPUT_CLASS}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor="matchup-opponent-select" className="text-xs font-medium text-cashmere">
        Oponente *
      </label>
      <select
        id="matchup-opponent-select"
        value={opponentId}
        onChange={(event) => onOpponentIdChange(event.target.value)}
        className={INPUT_CLASS}
      >
        {opponents.map((opponent) => (
          <option key={opponent.id} value={opponent.id}>
            {opponent.name}
            {opponent.mainHero ? ` (${opponent.mainHero})` : ''}
          </option>
        ))}
      </select>
    </div>
  );
}
