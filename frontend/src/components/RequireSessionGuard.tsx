import { MonitorOff } from 'lucide-react';
import { useProductSession } from '@/lib/queries.ts';
import type { ReactNode } from 'react';
import type { ProductSessionDTO } from '@vrv/shared';

const PRODUCT_NAMES: Record<string, string> = {
    valorant: 'VALORANT',
};

type RequireSessionGuardProps = {
    productId: string;
    children: (session: ProductSessionDTO) => ReactNode;
};

export const RequireSessionGuard = (
    {
        productId,
        children,
    }: RequireSessionGuardProps,
) => {

    const session = useProductSession(productId);

    if (!session) {
        return (
            <div
                className="flex flex-col items-center justify-center gap-4 rounded-lg border border-amber-500/30 bg-amber-500/10 px-6 py-8 text-center">
                <MonitorOff className="size-8 text-amber-400" />
                <p className="text-sm font-semibold text-amber-400">
                    {PRODUCT_NAMES[productId] ?? productId} is not running
                </p>
            </div>
        );
    }

    return children(session);
};
