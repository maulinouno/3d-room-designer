import type { FurnitureItem } from '../store/useStore';
import { doPolygonsIntersect, isPolygonContained, getRotatedRectPoints } from './geometry';

type RoomState = {
    corners: { x: number; z: number }[];
    furniture: FurnitureItem[];
};

export const validatePlacement = (
    item: Partial<FurnitureItem> & { size: [number, number, number] },
    position: [number, number, number],
    rotation: [number, number, number],
    roomState: RoomState
): { valid: boolean; reason?: string } => {

    const isWallItem = (item as any).type === 'Door' || (item as any).type === 'Window';
    const itemWidth = item.size[0];
    const itemDepth = item.size[2];

    const modelRect = getRotatedRectPoints(
        { x: position[0], z: position[2] },
        { width: itemWidth, depth: itemDepth },
        rotation[1]
    );

    if (isWallItem) {

        for (const existing of roomState.furniture) {
            if (existing.id === item.id) continue;

            const cantIntersectY = (position[1] + item.size[1] / 2) < (existing.position[1] - (existing.size?.[1] || 2) / 2) ||
                (position[1] - item.size[1] / 2) > (existing.position[1] + (existing.size?.[1] || 2) / 2);

            if (cantIntersectY) continue;

            const exW = existing.size ? existing.size[0] : 1;
            const exD = existing.size ? existing.size[2] : 1;
            const exRect = getRotatedRectPoints(
                { x: existing.position[0], z: existing.position[2] },
                { width: exW, depth: exD },
                existing.rotation[1]
            );

            if (doPolygonsIntersect(modelRect, exRect)) {
                return { valid: false, reason: 'Collision with existing furniture' };
            }
        }

        if (!item.attachedToWall) {
            return { valid: false, reason: 'Not attached to a wall' };
        }

        return { valid: true };
    }

    if (!isPolygonContained(modelRect, roomState.corners)) {
        return { valid: false, reason: 'Outside room boundary' };
    }

    for (const existing of roomState.furniture) {
        if (existing.id === item.id) continue;

        const exW = existing.size ? existing.size[0] : 1;
        const exD = existing.size ? existing.size[2] : 1;
        const exRect = getRotatedRectPoints(
            { x: existing.position[0], z: existing.position[2] },
            { width: exW, depth: exD },
            existing.rotation[1]
        );

        if (doPolygonsIntersect(modelRect, exRect)) {
            return { valid: false, reason: 'Collision with existing furniture' };
        }
    }

    if (Math.abs(position[1]) > 0.01) {
        return { valid: false, reason: 'Must be placed on floor' };
    }

    return { valid: true };
};
