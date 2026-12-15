import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { calculatePitchCurve, validateDeck } from '../../domain/deckMath';
import type { FabDeck } from '../../types/fab';

interface PitchCurveBarProps {
  deck: FabDeck;
}

/**
 * Displays proportional Pitch 1/2/3 curve bars, tabular counts, and format validation status.
 */
export function PitchCurveBar({ deck }: PitchCurveBarProps) {
  const curve = calculatePitchCurve(deck.mainDeck);
  const validation = validateDeck(deck);
  const total = Math.max(1, curve.totalMainDeck);

  const pitch1Pct = (curve.pitch1 / total) * 100;
  const pitch2Pct = (curve.pitch2 / total) * 100;
  const pitch3Pct = (curve.pitch3 / total) * 100;
  const noPitchPct = (curve.noPitch / total) * 100;

  return (
    <section
      aria-label="Curva de Pitch e validação do deck"
      className="flex flex-col gap-3 rounded-xl border border-cashmere/10 bg-slate p-4 shadow-tactile"
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-sm font-semibold tracking-tight text-cashmere">
            Curva de Pitch (Main Deck)
          </h3>
          <p className="text-xs text-muted tabular-nums">
            Total: {curve.totalMainDeck} / {validation.minMainDeck}+ cartas (
            {deck.format === 'cc' ? 'CC' : 'Blitz'})
          </p>
        </div>

        <span
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
            validation.isValid
              ? 'bg-heal-teal/20 text-heal-teal'
              : 'bg-pitch-yellow/20 text-pitch-yellow'
          }`}
        >
          {validation.isValid ? (
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{validation.isValid ? 'Válido' : 'Incompleto'}</span>
        </span>
      </div>

      <div
        className="flex h-3 w-full overflow-hidden rounded-full bg-obsidian"
        role="img"
        aria-label={`Pitch 1: ${curve.pitch1}, Pitch 2: ${curve.pitch2}, Pitch 3: ${curve.pitch3}`}
      >
        {curve.totalMainDeck > 0 && (
          <>
            {curve.pitch1 > 0 && (
              <div className="bg-pitch-red" style={{ width: `${pitch1Pct}%` }} />
            )}
            {curve.pitch2 > 0 && (
              <div className="bg-pitch-yellow" style={{ width: `${pitch2Pct}%` }} />
            )}
            {curve.pitch3 > 0 && (
              <div className="bg-pitch-blue" style={{ width: `${pitch3Pct}%` }} />
            )}
            {curve.noPitch > 0 && (
              <div className="bg-cashmere/25" style={{ width: `${noPitchPct}%` }} />
            )}
          </>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2 text-center tabular-nums">
        <div className="rounded-lg border border-pitch-red/30 bg-elevated px-2 py-2">
          <span className="block text-xs text-muted">Pitch 1</span>
          <strong className="font-display text-lg font-bold text-pitch-red">
            {curve.pitch1}
          </strong>
        </div>
        <div className="rounded-lg border border-pitch-yellow/30 bg-elevated px-2 py-2">
          <span className="block text-xs text-muted">Pitch 2</span>
          <strong className="font-display text-lg font-bold text-pitch-yellow">
            {curve.pitch2}
          </strong>
        </div>
        <div className="rounded-lg border border-pitch-blue/30 bg-elevated px-2 py-2">
          <span className="block text-xs text-muted">Pitch 3</span>
          <strong className="font-display text-lg font-bold text-pitch-blue">
            {curve.pitch3}
          </strong>
        </div>
      </div>

      {curve.noPitch > 0 && (
        <p className="text-xs text-muted tabular-nums">
          Sem Pitch no Main Deck: <strong className="text-cashmere">{curve.noPitch}</strong>
        </p>
      )}

      {validation.warnings.length > 0 && (
        <ul className="flex flex-col gap-1 border-t border-cashmere/10 pt-2 text-xs text-pitch-yellow">
          {validation.warnings.map((warning) => (
            <li key={warning}>{warning}</li>
          ))}
        </ul>
      )}
    </section>
  );
}
