import type { GUID } from '@vrv/shared';
import { useAgentRegistry, useWeaponRegistry } from '@/lib/queries.ts';
import { type FinishingDamage, type KillSource, resolveKillSource } from '@/lib/killSources.ts';

export function useKillSource(damage: FinishingDamage, killerAgentId: GUID | undefined): KillSource {
    return resolveKillSource(damage, killerAgentId, useWeaponRegistry(), useAgentRegistry());
}
