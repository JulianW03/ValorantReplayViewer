import type { z } from 'zod';
import type { PerformanceTier } from '@/lib/ScoringUtils.ts';

export type Tier = z.infer<typeof PerformanceTier>;

export interface TierStyle {
    color: string;
    band: string;
}

export const TIER_STYLES: Record<Tier, TierStyle> = {
    pass: { color: 'oklch(72% 0.11 215)', band: 'oklch(72% 0.11 215 / 0.08)' },
    merit: { color: 'oklch(70% 0.2 330)', band: 'oklch(70% 0.2 330 / 0.16)' },
    distinction: { color: 'oklch(85% 0.15 95)', band: 'oklch(85% 0.15 95 / 0.12)' },
};

