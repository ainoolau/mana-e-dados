import { type ReactNode, useMemo, useState } from 'react';
import { normalizeCardImageUrl } from '../utils/cardImage';

interface ResilientHeroArtProps {
  src?: string;
  fallbacks?: readonly string[];
  alt: string;
  className: string;
  loading?: 'lazy' | 'eager';
  ariaHidden?: boolean;
  fallbackSlot?: ReactNode;
}

/**
 * Renders hero/card artwork with automatic CDN normalization and silent fallback chain on 404/offline errors.
 */
export function ResilientHeroArt({
  src,
  fallbacks,
  alt,
  className,
  loading = 'eager',
  ariaHidden = false,
  fallbackSlot = null,
}: ResilientHeroArtProps) {
  const candidates = useMemo(() => {
    const list: string[] = [];
    const seen = new Set<string>();
    const add = (url?: string) => {
      const normalized = normalizeCardImageUrl(url);
      if (!normalized || seen.has(normalized)) return;
      seen.add(normalized);
      list.push(normalized);
    };
    add(src);
    if (fallbacks) {
      for (const item of fallbacks) add(item);
    }
    return list;
  }, [src, fallbacks]);

  const signature = candidates.join('|');
  const [failedState, setFailedState] = useState<{ signature: string; index: number }>({
    signature,
    index: 0,
  });

  const activeIndex = failedState.signature === signature ? failedState.index : 0;
  const activeUrl = candidates[activeIndex];

  if (!activeUrl) {
    return <>{fallbackSlot}</>;
  }

  return (
    <img
      src={activeUrl}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      aria-hidden={ariaHidden || undefined}
      onError={() => {
        setFailedState({ signature, index: activeIndex + 1 });
      }}
      className={className}
    />
  );
}
