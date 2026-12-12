import { Fragment, useState } from 'react';
import type { GUID } from '@vrv/shared';
import { Checkbox } from '@/components/ui/checkbox.tsx';
import { type DuelSummary, formatRoundTime, type MatchIndex, type VersusPlayerStats } from '@/lib/versusStats.ts';
import { KillfeedEntry } from '@/components/advancedDetails/versus/killfeed/KillfeedEntry.tsx';
import type { Side } from '@/components/advancedDetails/versus/side.ts';

export function Killfeed({ index, left, duels, onSelectPlayer }: {
    index: MatchIndex;
    left: VersusPlayerStats;
    duels: DuelSummary;
    onSelectPlayer: (subject: GUID) => void;
}) {
    const [showAssists, setShowAssists] = useState(false);
    const events = showAssists ? duels.events : duels.events.filter((event) => event.kind === 'direct');
    const rounds = [...new Set(events.map((event) => event.round))];

    return (
        <section className={'space-y-3'}>
            <div className={'flex justify-end'}>
                <label className={'flex items-center gap-2 text-xs text-muted-foreground'}>
                    <Checkbox checked={showAssists} onCheckedChange={(checked) => setShowAssists(checked === true)} />
                    Show assists
                </label>
            </div>

            {events.length === 0 ? (
                <p className={'py-6 text-center text-sm text-muted-foreground'}>
                    {duels.events.length === 0 ? 'These two never crossed paths.' : 'Only assisted kills. Enable Show assists.'}
                </p>
            ) : (
                <div className={'grid grid-cols-[1fr_3.5rem_1fr] items-center gap-x-3 gap-y-1.5'}>
                    {rounds.map((round) => (
                        <Fragment key={round}>
                            <div className={'col-span-3 flex items-center gap-3 pt-2 first:pt-0'}>
                                <div className={'h-px flex-1 bg-border'} />
                                <span className={'text-[0.65rem] uppercase tracking-[0.18em] text-muted-foreground'}>
                                    Round {round + 1}
                                </span>
                                <div className={'h-px flex-1 bg-border'} />
                            </div>
                            {events.filter((event) => event.round === round).map((event, i) => {
                                const side: Side = event.winner === left.subject ? 'left' : 'right';
                                const entry = <KillfeedEntry index={index} event={event} onSelectPlayer={onSelectPlayer} />;
                                return (
                                    <Fragment key={i}>
                                        <div className={'flex justify-start'}>{side === 'left' && entry}</div>
                                        <span className={'text-center text-xs tabular-nums text-muted-foreground'}>
                                            {formatRoundTime(event.roundTimeMs)}
                                        </span>
                                        <div className={'flex justify-end'}>{side === 'right' && entry}</div>
                                    </Fragment>
                                );
                            })}
                        </Fragment>
                    ))}
                </div>
            )}
        </section>
    );
}
