import { TooltipContent, TooltipTrigger, Tooltip } from '@/components/ui/tooltip.tsx';

export const InjectTooltip = ({
                           tooltip,
                           children,
                       }: {
    tooltip: string | null;
    children: React.ReactNode;
}) => {
    if (!tooltip) {
        return children;
    }

    return (
        <Tooltip>
            <TooltipTrigger asChild>
                <div>{children}</div>
            </TooltipTrigger>
            <TooltipContent>{tooltip}</TooltipContent>
        </Tooltip>
    );
};
