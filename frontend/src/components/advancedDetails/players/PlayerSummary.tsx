import { cn } from 'cn';
import type { VersusPlayerStats } from '@/lib/versusStats.ts';
import { useAgentRegistry } from '@/lib/queries.ts';
import { AgentIcon } from '@/components/advancedDetails/players/AgentIcon.tsx';
import type { Side } from '@/components/advancedDetails/players/side.ts';

export function PlayerSummary({ player, side }: { player: VersusPlayerStats; side: Side }) {
    const agent = useAgentRegistry()?.[player.agentId];
    return (
        <div className={cn('flex min-w-0 items-center gap-3', side === 'right' && 'flex-row-reverse text-right')}>
            <AgentIcon agentId={player.agentId} className={'size-14'} />
            <div className={'min-w-0'}>
                <div className={'truncate text-base font-semibold'}>
                    {player.gameName}
                    <span className={'font-normal text-muted-foreground'}> #{player.tagLine}</span>
                </div>
                <div className={'text-xs text-muted-foreground'}>{agent?.displayName}</div>
                <div className={'mt-0.5 text-xs tabular-nums'}>
                    {player.kills} / {player.deaths} / {player.assists}
                </div>
            </div>
        </div>
    );
}
