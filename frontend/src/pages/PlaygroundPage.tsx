import { useRef } from 'react';
import { toast } from 'sonner';
import { type AutoArchiveProgress, type MatchPartStates, PartDownloadState } from '@vrv/shared';
import { Button } from '@/components/ui/button';
import { MatchPartsRing } from '@/components/MatchPartsRing';
import { showAutoArchiveProgress } from '@/lib/autoArchiveNotifications';
import { useAppStore } from '@/store/useAppStore';

const { MISSING, DOWNLOADING, STORED, FAILED } = PartDownloadState;

const RING_EXAMPLES: { label: string; states: PartDownloadState[] }[] = [
    { label: 'Missing', states: [MISSING] },
    { label: 'Downloading', states: [DOWNLOADING] },
    { label: 'Stored', states: [STORED] },
    { label: 'Failed', states: [FAILED] },
    { label: 'Both downloading', states: [DOWNLOADING, DOWNLOADING] },
    { label: 'Stats stored, replay downloading', states: [STORED, DOWNLOADING] },
    { label: 'Both stored', states: [STORED, STORED] },
    { label: 'Stats stored, replay missing', states: [STORED, MISSING] },
    { label: 'Stats stored, replay failed', states: [STORED, FAILED] },
    { label: 'Both failed', states: [FAILED, FAILED] },
];

interface Step {
    afterMs: number;
    live: MatchPartStates | null;
    progress?: AutoArchiveProgress;
}

const SCENARIOS: { label: string; steps: Step[] }[] = [
    {
        label: 'Saving',
        steps: [{ afterMs: 0, live: { stats: DOWNLOADING, replay: DOWNLOADING }, progress: { state: 'SAVING' } }],
    },
    {
        label: 'Saved, both',
        steps: [{ afterMs: 0, live: { stats: STORED, replay: STORED }, progress: { state: 'SAVED', stored: { stats: true, replay: true } } }],
    },
    {
        label: 'Saved, stats only',
        steps: [{ afterMs: 0, live: { stats: STORED, replay: MISSING }, progress: { state: 'SAVED', stored: { stats: true, replay: false } } }],
    },
    {
        label: 'Failed, stats saved',
        steps: [{ afterMs: 0, live: { stats: STORED, replay: FAILED }, progress: { state: 'FAILED', stored: { stats: true, replay: false } } }],
    },
    {
        label: 'Failed, nothing saved',
        steps: [{ afterMs: 0, live: null, progress: { state: 'FAILED', stored: { stats: false, replay: false } } }],
    },
    {
        label: 'Saved, no live state',
        steps: [{ afterMs: 0, live: null, progress: { state: 'SAVED', stored: { stats: true, replay: true } } }],
    },
    {
        label: 'Play successful run',
        steps: [
            { afterMs: 0, live: { stats: DOWNLOADING, replay: DOWNLOADING }, progress: { state: 'SAVING' } },
            { afterMs: 1500, live: { stats: STORED, replay: DOWNLOADING } },
            { afterMs: 3500, live: { stats: STORED, replay: STORED }, progress: { state: 'SAVED', stored: { stats: true, replay: true } } },
        ],
    },
    {
        label: 'Play failing run',
        steps: [
            { afterMs: 0, live: { stats: DOWNLOADING, replay: DOWNLOADING }, progress: { state: 'SAVING' } },
            { afterMs: 1500, live: { stats: STORED, replay: DOWNLOADING } },
            { afterMs: 3500, live: { stats: STORED, replay: FAILED }, progress: { state: 'FAILED', stored: { stats: true, replay: false } } },
        ],
    },
];

function Section({ title, children }: { title: string; children: React.ReactNode }) {
    return (
        <div className="rounded-lg border border-border bg-card px-5 py-4">
            <p className="pb-4 text-xs font-medium uppercase tracking-wide text-muted-foreground">{title}</p>
            {children}
        </div>
    );
}

export function PlaygroundPage() {
    const nextId = useRef(0);
    const usedIds = useRef<string[]>([]);
    const setDownloadStat = useAppStore((s) => s.setDownloadStat);

    function play(steps: Step[]) {
        const matchId = `playground-${nextId.current++}`;
        usedIds.current.push(matchId);

        for (const { afterMs, live, progress } of steps) {
            setTimeout(() => {
                setDownloadStat(matchId, live && { parts: live });
                if (progress) {
                    showAutoArchiveProgress(matchId, progress);
                }
            }, afterMs);
        }
    }

    function reset() {
        toast.dismiss();
        usedIds.current.forEach((matchId) => setDownloadStat(matchId, null));
        usedIds.current = [];
    }

    return (
        <div className="mx-auto flex max-w-3xl flex-col gap-4 p-8">
            <Section title="Rings">
                <div className="grid grid-cols-2 gap-3">
                    {RING_EXAMPLES.map(({ label, states }) => (
                        <div key={label} className="flex items-center gap-3 text-sm">
                            <MatchPartsRing states={states} />
                            {label}
                        </div>
                    ))}
                </div>
            </Section>

            <Section title="Auto-archive toasts">
                <div className="flex flex-wrap gap-2">
                    {SCENARIOS.map(({ label, steps }) => (
                        <Button key={label} size="sm" variant="outline" onClick={() => play(steps)}>
                            {label}
                        </Button>
                    ))}
                    <Button size="sm" variant="secondary" onClick={reset}>
                        Reset
                    </Button>
                </div>
            </Section>
        </div>
    );
}
