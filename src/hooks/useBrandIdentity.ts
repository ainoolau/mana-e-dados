import { type BrandIdentity, resolveBrandIdentity } from '../domain/vipAccess';
import { useAuthStore } from '../stores/useAuthStore';

/**
 * Returns the active public ("Grimório FaB") or VIP ("Grimório da Illy") brand identity.
 */
export function useBrandIdentity(): BrandIdentity {
  const isCloudVip = useAuthStore((state) => state.isCloudVip);
  const localVipUnlocked = useAuthStore((state) => state.localVipUnlocked);
  const displayName = useAuthStore((state) => state.displayName);

  return resolveBrandIdentity({
    isVip: isCloudVip || localVipUnlocked,
    displayName,
  });
}
