import { motion, type MotionValue, useTransform } from 'motion/react';
import { useCountUp } from '@/hooks/useCountUp.ts';

const formatRounded = (value: number) => Math.round(value).toString();

export function MotionNumber({ value, format = formatRounded, className }: {
    value: MotionValue<number>;
    format?: (value: number) => string;
    className?: string;
}) {
    const text = useTransform(value, format);
    return <motion.span className={className}>{text}</motion.span>;
}

export function AnimatedNumber({ value, from, duration, format, className }: {
    value: number;
    from?: number;
    duration?: number;
    format?: (value: number) => string;
    className?: string;
}) {
    const animated = useCountUp(value, { from, duration });
    return <MotionNumber value={animated} format={format} className={className} />;
}
