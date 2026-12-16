export const VIP_QUERY_PARAM = 'chave';
export const VIP_UNLOCK_CODE = 'tucana';

export interface BrandIdentity {
  isVip: boolean;
  appTitle: string;
  playerSeatName: string;
  showDedication: boolean;
}

/**
 * Checks whether a URL query string carries the private VIP unlock parameter.
 */
export function hasVipUnlockQuery(search: string): boolean {
  if (!search) {
    return false;
  }
  const params = new URLSearchParams(search);
  const value = params.get(VIP_QUERY_PARAM)?.trim().toLowerCase();
  return value === VIP_UNLOCK_CODE;
}

/**
 * Resolves public ("Grimório FaB") vs VIP ("Grimório da Illy") branding and player seat label.
 */
export function resolveBrandIdentity(options: {
  isVip: boolean;
  displayName?: string;
}): BrandIdentity {
  const customName = options.displayName?.trim();

  if (options.isVip) {
    return {
      isVip: true,
      appTitle: 'Grimório da Illy',
      playerSeatName: customName || 'Illy',
      showDedication: true,
    };
  }

  return {
    isVip: false,
    appTitle: 'Grimório FaB',
    playerSeatName: customName || 'Você',
    showDedication: false,
  };
}
