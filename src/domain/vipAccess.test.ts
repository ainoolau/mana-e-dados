import { describe, expect, it } from 'vitest';
import { hasVipUnlockQuery, resolveBrandIdentity } from './vipAccess';

describe('vipAccess', () => {
  it('detects private VIP unlock query param safely', () => {
    expect(hasVipUnlockQuery('?chave=tucana')).toBe(true);
    expect(hasVipUnlockQuery('?foo=1&chave=TUCANA')).toBe(true);
    expect(hasVipUnlockQuery('?chave=other')).toBe(false);
    expect(hasVipUnlockQuery('')).toBe(false);
  });

  it('resolves neutral Grimorio FaB branding in public mode', () => {
    expect(resolveBrandIdentity({ isVip: false })).toEqual({
      isVip: false,
      appTitle: 'Grimório FaB',
      playerSeatName: 'Você',
      showDedication: false,
    });

    expect(resolveBrandIdentity({ isVip: false, displayName: 'Pedro' })).toEqual({
      isVip: false,
      appTitle: 'Grimório FaB',
      playerSeatName: 'Pedro',
      showDedication: false,
    });
  });

  it('resolves exclusive Grimorio da Illy branding in VIP mode', () => {
    expect(resolveBrandIdentity({ isVip: true })).toEqual({
      isVip: true,
      appTitle: 'Grimório da Illy',
      playerSeatName: 'Illy',
      showDedication: true,
    });
  });
});
