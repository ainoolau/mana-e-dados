import { THEME_OPTIONS, useAppStore } from '../stores/useAppStore';
import { triggerHaptic } from '../utils/haptics';

/**
 * Reusable 60-30-10 color palette selector shared across AboutModal and MatchSetupSheet.
 */
export function ThemePalettePicker() {
  const theme = useAppStore((state) => state.theme);
  const setTheme = useAppStore((state) => state.setTheme);

  return (
    <div className="space-y-2">
      {THEME_OPTIONS.map((option) => {
        const isActive = theme === option.id;
        return (
          <button
            key={option.id}
            type="button"
            onClick={() => {
              triggerHaptic(15);
              setTheme(option.id);
            }}
            aria-pressed={isActive}
            className={`flex min-h-12 w-full items-center justify-between rounded-2xl border px-3.5 py-2 text-left transition-all active:scale-98 touch-manipulation ${
              isActive
                ? 'border-gold bg-elevated shadow-tactile'
                : 'border-cashmere/10 bg-obsidian/55 hover:border-cashmere/25'
            }`}
          >
            <div>
              <span className="block font-display text-sm font-semibold text-cashmere">
                {option.name}
              </span>
              <span className="block text-xs text-muted">{option.subtitle}</span>
            </div>
            <div className="flex items-center gap-1.5" aria-hidden="true">
              {option.swatches.map((hex) => (
                <span
                  key={hex}
                  style={{ backgroundColor: hex }}
                  className="h-4.5 w-4.5 rounded-full border border-cashmere/25"
                />
              ))}
            </div>
          </button>
        );
      })}
    </div>
  );
}
