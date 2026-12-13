import { cn } from 'cn';
import type { GUID } from '@vrv/shared';
import { displayName, type DuelEvent, type MatchIndex } from '@/lib/versusStats.ts';
import { AgentIcon } from '@/components/advancedDetails/players/AgentIcon.tsx';

const AVATAR_REM = 1.25;
const EXPANDED_GAP_REM = 0.25;

export function AssistGroup({ index, event, onSelectPlayer }: {
    index: MatchIndex;
    event: DuelEvent;
    onSelectPlayer: (subject: GUID) => void;
}) {
    const count = event.assistants.length;
    if (count === 0) return null;

    const expandedWidth = `${count * AVATAR_REM + (count - 1) * EXPANDED_GAP_REM}rem`;

    return (
        <div className={'-ml-1 shrink-0'} style={{ width: expandedWidth }}>
            <div className={'group/assists flex w-fit items-center'}>
                {event.assistants.map((assistant, i) => {
                    const isSelectedPlayer = assistant === event.winner;
                    const name = displayName(index, assistant).gameName;
                    return (
                        <button
                            key={assistant}
                            type={'button'}
                            disabled={isSelectedPlayer}
                            aria-label={isSelectedPlayer ? `Assist: ${name}` : `Compare ${name}`}
                            onClick={() => onSelectPlayer(assistant)}
                            className={cn(
                                'relative rounded-full transition-[margin] duration-200 motion-reduce:transition-none',
                                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                                i > 0 && '-ml-1.5 group-hover/assists:ml-1 group-has-[:focus-visible]/assists:ml-1',
                                isSelectedPlayer ? 'z-10' : 'cursor-pointer hover:z-20',
                            )}
                        >
                            <AgentIcon
                                agentId={index.playersById.get(assistant)?.characterId ?? ''}
                                className={cn(
                                    'size-5 rounded-full bg-muted ring-2 transition',
                                    isSelectedPlayer
                                        ? 'ring-foreground'
                                        : 'opacity-60 ring-background grayscale hover:opacity-100 hover:grayscale-0',
                                )}
                            />
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
