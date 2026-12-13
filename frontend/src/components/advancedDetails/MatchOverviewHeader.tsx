import { useMapRegistry } from '@/lib/queries.ts';
import { formatDate, formatDuration } from '@/components/saved-replays/formatters.ts';
import { getOppositeTeamId, TWO_TEAM_IDS, type TWO_TEAMS_TEAM_ID } from '@vrv/shared';

const BACKGROUND_FADE = 'linear-gradient(to bottom, black 20%, transparent), linear-gradient(to right, black 25%, transparent 90%)';

function MapBackground({ src }: { src: string | null | undefined }) {
    if (!src) return null;
    return (
        <div
            aria-hidden
            className={'pointer-events-none absolute -inset-x-6 -top-6 bottom-0 -z-10 bg-cover bg-[position:30%_50%] opacity-30'}
            style={{
                backgroundImage: `url(${src})`,
                maskImage: BACKGROUND_FADE,
                maskComposite: 'intersect',
                WebkitMaskImage: BACKGROUND_FADE,
                WebkitMaskComposite: 'source-in',
            }}
        />
    );
}

export interface MatchOverviewTeam {
    roundsWon: number;
}

export interface MatchOverviewHeaderProps {
    teams: Record<TWO_TEAMS_TEAM_ID, MatchOverviewTeam>;
    mapId: string;
    winningTeam: TWO_TEAMS_TEAM_ID | undefined;
    userTeam: TWO_TEAMS_TEAM_ID | undefined;
    queueId: string;
    startTimeMillis: number;
    durationMillis: number;
}


const roundResult = (props: MatchOverviewHeaderProps) => {
    if (!props.userTeam) return null;
    if (!props.winningTeam) return <span>DRAW</span>;
    if (props.userTeam === props.winningTeam) {
        return <span className={'text-green-500'}>VICTORY</span>;
    }
    return <span className={'text-red-500'}>DEFEAT</span>;
};

export const MatchOverviewHeader = (
    {
        data,
    }: {
        data: MatchOverviewHeaderProps;
    },
) => {
    const maps = useMapRegistry();
    const result = roundResult(data);
    const map = maps?.[data.mapId];

    return (
        <div className={'@container relative isolate mb-4'}>
            <MapBackground src={map?.splash} />
            <div className={'grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 p-3'}>
                <img
                    className={'col-start-1 row-start-1 h-[72px] w-32 object-cover @3xl:row-span-2'}
                    src={map?.splash ?? ''}
                />
                <div className={'col-start-2 row-start-1 truncate text-3xl @3xl:self-end'}>
                    {map?.displayName}
                </div>
                <div className={'col-span-3 row-start-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm @3xl:col-span-1 @3xl:col-start-2 @3xl:self-start'}>
                    <span className={'whitespace-nowrap'}>{data.queueId}</span>
                    <span className={'h-1 w-1 rounded-full bg-[rgb(58,71,83)]'} />
                    <span className={'whitespace-nowrap'}>{formatDate(data.startTimeMillis)}</span>
                    <span className={'h-1 w-1 rounded-full bg-[rgb(58,71,83)]'} />
                    <span className={'whitespace-nowrap'}>{formatDuration(data.durationMillis)}</span>
                </div>
                <div className={'col-start-3 row-start-1 mr-2 flex items-center gap-5 whitespace-nowrap @3xl:row-span-2'}>
                    <div className={'text-3xl'}>
                        {result}
                    </div>
                    <div className={'flex gap-3 text-4xl'}>
                        <span>{data.teams[data.userTeam ?? TWO_TEAM_IDS.RED].roundsWon}</span>
                        <span>-</span>
                        <span>{data.teams[getOppositeTeamId(data.userTeam ?? TWO_TEAM_IDS.RED)].roundsWon}</span>
                    </div>
                </div>
            </div>
        </div>
    );
};