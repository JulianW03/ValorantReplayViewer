import { ChevronDown, ChevronsDown, ChevronsUp, ChevronUp, Minus } from 'lucide-react';
import type { z } from 'zod';
import type { IndicatorKind } from '@/lib/ScoringUtils.ts';

type Indicator = z.infer<typeof IndicatorKind>;

const INDICATORS: Record<Indicator, { Icon: typeof ChevronUp; className: string; label: string }> = {
    double_up: { Icon: ChevronsUp, className: 'text-emerald-400', label: 'Strong positive impact' },
    up: { Icon: ChevronUp, className: 'text-emerald-400', label: 'Positive impact' },
    neutral: { Icon: Minus, className: 'text-muted-foreground', label: 'No impact' },
    down: { Icon: ChevronDown, className: 'text-rose-400', label: 'Negative impact' },
    double_down: { Icon: ChevronsDown, className: 'text-rose-400', label: 'Strong negative impact' },
};

export function ImpactIndicator({ indicator }: { indicator: Indicator | undefined }) {
    const { Icon, className, label } = INDICATORS[indicator ?? 'neutral'];
    return (
        <span title={label} className={'inline-flex'}>
            <Icon className={`size-4 ${className}`} strokeWidth={2.5} aria-label={label} />
        </span>
    );
}
