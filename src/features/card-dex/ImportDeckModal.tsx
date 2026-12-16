import { Download, Link2, Loader2, Sparkles, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useMemo, useState } from 'react';
import {
  buildCanonicalFabraryUrl,
  countParsedFabrarySections,
  extractFabraryDeckId,
  parseFabraryDeckText,
} from '../../domain/fabraryParser';
import { fetchFabraryMetadata, resolveFabraryDeck, type ResolvedDeckDraft } from '../../services/fabraryImporter';
import { triggerHaptic } from '../../utils/haptics';

interface ImportDeckModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImported: (draft: ResolvedDeckDraft) => void;
}

/**
 * Modal for importing a Fabrary deck via public link metadata and Export -> Text list.
 */
export function ImportDeckModal({ isOpen, onClose, onImported }: ImportDeckModalProps) {
  const [fabraryUrl, setFabraryUrl] = useState('');
  const [rawText, setRawText] = useState('');
  const [deckName, setDeckName] = useState('');
  const [deckFormat, setDeckFormat] = useState<'cc' | 'blitz'>('cc');
  const [detectedHero, setDetectedHero] = useState('');
  const [linkStatus, setLinkStatus] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isReadingLink, setIsReadingLink] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isImporting) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, isImporting, onClose]);

  const parsed = useMemo(() => parseFabraryDeckText(rawText), [rawText]);
  const counts = useMemo(() => countParsedFabrarySections(parsed), [parsed]);
  const pct = progress && progress.total > 0 ? Math.round((progress.done / progress.total) * 100) : 0;

  const handleTextChange = (value: string) => {
    setRawText(value);
    setErrorMsg(null);
    const next = parseFabraryDeckText(value);
    if (next.name && !deckName.trim()) setDeckName(next.name);
    if (next.format) setDeckFormat(next.format);
    if (next.heroName && !detectedHero.trim()) setDetectedHero(next.heroName);
    if (next.sourceUrl && !fabraryUrl.trim()) setFabraryUrl(next.sourceUrl);
  };

  const handleReadLink = async () => {
    setErrorMsg(null);
    setLinkStatus(null);
    setIsReadingLink(true);
    triggerHaptic(15);
    try {
      const preview = await fetchFabraryMetadata(fabraryUrl);
      setFabraryUrl(preview.sourceUrl);
      if (preview.name) setDeckName(preview.name);
      if (preview.format) setDeckFormat(preview.format);
      if (preview.heroName) setDetectedHero(preview.heroName);
      setLinkStatus(
        preview.heroName
          ? `Deck encontrado (${preview.heroName}). Cole a lista Export -> Text abaixo.`
          : 'Metadados lidos! Cole a lista Export -> Text abaixo para importar.',
      );
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : 'Falha ao ler link do Fabrary.');
    } finally {
      setIsReadingLink(false);
    }
  };

  const handleImport = async () => {
    if (counts.total === 0) {
      setErrorMsg('Cole a lista de cartas do Fabrary (Export -> Text) antes de importar.');
      return;
    }
    setErrorMsg(null);
    setIsImporting(true);
    setProgress({ done: 0, total: parsed.cards.length });
    triggerHaptic(20);
    try {
      const deckId = extractFabraryDeckId(fabraryUrl);
      const sourceUrl = deckId ? buildCanonicalFabraryUrl(deckId) : parsed.sourceUrl;
      const draft = await resolveFabraryDeck(
        {
          ...parsed,
          name: deckName.trim() || parsed.name,
          format: deckFormat,
          heroName: detectedHero.trim() || parsed.heroName,
          ...(sourceUrl ? { sourceUrl } : {}),
        },
        (done, total) => setProgress({ done, total }),
      );
      onImported(draft);
      setFabraryUrl('');
      setRawText('');
      setDeckName('');
      setDetectedHero('');
      setLinkStatus(null);
      setProgress(null);
      onClose();
    } catch {
      setErrorMsg('Não foi possível importar o deck. Tente novamente.');
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div role="dialog" aria-modal="true" aria-labelledby="import-fabrary-title" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => !isImporting && onClose()} className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/85 p-4 backdrop-blur-xs">
          <motion.div initial={{ scale: 0.95, opacity: 0, y: 16 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 12 }} transition={{ type: 'spring', stiffness: 420, damping: 30 }} onClick={(event) => event.stopPropagation()} className="flex max-h-[90dvh] w-full max-w-lg flex-col gap-3 overflow-y-auto rounded-2xl border border-gold/35 bg-slate p-5 shadow-jewel">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 id="import-fabrary-title" className="font-display text-lg font-bold text-cashmere">Importar do Fabrary</h2>
                <p className="text-xs text-muted">Leia o link público e cole a lista exportada em texto.</p>
              </div>
              <button type="button" disabled={isImporting} onClick={onClose} aria-label="Fechar importador do Fabrary" className="flex min-h-11 min-w-11 items-center justify-center rounded-full bg-elevated text-muted hover:text-cashmere touch-manipulation">
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="fabrary-link-input" className="text-xs font-semibold text-cashmere">Link do Fabrary</label>
              <div className="flex gap-2">
                <input id="fabrary-link-input" type="url" value={fabraryUrl} onChange={(e) => setFabraryUrl(e.target.value)} placeholder="https://fabrary.net/decks/..." className="min-h-12 min-w-0 flex-1 rounded-lg border border-cashmere/15 bg-elevated px-3 text-sm text-cashmere placeholder:text-muted" />
                <button type="button" disabled={!fabraryUrl.trim() || isReadingLink || isImporting} onClick={() => void handleReadLink()} className="inline-flex min-h-12 shrink-0 items-center gap-1.5 rounded-lg border border-gold/40 bg-elevated px-3 text-xs font-semibold text-gold hover:border-gold disabled:opacity-50 touch-manipulation">
                  {isReadingLink ? <Loader2 className="h-4 w-4 animate-spin" /> : <Link2 className="h-4 w-4" />}
                  <span>Ler Link</span>
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <input type="text" aria-label="Nome do deck importado" value={deckName} onChange={(e) => setDeckName(e.target.value)} placeholder={detectedHero ? `${detectedHero} (Fabrary)` : 'Nome do deck'} className="min-h-12 min-w-0 flex-1 rounded-lg border border-cashmere/15 bg-elevated px-3 text-sm text-cashmere placeholder:text-muted" />
              <select aria-label="Formato do deck importado" value={deckFormat} onChange={(e) => setDeckFormat(e.target.value as 'cc' | 'blitz')} className="min-h-12 rounded-lg border border-cashmere/15 bg-elevated px-3 text-sm text-cashmere">
                <option value="cc">Classic Constructed</option>
                <option value="blitz">Blitz</option>
              </select>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="fabrary-text-input" className="text-xs font-semibold text-cashmere">Lista de cartas do Fabrary (Export -&gt; Text)</label>
              <textarea id="fabrary-text-input" rows={5} value={rawText} onChange={(e) => handleTextChange(e.target.value)} placeholder={'No Fabrary: abra o deck -> Export -> Text -> Copy e cole aqui.\nEx: 3x Arc Lightning (yellow)'} className="w-full rounded-lg border border-cashmere/15 bg-elevated p-3 font-mono text-xs text-cashmere placeholder:text-muted" />
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted tabular-nums">
                <span>Herói: {counts.hero} · Equip: {counts.equipment} · Main: {counts.mainDeck} · Side: {counts.sideboard}</span>
                {detectedHero && <span className="text-gold">Herói: {detectedHero}</span>}
              </div>
            </div>

            {linkStatus && <p className="rounded-lg bg-heal-teal/15 px-3 py-2 text-xs text-heal-teal">{linkStatus}</p>}
            {errorMsg && <p className="rounded-lg bg-pitch-red/15 px-3 py-2 text-xs text-pitch-red">{errorMsg}</p>}

            {isImporting && progress && (
              <div className="flex flex-col gap-1">
                <div className="flex justify-between text-xs text-cashmere tabular-nums">
                  <span>Buscando artes na GoAgain API...</span>
                  <span>{progress.done}/{progress.total}</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-obsidian">
                  <div className="h-full rounded-full bg-gold transition-all duration-150" style={{ width: `${pct}%` }} />
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-1">
              <button type="button" disabled={isImporting} onClick={onClose} className="min-h-12 rounded-lg bg-elevated px-4 text-xs font-medium text-muted hover:text-cashmere touch-manipulation">Cancelar</button>
              <button type="button" disabled={isImporting || counts.total === 0} onClick={() => void handleImport()} className="inline-flex min-h-12 items-center gap-1.5 rounded-lg bg-thyme px-4 text-xs font-semibold text-cashmere hover:bg-thyme-hover disabled:opacity-50 touch-manipulation">
                {isImporting ? <Sparkles className="h-4 w-4 animate-pulse text-gold" /> : <Download className="h-4 w-4 text-gold" />}
                <span>{isImporting ? 'Importando...' : 'Importar Deck'}</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
