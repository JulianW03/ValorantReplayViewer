export type ScopedTask<T> = (signal: AbortSignal) => Promise<T>;

export class TaskScope {
    private readonly controller = new AbortController();
    private readonly running = new Set<Promise<unknown>>();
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
        const tracked = run.then(() => undefined, () => undefined);
        this.running.add(tracked);
        void tracked.finally(() => this.running.delete(tracked));
        return run;
    }

    child(...extraParents: AbortSignal[]): TaskScope {
        return new TaskScope(this.signal, ...extraParents);
    }

    cancel(reason?: unknown): void {
        this.controller.abort(reason);
    }

    async close(reason?: unknown): Promise<void> {
        this.cancel(reason);
        await Promise.allSettled([...this.running]);
    }
}
