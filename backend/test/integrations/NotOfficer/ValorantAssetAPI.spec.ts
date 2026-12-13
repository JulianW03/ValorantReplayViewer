import { afterEach, describe, expect, it, vi } from 'vitest';
import { ValorantAssetAPI } from '@/integrations/NotOfficer/ValorantAssetAPI';

function agent(abilities: unknown) {
    return {
        displayName: 'Sova',
        description: null,
        developerName: 'Hunter',
        releaseDate: '2020-04-05T00:00:00.000Z',
        uuid: 'ded3520f-4264-bfed-162d-b080e2abccf9',
        characterTags: null,
        displayIcon: null,
        displayIconSmall: null,
        bustPortrait: null,
        fullPortrait: null,
        fullPortraitV2: null,
        killfeedPortrait: null,
        homeScreenPromoTileImage: null,
        abilities,
        background: null,
        backgroundGradientColors: null,
        assetPath: 'ShooterGame/Content/Characters/Hunter/Hunter_PrimaryAsset',
        isFullPortraitRightFacing: false,
        isPlayableCharacter: false,
        isAvailableForTest: false,
        isBaseContent: false,
    };
}

function serve(data: unknown) {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => ({ status: 200, data }) }));
}

describe('ValorantAssetAPI.getAgentList', () => {
    afterEach(() => vi.unstubAllGlobals());

    it('treats agents without abilities as having none', async () => {
        serve([agent(null)]);

        const [sova] = await new ValorantAssetAPI('https://valorant-api.test').getAgentList();

        expect(sova.abilities).toEqual([]);
    });

    it('keeps the abilities of agents that have them', async () => {
        const ultimate = { slot: 'Ultimate', displayName: "Hunter's Fury", description: null, displayIcon: null };
        serve([agent([ultimate])]);

        const [sova] = await new ValorantAssetAPI('https://valorant-api.test').getAgentList();

        expect(sova.abilities).toEqual([ultimate]);
    });
});
