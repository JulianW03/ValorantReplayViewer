import { FacingDirections } from '@/components/advancedDetails/slantedDisplayTypes.ts';
import type { GUID, RiotMatchPlayer } from '@vrv/shared';
import type { MatchIndex } from '@/lib/versusStats.ts';
import { TeamStrip } from '@/components/advancedDetails/versus/TeamStrip.tsx';

export function VersusPlayerSelector({ index, leftPlayers, rightPlayers, leftId, rightId, onSelectLeft, onSelectRight }: {
    index: MatchIndex;
    leftPlayers: RiotMatchPlayer[];
    rightPlayers: RiotMatchPlayer[];
    leftId: GUID | undefined;
    rightId: GUID | undefined;
    onSelectLeft: (subject: GUID) => void;
    onSelectRight: (subject: GUID) => void;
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
            <div
                className={'flex w-8 items-center justify-center text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-muted-foreground'}
            >
                vs
            </div>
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
