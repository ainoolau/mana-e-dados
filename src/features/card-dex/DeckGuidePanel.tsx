import { BookOpen, ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import { buildCanonicalFabraryUrl, extractFabraryDeckId } from '../../domain/fabraryParser';
import type { FabDeck } from '../../types/fab';

interface DeckGuidePanelProps {
  deck: FabDeck;
  onUpdateGuide: (id: string, updates: { sourceUrl?: string; guideNotes?: string }) => void;
}

/**
 * Collapsible deck guide, sideboard plan notes, and optional Fabrary source link.
 */
export function DeckGuidePanel({ deck, onUpdateGuide }: DeckGuidePanelProps) {
  const [isExpanded, setIsExpanded] = useState(
    Boolean(deck.sourceUrl || deck.guideNotes),
  );

  const validDeckId = deck.sourceUrl ? extractFabraryDeckId(deck.sourceUrl) : null;
  const safeFabraryUrl = validDeckId ? buildCanonicalFabraryUrl(validDeckId) : null;
  const hasContent = Boolean(deck.sourceUrl || deck.guideNotes?.trim());

  return (
    <section
      aria-label="Guia do deck e link do Fabrary"
      className="flex flex-col gap-3 rounded-xl border border-cashmere/10 bg-slate p-4 shadow-tactile"
    >
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          aria-expanded={isExpanded}
          className="flex min-h-11 flex-1 items-center gap-2 text-left touch-manipulation"
        >
          <BookOpen className="h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <h3 className="font-display text-sm font-semibold tracking-tight text-cashmere">
              Guia do Deck &amp; Plano de Sideboard
            </h3>
            <p className="text-xs text-muted">
              {hasContent
                ? 'Anotações e link salvos automaticamente'
                : 'Adicione plano de sideboard e link do Fabrary'}
            </p>
          </div>
          {isExpanded ? (
            <ChevronUp className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
          )}
        </button>

        {safeFabraryUrl && (
          <a
            href={safeFabraryUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-lg border border-gold/35 bg-elevated px-3 text-xs font-semibold text-gold transition-colors hover:border-gold touch-manipulation"
          >
            <span>Abrir no Fabrary</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        )}
      </div>

      {isExpanded && (
        <div className="flex flex-col gap-3 border-t border-cashmere/10 pt-3">
          <div className="flex flex-col gap-1">
            <label htmlFor={`deck-fabrary-url-${deck.id}`} className="text-xs font-medium text-muted">
              Link do deck no Fabrary (opcional)
            </label>
            <input
              id={`deck-fabrary-url-${deck.id}`}
              type="url"
              value={deck.sourceUrl ?? ''}
              onChange={(event) => onUpdateGuide(deck.id, { sourceUrl: event.target.value })}
              placeholder="https://fabrary.net/decks/..."
              className="min-h-11 rounded-lg border border-cashmere/15 bg-elevated px-3 text-sm text-cashmere placeholder:text-muted"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor={`deck-guide-notes-${deck.id}`} className="text-xs font-medium text-muted">
              Guia do Deck &amp; Plano de Sideboard
            </label>
            <textarea
              id={`deck-guide-notes-${deck.id}`}
              rows={4}
              value={deck.guideNotes ?? ''}
              onChange={(event) => onUpdateGuide(deck.id, { guideNotes: event.target.value })}
              placeholder="Ex.: Contra Guardian -> entrar 2x Sink Below e Nullrune Boots; manter 60 cartas no game 1..."
              className="w-full rounded-lg border border-cashmere/15 bg-elevated p-3 text-sm leading-relaxed text-cashmere placeholder:text-muted"
            />
          </div>
        </div>
      )}
    </section>
  );
}
