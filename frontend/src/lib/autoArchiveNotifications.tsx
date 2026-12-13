import { toast } from 'sonner';
import { queryClient } from '@/lib/queryClient';
import { type AutoArchiveProgress, AutoArchiveProgressStateSchema } from '@vrv/shared';
import { AutoArchiveRing } from '@/components/AutoArchiveRing';
import { RecentMatchesLink } from '@/components/RecentMatchesLink';

const { SAVING, SAVED, FAILED } = AutoArchiveProgressStateSchema.enum;

// sonner sizes its icon slot with a more specific selector, hence the important modifier.
const classNames = { icon: 'size-6!' };

export function showAutoArchiveProgress(matchId: string, progress: AutoArchiveProgress): void {
    const icon = <AutoArchiveRing matchId={matchId} progress={progress} />;

    switch (progress.state) {
        case SAVING:
            toast.info('Auto-archiving a finished match…', { id: matchId, icon, classNames });
            return;
        case SAVED:
            toast.success('Match auto-archived', {
                id: matchId,
                icon,
                classNames,
                action: <RecentMatchesLink onClick={() => toast.dismiss(matchId)} />,
            });
            break;
        case FAILED:
            toast.error("Couldn't finish auto-archiving a match", {
                id: matchId,
                icon,
                classNames,
                action: <RecentMatchesLink onClick={() => toast.dismiss(matchId)} />,
                duration: Infinity,
            });
            break;
    }

    void queryClient.invalidateQueries({ queryKey: ['storedMatches'] });
    void queryClient.invalidateQueries({ queryKey: ['storageStatus'] });
}
