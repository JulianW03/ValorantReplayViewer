import { cn } from 'cn';
import { useAgentRegistry } from '@/lib/queries.ts';

export function AgentIcon({ agentId, className }: { agentId: string; className?: string }) {
    const agent = useAgentRegistry()?.[agentId];
    return agent?.displayIconSmall
        ? <img src={agent.displayIconSmall} alt={agent.displayName} className={cn('rounded-sm object-cover', className)} />
        : <div className={cn('rounded-sm bg-muted', className)} />;
}
