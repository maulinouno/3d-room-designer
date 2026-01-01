import { useState, useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '../store/useStore';

export const useCornerDrag = (dragPlane: THREE.Plane) => {
    const corners = useStore((state) => state.corners);
    const moveCorner = useStore((state) => state.moveCorner);
    const setIsDragging = useStore((state) => state.setIsDragging);

    const [dragIndex, setDragIndex] = useState<number | null>(null);
    const [initialCorners, setInitialCorners] = useState<{ x: number, z: number }[]>([]);
    const [alignmentLines, setAlignmentLines] = useState<{ start: [number, number, number], end: [number, number, number] }[]>([]);

    const { camera, raycaster, gl } = useThree();
    const frameRef = useRef<number | undefined>(undefined);

    useEffect(() => {
        if (dragIndex !== null) {
            if (frameRef.current) cancelAnimationFrame(frameRef.current);
        }
        const handlePointerMove = (e: PointerEvent) => {
            if (dragIndex === null) return;

            const rect = gl.domElement.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            const y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

            raycaster.setFromCamera(new THREE.Vector2(x, y), camera);
            const target = new THREE.Vector3();

            if (raycaster.ray.intersectPlane(dragPlane, target)) {

                const snap = 0.01;
                let snappedX = Math.round(target.x / snap) * snap;
                let snappedZ = Math.round(target.z / snap) * snap;

                const alignThreshold = 0.2;

                const xAlignments: { x: number, z: number }[] = [];
                const zAlignments: { x: number, z: number }[] = [];

                const midpoints: { x: number, z: number, isVertical: boolean, isHorizontal: boolean }[] = [];
                initialCorners.forEach((c, i) => {
                    const nextIdx = (i + 1) % initialCorners.length;
                    // Skip walls connected to the moving corner
                    if (i === dragIndex || nextIdx === dragIndex) return;

                    const next = initialCorners[nextIdx];
                    midpoints.push({
                        x: (c.x + next.x) / 2,
                        z: (c.z + next.z) / 2,
                        isVertical: Math.abs(c.x - next.x) < 0.01,
                        isHorizontal: Math.abs(c.z - next.z) < 0.01
                    });
                });

                // Combine corners and midpoints for alignment candidates
                // We map corners to have neutral flags (allow all snaps)
                const alignmentCandidates = [
                    ...initialCorners.filter((_, i) => i !== dragIndex).map(c => ({ ...c, isVertical: false, isHorizontal: false, isCorner: true })),
                    ...midpoints.map(m => ({ ...m, isCorner: false }))
                ];

                alignmentCandidates.forEach((target) => {
                    // X Alignment
                    // If target is a midpoint of a VERTICAL wall (same X), aligning X means aligning parallel to the wall.
                    // User requested to ignore this ("tidak perlu dihitung jika sejajar").
                    // So we skip if target is a midpoint AND it is vertical.
                    const skipX = !target.isCorner && target.isVertical;

                    if (!skipX && Math.abs(snappedX - target.x) < alignThreshold) {
                        snappedX = target.x;
                        xAlignments.push(target);
                    }

                    // Z Alignment
                    // If target is a midpoint of a HORIZONTAL wall (same Z), aligning Z means aligning parallel to the wall.
                    const skipZ = !target.isCorner && target.isHorizontal;

                    if (!skipZ && Math.abs(snappedZ - target.z) < alignThreshold) {
                        snappedZ = target.z;
                        zAlignments.push(target);
                    }
                });

                const newLines: { start: [number, number, number], end: [number, number, number] }[] = [];

                xAlignments.forEach(c => {
                    newLines.push({
                        start: [c.x, 0.1, snappedZ],
                        end: [c.x, 0.1, c.z]
                    });
                });

                zAlignments.forEach(c => {
                    newLines.push({
                        start: [snappedX, 0.1, c.z],
                        end: [c.x, 0.1, c.z]
                    });
                });

                setAlignmentLines(newLines);
                moveCorner(dragIndex, snappedX, snappedZ);
            }
        };

        const handlePointerUp = () => {
            if (dragIndex !== null) {
                setDragIndex(null);
                setAlignmentLines([]);
                setIsDragging(false);
                document.body.style.cursor = 'auto';
            }
        };

        if (dragIndex !== null) {
            window.addEventListener('pointermove', handlePointerMove);
            window.addEventListener('pointerup', handlePointerUp);
        }

        return () => {
            window.removeEventListener('pointermove', handlePointerMove);
            window.removeEventListener('pointerup', handlePointerUp);
        };
    }, [dragIndex, camera, dragPlane, moveCorner, gl.domElement, setIsDragging, raycaster, initialCorners]);

    const startDrag = (index: number) => {
        setDragIndex(index);
        setInitialCorners(corners);
        setIsDragging(true);
        document.body.style.cursor = 'grab';
    };

    return {
        dragIndex,
        startDrag,
        alignmentLines
    };
};
