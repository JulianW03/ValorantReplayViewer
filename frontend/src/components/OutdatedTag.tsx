import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useShippingVersion } from '@/lib/queries';
import { checkCompatibility, VersionComparisonResult } from '@/lib/VersionUtils.ts';
import { cn } from 'cn';

interface OutdatedTagProps {
    matchGameVersion: string | null;
}

const TAGS: Record<VersionComparisonResult, { label: string; className: string; tooltip?: string }> = {
    [VersionComparisonResult.EXACT_MATCH]: {
        label: 'Ok',
        className: 'border-green-500/30 bg-green-500/20 text-green-500',
    },
    [VersionComparisonResult.PROBABLY_COMPATIBLE]: {
        label: 'Outdated',
        className: 'border-amber-500/30 bg-amber-500/20 text-amber-400',
        tooltip: 'Older patch, may still work',
    },
    [VersionComparisonResult.INCOMPATIBLE]: {
        label: 'Incompatible',
        className: 'border-red-500/30 bg-red-500/20 text-red-400',
        tooltip: 'Likely crashes on inject',
    },
    [VersionComparisonResult.UNKNOWN]: {
        label: 'Unknown',
        className: 'border-gray-500/30 bg-gray-500/20 text-gray-400',
    },
};

export function OutdatedTag({ matchGameVersion }: OutdatedTagProps) {
    const shippingVersion = useShippingVersion();
    const tag = TAGS[checkCompatibility(shippingVersion, matchGameVersion)];
    const badge = (
        <span className={cn('cursor-default rounded-md border px-2 py-0.5 text-xs font-medium', tag.className)}>
            {tag.label}
        </span>
    );

    if (!tag.tooltip) {
        return badge;
    }

    return (
        <Tooltip>
            <TooltipTrigger asChild>{badge}</TooltipTrigger>
            <TooltipContent>{tag.tooltip}</TooltipContent>
        </Tooltip>
    );
}
