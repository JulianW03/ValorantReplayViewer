import { cn } from 'cn';

export function PlayerPick({ label, selected, children }: {
    label: string;
    selected: boolean;
    children: React.ReactNode;
}) {
    return (
        <button
            type={'button'}
            aria-pressed={selected}
            aria-label={`Compare ${label}`}
            className={cn(
                'h-full w-full cursor-pointer transition duration-200 motion-reduce:transition-none',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
                selected ? 'opacity-100' : 'opacity-40 grayscale hover:opacity-80 hover:grayscale-0',
            )}
        >
            {children}
        </button>
    );
}
