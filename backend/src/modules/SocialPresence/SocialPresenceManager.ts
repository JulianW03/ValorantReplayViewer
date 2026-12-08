import { Injectable } from '@nestjs/common';
import { z } from 'zod';
import { IMapDataManager } from '@/core/data/interfaces/IMapDataManager';
import { SocialPresenceSessionV1 } from '../../../gen';
import { SimpleEventBus } from '@/core/events/SimpleEventBus';
import { SimpleMapDataManager } from '@/core/data/SimpleMapDataManager';
import {
    OutputMappingRecomputingMapBehavior,
} from '@/core/data/behaviors/viewMapping/OutputMappingRecomputingMapBehavior';
import { EmittingMapDataBehavior } from '@/core/data/behaviors/emission/EmittingMapDataBehavior';
import { MappingError } from '@/core/data/behaviors/viewMapping/MappingError';
import { ValorantPresenceDTO } from '@vrv/shared';
import { RiotValorantPresenceSchema } from '@/modules/SocialPresence/RiotValorantPresence.schema';

@Injectable()
export class SocialPresenceManager implements IMapDataManager<string, SocialPresenceSessionV1, ValorantPresenceDTO> {
    private readonly manager: IMapDataManager<string, SocialPresenceSessionV1, ValorantPresenceDTO>;

    constructor(
        readonly eventBus: SimpleEventBus,
    ) {
        const store = new SimpleMapDataManager<string, SocialPresenceSessionV1>();
        const mapped = new OutputMappingRecomputingMapBehavior(store, SocialPresenceManager.map);
        this.manager = new EmittingMapDataBehavior(mapped, eventBus, this.constructor.name);
    }

    private static map(session: SocialPresenceSessionV1): ValorantPresenceDTO {
        const parsed = RiotValorantPresenceSchema.safeParse(session);
        if (!parsed.success) {
            throw new MappingError(
                `Valorant presence does not match the expected Riot shape:\n${z.prettifyError(parsed.error)}`,
            );
        }
        const party = parsed.data.productData?.partyPresenceData;
        return {
            score: party
                ? { ally: party.partyOwnerMatchScoreAllyTeam, enemy: party.partyOwnerMatchScoreEnemyTeam }
                : null,
        };
    }

    getKeyView(key: string): ValorantPresenceDTO | null {
        return this.manager.getKeyView(key);
    }

    getView(): Record<string, ValorantPresenceDTO> | null {
        return this.manager.getView();
    }

    updateKeyValue(key: string, value: SocialPresenceSessionV1): void {
        this.manager.updateKeyValue(key, value);
    }

    updateKeyValueBatch(entries: Record<string, SocialPresenceSessionV1>): void {
        this.manager.updateKeyValueBatch(entries);
    }

    updateValue(entries: Record<string, SocialPresenceSessionV1>): void {
        this.manager.updateValue(entries);
    }

    deleteKey(key: string): void {
        this.manager.deleteKey(key);
    }

    deleteState(): void {
        this.manager.deleteState();
    }
}
