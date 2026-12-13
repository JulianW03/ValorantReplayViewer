import { type ReactElement, type ReactNode, useId } from 'react';
import { Check, CheckCircle2, Download, Loader2, VideoOff, X, XCircle } from 'lucide-react';
import {
    type DownloadPartsRequest,
    MATCH_PARTS,
    type MatchPart,
    type MatchPartStates,
    PartDownloadState,
    type RiotMatchInfo,
    selectedParts,
} from '@vrv/shared';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useCancelDownload, useMatchPartStates, useRetryDownload, useTriggerDownload } from '@/lib/queries';

type PartSelection = NonNullable<DownloadPartsRequest['parts']>;

const PART_LABELS: Record<MatchPart, string> = {
    stats: 'Stats',
    replay: 'Replay',
};

const STATE_STYLES: Record<PartDownloadState, { label: string; stroke: string }> = {
    MISSING: { label: 'Not downloaded', stroke: 'stroke-muted-foreground/40' },
    DOWNLOADING: { label: 'Downloading', stroke: 'stroke-primary animate-pulse' },
    STORED: { label: 'Stored', stroke: 'stroke-green-500' },
    FAILED: { label: 'Failed', stroke: 'stroke-destructive' },
};

const RING_RADIUS = 8;
const RING_GAP = 2;

function stateOf(states: MatchPartStates | undefined, part: MatchPart): PartDownloadState {
    return states?.[part] ?? PartDownloadState.MISSING;
}

function Hint({ content, children }: { content: ReactNode; children: ReactElement }) {
    return (
        <Tooltip>
            <TooltipTrigger asChild>{children}</TooltipTrigger>
            <TooltipContent>{content}</TooltipContent>
        </Tooltip>
    );
}

/**
 * The gaps are cut by a mask of straight strips rather than left out of the dash pattern: a gap in the dash pattern
 * is a wedge whose edges spread apart toward the outside of the ring, a strip keeps them parallel.
 */
function StatusRing({ states }: { states: PartDownloadState[] }) {
    const maskId = useId();
    const span = 100 / states.length;
    const isSplit = states.length > 1;

    return (
        <svg viewBox="0 0 20 20" className="size-5 -rotate-90" aria-hidden="true">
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
            <g mask={isSplit ? `url(#${maskId})` : undefined}>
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
                        className={STATE_STYLES[state].stroke}
                    />
                ))}
            </g>
        </svg>
    );
}

interface PartStateIconProps {
    part: MatchPart;
    state: PartDownloadState;
    busy: boolean;
    onDownload: () => void;
}

function PartStateIcon({ part, state, busy, onDownload }: PartStateIconProps) {
    const label = PART_LABELS[part];

    switch (state) {
        case PartDownloadState.STORED:
            return (
                <Hint content="Downloaded">
                    <span className="flex size-7 items-center justify-center text-green-500">
                        <CheckCircle2 className="size-4" />
                    </span>
                </Hint>
            );
        case PartDownloadState.DOWNLOADING:
            return (
                <Hint content="Downloading ...">
                    <span className="flex size-7 items-center justify-center text-muted-foreground">
                        <Loader2 className="size-4 animate-spin" />
                    </span>
                </Hint>
            );
        case PartDownloadState.FAILED:
            return (
                <Hint content={<div>Something went wrong<br />Click to retry the download</div>}>
                    <Button
                        size="icon-sm"
                        variant="ghost"
                        aria-label={`Retry ${label.toLowerCase()}`}
                        disabled={busy}
                        onClick={onDownload}
                    >
                        <XCircle className="size-4 text-destructive" />
                    </Button>
                </Hint>
            );
        case PartDownloadState.MISSING:
            return (
                <Hint content={`Download ${label.toLowerCase()}`}>
                    <Button
                        size="icon-sm"
                        variant="ghost"
                        aria-label={`Download ${label.toLowerCase()}`}
                        disabled={busy}
                        onClick={onDownload}
                    >
                        <Download />
                    </Button>
                </Hint>
            );
    }
}

function PartRow(props: PartStateIconProps) {
    return (
        <div className="flex items-center justify-between gap-3">
            <span className="font-medium">{PART_LABELS[props.part]}</span>
            <PartStateIcon {...props} />
        </div>
    );
}

function UnavailablePartRow({ part }: { part: MatchPart }) {
    return (
        <div className="flex items-center justify-between gap-3 text-muted-foreground">
            <span className="font-medium">{PART_LABELS[part]}</span>
            <Hint content="Not available for this match">
                <span className="flex size-7 items-center justify-center text-amber-400">
                    <VideoOff className="size-4" />
                </span>
            </Hint>
        </div>
    );
}

interface DownloadStatusProps {
    matchId: string;
    matchInfo: Pick<RiotMatchInfo, 'isReplayRecorded'>;
}

export function DownloadStatus({ matchId, matchInfo }: DownloadStatusProps) {
    const { parts, available, missingParts, isTracked, isDownloading } = useMatchPartStates(matchId, matchInfo);
    const trigger = useTriggerDownload();
    const retry = useRetryDownload();
    const cancel = useCancelDownload();
    const busy = isDownloading || trigger.isPending || retry.isPending;

    if (!isTracked) {
        return (
            <Hint content="Download match data">
                <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label="Download match data"
                    disabled={busy}
                    onClick={() => trigger.mutate({ matchId })}
                >
                    <Download />
                </Button>
            </Hint>
        );
    }

    const download = (requested: PartSelection) => {
        const mutation = requested.some((part) => parts?.[part] === PartDownloadState.FAILED) ? retry : trigger;
        mutation.mutate({ matchId, parts: requested });
    };

    const shownParts = selectedParts(available);
    const states = shownParts.map((part) => stateOf(parts, part));
    const summary = shownParts.map((part, index) => `${PART_LABELS[part]}: ${STATE_STYLES[states[index]].label}`);
    const [firstMissing, ...otherMissing] = missingParts;

    return (
        <Popover>
            <PopoverTrigger asChild>
                <Button
                    size="icon-sm"
                    variant="ghost"
                    className="relative"
                    aria-label={`Download status. ${summary.join(', ')}`}
                >
                    <StatusRing states={states} />
                    {states.every((state) => state === PartDownloadState.STORED) && (
                        <Check className="absolute size-2.5 text-green-500" strokeWidth={3} />
                    )}
                    {states.includes(PartDownloadState.FAILED) && (
                        <span className="absolute text-[10px] leading-none font-bold text-destructive">!</span>
                    )}
                </Button>
            </PopoverTrigger>
            <PopoverContent
                align="end"
                className="w-64 gap-1"
                onOpenAutoFocus={(event) => {
                    // Focusing the first row button, as Radix does by default, would open its tooltip right away.
                    event.preventDefault();
                    if (event.currentTarget instanceof HTMLElement) {
                        event.currentTarget.focus();
                    }
                }}
            >
                {MATCH_PARTS.map((part) =>
                    available[part] ? (
                        <PartRow
                            key={part}
                            part={part}
                            state={stateOf(parts, part)}
                            busy={busy}
                            onDownload={() => download([part])}
                        />
                    ) : (
                        <UnavailablePartRow key={part} part={part} />
                    ),
                )}
                {isDownloading ? (
                    <div className="mt-1 border-t pt-2">
                        <Button
                            size="sm"
                            variant="secondary"
                            className="w-full"
                            disabled={cancel.isPending}
                            onClick={() => cancel.mutate(matchId)}
                        >
                            <X />
                            Cancel download
                        </Button>
                    </div>
                ) : otherMissing.length > 0 && (
                    <div className="mt-1 border-t pt-2">
                        <Button
                            size="sm"
                            variant="secondary"
                            className="w-full"
                            disabled={busy}
                            onClick={() => download([firstMissing, ...otherMissing])}
                        >
                            <Download />
                            Download all missing
                        </Button>
                    </div>
                )}
            </PopoverContent>
        </Popover>
    );
}
