import { z } from 'zod';

export const RiotValorantPresenceSchema = z.object({
    product: z.literal('valorant'),
    productData: z.object({
        partyPresenceData: z.object({
            partyOwnerMatchScoreAllyTeam: z.int(),
            partyOwnerMatchScoreEnemyTeam: z.int(),
        }),
    }).nullable(),
});
