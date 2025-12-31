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

                const newLines: { start: [number, number, number], end: [number, number, number] }[] = [];
                const alignThreshold = 0.2;

                initialCorners.forEach((c, i) => {
                    if (i === dragIndex) return;

                    if (Math.abs(snappedX - c.x) < alignThreshold) {
                        snappedX = c.x;
                        newLines.push({
                            start: [c.x, 0.1, snappedZ],
                            end: [c.x, 0.1, c.z]
                        });
                    }

                    if (Math.abs(snappedZ - c.z) < alignThreshold) {
                        snappedZ = c.z;
                        newLines.push({
                            start: [snappedX, 0.1, c.z],
                            end: [c.x, 0.1, c.z]
                        });
                    }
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
