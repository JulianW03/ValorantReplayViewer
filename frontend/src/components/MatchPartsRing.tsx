import { useId } from 'react';
import { PartDownloadState } from '@vrv/shared';
import { cn } from 'cn';

const STROKES: Record<PartDownloadState, string> = {
    MISSING: 'stroke-muted-foreground/40',
    DOWNLOADING: 'stroke-primary animate-pulse',
    STORED: 'stroke-green-500',
    FAILED: 'stroke-destructive',
};

const RING_RADIUS = 8;
const RING_GAP = 2;

export function MatchPartsRing({ states, className }: { states: PartDownloadState[]; className?: string }) {
    const maskId = useId();
    const span = 100 / states.length;
    const isSplit = states.length > 1;

    return (
        <svg viewBox="0 0 20 20" className={cn('size-5 shrink-0', className)} aria-hidden="true">
            {isSplit && (
                <mask id={maskId}>
                    <rect width={20} height={20} fill="white" />
                    {states.map((_, index) => {
                        const angle = (index / states.length) * 2 * Math.PI;
                        return (
                            <line
                                key={index}
                                x1={10}
                                y1={10}
                                x2={10 + 10 * Math.cos(angle)}
                                y2={10 + 10 * Math.sin(angle)}
                                stroke="black"
                                strokeWidth={RING_GAP}
                            />
                        );
                    })}
                </mask>
            )}
            <g transform="rotate(-90 10 10)" mask={isSplit ? `url(#${maskId})` : undefined}>
                {states.map((state, index) => (
                    <circle
                        key={index}
                        cx={10}
                        cy={10}
                        r={RING_RADIUS}
                        pathLength={100}
                        fill="none"
                        strokeWidth={2.5}
                        strokeDasharray={`${span} ${100 - span}`}
                        strokeDashoffset={-index * span}
                        className={STROKES[state]}
                    />
                ))}
            </g>
            {states.every((state) => state === PartDownloadState.STORED) && (
                <path
                    d="M20 6 9 17l-5-5"
                    transform="translate(5 5) scale(0.4167)"
                    fill="none"
                    strokeWidth={3}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="stroke-green-500"
                />
            )}
            {states.includes(PartDownloadState.FAILED) && (
                <text
                    x={10}
                    y={10}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize={10}
                    fontWeight={700}
                    className="fill-destructive"
                >
                    !
                </text>
            )}
        </svg>
    );
}
