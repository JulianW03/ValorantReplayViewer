import { type JSX, useMemo, useState } from 'react';
import { groupBy, groupByUnique } from '@/lib/utils.ts';
import { RoundOverviewTab } from '@/components/match-details/RoundOverviewTab.tsx';
import { VersusTab } from '@/components/advancedDetails/VersusTab.tsx';
import { useMatchMetadata } from '@/lib/queries.ts';
import { type Params, useParams } from 'react-router-dom';
import {
    MatchOverviewHeader,
    type MatchOverviewHeaderProps,
} from '@/components/advancedDetails/MatchOverviewHeader.tsx';
import { type RiotMatchTeam, TWO_TEAM_IDS, type TWO_TEAMS_TEAM_ID } from '@vrv/shared';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select.tsx';
import {
    type OverviewTypeOption,
    OverviewTypeSelector,
} from '@/components/advancedDetails/OverviewTypeSelector.tsx';
import { PerformanceTab } from '@/components/advancedDetails/performance/PerformanceTab.tsx';
import { hasAnyPerformance } from '@/lib/ScoringUtils.ts';

const TABS = {
    ROUND_OVERVIEW: 'RoundOverview',
    VERSUS: 'Versus',
    PERFORMANCE: 'Performance',
} as const;

type Tab = typeof TABS[keyof typeof TABS];

const TAB_OPTIONS: OverviewTypeOption<Tab>[] = [
    { value: TABS.ROUND_OVERVIEW, label: 'Round overview' },
    { value: TABS.VERSUS, label: 'Versus' },
    { value: TABS.PERFORMANCE, label: 'Performance' },
];

const TeamPerspectiveSelector = (
    {
        teams,
        selectedTeam,
        onSelectTeam,
    }: {
        teams: Record<TWO_TEAMS_TEAM_ID, RiotMatchTeam>;
        selectedTeam: TWO_TEAMS_TEAM_ID;
        onSelectTeam: (teamId: TWO_TEAMS_TEAM_ID) => void;
    },
) => {
    return (
        <div className={'flex items-center gap-2 px-6 pb-3 text-sm'}>
            <span className={'text-muted-foreground'}>Viewing as</span>
            <Select value={selectedTeam} onValueChange={(value) => onSelectTeam(value as TWO_TEAMS_TEAM_ID)}>
                <SelectTrigger size={'sm'} className={'w-36'}>
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    {Object.keys(teams).map((teamId) => (
                        <SelectItem key={teamId} value={teamId}>
                            {teamId} Team
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
    );
};

const MatchDetailsPage = (): JSX.Element => {
    const { matchId } = useParams<Params>();
    const { data, isLoading, isError } = useMatchMetadata(matchId || '');
    const [selectedTab, setTab] = useState<Tab>(TABS.ROUND_OVERVIEW);
    const tabOptions = useMemo(() => {
        const players = data?.riotMatchMetadata?.matchMetadata.players ?? [];
        return hasAnyPerformance(players) ? TAB_OPTIONS : TAB_OPTIONS.filter((o) => o.value !== TABS.PERFORMANCE);
    }, [data]);
    const tab = tabOptions.some((o) => o.value === selectedTab) ? selectedTab : TABS.ROUND_OVERVIEW;
    const [selectedTeam, setSelectedTeam] = useState<TWO_TEAMS_TEAM_ID>(TWO_TEAM_IDS.RED);

    if (isLoading) {
        return <div>Loading...</div>;
    }

    if (isError || data === undefined) {
        return <div>Error loading match data.</div>;
    }

    if (!data.riotMatchMetadata) {
        return <div>Match details unavailable</div>;
    }

    const hasHighlightPlayer = !!data.downloaderMetadata;

    const highlightPlayer = data.downloaderMetadata?.downloaderId;

    const highlightPlayerTeam: TWO_TEAMS_TEAM_ID | undefined = hasHighlightPlayer
        ? data.riotMatchMetadata.matchMetadata.players.find(p => p.subject === highlightPlayer)?.teamId as TWO_TEAMS_TEAM_ID | undefined
        : selectedTeam;
    const winningTeam = data.riotMatchMetadata?.matchMetadata?.teams?.find(it => it.won);
    const teamsById = groupByUnique((t => t.teamId), ...data.riotMatchMetadata?.matchMetadata?.teams ?? []) as Record<TWO_TEAMS_TEAM_ID, RiotMatchTeam>;
    const matchOverviewHeaderData: MatchOverviewHeaderProps = {
        teams: teamsById,
        mapId: data.riotMatchMetadata.matchMetadata.matchInfo.mapId,
        winningTeam: winningTeam?.teamId as TWO_TEAMS_TEAM_ID | undefined,
        userTeam: highlightPlayerTeam,
        startTimeMillis: data.riotMatchMetadata.matchMetadata.matchInfo.gameStartMillis,
        queueId: data.riotMatchMetadata.matchMetadata.matchInfo.queueID,
        durationMillis: data.riotMatchMetadata.matchMetadata.matchInfo.gameLengthMillis,
    };

    if (data.formatVersion === 1) {
        return <div>Match details unavailable</div>;
    }

    const activePlayersByTeam = groupBy((p => p.teamId), ...data.riotMatchMetadata.matchMetadata.players.filter(p => !p.isObserver)!);

    if (Object.keys(activePlayersByTeam).length !== 2) {
        return <div>Match details unavailable</div>;
    }

    return (
        <>
            <MatchOverviewHeader data={matchOverviewHeaderData} />
            {!hasHighlightPlayer && (
                <TeamPerspectiveSelector
                    teams={teamsById}
                    selectedTeam={selectedTeam}
                    onSelectTeam={setSelectedTeam}
                />
            )}
            <OverviewTypeSelector options={tabOptions} value={tab} onChange={setTab} />
            {tab === TABS.ROUND_OVERVIEW && (
                <RoundOverviewTab data={data} highlightPlayerUuid={highlightPlayer}
                                  highlightPlayerTeam={highlightPlayerTeam} />
            )}
            {tab === TABS.VERSUS && <VersusTab data={data} />}
            {tab === TABS.PERFORMANCE && <PerformanceTab data={data} />}
        </>
    );
};

export default MatchDetailsPage;
