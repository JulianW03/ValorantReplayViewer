import { useEffect } from 'react';
import { animate, type MotionValue, useMotionValue, useReducedMotion } from 'motion/react';

const DEFAULT_DURATION_SECONDS = 1.2;

export function useCountUp(target: number, { from = 0, duration = DEFAULT_DURATION_SECONDS } = {}): MotionValue<number> {
    const prefersReducedMotion = useReducedMotion();
    const value = useMotionValue(prefersReducedMotion ? target : from);

    useEffect(() => {
        if (prefersReducedMotion) {
            value.set(target);
            return;
        }
        const controls = animate(value, target, { duration, ease: [0.16, 1, 0.3, 1] });
        return () => controls.stop();
    }, [target, duration, prefersReducedMotion, value]);

    return value;
}
