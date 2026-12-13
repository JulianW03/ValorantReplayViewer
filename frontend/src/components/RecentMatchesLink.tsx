import { ListClock } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function RecentMatchesLink({ onClick }: { onClick?: () => void }) {
    return (
        <Button size="icon-sm" variant="ghost" className="ml-auto shrink-0" asChild>
            {/* Also rendered in toasts, which sit outside the router, so this is a plain hash link instead of <Link>. */}
            <a href="#/recent" aria-label="Go to Recent Matches" onClick={onClick}>
                <ListClock />
            </a>
        </Button>
    );
}
