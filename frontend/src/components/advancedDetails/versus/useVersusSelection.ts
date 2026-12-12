import { useMemo, useState } from 'react';
import type { GUID, ReplayMetadataV2 } from '@vrv/shared';
import { buildDuelSummary, buildMatchIndex, buildPlayerStats, type MatchIndex, topFragger } from '@/lib/versusStats.ts';

export function useVersusSelection(data: ReplayMetadataV2) {
    const index = useMemo(() => buildMatchIndex(data.riotMatchMetadata!), [data]);
    const [leftTeam, rightTeam] = index.playersByTeam;

    const seed = (team: MatchIndex['playersByTeam'][number] | undefined): GUID | undefined =>
        team?.players.find((p) => p.subject === data.downloaderMetadata?.downloaderId)?.subject
        ?? topFragger(team?.players ?? [])?.subject;

    const [leftId, setLeftId] = useState<GUID | undefined>(() => seed(leftTeam));
    const [rightId, setRightId] = useState<GUID | undefined>(() => seed(rightTeam));

    const left = useMemo(() => (leftId ? buildPlayerStats(index, leftId) : undefined), [index, leftId]);
    const right = useMemo(() => (rightId ? buildPlayerStats(index, rightId) : undefined), [index, rightId]);
    const duels = useMemo(
        () => (leftId && rightId ? buildDuelSummary(index, leftId, rightId) : undefined),
        [index, leftId, rightId],
    );

    const selectPlayer = (subject: GUID) => {
        const teamId = index.playersById.get(subject)?.teamId;
        if (teamId === leftTeam?.teamId) setLeftId(subject);
        else if (teamId === rightTeam?.teamId) setRightId(subject);
    };

    return { index, leftTeam, rightTeam, leftId, rightId, setLeftId, setRightId, selectPlayer, left, right, duels };
}
