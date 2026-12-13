import { TWO_TEAM_IDS, type TWO_TEAMS_TEAM_ID } from '@vrv/shared';

export interface TeamColor {
    text: string;
    oklchChannels: string;
}

export const TEAM_COLORS: Record<TWO_TEAMS_TEAM_ID, TeamColor> = {
    [TWO_TEAM_IDS.RED]: {
        text: 'text-rose-500 dark:text-rose-400',
        oklchChannels: '71.2% 0.194 13.428',
    },
    [TWO_TEAM_IDS.BLUE]: {
        text: 'text-sky-500 dark:text-sky-400',
        oklchChannels: '74.6% 0.16 232.661',
    },
};
