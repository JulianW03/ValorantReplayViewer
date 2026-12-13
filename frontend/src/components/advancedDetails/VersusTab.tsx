import { cn } from 'cn';
import type { GUID, ReplayMetadataV2 } from '@vrv/shared';
import { TeamStripPair } from '@/components/advancedDetails/players/TeamStripPair.tsx';
import { useVersusSelection } from '@/components/advancedDetails/versus/useVersusSelection.ts';
import { TeamGradientBackground } from '@/components/advancedDetails/players/TeamGradientBackground.tsx';
import { FightCard } from '@/components/advancedDetails/versus/FightCard.tsx';
import { Killfeed } from '@/components/advancedDetails/versus/killfeed/Killfeed.tsx';
import { BLEED_INTO_PAGE_PADDING } from '@/components/advancedDetails/bleedIntoPagePadding.ts';

export interface VersusTabProps {
    data: ReplayMetadataV2;
    highlightPlayerUuid?: GUID;
}

export function VersusTab({ data }: VersusTabProps) {
    const { index, leftTeam, rightTeam, leftId, rightId, setLeftId, setRightId, selectPlayer, left, right, duels } =
        useVersusSelection(data);

    if (!leftTeam || !rightTeam) {
        return <div className={'p-6 text-sm text-muted-foreground'}>This match doesn't have two teams to compare.</div>;
    }

    return (
        <div className={cn('@container relative isolate flex-1', BLEED_INTO_PAGE_PADDING)}>
            <TeamGradientBackground leftTeamId={leftTeam.teamId} rightTeamId={rightTeam.teamId} />
            <div className={'space-y-6'}>
                <TeamStripPair
                    index={index}
                    leftPlayers={leftTeam.players}
                    rightPlayers={rightTeam.players}
                    leftId={leftId}
                    rightId={rightId}
                    onSelectLeft={setLeftId}
                    onSelectRight={setRightId}
                    center={
                        <span className={'text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-muted-foreground'}>
                            vs
                        </span>
                    }
                />

                {left && right && duels && (
                    <div className={'space-y-8 px-4 pb-6'}>
                        <FightCard left={left} right={right} duels={duels} />
                        <Killfeed index={index} left={left} duels={duels} onSelectPlayer={selectPlayer} />
                    </div>
                )}
            </div>
        </div>
    );
}
