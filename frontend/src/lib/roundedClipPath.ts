export interface AnchoredPoint {
    ax: 0 | 1;
    dx: number;
    ay: 0 | 1;
    dy: number;
}

const format = (p: AnchoredPoint) => `calc(${p.ax * 100}% + ${p.dx}px) calc(${p.ay * 100}% + ${p.dy}px)`;

const direction = (from: AnchoredPoint, to: AnchoredPoint, height: number) => {
    if (from.ax !== to.ax) return { x: Math.sign(to.ax - from.ax), y: 0 };
    const x = to.dx - from.dx;
    const y = (to.ay - from.ay) * height + to.dy - from.dy;
    const length = Math.hypot(x, y) || 1;
    return { x: x / length, y: y / length };
};

const towards = (p: AnchoredPoint, d: { x: number; y: number }, distance: number): AnchoredPoint => ({
    ...p,
    dx: p.dx + d.x * distance,
    dy: p.dy + d.y * distance,
});

export const SUPPORTS_CLIP_PATH_SHAPE =
    typeof CSS !== 'undefined' && CSS.supports('clip-path', 'shape(from 0px 0px, line to 1px 0px, curve to 1px 1px with 2px 0px, close)');

export const polygonClipPath = (points: AnchoredPoint[]) => `polygon(${points.map(format).join(', ')})`;

function roundCorners(points: AnchoredPoint[], height: number, radii: number[]) {
    const corners = points.map((corner, i) => {
        const previous = points[(i + points.length - 1) % points.length];
        const next = points[(i + 1) % points.length];
        const radius = radii[i] ?? 0;
        return {
            corner,
            radius,
            enter: towards(corner, direction(corner, previous, height), radius),
            exit: towards(corner, direction(corner, next, height), radius),
        };
    });
    const [first, ...rest] = corners;
    return { start: first.exit, corners: [...rest, first] };
}

export function roundedClipPath(points: AnchoredPoint[], height: number, radii: number[]): string {
    const { start, corners } = roundCorners(points, height, radii);
    const commands = corners.flatMap((c) => c.radius === 0
        ? [`line to ${format(c.corner)}`]
        : [`line to ${format(c.enter)}`, `curve to ${format(c.exit)} with ${format(c.corner)}`]);
    return `shape(from ${format(start)}, ${commands.join(', ')}, close)`;
}
