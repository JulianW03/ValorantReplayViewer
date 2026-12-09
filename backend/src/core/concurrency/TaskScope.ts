export type ScopedTask<T> = (signal: AbortSignal) => Promise<T>;

export class TaskScope {
    private readonly controller = new AbortController();
    private readonly running = new Set<Promise<void>>();
    private parentScope: TaskScope | null = null;
    public readonly signal: AbortSignal;

    constructor(...parents: AbortSignal[]) {
        this.signal = parents.length === 0
            ? this.controller.signal
            : AbortSignal.any([this.controller.signal, ...parents]);
    }

    get isCancelled(): boolean {
        return this.signal.aborted;
    }

    launch<T>(task: ScopedTask<T>): Promise<T> {
        if (this.signal.aborted) {
            return Promise.reject(this.signal.reason);
        }

        const run = new Promise<T>((resolve) => resolve(task(this.signal)));
        this.track(run.then(() => undefined, () => undefined));
        return run;
    }

    child(...extraParents: AbortSignal[]): TaskScope {
        const child = new TaskScope(this.signal, ...extraParents);
        child.parentScope = this;
        return child;
    }

    cancel(reason?: unknown): void {
        this.controller.abort(reason);
    }

    /**
     * Also waits for the tasks launched in child scopes, so closing a scope never leaves work of its children running.
     */
    async close(reason?: unknown): Promise<void> {
        this.cancel(reason);
        await Promise.allSettled([...this.running]);
    }

    private track(settled: Promise<void>): void {
        this.running.add(settled);
        void settled.finally(() => this.running.delete(settled));
        this.parentScope?.track(settled);
    }
}
