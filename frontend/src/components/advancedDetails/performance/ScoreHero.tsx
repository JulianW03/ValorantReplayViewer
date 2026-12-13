import { motion, type MotionValue, useTransform } from 'motion/react';
import { TIER_STYLES } from '@/components/advancedDetails/performance/performanceTiers.ts';
import { MotionNumber } from '@/components/AnimatedNumber.tsx';
import { useCountUp } from '@/hooks/useCountUp.ts';

const TIER_BLEND_POINTS = 15;
const GLOW_DURATION_SECONDS = 3;

function Glow({ color, opacity }: { color: string; opacity: MotionValue<number> }) {
    return (
        <motion.div
            className={'absolute inset-0 -z-10'}
            style={{
                background: `radial-gradient(ellipse 60% 70% at 50% 110%, ${color}, transparent 70%)`,
                opacity: useTransform(opacity, (o) => o * 0.45),
            }}
        />
    );
}

export function ScoreHero({ score, thresholds }: { score: number; thresholds: { good: number; excellent: number } }) {
    const animated = useCountUp(score);
    const glowScore = useCountUp(score, { duration: GLOW_DURATION_SECONDS });
    const { good, excellent } = thresholds;
    const passOpacity = useTransform(glowScore, [good - TIER_BLEND_POINTS, good + TIER_BLEND_POINTS], [1, 0]);
    const meritOpacity = useTransform(
        glowScore,
        [good - TIER_BLEND_POINTS, good + TIER_BLEND_POINTS, excellent - TIER_BLEND_POINTS, excellent + TIER_BLEND_POINTS],
        [0, 1, 1, 0],
    );
    const distinctionOpacity = useTransform(glowScore, [excellent - TIER_BLEND_POINTS, excellent + TIER_BLEND_POINTS], [0, 1]);

    return (
        <div className={'relative isolate flex h-64 items-center justify-center overflow-hidden rounded-md bg-black/20'}>
            <Glow color={TIER_STYLES.pass.color} opacity={passOpacity} />
            <Glow color={TIER_STYLES.merit.color} opacity={meritOpacity} />
            <Glow color={TIER_STYLES.distinction.color} opacity={distinctionOpacity} />
            <MotionNumber
                value={animated}
                className={'text-8xl font-black tabular-nums leading-none tracking-tight text-white/90'}
            />
        </div>
    );
}
