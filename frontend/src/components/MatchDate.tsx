import { useRelativeTime } from '@/hooks/useRelativeTime';

function formatShortDate(millis: number): string {
    return new Date(millis).toLocaleString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

export function MatchDate({ millis }: { millis: number }) {
    const relativeTime = useRelativeTime(millis);
    return (
        <span className="flex flex-wrap gap-x-2">
            <span>{formatShortDate(millis)}</span>
            <span>{relativeTime}</span>
        </span>
    );
}
