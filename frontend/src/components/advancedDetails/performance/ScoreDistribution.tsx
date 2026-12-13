import { useId } from 'react';
import { AnimatePresence, motion, useTransform } from 'motion/react';
import type { z } from 'zod';
import type { GUID, TWO_TEAMS_TEAM_ID } from '@vrv/shared';
import type { GraphDefinition } from '@/lib/ScoringUtils.ts';
import { TEAM_COLORS } from '@/components/advancedDetails/players/teamColors.ts';
import { AgentIcon } from '@/components/advancedDetails/players/AgentIcon.tsx';
import { TIER_STYLES, type Tier } from '@/components/advancedDetails/performance/performanceTiers.ts';
import { MotionNumber } from '@/components/AnimatedNumber.tsx';
import { useCountUp } from '@/hooks/useCountUp.ts';

const WIDTH = 1000;
const HEIGHT = 240;
const TOP_PAD = 30;
const SAMPLES = 200;
const COLOR_BLEND = 0.04;

export interface OtherScore {
    subject: GUID;
    score: number;
    teamId: TWO_TEAMS_TEAM_ID;
    agentId: string;
    name: string;
}

interface Band {
    tier: Tier;
    from: number;
    to: number;
}

const pct = (value: number, total: number) => `${(value / total) * 100}%`;

export function ScoreDistribution({ graph, score, others, onSelectOther }: {
    graph: z.infer<typeof GraphDefinition>;
    score: number;
    others: OtherScore[];
    onSelectOther: (subject: GUID) => void;
}) {
    const gradientId = useId();
    const { min, max, average, tierThresholds } = graph;
    const span = max - min;
    // Riot only ships mean and cutoffs, so the curve is a normal approximation like the in-game one.
    const sigma = span / 6;
    const density = (x: number) => Math.exp(-0.5 * ((x - average) / sigma) ** 2);

    const toX = (value: number) => ((value - min) / span) * WIDTH;
    const toY = (value: number) => TOP_PAD + (1 - density(value)) * (HEIGHT - TOP_PAD);
    const offset = (value: number) => (value - min) / span;

    const clampToScale = (value: number) => Math.min(max, Math.max(min, value));
    const animatedScore = useCountUp(clampToScale(score), { from: min });
    const markerLeft = useTransform(animatedScore, (v) => pct(toX(v), WIDTH));
    const markerTop = useTransform(animatedScore, (v) => pct(toY(v), HEIGHT));

    const bands: Band[] = [
        { tier: 'pass', from: min, to: tierThresholds.good },
        { tier: 'merit', from: tierThresholds.good, to: tierThresholds.excellent },
        { tier: 'distinction', from: tierThresholds.excellent, to: max },
    ];

    const curvePath = Array.from({ length: SAMPLES + 1 }, (_, i) => {
        const value = min + (span * i) / SAMPLES;
        return `${i === 0 ? 'M' : 'L'}${toX(value).toFixed(1)},${toY(value).toFixed(1)}`;
    }).join(' ');

    const gradientStops = [
        { at: 0, color: TIER_STYLES.pass.color, opacity: 0.5 },
        { at: offset(tierThresholds.good) - COLOR_BLEND, color: TIER_STYLES.pass.color, opacity: 1 },
        { at: offset(tierThresholds.good) + COLOR_BLEND, color: TIER_STYLES.merit.color, opacity: 1 },
        { at: offset(tierThresholds.excellent) - COLOR_BLEND, color: TIER_STYLES.merit.color, opacity: 1 },
        { at: offset(tierThresholds.excellent) + COLOR_BLEND, color: TIER_STYLES.distinction.color, opacity: 1 },
        { at: 1, color: TIER_STYLES.distinction.color, opacity: 0.7 },
    ];

    const ticks = [...new Set([min, average, tierThresholds.good, tierThresholds.excellent, max])];

    return (
        <figure className={'space-y-1'}>
            <div className={'relative h-56 w-full overflow-hidden rounded-sm bg-black/20'}>
                <svg
                    className={'absolute inset-0 h-full w-full'}
                    viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
                    preserveAspectRatio={'none'}
                    role={'img'}
                    aria-label={`Performance score ${Math.round(score)} on a scale from ${min} to ${max}, average ${average}`}
                >
                    <defs>
                        <linearGradient id={gradientId} gradientUnits={'userSpaceOnUse'} x1={0} x2={WIDTH} y1={0} y2={0}>
                            {gradientStops.map((stop) => (
                                <stop key={stop.at} offset={stop.at} stopColor={stop.color} stopOpacity={stop.opacity} />
                            ))}
                        </linearGradient>
                    </defs>
                    {bands.map((band) => (
                        <rect
                            key={band.tier}
                            x={toX(band.from)}
                            y={0}
                            width={toX(band.to) - toX(band.from)}
                            height={HEIGHT}
                            fill={TIER_STYLES[band.tier].band}
                        />
                    ))}
                    <line
                        x1={toX(average)}
                        x2={toX(average)}
                        y1={toY(average)}
                        y2={HEIGHT}
                        stroke={'white'}
                        strokeOpacity={0.3}
                        strokeDasharray={'4 4'}
                        vectorEffect={'non-scaling-stroke'}
                    />
                    <path
                        d={curvePath}
                        fill={'none'}
                        stroke={`url(#${gradientId})`}
                        strokeWidth={2}
                        vectorEffect={'non-scaling-stroke'}
                    />
                </svg>
                <AnimatePresence>
                    {others.map((other) => (
                        <motion.button
                            key={other.subject}
                            type={'button'}
                            title={`${other.name}: ${Math.round(other.score)}`}
                            aria-label={`Show ${other.name}, score ${Math.round(other.score)}`}
                            onClick={() => onSelectOther(other.subject)}
                            className={'absolute size-6 -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full transition-transform hover:z-10 hover:scale-125 focus-visible:z-10 focus-visible:scale-125 focus-visible:outline-none'}
                            style={{
                                left: pct(toX(clampToScale(other.score)), WIDTH),
                                top: pct(toY(clampToScale(other.score)), HEIGHT),
                                color: `oklch(${TEAM_COLORS[other.teamId].oklchChannels})`,
                            }}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 0.55 }}
                            exit={{ opacity: 0 }}
                            whileHover={{ opacity: 1 }}
                            whileFocus={{ opacity: 1 }}
                        >
                            <AgentIcon agentId={other.agentId} className={'size-full rounded-full'} />
                            <span className={'absolute inset-0 rounded-full border-[1.5px] border-current'} />
                        </motion.button>
                    ))}
                </AnimatePresence>
                <motion.div
                    className={'pointer-events-none absolute bottom-0 w-0.5 -translate-x-1/2 bg-white/60'}
                    style={{ left: markerLeft, top: markerTop }}
                />
                <motion.div
                    className={'pointer-events-none absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white ring-2 ring-black/40'}
                    style={{ left: markerLeft, top: markerTop }}
                />
                <motion.div
                    className={'pointer-events-none absolute -translate-x-1/2 -translate-y-[1.6rem] text-xs font-semibold tabular-nums text-foreground'}
                    style={{ left: markerLeft, top: markerTop }}
                >
                    <MotionNumber value={animatedScore} />
                </motion.div>
            </div>
            <div className={'relative h-4 text-[0.65rem] tabular-nums text-muted-foreground'}>
                {ticks.map((tick) => (
                    <span
                        key={tick}
                        className={tick === min ? 'absolute left-1' : tick === max ? 'absolute right-1' : 'absolute -translate-x-1/2'}
                        style={tick === min || tick === max ? undefined : { left: pct(toX(tick), WIDTH) }}
                    >
                        {tick}
                    </span>
                ))}
            </div>
        </figure>
    );
}
