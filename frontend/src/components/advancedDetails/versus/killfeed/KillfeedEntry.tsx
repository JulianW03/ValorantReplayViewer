import { cn } from 'cn';
import type { GUID } from '@vrv/shared';
import { displayName, type DuelEvent, type MatchIndex } from '@/lib/versusStats.ts';
import { useKillSource } from '@/hooks/useKillSource.ts';
import { AgentIcon } from '@/components/advancedDetails/players/AgentIcon.tsx';
import { AssistGroup } from '@/components/advancedDetails/versus/killfeed/AssistGroup.tsx';
import { KillSourceIcon } from '@/components/advancedDetails/versus/killfeed/KillSourceIcon.tsx';

export function KillfeedEntry({ index, event, onSelectPlayer }: {
    index: MatchIndex;
    event: DuelEvent;
    onSelectPlayer: (subject: GUID) => void;
}) {
    const killer = index.playersById.get(event.killer);
    const victim = index.playersById.get(event.victim);
    const source = useKillSource(event, killer?.characterId);
    const killerName = displayName(index, event.killer).gameName;
    const killerIsSelectedPlayer = event.killer === event.winner;

    return (
        <div
            className={cn(
                'flex min-w-0 items-center gap-2.5 rounded-sm bg-muted/50 px-2 py-1.5 text-sm',
                event.kind === 'assisted' && 'bg-muted/25 opacity-70',
            )}
        >
            {killerIsSelectedPlayer ? (
                <AgentIcon agentId={killer?.characterId ?? ''} className={'size-6 bg-muted'} />
            ) : (
                <button
                    type={'button'}
                    aria-label={`Compare ${killerName}`}
                    onClick={() => onSelectPlayer(event.killer)}
                    className={'shrink-0 cursor-pointer rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring'}
                >
                    <AgentIcon
                        agentId={killer?.characterId ?? ''}
                        className={'size-6 bg-muted opacity-50 grayscale transition hover:opacity-100 hover:grayscale-0'}
                    />
                </button>
            )}
            <span className={cn('max-w-28 truncate font-semibold', !killerIsSelectedPlayer && 'text-muted-foreground')}>
                {killerName}
            </span>
            <AssistGroup index={index} event={event} onSelectPlayer={onSelectPlayer} />
            <KillSourceIcon source={source} />
            <span className={'max-w-28 truncate text-muted-foreground'}>
                {displayName(index, event.victim).gameName}
            </span>
            <AgentIcon agentId={victim?.characterId ?? ''} className={'size-6 bg-muted opacity-50 grayscale'} />
        </div>
    );
}
