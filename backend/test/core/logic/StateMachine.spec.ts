import { describe, expect, it } from 'vitest';
import { MachineContext, MarkerState, StateMachine } from '@/core/logic/StateMachine';
import { SimpleObjectDataManager } from '@/core/data/SimpleObjectDataManager';

interface TestEvent {
    type: 'start' | 'stop' | 'done';
}

interface TestState extends MarkerState<TestState, TestEvent, object> {
    readonly name: string;
}

type Work = (ctx: MachineContext<TestEvent>) => Promise<void>;

const tick = () => new Promise<void>((resolve) => setImmediate(resolve));

function untilAborted(signal: AbortSignal): Promise<void> {
    return new Promise((resolve) => signal.addEventListener('abort', () => resolve(), { once: true }));
}

function createMachine(work: Work) {
    const idle: TestState = {
        name: 'idle',
        transitionOn: (event) => (event.type === 'start' ? working : undefined),
    };
    const working: TestState = {
        name: 'working',
        transitionOn: (event) => {
            if (event.type === 'stop') return idle;
            if (event.type === 'done') return finished;
            return undefined;
        },
        onEnter: work,
    };
    const finished: TestState = { name: 'finished', transitionOn: () => undefined };

    const failures: unknown[] = [];
    const machine = new StateMachine<TestState, TestEvent, object>(
        idle,
        {},
        new SimpleObjectDataManager<TestState>(),
        (_state, error) => failures.push(error),
    );
    const stateName = () => machine.getView()?.name;

    return { machine, failures, stateName };
}

describe('StateMachine', () => {
    it('reports a failure of the work of the state it is in', async () => {
        const { machine, failures, stateName } = createMachine(async () => {
            throw new Error('boom');
        });

        machine.updateValue({ type: 'start' });
        await tick();

        expect(stateName()).toBe('working');
        expect(failures).toEqual([new Error('boom')]);
    });

    it('aborts the work of a state it leaves and ignores whatever that work does afterwards', async () => {
        let signal: AbortSignal | undefined;
        let finished = false;
        const { machine, failures, stateName } = createMachine(async (ctx) => {
            signal = ctx.signal;
            try {
                await untilAborted(ctx.signal);
                ctx.dispatch({ type: 'done' });
                throw new Error('failed after the state was left');
            } finally {
                finished = true;
            }
        });

        machine.updateValue({ type: 'start' });
        machine.updateValue({ type: 'stop' });
        await tick();

        expect(signal?.aborted).toBe(true);
        expect(finished).toBe(true);
        expect(stateName()).toBe('idle');
        expect(failures).toEqual([]);
    });

    it('reset aborts the work of the current state and returns to the initial state', async () => {
        let signal: AbortSignal | undefined;
        const { machine, stateName } = createMachine(async (ctx) => {
            signal = ctx.signal;
            await untilAborted(ctx.signal);
            ctx.dispatch({ type: 'done' });
        });
        machine.updateValue({ type: 'start' });

        machine.deleteState();
        await tick();

        expect(signal?.aborted).toBe(true);
        expect(stateName()).toBe('idle');
    });

    it('close cancels the work of the current state and resolves only after it has settled', async () => {
        const order: string[] = [];
        const { machine } = createMachine(async (ctx) => {
            await untilAborted(ctx.signal);
            await new Promise((resolve) => setTimeout(resolve, 5));
            order.push('work settled');
        });
        machine.updateValue({ type: 'start' });

        await machine.close();
        order.push('closed');

        expect(order).toEqual(['work settled', 'closed']);
    });

    it('ignores events once closed', async () => {
        let started = false;
        const { machine, stateName } = createMachine(async () => {
            started = true;
        });

        await machine.close();
        machine.updateValue({ type: 'start' });

        expect(stateName()).toBe('idle');
        expect(started).toBe(false);
    });
});
