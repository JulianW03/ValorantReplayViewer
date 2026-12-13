export const FacingDirections = {
    LEFT: 'left',
    RIGHT: 'right',
} as const;

export type FacingDirection = typeof FacingDirections[keyof typeof FacingDirections];

export interface ItemProps {
    isSelected: boolean,
    currentTilt: number,
    direction: FacingDirection
}
