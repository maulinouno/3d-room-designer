import { useState, useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '../store/useStore';

export const useWallDrag = (dragPlane: THREE.Plane) => {
    const furniture = useStore((state) => state.furniture);
    const dragWall = useStore((state) => state.dragWall);
    const setIsDragging = useStore((state) => state.setIsDragging);

    const [dragWallIndex, setDragWallIndex] = useState<number | null>(null);
    const [wallDragStart, setWallDragStart] = useState<{ x: number, z: number } | null>(null);
    const [initialCorners, setInitialCorners] = useState<{ x: number, z: number }[]>([]);
    const [initialFurniture, setInitialFurniture] = useState<typeof furniture>([]);

    const { camera, raycaster, gl } = useThree();
    const frameRef = useRef<number | undefined>(undefined);

    useEffect(() => {
        if (dragWallIndex === null || !wallDragStart) {
            return;
        }

        const handleWallPointerMove = (e: PointerEvent) => {
            const rect = gl.domElement.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            const y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

            raycaster.setFromCamera(new THREE.Vector2(x, y), camera);
            const target = new THREE.Vector3();

            if (raycaster.ray.intersectPlane(dragPlane, target)) {

                const dx = target.x - wallDragStart.x;
                const dz = target.z - wallDragStart.z;

                const c1Index = dragWallIndex;
                const c2Index = (dragWallIndex + 1) % initialCorners.length;

                const c1 = initialCorners[c1Index];
                const c2 = initialCorners[c2Index];

                const wallDX = Math.abs(c2.x - c1.x);
                const wallDZ = Math.abs(c2.z - c1.z);

                let effectiveDX = dx;
                let effectiveDZ = dz;

                if (wallDX > wallDZ) {
                    effectiveDX = 0;
                } else {
                    effectiveDZ = 0;
                }

                const snap = 0.01;
                const newC1X = Math.round((c1.x + effectiveDX) / snap) * snap;
                const newC1Z = Math.round((c1.z + effectiveDZ) / snap) * snap;
                const newC2X = Math.round((c2.x + effectiveDX) / snap) * snap;
                const newC2Z = Math.round((c2.z + effectiveDZ) / snap) * snap;

                const attachedFurniture = initialFurniture.filter(item => item.attachedToWall === `wall-${dragWallIndex}`);
                const furnitureUpdates = attachedFurniture.map(item => {
                    const initialPos = item.position;
                    const appliedDX = newC1X - c1.x;
                    const appliedDZ = newC1Z - c1.z;

                    return {
                        id: item.id,
                        position: [initialPos[0] + appliedDX, initialPos[1], initialPos[2] + appliedDZ] as [number, number, number]
                    };
                });

                if (frameRef.current) return;

                frameRef.current = requestAnimationFrame(() => {
                    frameRef.current = undefined;
                    dragWall(c1Index, { x: newC1X, z: newC1Z }, { x: newC2X, z: newC2Z }, furnitureUpdates);
                });
            }
        };

        const handleWallPointerUp = () => {
            if (frameRef.current) {
                cancelAnimationFrame(frameRef.current);
                frameRef.current = undefined;
            }

            setDragWallIndex(null);
            setWallDragStart(null);
            setIsDragging(false);

            document.body.style.cursor = 'auto';
        };

        window.addEventListener('pointermove', handleWallPointerMove);
        window.addEventListener('pointerup', handleWallPointerUp);

        return () => {
            window.removeEventListener('pointermove', handleWallPointerMove);
            window.removeEventListener('pointerup', handleWallPointerUp);
        };
    }, [dragWallIndex, wallDragStart, initialCorners, initialFurniture, camera, dragPlane, dragWall, gl.domElement, setIsDragging, raycaster]);

    const startWallDrag = (index: number, startPoint: { x: number, z: number }, currentCorners: { x: number, z: number }[]) => {
        setDragWallIndex(index);
        setWallDragStart(startPoint);
        setInitialCorners(currentCorners);
        setInitialFurniture(structuredClone(furniture));
        setIsDragging(true);
        document.body.style.cursor = 'grabbing';
    };

    return {
        dragWallIndex,
        startWallDrag
    };
};
