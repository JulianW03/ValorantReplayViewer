import type { ReactElement, ReactNode } from 'react';
import { CheckCircle2, Download, Loader2, VideoOff, X, XCircle } from 'lucide-react';
import {
    type DownloadPartsRequest,
    MATCH_PARTS,
    type MatchPart,
    type MatchPartStates,
    PartDownloadState,
    type RiotMatchInfo,
    selectedParts,
} from '@vrv/shared';
import { MatchPartsRing } from '@/components/MatchPartsRing';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useCancelDownload, useMatchPartStates, useRetryDownload, useTriggerDownload } from '@/lib/queries';

type PartSelection = NonNullable<DownloadPartsRequest['parts']>;

const PART_LABELS: Record<MatchPart, string> = {
    stats: 'Stats',
    replay: 'Replay',
};

const STATE_LABELS: Record<PartDownloadState, string> = {
    MISSING: 'Not downloaded',
    DOWNLOADING: 'Downloading',
    STORED: 'Stored',
    FAILED: 'Failed',
};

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
                <Hint content="Retry">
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
    const summary = shownParts.map((part, index) => `${PART_LABELS[part]}: ${STATE_LABELS[states[index]]}`);
    const [firstMissing, ...otherMissing] = missingParts;

    return (
        <Popover>
            <PopoverTrigger asChild>
                <Button
                    size="icon-sm"
                    variant="ghost"
                    aria-label={`Download status. ${summary.join(', ')}`}
                >
                    <MatchPartsRing states={states} />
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
