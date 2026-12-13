import type { DuelSummary, VersusPlayerStats } from '@/lib/versusStats.ts';
import { PlayerSummary } from '@/components/advancedDetails/players/PlayerSummary.tsx';
import { TEAM_COLORS } from '@/components/advancedDetails/players/teamColors.ts';

export function FightCard({ left, right, duels }: {
    left: VersusPlayerStats;
    right: VersusPlayerStats;
    duels: DuelSummary;
}) {
    return (
        <div className={'grid grid-cols-[1fr_auto_1fr] items-center gap-6'}>
            <PlayerSummary player={left} side={'left'} />
            <div className={'flex flex-col items-center'}>
                <div className={'flex items-baseline gap-3 text-5xl font-bold tabular-nums leading-tight'}>
                    <span className={duels.a.direct > duels.b.direct ? TEAM_COLORS[left.teamId].text : undefined}>
                        {duels.a.direct}
                    </span>
                    <span className={'text-2xl text-muted-foreground'}>–</span>
                    <span className={duels.b.direct > duels.a.direct ? TEAM_COLORS[right.teamId].text : undefined}>
                        {duels.b.direct}
                    </span>
                </div>
            </div>
            <PlayerSummary player={right} side={'right'} />
        </div>
    );
}
