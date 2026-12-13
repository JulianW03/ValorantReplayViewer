import { Checkbox } from '@/components/ui/checkbox.tsx';

export function LabeledCheckbox({ checked, onCheckedChange, children }: {
    checked: boolean;
    onCheckedChange: (checked: boolean) => void;
    children: React.ReactNode;
}) {
    return (
        <label className={'flex items-center gap-2 text-xs text-muted-foreground'}>
            <Checkbox checked={checked} onCheckedChange={(state) => onCheckedChange(state === true)} />
            {children}
        </label>
    );
}
