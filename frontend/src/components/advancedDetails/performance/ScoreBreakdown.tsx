import type { z } from 'zod';
import type { FightStatsBlock, ScoreEntry, SupportStatsBlock } from '@/lib/ScoringUtils.ts';
import { ImpactIndicator } from '@/components/advancedDetails/performance/ImpactIndicator.tsx';

interface Row {
    label: string;
    entry: z.infer<typeof ScoreEntry>;
}

const formatPerRound = (value: number) =>
    Math.abs(value) >= 10 ? Math.round(value).toString() : Number(value.toFixed(2)).toString();

function StatColumn({ title, rows }: { title: string; rows: Row[] }) {
    return (
        <table className={'w-full text-sm'}>
            <thead>
                <tr className={'text-left text-xs font-semibold uppercase tracking-wider text-foreground'}>
                    <th className={'py-2 pl-2 font-semibold'}>{title}</th>
                    <th className={'py-2 text-center font-semibold'}>Per round</th>
                    <th className={'py-2 pr-2 text-right font-semibold'}>Impact</th>
                </tr>
            </thead>
            <tbody>
                {rows.map(({ label, entry }) => (
                    <tr key={label} className={'odd:bg-white/[0.03]'}>
                        <td className={'py-2.5 pl-2 text-xs uppercase tracking-wide text-muted-foreground'}>{label}</td>
                        <td className={'py-2.5 text-center text-xs tabular-nums'}>{formatPerRound(entry.value)}</td>
                        <td className={'py-2.5 pr-2 text-right'}>
                            <ImpactIndicator indicator={entry.indicator} />
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
}

export function ScoreBreakdown({ fight, support }: {
    fight: z.infer<typeof FightStatsBlock>;
    support: z.infer<typeof SupportStatsBlock>;
}) {
    return (
        <div className={'grid gap-6 md:grid-cols-2'}>
            <StatColumn
                title={'Fight'}
                rows={[
                    { label: 'Damage', entry: fight.damage },
                    { label: 'Adjusted kills', entry: fight.kills_adj },
                    { label: 'Adjusted deaths', entry: fight.deaths_adj },
                    { label: 'Trades', entry: fight.trades },
                ]}
            />
            <StatColumn
                title={'Support'}
                rows={[
                    { label: 'Assists', entry: support.assists },
                    { label: 'Util. usage', entry: support.utilityUsage },
                    { label: 'Plants', entry: support.plants },
                    { label: 'Defuses', entry: support.defuses },
                ]}
            />
        </div>
    );
}
