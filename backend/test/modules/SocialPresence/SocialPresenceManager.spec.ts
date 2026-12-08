import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ConsoleLogger, Logger, LoggerService } from '@nestjs/common';
import { SimpleEventBus } from '@/core/events/SimpleEventBus';
import { SocialPresenceManager } from '@/modules/SocialPresence/SocialPresenceManager';
import { SocialPresenceSessionV1 } from '../../../gen';

const valorantPresence: SocialPresenceSessionV1 = {
    product: 'valorant',
    productData: {
        partyPresenceData: { partyOwnerMatchScoreAllyTeam: 7, partyOwnerMatchScoreEnemyTeam: 4 },
    },
};

const legacyFlatPresence = {
    product: 'valorant',
    region: 'eu1',
    productData: { partyOwnerMatchScoreAllyTeam: 3, partyOwnerMatchScoreEnemyTeam: 5 },
} as SocialPresenceSessionV1;

describe('SocialPresenceManager', () => {
    let manager: SocialPresenceManager;
    let publish: ReturnType<typeof vi.fn>;
    let warnings: string[];

    beforeEach(() => {
        warnings = [];
        const captureLogger: LoggerService = {
            log: () => undefined,
            error: () => undefined,
            warn: (message: unknown) => {
                warnings.push(String(message));
            },
        };
        Logger.overrideLogger(captureLogger);

        publish = vi.fn();
        manager = new SocialPresenceManager({ publish } as unknown as SimpleEventBus);
    });

    afterEach(() => {
        Logger.overrideLogger(new ConsoleLogger());
    });

    it('maps a Riot Valorant presence to its match score', () => {
        manager.updateValue({ valorant: valorantPresence });

        expect(manager.getView()).toEqual({ valorant: { score: { ally: 7, enemy: 4 } } });
        expect(warnings).toEqual([]);
    });

    it('maps a Valorant presence without product data to no score', () => {
        manager.updateValue({
            valorant: { ...valorantPresence, productData: null } as unknown as SocialPresenceSessionV1,
        });

        expect(manager.getKeyView('valorant')).toEqual({ score: null });
        expect(warnings).toEqual([]);
    });

    it('logs a warning and keeps the last good presence when Riot sends an unexpected shape', () => {
        manager.updateValue({ valorant: valorantPresence });

        manager.updateValue({ valorant: legacyFlatPresence });

        expect(manager.getKeyView('valorant')).toEqual({ score: { ally: 7, enemy: 4 } });
        const lastPayload = publish.mock.calls.at(-1)?.[0]?.payload?.value;
        expect(lastPayload).toEqual({ valorant: { score: { ally: 7, enemy: 4 } } });
        expect(warnings).toHaveLength(1);
        expect(warnings[0]).toContain('partyPresenceData');
    });

    it('clears the state on deleteState', () => {
        manager.updateValue({ valorant: valorantPresence });

        manager.deleteState();

        expect(manager.getView()).toBeNull();
    });
});
