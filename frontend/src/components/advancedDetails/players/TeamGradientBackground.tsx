import { cn } from 'cn';
import type { TWO_TEAMS_TEAM_ID } from '@vrv/shared';
import { TEAM_COLORS } from '@/components/advancedDetails/players/teamColors.ts';

const ALPHA = 0.025;

const FADE_IN_OVER_PLAYER_SELECTOR = [
    '[mask-image:linear-gradient(to_bottom,transparent,black_calc(100cqw/6))]',
    'sm:[mask-image:linear-gradient(to_bottom,transparent,black_calc(100cqw/10))]',
];

const teamColor = (teamId: TWO_TEAMS_TEAM_ID) => `oklch(${TEAM_COLORS[teamId].oklchChannels} / ${ALPHA})`;

export function TeamGradientBackground({ leftTeamId, rightTeamId }: {
    leftTeamId: TWO_TEAMS_TEAM_ID;
    rightTeamId: TWO_TEAMS_TEAM_ID;
}) {
    return (
        <div
            aria-hidden
            className={cn('pointer-events-none absolute inset-0 -z-10 rounded-b-xl', FADE_IN_OVER_PLAYER_SELECTOR)}
            style={{ background: `linear-gradient(to right in oklch, ${teamColor(leftTeamId)}, ${teamColor(rightTeamId)})` }}
        />
    );
}
