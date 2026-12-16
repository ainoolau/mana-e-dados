import { Check, Copy, Download, Pencil, Plus, Trash2, X } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import type { FabDeck } from '../../types/fab';

interface DeckToolbarProps {
  decks: FabDeck[];
  activeDeck: FabDeck | null;
  onSelectDeck: (id: string) => void;
  onCreateDeck: (name: string, format: 'cc' | 'blitz') => void;
  onUpdateDeck: (id: string, updates: { name?: string; format?: 'cc' | 'blitz' }) => void;
  onDuplicateDeck: (id: string) => void;
  onDeleteDeck: (id: string) => void;
  onOpenImport: () => void;
}

/**
 * Deck selector, creation form, rename/format editor, duplication, and confirmed deletion controls.
 */
export function DeckToolbar({
  decks,
  activeDeck,
  onSelectDeck,
  onCreateDeck,
  onUpdateDeck,
  onDuplicateDeck,
  onDeleteDeck,
  onOpenImport,
}: DeckToolbarProps) {
  const [mode, setMode] = useState<'idle' | 'create' | 'edit' | 'confirm-delete'>('idle');
  const [draftName, setDraftName] = useState('');
  const [draftFormat, setDraftFormat] = useState<'cc' | 'blitz'>('cc');

  const openCreate = () => {
    setDraftName('');
    setDraftFormat('cc');
    setMode('create');
  };

  const openEdit = () => {
    if (!activeDeck) return;
    setDraftName(activeDeck.name);
    setDraftFormat(activeDeck.format);
    setMode('edit');
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (mode === 'create') {
      onCreateDeck(draftName, draftFormat);
    } else if (mode === 'edit' && activeDeck) {
      onUpdateDeck(activeDeck.id, { name: draftName, format: draftFormat });
    }
    setMode('idle');
  };

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-cashmere/10 bg-slate p-4 shadow-tactile">
      <div className="flex flex-wrap items-center gap-2">
        {decks.length > 0 && (
          <select
            aria-label="Selecionar deck ativo"
            value={activeDeck?.id ?? ''}
            onChange={(event) => {
              onSelectDeck(event.target.value);
              setMode('idle');
            }}
            className="min-h-12 min-w-0 flex-1 rounded-lg border border-cashmere/15 bg-elevated px-3 text-sm font-medium text-cashmere"
          >
            {decks.map((deck) => (
              <option key={deck.id} value={deck.id}>
                {deck.name} ({deck.format === 'cc' ? 'CC' : 'Blitz'})
              </option>
            ))}
          </select>
        )}

        <button
          type="button"
          onClick={openCreate}
          className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-lg bg-thyme px-4 text-sm font-semibold text-cashmere transition-colors duration-100 hover:bg-thyme-hover touch-manipulation"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Novo Deck</span>
        </button>

        <button
          type="button"
          onClick={onOpenImport}
          className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-lg border border-gold/35 bg-elevated px-3.5 text-sm font-semibold text-gold transition-colors duration-100 hover:border-gold touch-manipulation"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>Importar Fabrary</span>
        </button>
      </div>

      {activeDeck && mode === 'idle' && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={openEdit}
            className="inline-flex min-h-12 items-center gap-1.5 rounded-lg bg-elevated px-3 text-xs font-medium text-cashmere transition-colors duration-100 hover:text-gold touch-manipulation"
          >
            <Pencil className="h-4 w-4" aria-hidden="true" />
            <span>Editar</span>
          </button>

          <button
            type="button"
            onClick={() => onDuplicateDeck(activeDeck.id)}
            className="inline-flex min-h-12 items-center gap-1.5 rounded-lg bg-elevated px-3 text-xs font-medium text-cashmere transition-colors duration-100 hover:text-gold touch-manipulation"
          >
            <Copy className="h-4 w-4" aria-hidden="true" />
            <span>Duplicar</span>
          </button>

          <button
            type="button"
            onClick={() => setMode('confirm-delete')}
            className="inline-flex min-h-12 items-center gap-1.5 rounded-lg bg-elevated px-3 text-xs font-medium text-pitch-red transition-colors duration-100 hover:bg-pitch-red/15 touch-manipulation"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>Excluir</span>
          </button>
        </div>
      )}

      {(mode === 'create' || mode === 'edit') && (
        <form onSubmit={handleSubmit} className="flex flex-col gap-2 border-t border-cashmere/10 pt-3">
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={draftName}
              onChange={(event) => setDraftName(event.target.value)}
              placeholder="Nome do deck (ex.: Bravo CC)"
              aria-label="Nome do deck"
              className="min-h-12 min-w-0 flex-1 rounded-lg border border-cashmere/15 bg-elevated px-3 text-sm text-cashmere placeholder:text-muted"
            />
            <select
              aria-label="Formato do deck"
              value={draftFormat}
              onChange={(event) => setDraftFormat(event.target.value as 'cc' | 'blitz')}
              className="min-h-12 rounded-lg border border-cashmere/15 bg-elevated px-3 text-sm text-cashmere"
            >
              <option value="cc">Classic Constructed (60+)</option>
              <option value="blitz">Blitz (40+)</option>
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setMode('idle')}
              className="inline-flex min-h-12 items-center gap-1 rounded-lg bg-elevated px-4 text-xs font-medium text-muted hover:text-cashmere touch-manipulation"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              <span>Cancelar</span>
            </button>
            <button
              type="submit"
              className="inline-flex min-h-12 items-center gap-1 rounded-lg bg-thyme px-4 text-xs font-semibold text-cashmere hover:bg-thyme-hover touch-manipulation"
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>{mode === 'create' ? 'Criar Deck' : 'Salvar'}</span>
            </button>
          </div>
        </form>
      )}

      {mode === 'confirm-delete' && activeDeck && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-pitch-red/40 bg-pitch-red/10 p-3">
          <p className="text-xs font-medium text-cashmere">
            Excluir o deck <strong>{activeDeck.name}</strong>?
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setMode('idle')}
              className="min-h-12 rounded-lg bg-elevated px-3 text-xs font-medium text-cashmere touch-manipulation"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => {
                onDeleteDeck(activeDeck.id);
                setMode('idle');
              }}
              className="min-h-12 rounded-lg bg-pitch-red px-3 text-xs font-semibold text-obsidian touch-manipulation"
            >
              Confirmar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
