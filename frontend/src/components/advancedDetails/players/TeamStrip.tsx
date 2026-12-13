import SlantedDisplay from '@/components/slanted-display/SlantedDisplay.tsx';
import type { FacingDirection } from '@/components/slanted-display/slantedDisplayTypes.ts';
import AgentDisplayComponent from '@/components/advancedDetails/players/AgentDisplayComponent.tsx';
import type { GUID, RiotMatchPlayer } from '@vrv/shared';
import { displayName, type MatchIndex } from '@/lib/versusStats.ts';
import { PlayerPick } from '@/components/advancedDetails/players/PlayerPick.tsx';

export function TeamStrip({ index, players, tilt, gap, tiltTowards, selectedId, onSelect }: {
    index: MatchIndex;
    players: RiotMatchPlayer[];
    tilt: number;
    gap: number;
    tiltTowards: FacingDirection;
    selectedId: GUID | undefined;
    onSelect: (subject: GUID) => void;
}) {
    return (
        <SlantedDisplay
            tilt={tilt}
            gap={gap}
            radius={8}
            tiltTowards={tiltTowards}
            items={players}
            activeIndex={players.findIndex((p) => p.subject === selectedId)}
            onActiveIndexChange={(next) => {
                const player = players[next];
                if (player) onSelect(player.subject);
            }}
            renderItem={(teamEntry, props) => {
                const name = displayName(index, teamEntry.subject);
                return (
                    <PlayerPick label={`${name.gameName}#${name.tagLine}`} selected={props.isSelected}>
                        <AgentDisplayComponent
                            agentId={teamEntry.characterId}
                            gameName={name.gameName}
                            tagLine={name.tagLine}
                            {...props}
                        />
                    </PlayerPick>
                );
            }}
        />
    );
}
