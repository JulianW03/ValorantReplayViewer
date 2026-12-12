import type { AgentAbility, AgentAbilitySlot, AgentAssetDTO, GUID, WeaponAssetDTO } from '@vrv/shared';

export type KillSourceStrategy =
    | { kind: 'weapon'; weaponId: GUID }
    | { kind: 'ability'; agentId: GUID; slot: AgentAbilitySlot };

export type KillSource =
    | { kind: 'weapon'; weapon: WeaponAssetDTO }
    | { kind: 'ability'; agent: AgentAssetDTO; ability: AgentAbility }
    | { kind: 'unresolved'; label: string };

export interface FinishingDamage {
    damageType: string;
    damageItem?: string | null;
}

const AGENTS = {
    CHAMBER: '22697a3d-45bf-8dd7-4fec-84a9e28c69d7',
    NEON: 'bb2a4828-46eb-8cd1-e765-15848195d751',
} as const;

const KILL_SOURCE_REGISTRY: Record<string, KillSourceStrategy> = {
    '39099FB5-4293-DEF4-1E09-2E9080CE7456': { kind: 'ability', agentId: AGENTS.CHAMBER, slot: 'Ultimate' },
    '856D9A7E-4B06-DC37-15DC-9D809C37CB90': { kind: 'ability', agentId: AGENTS.CHAMBER, slot: 'Ability1' },
    '95336AE4-45D4-1032-CFAF-6BAD01910607': { kind: 'ability', agentId: AGENTS.NEON, slot: 'Ultimate' },
};

const RIOT_ABILITY_SLOTS: Record<string, AgentAbilitySlot> = {
    Ability1: 'Ability1',
    Ability2: 'Ability2',
    GrenadeAbility: 'Grenade',
    Ultimate: 'Ultimate',
};

export function killSourceStrategy(damage: FinishingDamage, killerAgentId: GUID | undefined): KillSourceStrategy | undefined {
    const item = damage.damageItem ?? '';
    const registered = KILL_SOURCE_REGISTRY[item.toUpperCase()];
    if (registered) return registered;

    if (damage.damageType === 'Weapon' && item) return { kind: 'weapon', weaponId: item };

    const slot = RIOT_ABILITY_SLOTS[item];
    if (damage.damageType === 'Ability' && slot && killerAgentId) return { kind: 'ability', agentId: killerAgentId, slot };

    return undefined;
}

export function resolveKillSource(
    damage: FinishingDamage,
    killerAgentId: GUID | undefined,
    weapons: Record<string, WeaponAssetDTO> | null | undefined,
    agents: Record<string, AgentAssetDTO> | null | undefined,
): KillSource {
    const strategy = killSourceStrategy(damage, killerAgentId);

    switch (strategy?.kind) {
        case 'weapon': {
            const weapon = weapons?.[strategy.weaponId.toLowerCase()];
            if (weapon) return { kind: 'weapon', weapon };
            break;
        }
        case 'ability': {
            const agent = agents?.[strategy.agentId.toLowerCase()];
            const ability = agent?.abilities.find((candidate) => candidate.slot === strategy.slot);
            if (agent && ability) return { kind: 'ability', agent, ability };
            return { kind: 'unresolved', label: strategy.slot };
        }
    }

    return { kind: 'unresolved', label: damage.damageType };
}
