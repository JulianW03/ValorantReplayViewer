import type { GUID, RiotMatchPlayer } from '@vrv/shared';
import type { MatchIndex } from '@/lib/versusStats.ts';
import { FacingDirections } from '@/components/slanted-display/slantedDisplayTypes.ts';
import { TeamStrip } from '@/components/advancedDetails/players/TeamStrip.tsx';

export function TeamStripPair({ index, leftPlayers, rightPlayers, leftId, rightId, onSelectLeft, onSelectRight, center }: {
    index: MatchIndex;
    leftPlayers: RiotMatchPlayer[];
    rightPlayers: RiotMatchPlayer[];
    leftId: GUID | undefined;
    rightId: GUID | undefined;
    onSelectLeft: (subject: GUID) => void;
    onSelectRight: (subject: GUID) => void;
    center?: React.ReactNode;
}) {
    return (
        <div className={'flex aspect-[6] w-full overflow-hidden sm:aspect-[10]'}>
            <div className={'w-full flex-1'}>
                <TeamStrip
                    index={index}
                    players={leftPlayers}
                    tilt={35}
                    gap={5}
                    tiltTowards={FacingDirections.LEFT}
                    selectedId={leftId}
                    onSelect={onSelectLeft}
                />
            </div>
            <div className={'flex w-8 items-center justify-center'}>{center}</div>
            <div className={'w-full flex-1'}>
                <TeamStrip
                    index={index}
                    players={rightPlayers}
                    tilt={50}
                    gap={10}
                    tiltTowards={FacingDirections.RIGHT}
                    selectedId={rightId}
                    onSelect={onSelectRight}
                />
            </div>
        </div>
    );
}
