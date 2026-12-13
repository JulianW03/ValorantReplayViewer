import { useMemo, useState } from 'react';
import { cn } from 'cn';
import type { GUID, ReplayMetadataV2, TWO_TEAMS_TEAM_ID } from '@vrv/shared';
import { type Performance, parsePerformance } from '@/lib/ScoringUtils.ts';
import { buildMatchIndex, buildPlayerStats, displayName } from '@/lib/versusStats.ts';
import { LabeledCheckbox } from '@/components/LabeledCheckbox.tsx';
import { TeamGradientBackground } from '@/components/advancedDetails/players/TeamGradientBackground.tsx';
import { PlayerSummary } from '@/components/advancedDetails/players/PlayerSummary.tsx';
import { BLEED_INTO_PAGE_PADDING } from '@/components/advancedDetails/bleedIntoPagePadding.ts';
import { TeamStripPair } from '@/components/advancedDetails/players/TeamStripPair.tsx';
import { SectionDivider } from '@/components/advancedDetails/performance/SectionDivider.tsx';
import { ScoreHero } from '@/components/advancedDetails/performance/ScoreHero.tsx';
import { type OtherScore, ScoreDistribution } from '@/components/advancedDetails/performance/ScoreDistribution.tsx';
import { ScoreBreakdown } from '@/components/advancedDetails/performance/ScoreBreakdown.tsx';

export function PerformanceTab({ data }: { data: ReplayMetadataV2 }) {
    const index = useMemo(() => buildMatchIndex(data.riotMatchMetadata!), [data]);
    const [leftTeam, rightTeam] = index.playersByTeam;

    const performances = useMemo(() => {
        const bySubject = new Map<GUID, Performance>();
        for (const { players } of index.playersByTeam) {
            for (const player of players) {
                const performance = parsePerformance(player.scores);
                if (performance) bySubject.set(player.subject, performance);
            }
        }
        return bySubject;
    }, [index]);

    const [selectedId, setSelectedId] = useState<GUID | undefined>(() => {
        const downloader = data.downloaderMetadata?.downloaderId;
        if (downloader && performances.has(downloader)) return downloader;
        return [...performances.entries()].sort(([, a], [, b]) => b.totalScore - a.totalScore)[0]?.[0];
    });
    const [showOthers, setShowOthers] = useState(true);

    const selectedStats = useMemo(
        () => (selectedId ? buildPlayerStats(index, selectedId) : undefined),
        [index, selectedId],
    );

    if (!leftTeam || !rightTeam) {
        return <div className={'p-6 text-sm text-muted-foreground'}>This match doesn't have two teams to compare.</div>;
    }

    const selected = selectedId ? performances.get(selectedId) : undefined;
    const others: OtherScore[] = [...performances.entries()]
        .filter(([subject]) => subject !== selectedId)
        .map(([subject, performance]) => ({
            subject,
            score: performance.totalScore,
            teamId: index.playersById.get(subject)!.teamId as TWO_TEAMS_TEAM_ID,
            agentId: index.playersById.get(subject)!.characterId,
            name: displayName(index, subject).gameName,
        }));

    return (
        <div className={cn('@container relative isolate flex-1', BLEED_INTO_PAGE_PADDING)}>
            <TeamGradientBackground leftTeamId={leftTeam.teamId} rightTeamId={rightTeam.teamId} />
            <div className={'space-y-6'}>
                <TeamStripPair
                    index={index}
                    leftPlayers={leftTeam.players}
                    rightPlayers={rightTeam.players}
                    leftId={selectedId}
                    rightId={selectedId}
                    onSelectLeft={setSelectedId}
                    onSelectRight={setSelectedId}
                />

                <div className={'space-y-6 px-4 pb-6'}>
                    {selectedStats && <PlayerSummary player={selectedStats} side={'left'} />}

                    {!selected ? (
                        <p className={'py-6 text-center text-sm text-muted-foreground'}>
                            {performances.size === 0
                                ? "Riot didn't include performance scores for this match."
                                : "Riot didn't include a performance score for this player."}
                        </p>
                    ) : (
                        <>
                            {selected.performanceGraph && (
                                <>
                                    <section className={'space-y-3'}>
                                        <SectionDivider title={'Performance score'} />
                                        <ScoreHero
                                            score={selected.totalScore}
                                            thresholds={selected.performanceGraph.tierThresholds}
                                        />
                                    </section>
                                    <section className={'space-y-3'}>
                                        <SectionDivider title={'Distribution'}>
                                            <LabeledCheckbox checked={showOthers} onCheckedChange={setShowOthers}>
                                                Show other players
                                            </LabeledCheckbox>
                                        </SectionDivider>
                                        <ScoreDistribution
                                            graph={selected.performanceGraph}
                                            score={selected.totalScore}
                                            others={showOthers ? others : []}
                                            onSelectOther={setSelectedId}
                                        />
                                    </section>
                                </>
                            )}
                            {selected.fightStats && selected.supportStats && (
                                <section className={'space-y-3'}>
                                    <SectionDivider title={'Breakdown'} />
                                    <ScoreBreakdown fight={selected.fightStats} support={selected.supportStats} />
                                </section>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
