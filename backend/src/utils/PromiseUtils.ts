/**
 * Does not guarantee that the promise that is passed will be cancelled.
 * Rather promises returned by this function will reject with a timeout error if the original promise does not resolve within the specified time.
 *
 * */
export const withMaxTimeout = <T>(
    promise: Promise<T>,
    timeoutMs: number
): Promise<T> => {
    return Promise.race([
        promise,
        new Promise<never>((_, reject) =>
            setTimeout(() => reject(new TimeoutError("Max Timeout reached")), timeoutMs)
        ),
    ]);
};

/**
 * Built on the global `setTimeout` rather than `node:timers/promises`, so fake timers in tests control it.
 */
export const sleep = (ms: number, signal?: AbortSignal): Promise<void> =>
    new Promise((resolve, reject) => {
        if (signal?.aborted) {
            reject(signal.reason);
            return;
        }
        const onAbort = () => {
            clearTimeout(timer);
            reject(signal?.reason);
        };
        const timer = setTimeout(() => {
            signal?.removeEventListener('abort', onAbort);
            resolve();
        }, ms);
        signal?.addEventListener('abort', onAbort, { once: true });
    });

export class TimeoutError extends Error {
    constructor(message?: string) {
        super(message);
    }
}