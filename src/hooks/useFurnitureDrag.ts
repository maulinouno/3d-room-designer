import { useState, useRef, useEffect, useCallback } from 'react';
import * as THREE from 'three';
import { useThree, type ThreeEvent } from '@react-three/fiber';
import { useStore, type FurnitureItem } from '../store/useStore';
import { doPolygonsIntersect, isPolygonContained, getRotatedRectPoints } from '../utils/geometry';

export const useFurnitureDrag = (item: FurnitureItem, groupRef: React.RefObject<THREE.Group | null>) => {
    const selectFurniture = useStore((state) => state.selectFurniture);
    const updateFurniture = useStore((state) => state.updateFurniture);
    const setIsDragging = useStore((state) => state.setIsDragging);

    const corners = useStore((state) => state.corners);
    const furniture = useStore((state) => state.furniture);
    const showToast = useStore((state) => state.showToast);

    const { camera, gl, raycaster } = useThree();

    const [isLocalDragging, setIsLocalDragging] = useState(false);
    const dragOffset = useRef(new THREE.Vector3());
    const dragPlane = useRef(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0));
    const [isGroupReady, setIsGroupReady] = useState(false);
    const [isValidPosition, setIsValidPosition] = useState(true);
    const initialPosRef = useRef<THREE.Vector3 | null>(null);
    const initialRotRef = useRef<number>(0);

    useEffect(() => {
        if (groupRef.current) setIsGroupReady(true);
    }, [groupRef]);


    const getCentroid = useCallback(() => {
        if (corners.length < 3) return new THREE.Vector3(0, 0, 0);
        const sum = corners.reduce((acc: THREE.Vector3, c) => acc.add(new THREE.Vector3(c.x, 0, c.z)), new THREE.Vector3());
        return sum.divideScalar(corners.length);
    }, [corners]);

    const snapToWalls = useCallback((currentPos: THREE.Vector3, currentRot: number): { pos: THREE.Vector3, rot: number, wallId?: string } => {
        const shouldSnap = ['window', 'door'].some(type => item.name.toLowerCase().includes(type)) || item.attachedToWall;
        const isWindowOrDoor = ['window', 'door'].some(type => item.name.toLowerCase().includes(type));

        if (!shouldSnap || corners.length < 2) return { pos: currentPos, rot: currentRot };

        let minDist = Infinity;
        let bestPos = currentPos.clone();
        let bestRot = currentRot;
        let bestWallId: string | undefined;

        for (let i = 0; i < corners.length; i++) {
            const start = corners[i];
            const end = corners[(i + 1) % corners.length];

            const p1 = new THREE.Vector2(start.x, start.z);
            const p2 = new THREE.Vector2(end.x, end.z);
            const p = new THREE.Vector2(currentPos.x, currentPos.z);

            const lineVec = p2.clone().sub(p1);
            const lenSq = lineVec.lengthSq();
            const proj = lenSq === 0 ? 0 : p.clone().sub(p1).dot(lineVec) / lenSq;

            const wallLength = Math.sqrt(lenSq);
            const itemWidth = item.size ? item.size[0] : 1;
            const halfWidth = itemWidth / 2;

            let t = proj;

            if (wallLength > 0) {
                const tBuffer = halfWidth / wallLength;

                if (tBuffer * 2 >= 1) {
                    t = 0.5;
                } else {
                    t = Math.max(tBuffer, Math.min(1 - tBuffer, proj));
                }
            } else {
                t = 0;
            }

            const closest = p1.clone().add(lineVec.clone().multiplyScalar(t));

            const dist = p.distanceTo(closest);

            let effectiveDist = dist;
            if (isWindowOrDoor && item.attachedToWall === `wall-${i}`) {
                effectiveDist -= 0.5;
            }

            if (effectiveDist < minDist) {
                minDist = effectiveDist;
                bestPos = new THREE.Vector3(closest.x, currentPos.y, closest.y);

                const dx = end.x - start.x;
                const dz = end.z - start.z;

                let angle = -Math.atan2(dz, dx);

                if (isWindowOrDoor) {
                    const centroid = getCentroid();

                    const normalX = Math.sin(angle);
                    const normalZ = Math.cos(angle);

                    const testPoint = closest.clone().add(new THREE.Vector3(normalX, 0, normalZ).multiplyScalar(0.1));
                    const distToCenter = testPoint.distanceTo(centroid);

                    const testPointFlipped = closest.clone().add(new THREE.Vector3(-normalX, 0, -normalZ).multiplyScalar(0.1));
                    const distToCenterFlipped = testPointFlipped.distanceTo(centroid);

                    if (distToCenterFlipped < distToCenter) {
                        angle += Math.PI;
                    }
                }

                bestRot = angle;
                bestWallId = `wall-${i}`;
            }
        }

        return { pos: bestPos, rot: bestRot, wallId: bestWallId };

    }, [corners, item.name, item.attachedToWall, getCentroid]);

    const checkCollision = useCallback((pos: THREE.Vector3, rot: number) => {
        const itemSize = {
            width: item.size ? item.size[0] : 1,
            depth: item.size ? item.size[2] : 1
        };

        const itemPoly = getRotatedRectPoints(
            { x: pos.x, z: pos.z },
            itemSize,
            rot
        );

        for (const other of furniture) {
            if (other.id === item.id) continue;

            const otherSize = {
                width: other.size ? other.size[0] : 1,
                depth: other.size ? other.size[2] : 1
            };
            const otherPoly = getRotatedRectPoints(
                { x: other.position[0], z: other.position[2] },
                otherSize,
                other.rotation[1]
            );

            if (doPolygonsIntersect(itemPoly, otherPoly)) {
                return { valid: false, reason: 'Collision with furniture' };
            }
        }

        const isWindowOrDoor = ['window', 'door'].some(type => item.name.toLowerCase().includes(type));

        if (!item.attachedToWall && !isWindowOrDoor) {
            const roomPoly = corners.map(c => ({ x: c.x, z: c.z }));
            if (!isPolygonContained(itemPoly, roomPoly)) {
                return { valid: false, reason: 'Room boundaries' };
            }
        }

        return { valid: true };
    }, [furniture, item.id, item.size, item.name, item.attachedToWall, corners]);


    const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        if (e.button !== 0) return;

        selectFurniture(item.id);
        setIsDragging(true);
        setIsLocalDragging(true);
        setIsValidPosition(true);

        const group = groupRef.current;
        if (group) {
            initialPosRef.current = group.position.clone();
            initialRotRef.current = group.rotation.y;
            dragPlane.current.setFromNormalAndCoplanarPoint(new THREE.Vector3(0, 1, 0), group.position);

            const interactionPoint = new THREE.Vector3();
            e.ray.intersectPlane(dragPlane.current, interactionPoint);

            dragOffset.current.subVectors(group.position, interactionPoint);
        }
    };


    useEffect(() => {
        if (!isLocalDragging) return;

        const handlePointerMove = (e: PointerEvent) => {
            const group = groupRef.current;
            if (!group) return;

            const rect = gl.domElement.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            const y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

            raycaster.setFromCamera(({ x, y } as THREE.Vector2), camera);

            const target = new THREE.Vector3();

            if (raycaster.ray.intersectPlane(dragPlane.current, target)) {

                const newPos = target.add(dragOffset.current);

                const snapped = snapToWalls(newPos, group.rotation.y);

                group.position.copy(snapped.pos);
                if (snapped.wallId) {
                    group.rotation.y = snapped.rot;
                    group.userData.attachedToWall = snapped.wallId;
                } else {
                    group.rotation.y = snapped.rot;
                    group.userData.attachedToWall = null;
                }

                const validCheck = checkCollision(group.position, group.rotation.y);
                setIsValidPosition(validCheck.valid);
            }
        };

        const handlePointerUp = () => {
            setIsDragging(false);
            setIsLocalDragging(false);

            const group = groupRef.current;
            if (group) {
                const validCheck = checkCollision(group.position, group.rotation.y);

                if (validCheck.valid) {
                    const updates: Partial<FurnitureItem> = {
                        position: [group.position.x, group.position.y, group.position.z],
                        rotation: [group.rotation.x, group.rotation.y, group.rotation.z],
                        attachedToWall: group.userData.attachedToWall || item.attachedToWall
                    };
                    updateFurniture(item.id, updates);
                } else {
                    if (initialPosRef.current) {
                        group.position.copy(initialPosRef.current);
                        group.rotation.y = initialRotRef.current;
                    }
                    showToast('Furniture cannot be placed here', 'error');
                }
            }
        };

        window.addEventListener('pointermove', handlePointerMove);
        window.addEventListener('pointerup', handlePointerUp);

        return () => {
            window.removeEventListener('pointermove', handlePointerMove);
            window.removeEventListener('pointerup', handlePointerUp);
        };
    }, [isLocalDragging, camera, gl, raycaster, item.id, item.attachedToWall, updateFurniture, snapToWalls, setIsDragging, groupRef, checkCollision, showToast]);

    useEffect(() => {
        if (item.attachedToWall && corners.length > 0) {
            const r = item.rotation[1];
            const p = new THREE.Vector3(...item.position);
            const snapped = snapToWalls(p, r);

            const rotDiff = Math.abs(snapped.rot - r);
            const posDiff = p.distanceTo(snapped.pos);

            if (rotDiff > 0.01 || posDiff > 0.01 || snapped.wallId !== item.attachedToWall) {
                updateFurniture(item.id, {
                    position: [snapped.pos.x, snapped.pos.y, snapped.pos.z],
                    rotation: [item.rotation[0], snapped.rot, item.rotation[2]],
                    attachedToWall: snapped.wallId
                });
            }
        }
    }, [corners, item.attachedToWall, item.id, item.position, item.rotation, snapToWalls, updateFurniture]);


    return {
        handlePointerDown,
        isLocalDragging,
        isValidPosition,
        isGroupReady: isGroupReady || !!groupRef.current
    };
};
