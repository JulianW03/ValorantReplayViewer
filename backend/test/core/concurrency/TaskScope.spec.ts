import { describe, expect, it, vi } from 'vitest';
import { TaskScope } from '@/core/concurrency/TaskScope';

function untilAborted(signal: AbortSignal): Promise<never> {
    return new Promise((_, reject) => signal.addEventListener('abort', () => reject(signal.reason), { once: true }));
}

describe('TaskScope', () => {
    it('aborts every running task on close and resolves only once all of them have settled', async () => {
        const scope = new TaskScope();
        const cleanedUp: string[] = [];
        const task = (name: string) => scope.launch(async (signal) => {
            try {
                await untilAborted(signal);
            } finally {
                await new Promise((resolve) => setTimeout(resolve, 5));
                cleanedUp.push(name);
            }
        });

        const first = task('first');
        const second = task('second');
        await scope.close(new Error('shutting down'));

        expect(cleanedUp.sort()).toEqual(['first', 'second']);
        await expect(first).rejects.toThrow('shutting down');
        await expect(second).rejects.toThrow('shutting down');
    });

    it('waits on close for the tasks launched in child scopes too', async () => {
        const parent = new TaskScope();
        let childTaskSettled = false;
        void parent.child().child().launch(async (signal) => {
            await untilAborted(signal).catch(() => undefined);
            await new Promise((resolve) => setTimeout(resolve, 5));
            childTaskSettled = true;
        });

        await parent.close();

        expect(childTaskSettled).toBe(true);
    });

    it('cancels child scopes with their parent, but not the parent or siblings with a child', async () => {
        const parent = new TaskScope();
        const canceledChild = parent.child();
        const sibling = parent.child();

        canceledChild.cancel();

        expect(canceledChild.isCancelled).toBe(true);
        expect(sibling.isCancelled).toBe(false);
        expect(parent.isCancelled).toBe(false);

        parent.cancel();

        expect(sibling.isCancelled).toBe(true);
    });

    it('cancels a child when any of its extra parent signals aborts', () => {
        const external = new AbortController();
        const child = new TaskScope().child(external.signal);

        external.abort(new Error('caller gave up'));

        expect(child.isCancelled).toBe(true);
        expect(child.signal.reason).toEqual(new Error('caller gave up'));
    });

    it('does not start tasks once canceled', async () => {
        const scope = new TaskScope();
        const task = vi.fn(async () => 'ran');
        scope.cancel(new Error('canceled'));

        await expect(scope.launch(task)).rejects.toThrow('canceled');
        expect(task).not.toHaveBeenCalled();
    });

    it('hands the task result and failure through to the caller', async () => {
        const scope = new TaskScope();

        await expect(scope.launch(async () => 42)).resolves.toBe(42);
        await expect(scope.launch(async () => {
            throw new Error('boom');
        })).rejects.toThrow('boom');
    });
});
