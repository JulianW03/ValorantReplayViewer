import { useLayoutEffect, useRef, useState } from 'react';
import {
    type AnchoredPoint,
    polygonClipPath,
    roundedClipPath,
    SUPPORTS_CLIP_PATH_SHAPE,
} from '@/lib/roundedClipPath.ts';
import {
    type FacingDirection,
    FacingDirections,
    type ItemProps,
} from '@/components/advancedDetails/slantedDisplayTypes.ts';

/**
 * Supports a controlled mode (`activeIndex` + `onActiveIndexChange`) and an uncontrolled mode (`defaultActiveIndex`).
 */
interface SlantedDisplayProps<T> {
    items: T[];
    renderItem: (
        item: T,
        props: ItemProps,
    ) => React.ReactNode;
    tilt?: number;
    gap?: number;
    radius?: number;
    activeIndex?: number;
    onActiveIndexChange?: (index: number) => void;
    defaultActiveIndex?: number;
    tiltTowards: FacingDirection;
}

const SlantedDisplay = <T, >(
    {
        items = [],
        renderItem,
        activeIndex: controlledIndex,
        onActiveIndexChange,
        defaultActiveIndex = 0,
        gap = 0,
        tilt = 20,
        radius = 0,
        tiltTowards = FacingDirections.LEFT,
    }: SlantedDisplayProps<T>) => {
    const [internalIndex, setInternalIndex] = useState(defaultActiveIndex);

    const isControlled = controlledIndex !== undefined;
    const activeIndex = isControlled ? controlledIndex : internalIndex;

    const handleClick = (index: number) => {
        if (!isControlled) {
            setInternalIndex(index);
        }
        onActiveIndexChange?.(index);
    };

    const rootRef = useRef<HTMLDivElement>(null);
    const [height, setHeight] = useState(0);

    useLayoutEffect(() => {
        const root = rootRef.current;
        if (!root || radius === 0) return;
        const observer = new ResizeObserver(([entry]) => setHeight(entry.contentRect.height));
        observer.observe(root);
        return () => observer.disconnect();
    }, [radius]);

    const points: AnchoredPoint[] = tiltTowards === FacingDirections.LEFT
        ? [
            { ax: 0, dx: 0, ay: 0, dy: 0 },
            { ax: 1, dx: -tilt, ay: 0, dy: 0 },
            { ax: 1, dx: 0, ay: 1, dy: 0 },
            { ax: 0, dx: tilt, ay: 1, dy: 0 },
        ]
        : [
            { ax: 0, dx: tilt, ay: 0, dy: 0 },
            { ax: 1, dx: 0, ay: 0, dy: 0 },
            { ax: 1, dx: -tilt, ay: 1, dy: 0 },
            { ax: 0, dx: 0, ay: 1, dy: 0 },
        ];

    const clipPathFor = (index: number): string | undefined => {
        const isFirst = index === 0;
        const isLast = index === items.length - 1;
        if (radius > 0 && height > 0 && SUPPORTS_CLIP_PATH_SHAPE && (isFirst || isLast)) {
            const left = isFirst ? radius : 0;
            const right = isLast ? radius : 0;
            return roundedClipPath(points, height, [left, right, right, left]);
        }
        return tilt === 0 ? undefined : polygonClipPath(points);
    };

    return (
        <div ref={rootRef} className="relative flex items-stretch w-full overflow-hidden h-full"
             style={{ paddingLeft: `${tilt / 2.0}px`, paddingRight: `${tilt / 2.0}px` }}
        >
            {items?.map((item, index) => (
                <div
                    key={index}
                    style={{
                        marginRight: `-${(tilt - gap) / 2 + 0.5}px`,
                        marginLeft: `-${(tilt - gap) / 2 + 0.5}px`,
                        flex: (index === activeIndex ? 3 : 2),
                        clipPath: clipPathFor(index),
                    }}
                    className="flex items-center justify-center cursor-pointer transition-all ease-in-out duration-300 overflow-hidden "
                    onClick={() => handleClick(index)}
                >
                    {renderItem(item, {
                        isSelected: index === activeIndex,
                        currentTilt: tilt,
                        direction: tiltTowards,
                    })}
                </div>
            ))}
        </div>
    );
};

export default SlantedDisplay;