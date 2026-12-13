import { cn } from 'cn';
import SlantedDisplay from '@/components/slanted-display/SlantedDisplay.tsx';
import { FacingDirections } from '@/components/slanted-display/slantedDisplayTypes.ts';

export interface OverviewTypeOption<T extends string> {
    value: T;
    label: string;
}

export function OverviewTypeSelector<T extends string>({ options, value, onChange }: {
    options: OverviewTypeOption<T>[];
    value: T;
    onChange: (value: T) => void;
}) {
    return (
        <div className={'h-10 px-2 py-0.5 my-3'}>
            <SlantedDisplay
                items={options}
                tilt={18}
                gap={4}
                radius={6}
                tiltTowards={FacingDirections.LEFT}
                activeIndex={Math.max(0, options.findIndex((o) => o.value === value))}
                onActiveIndexChange={(index) => onChange(options[index].value)}
                renderItem={(option, { isSelected }) => (
                    <button
                        type={'button'}
                        aria-pressed={isSelected}
                        className={cn(
                            'relative flex h-full w-full cursor-pointer items-center justify-center',
                            'text-[0.7rem] uppercase tracking-[0.12em] transition-colors duration-300',
                            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
                            isSelected
                                ? 'bg-gradient-to-r from-rose-500/25 to-rose-500/5 font-bold text-foreground'
                                : 'bg-white/[0.03] font-semibold text-muted-foreground hover:bg-white/[0.07] hover:text-foreground',
                        )}
                    >
                        {option.label}
                        <span
                            className={cn(
                                'absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-rose-500 to-rose-500/10 transition-opacity duration-300',
                                isSelected ? 'opacity-100' : 'opacity-0',
                            )}
                        />
                    </button>
                )}
            />
        </div>
    );
}
