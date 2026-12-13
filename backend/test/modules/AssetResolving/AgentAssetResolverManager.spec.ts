import { describe, expect, it, vi } from 'vitest';
import { AgentAssetResolverManager } from '@/modules/AssetResolving/Agents/AgentAssetResolverManager';
import { ValorantAssetAPI } from '@/integrations/NotOfficer/ValorantAssetAPI';
import { type AppConfig } from '@/config/configLoader';

const PORT = 3000;
const proxied = (url: string) => `http://127.0.0.1:${PORT}/api/v1/assets/proxy?url=${encodeURIComponent(url)}`;

function agent(overrides: Record<string, unknown> = {}) {
    return {
        uuid: 'chamber',
        displayName: 'Chamber',
        displayIcon: 'https://media.valorant-api.com/agents/chamber/displayicon.png',
        abilities: [
            {
                slot: 'Ultimate',
                displayName: 'Tour De Force',
                description: null,
                displayIcon: 'https://media.valorant-api.com/agents/chamber/abilities/ultimate/displayicon.png',
            },
        ],
        ...overrides,
    };
}

async function loadedManager(agents: unknown[]) {
    const api = { getAgentList: vi.fn().mockResolvedValue(agents) } as unknown as ValorantAssetAPI;
    const config = { configurations: { app: { port: PORT } } } as unknown as AppConfig;
    const manager = new AgentAssetResolverManager(api, config);
    manager.onModuleInit();
    await vi.waitFor(() => expect(manager.getView()).not.toBeNull());
    return manager;
}

describe('AgentAssetResolverManager', () => {
    it('serves top-level and nested asset URLs through the local proxy', async () => {
        const manager = await loadedManager([agent()]);

        const chamber = manager.getKeyView('chamber')!;
        expect(chamber.displayIcon).toBe(proxied('https://media.valorant-api.com/agents/chamber/displayicon.png'));
        expect(chamber.abilities[0].displayIcon).toBe(
            proxied('https://media.valorant-api.com/agents/chamber/abilities/ultimate/displayicon.png'),
        );
    });

});
