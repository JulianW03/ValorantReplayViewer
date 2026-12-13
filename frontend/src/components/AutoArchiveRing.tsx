import {
    type AutoArchiveProgress,
    AutoArchiveProgressStateSchema,
    MATCH_PARTS,
    type MatchPartStates,
    PartDownloadState,
    selectedParts,
} from '@vrv/shared';
import { MatchPartsRing } from '@/components/MatchPartsRing';
import { useAppStore } from '@/store/useAppStore';

const { SAVING, FAILED } = AutoArchiveProgressStateSchema.enum;

function ringStates(live: MatchPartStates | undefined, progress: AutoArchiveProgress): PartDownloadState[] {
    const tracked = MATCH_PARTS
        .map((part) => live?.[part])
        .filter((state): state is PartDownloadState => state !== undefined && state !== PartDownloadState.MISSING);

    const states = tracked.length > 0
        ? tracked
        : progress.state === SAVING
            ? [PartDownloadState.DOWNLOADING]
            : selectedParts(progress.stored).map(() => PartDownloadState.STORED);

    if (progress.state === FAILED && !states.includes(PartDownloadState.FAILED)) {
        return [...states, PartDownloadState.FAILED];
    }
    return states;
}

export function AutoArchiveRing({ matchId, progress }: { matchId: string; progress: AutoArchiveProgress }) {
    const live = useAppStore((s) => s.downloadStates?.[matchId]?.parts);
    return <MatchPartsRing states={ringStates(live, progress)} className="size-6" />;
}
