import { AutoArchiveCard } from '@/components/saved-replays/AutoArchiveCard';
import { StorageCard } from '@/components/saved-replays/StorageCard';
import { useStorageStatus } from '@/lib/queries';

export function AutoArchivePage() {
    const { data: storageStatus } = useStorageStatus();

    if (!storageStatus) {
        return null;
    }

    if (!storageStatus.isSetup) {
        return <StorageCard />;
    }

    return <AutoArchiveCard />;
}
