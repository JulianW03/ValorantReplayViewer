import { useGameLoopState, useProductSession, useSocialPresenceRegistry } from '@/lib/queries.ts';

const STATE_META = {
    MENUS: { label: 'Menus' },
    REPLAY: { label: 'In Replay' },
    PREGAME: { label: 'Agent select' },
    INGAME: { label: 'In Game' },
} as const;

type GameLoopState = keyof typeof STATE_META;

export function GameStatusPanel() {
    const gameLoopState = useGameLoopState() as GameLoopState | undefined;
    const socialPresenceRegistry = useSocialPresenceRegistry();
    const session = useProductSession('valorant');

    if (!session || !gameLoopState) return null;

    const meta = STATE_META[gameLoopState] ?? {
        label: 'Unknown'
    };
    const score = gameLoopState === 'INGAME' ? socialPresenceRegistry?.valorant?.score ?? null : null;
    const sub = score ? `${score.ally} – ${score.enemy}` : gameLoopState === 'INGAME' ? 'Round starting' : null;

    return (
        <div className="flex items-stretch gap-2.5 px-2 py-1.5">
            <span className="flex min-w-0 flex-col leading-snug w-full">
                <span className="text-s text-foreground">{meta.label}</span>
                <span className={`text-xs text-muted-foreground ${score ? 'font-mono tabular-nums' : ''}`}>
                    {sub}
                </span>
            </span>
        </div>
    );
}