import { Check } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import {
  JOURNAL_ACCENT_OPTIONS,
  type JournalAccentColor,
} from './accentStyles';

interface OpponentCreateFormProps {
  onSubmit: (input: {
    name: string;
    mainHero?: string;
    accentColor: JournalAccentColor;
  }) => void;
  onCancel: () => void;
}

/**
 * Compact form to register a new local opponent profile with semantic accent color.
 */
export function OpponentCreateForm({ onSubmit, onCancel }: OpponentCreateFormProps) {
  const [name, setName] = useState('');
  const [mainHero, setMainHero] = useState('');
  const [accentColor, setAccentColor] = useState<JournalAccentColor>('gold');

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim()) {
      return;
    }
    onSubmit({
      name: name.trim(),
      mainHero: mainHero.trim() || undefined,
      accentColor,
    });
    setName('');
    setMainHero('');
    setAccentColor('gold');
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-3 rounded-xl border border-gold/45 bg-slate p-4 shadow-tactile"
    >
      <h2 className="font-display text-base font-semibold text-gold">
        Cadastrar Pessoa
      </h2>

      <div className="flex flex-col gap-1">
        <label htmlFor="new-opponent-name" className="text-xs font-medium text-cashmere">
          Nome *
        </label>
        <input
          id="new-opponent-name"
          type="text"
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Ex.: Lucas"
          className="min-h-12 rounded-lg border border-cashmere/15 bg-elevated px-3 text-sm text-cashmere placeholder:text-muted"
        />
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="new-opponent-hero" className="text-xs font-medium text-cashmere">
          Herói principal (opcional)
        </label>
        <input
          id="new-opponent-hero"
          type="text"
          value={mainHero}
          onChange={(event) => setMainHero(event.target.value)}
          placeholder="Ex.: Bravo, Showstopper"
          className="min-h-12 rounded-lg border border-cashmere/15 bg-elevated px-3 text-sm text-cashmere placeholder:text-muted"
        />
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-xs font-medium text-cashmere">Cor de destaque</span>
        <div className="flex flex-wrap gap-2">
          {JOURNAL_ACCENT_OPTIONS.map((option) => {
            const isSelected = accentColor === option.key;
            return (
              <button
                key={option.key}
                type="button"
                aria-label={`Cor ${option.label}`}
                aria-pressed={isSelected}
                onClick={() => setAccentColor(option.key)}
                className={`flex min-h-12 min-w-12 items-center justify-center rounded-lg border transition-transform duration-100 active:scale-95 touch-manipulation ${
                  isSelected ? 'border-gold bg-elevated' : 'border-cashmere/10 bg-obsidian'
                }`}
              >
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full ${option.dotClass}`}
                >
                  {isSelected && (
                    <Check className="h-3.5 w-3.5 text-obsidian" aria-hidden="true" />
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex justify-end gap-2 pt-1">
        <button
          type="button"
          onClick={onCancel}
          className="min-h-12 rounded-lg border border-cashmere/15 bg-elevated px-4 text-sm font-medium text-cashmere touch-manipulation"
        >
          Cancelar
        </button>
        <button
          type="submit"
          className="min-h-12 rounded-lg bg-thyme px-4 text-sm font-medium text-cashmere transition-colors duration-100 hover:bg-thyme-hover touch-manipulation"
        >
          Salvar Pessoa
        </button>
      </div>
    </form>
  );
}
