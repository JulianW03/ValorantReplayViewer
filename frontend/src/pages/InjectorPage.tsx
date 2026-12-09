import { CheckCircle2, Clock, Download, HardDrive, Loader2, Play, RotateCcw, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { queryKeys, useCancelInject, useInjectStatus } from '@/lib/queries';
import { cn } from 'cn';
import { type InjectState, InjectStates } from '@/lib/api';
import { useQueryClient } from '@tanstack/react-query';
import InjectMatchInfoTab from '@/components/saved-replays/InjectMatchInfoTab.tsx';

const STATE_LABELS: Record<InjectState, string> = {
    IDLE: 'Idle',
    DOWNLOADING_PLACEHOLDER: 'Preparing',
    AWAITING_REPLAY_START: 'Waiting for start',
    INJECTED: 'Injected',
    RESTORING_ORIGINAL_REPLAY: 'Restoring',
    FAILED: 'Failed',
};

const STEP_ORDER: InjectState[] = [
    InjectStates.DOWNLOADING_PLACEHOLDER,
    InjectStates.AWAITING_REPLAY_START,
    InjectStates.INJECTED,
    InjectStates.RESTORING_ORIGINAL_REPLAY,
];

function StateIcon({ state }: { state: InjectState }) {
    switch (state) {
        case InjectStates.IDLE:
            return <Clock className="size-5 text-muted-foreground" />;
        case InjectStates.DOWNLOADING_PLACEHOLDER:
            return <Download className="size-5 text-blue-400" />;
        case InjectStates.AWAITING_REPLAY_START:
            return <Clock className="size-5 text-amber-400" />;
        case InjectStates.INJECTED:
            return <CheckCircle2 className="size-5 text-green-500" />;
        case InjectStates.RESTORING_ORIGINAL_REPLAY:
            return <Loader2 className="size-5 animate-spin text-muted-foreground" />;
        case InjectStates.FAILED:
            return <XCircle className="size-5 text-destructive" />;
    }
}

function ProgressSteps({ currentState }: { currentState: InjectState }) {
    if (currentState === InjectStates.FAILED) {
        return (
            <div
                className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                <XCircle className="size-4 shrink-0" />
                Injection failed
            </div>
        );
    }

    const currentIdx = STEP_ORDER.indexOf(currentState);

    return (
        <div className="flex items-start justify-center">
            {STEP_ORDER.map((state, i) => {
                const done = i < currentIdx;
                const active = i === currentIdx;
                return (
                    <div key={state} className="flex items-start">
                        <div className="flex flex-col items-center gap-2">
                            <div
                                className={cn(
                                    'flex h-8 w-8 items-center justify-center rounded-full border-2 text-xs font-semibold transition-colors',
                                    done
                                        ? 'border-green-500 bg-green-500/15 text-green-500'
                                        : active
                                            ? 'border-primary bg-primary/10 text-primary'
                                            : 'border-border bg-muted/30 text-muted-foreground',
                                )}
                            >
                                {done ? <CheckCircle2 className="size-4" /> : i + 1}
                            </div>
                            <span
                                className={cn(
                                    'text-xs',
                                    active ? 'font-medium text-foreground' : 'text-muted-foreground',
                                )}
                            >
                {STATE_LABELS[state]}
              </span>
                        </div>
                        {i < STEP_ORDER.length - 1 && (
                            <div
                                className={cn(
                                    'mx-3 mt-4 h-px w-20 shrink-0',
                                    i < currentIdx ? 'bg-green-500' : 'bg-border',
                                )}
                            />
                        )}
                    </div>
                );
            })}
        </div>
    );
}

function OpenPlaceholderCallout({ matchId }: { matchId: string }) {
    return (
        <div className="flex flex-col gap-3 rounded-lg border border-primary/40 bg-primary/5 px-5 py-4">
            <p className="flex items-center gap-2 text-sm font-medium">
                <Play className="size-4 text-primary" />
                Open this replay in VALORANT
            </p>
            <InjectMatchInfoTab matchId={matchId} />
        </div>
    );
}

export function InjectorPage() {
    const queryClient = useQueryClient();
    const injectStatus = useInjectStatus();
    const { mutate: cancelInject, isPending: isCancelling } = useCancelInject();

    const injectState = injectStatus?.state ?? InjectStates.IDLE;
    const isActive = injectState !== InjectStates.IDLE;
    const isFailed = injectState === InjectStates.FAILED;
    const placeholderMatchId = injectState === InjectStates.AWAITING_REPLAY_START
        ? injectStatus?.placeholderMatchId
        : null;
    const targetMatchId = injectStatus?.targetMatchId;

    return (
        <div className="flex w-full flex-col gap-4">
            {/* Status header card */}
            <div className="flex items-center justify-between rounded-lg border border-border bg-card px-5 py-4">
                <div className="flex items-center gap-3">
                    <StateIcon state={injectState} />
                    <p className="text-sm font-medium">{STATE_LABELS[injectState]}</p>
                </div>
                <div className="flex items-center gap-2">
                    <Button
                        size="sm"
                        variant="outline"
                        onClick={() => queryClient.invalidateQueries({ queryKey: queryKeys.injectStatus })}
                    >
                        Refresh
                    </Button>
                    {!isActive && (
                        <Button size="sm" variant="outline" asChild>
                            <Link to="/saved">
                                <HardDrive />
                                Saved Matches
                            </Link>
                        </Button>
                    )}
                    {isActive && (
                        <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => cancelInject()}
                            disabled={isCancelling}
                        >
                            {isCancelling ? <Loader2 className="animate-spin" /> : isFailed && <RotateCcw />}
                            {isFailed ? 'Reset' : 'Cancel'}
                        </Button>
                    )}
                </div>
            </div>

            {/* Step progress */}
            <div className="rounded-lg border border-border bg-card px-5 py-5">
                <p className="mb-5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Progress
                </p>
                <ProgressSteps currentState={injectState} />
            </div>

            {placeholderMatchId
                ? <OpenPlaceholderCallout matchId={placeholderMatchId} />
                : targetMatchId && <InjectMatchInfoTab matchId={targetMatchId} />}
        </div>
    );
}
