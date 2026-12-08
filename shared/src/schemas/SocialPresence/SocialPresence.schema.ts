import { z } from 'zod';

export const MatchScoreSchema = z.object({
    ally: z.int(),
    enemy: z.int(),
});

export type MatchScoreDTO = z.infer<typeof MatchScoreSchema>;

export const ValorantPresenceSchema = z.object({
    score: MatchScoreSchema.nullable(),
});

export type ValorantPresenceDTO = z.infer<typeof ValorantPresenceSchema>;

export const SocialPresenceRegistrySchema = z.object({
    valorant: ValorantPresenceSchema.optional(),
});

export type SocialPresenceRegistryDTO = z.infer<typeof SocialPresenceRegistrySchema>;

export const SocialPresenceProductIdSchema = SocialPresenceRegistrySchema.keyof();

export type SocialPresenceProductId = z.infer<typeof SocialPresenceProductIdSchema>;
