import { Wifi, WifiOff } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { usePlayerAlias } from '@/lib/queries.ts';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

export function ConnectionStatus() {
    const wsConnected = useAppStore((s) => s.wsConnected);
    const playerAlias = usePlayerAlias();
    const label = wsConnected ? 'Connected' : 'Disconnected';

    return (
        <div className="flex items-center gap-2 px-2 py-1.5">
            <Tooltip>
                <TooltipTrigger asChild>
                    <span className="shrink-0" aria-label={label}>
                        {wsConnected ? (
                            <Wifi className="size-3.5 text-green-500" />
                        ) : (
                            <WifiOff className="size-3.5 text-muted-foreground" />
                        )}
                    </span>
                </TooltipTrigger>
                <TooltipContent>{label}</TooltipContent>
            </Tooltip>
            <p className="min-w-0 flex-1 truncate text-sm font-medium leading-tight">
                {playerAlias ? `${playerAlias.gameName}#${playerAlias.tagLine}` : 'Not signed in'}
            </p>
        </div>
    );
}
