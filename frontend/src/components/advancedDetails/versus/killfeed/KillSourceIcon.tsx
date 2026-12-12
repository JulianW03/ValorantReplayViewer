import { cn } from 'cn';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip.tsx';
import type { KillSource } from '@/lib/killSources.ts';

const POINT_BARREL_AT_VICTIM = '-scale-x-100';

export function KillSourceIcon({ source }: { source: KillSource }) {
    if (source.kind === 'unresolved') {
        return <span className={'text-[0.65rem] text-muted-foreground'}>{source.label}</span>;
    }

    const [icon, name, iconClassName] = source.kind === 'weapon'
        ? [source.weapon.killStreamIcon, source.weapon.displayName, cn('h-4', POINT_BARREL_AT_VICTIM)]
        : [source.ability.displayIcon, source.ability.displayName, 'size-5'];

    return (
        <Tooltip>
            <TooltipTrigger asChild>
                {icon
                    ? <img src={icon} alt={name} className={cn('object-contain opacity-80', iconClassName)} />
                    : <span className={'text-[0.65rem] text-muted-foreground'}>{name}</span>}
            </TooltipTrigger>
            <TooltipContent>{name}</TooltipContent>
        </Tooltip>
    );
}
