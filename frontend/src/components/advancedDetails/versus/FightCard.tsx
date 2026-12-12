import type { DuelSummary, VersusPlayerStats } from '@/lib/versusStats.ts';
import { FighterSummary } from '@/components/advancedDetails/versus/FighterSummary.tsx';
import { TEAM_COLORS } from '@/components/advancedDetails/versus/teamColors.ts';

export function FightCard({ left, right, duels }: {
    left: VersusPlayerStats;
    right: VersusPlayerStats;
    duels: DuelSummary;
}) {
    return (
        <div className={'grid grid-cols-[1fr_auto_1fr] items-center gap-6'}>
            <FighterSummary player={left} side={'left'} />
            <div className={'flex flex-col items-center'}>
                <div className={'text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-muted-foreground'}>
                    Duels won
                </div>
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
            <FighterSummary player={right} side={'right'} />
        </div>
    );
}
