import { useStore, type FurnitureItem } from '../../store/useStore';
import { useMemo, useState, useRef, useEffect, useCallback } from 'react';
import { RotationControl } from './RotationControl';
import { FurnitureControls } from './FurnitureControls';
import * as THREE from 'three';
import { useFrame, type ThreeEvent, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';

interface FurnitureProps {
    item: FurnitureItem;
}

export const Furniture = ({ item }: FurnitureProps) => {
    const { scene } = useGLTF(item.path, true);
    const selectedId = useStore((state) => state.selectedId);
    const selectFurniture = useStore((state) => state.selectFurniture);
    const updateFurniture = useStore((state) => state.updateFurniture);
    const removeFurniture = useStore((state) => state.removeFurniture);
    const setIsDragging = useStore((state) => state.setIsDragging);

    const corners = useStore((state) => state.corners);

    const { camera, gl, raycaster } = useThree();

    const groupRef = useRef<THREE.Group>(null);
    const [isGroupReady, setIsGroupReady] = useState(false);
    const setGroup = useCallback((node: THREE.Group | null) => {
        groupRef.current = node;
        setIsGroupReady(!!node);
    }, []);

    const [hovered, setHovered] = useState(false);
    const [isLocalDragging, setIsLocalDragging] = useState(false);

    const dragOffset = useRef(new THREE.Vector3());
    const dragPlane = useRef(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0));

    const clone = useMemo(() => {
        const clonedScene = scene.clone();
        const isWindowOrDoor = ['window', 'door'].some(type => item.name.toLowerCase().includes(type));

        clonedScene.traverse((child: THREE.Object3D) => {
            if ((child as THREE.Mesh).isMesh) {
                const mesh = child as THREE.Mesh;
                mesh.castShadow = !isWindowOrDoor;
                mesh.receiveShadow = true;

                mesh.material = (mesh.material as THREE.Material).clone();
            }
        });
        return clonedScene;
    }, [scene, item.name]);

    const isSelected = selectedId === item.id;
    const isRotatable = !['window', 'door'].some(type => item.name.toLowerCase().includes(type));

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

            const t = Math.max(0, Math.min(1, proj));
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

    const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        if (e.button !== 0) return;

        selectFurniture(item.id);
        setIsDragging(true);
        setIsLocalDragging(true);

        const group = groupRef.current;
        if (group) {
            dragPlane.current.setFromNormalAndCoplanarPoint(new THREE.Vector3(0, 1, 0), group.position);

            const interactionPoint = new THREE.Vector3();
            e.ray.intersectPlane(dragPlane.current, interactionPoint);

            dragOffset.current.subVectors(group.position, interactionPoint);
        }
    };

    useEffect(() => {
        if (scene) {
            const box = new THREE.Box3().setFromObject(scene);
            const size = new THREE.Vector3();
            box.getSize(size);

            const currentSize = item.size;
            if (!currentSize ||
                Math.abs(currentSize[0] - size.x) > 0.001 ||
                Math.abs(currentSize[1] - size.y) > 0.001 ||
                Math.abs(currentSize[2] - size.z) > 0.001) {

                updateFurniture(item.id, { size: [size.x, size.y, size.z] });
            }
        }
    }, [scene, item.id, item.size, updateFurniture]);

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
            }
        };

        const handlePointerUp = () => {
            setIsDragging(false);
            setIsLocalDragging(false);

            const group = groupRef.current;
            if (group) {
                const updates: Partial<FurnitureItem> = {
                    position: [group.position.x, group.position.y, group.position.z],
                    rotation: [group.rotation.x, group.rotation.y, group.rotation.z],
                    attachedToWall: group.userData.attachedToWall || item.attachedToWall
                };
                updateFurniture(item.id, updates);
            }
        };

        window.addEventListener('pointermove', handlePointerMove);
        window.addEventListener('pointerup', handlePointerUp);

        return () => {
            window.removeEventListener('pointermove', handlePointerMove);
            window.removeEventListener('pointerup', handlePointerUp);
        };
    }, [isLocalDragging, camera, gl, raycaster, isGroupReady, item.id, item.attachedToWall, updateFurniture, snapToWalls, setIsDragging]);


    const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'move';
    };

    const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        setHovered(false);
        document.body.style.cursor = 'auto';
    };

    const viewMode = useStore((state) => state.viewMode);

    useMemo(() => {
        clone.traverse((child: THREE.Object3D) => {
            if ((child as THREE.Mesh).isMesh) {
                const mesh = child as THREE.Mesh;
                const mat = mesh.material as THREE.MeshStandardMaterial;

                if (!mesh.userData.originalEmissive) {
                    mesh.userData.originalEmissive = mat.emissive ? mat.emissive.clone() : new THREE.Color(0, 0, 0);
                    mesh.userData.originalEmissiveIntensity = mat.emissiveIntensity || 1;
                }

                const isWindowOrDoor = ['window', 'door'].some(t => item.name.toLowerCase().includes(t));

                if (viewMode === '2D' && isWindowOrDoor) {
                    mat.color.set('#333333');
                }
                else if (item.color) {
                    mat.color.set(item.color);
                }

                if (item.attachedToWall || isWindowOrDoor) {
                    mat.polygonOffset = true;
                    mat.polygonOffsetFactor = -4;
                    mat.polygonOffsetUnits = -4;
                    mat.side = THREE.DoubleSide;
                }

                if (hovered || isSelected || isLocalDragging) {
                    mat.emissive.setHex(0xaaaaaa);
                    mat.emissiveIntensity = 0.2;
                } else {
                    if (mesh.userData.originalEmissive) {
                        mat.emissive.copy(mesh.userData.originalEmissive);
                        mat.emissiveIntensity = mesh.userData.originalEmissiveIntensity;
                    } else {
                        mat.emissive.setHex(0x000000);
                        mat.emissiveIntensity = 0;
                    }
                }
            }
        });
    }, [clone, item.color, hovered, isSelected, isLocalDragging, item.attachedToWall, item.name, viewMode]);


    useFrame(({ camera }) => {
        if (!item.attachedToWall || typeof item.attachedToWall !== 'string' || !item.attachedToWall.startsWith('wall-')) return;
        const group = groupRef.current;
        if (!group) return;

        const wallIndex = parseInt(item.attachedToWall.split('-')[1], 10);
        if (isNaN(wallIndex) || !corners[wallIndex]) return;

        const start = corners[wallIndex];
        const end = corners[(wallIndex + 1) % corners.length];

        const dx = end.x - start.x;
        const dz = end.z - start.z;
        const inwardNormal = new THREE.Vector3(-dz, 0, dx).normalize();

        const worldPos = new THREE.Vector3();
        group.getWorldPosition(worldPos);

        const cameraToObj = new THREE.Vector3().subVectors(camera.position, worldPos).normalize();

        const dot = cameraToObj.dot(inwardNormal);

        const shouldHide = dot < -0.1;

        const targetOpacity = shouldHide ? 0.2 : 1.0;
        const targetTransparent = shouldHide;

        group.traverse((child) => {
            if ((child as THREE.Mesh).isMesh) {
                const mat = (child as THREE.Mesh).material as THREE.MeshStandardMaterial;

                if (mat.opacity !== targetOpacity) {
                    mat.opacity = targetOpacity;
                    mat.transparent = targetTransparent;
                    mat.needsUpdate = true;
                }
            }
        });
    });

    const [localRotation, setLocalRotation] = useState(item.rotation[1]);
    const currentRotationRef = useRef(item.rotation[1]);
    const [prevRotationY, setPrevRotationY] = useState(item.rotation[1]);

    if (item.rotation[1] !== prevRotationY) {
        setPrevRotationY(item.rotation[1]);
        setLocalRotation(item.rotation[1]);
    }

    useEffect(() => {
        currentRotationRef.current = item.rotation[1];
    }, [item.rotation]);

    const handleRotate = useCallback((angle: number) => {
        const group = groupRef.current;
        if (group) {
            group.rotation.y = angle;
            setLocalRotation(angle);
            currentRotationRef.current = angle;
        }
    }, []);

    const handleRotateEnd = useCallback(() => {
        const group = groupRef.current;
        if (group) {
            updateFurniture(item.id, {
                rotation: [group.rotation.x, currentRotationRef.current, group.rotation.z]
            });
        }
    }, [item.id, updateFurniture]);


    return (
        <>
            {isSelected && isGroupReady && !isLocalDragging && isRotatable && (
                <group position={[item.position[0], 0.01, item.position[2]]}>
                    <RotationControl
                        rotation={localRotation}
                        onRotate={handleRotate}
                        onRotateEnd={handleRotateEnd}
                    />
                    <FurnitureControls
                        item={item}
                        updateFurniture={updateFurniture}
                        removeFurniture={removeFurniture}
                    />
                </group>
            )}
            <group
                ref={setGroup}
                position={item.position}
                rotation={item.rotation}
                scale={item.scale}
                onPointerDown={handlePointerDown}
                onPointerOver={handlePointerOver}
                onPointerOut={handlePointerOut}
            >
                {(item.attachedToWall || ['window', 'door'].some(t => item.name.toLowerCase().includes(t))) && (
                    <mesh
                        renderOrder={1}
                        position={[0, 0, 0]}
                    >
                        <boxGeometry args={[item.size ? item.size[0] * 0.9 : 1, item.size ? item.size[1] * 0.9 : 1, item.size ? item.size[2] : 1]} />
                        <meshBasicMaterial
                            colorWrite={false}
                            depthWrite={true}
                        />
                    </mesh>
                )}

                <group position={[0, (viewMode === '2D' && ['window', 'door'].some(t => item.name.toLowerCase().includes(t))) ? 3 - item.position[1] + 0.05 : 0, 0]}>
                    <primitive object={clone} />
                </group>
            </group>
        </>
    );
};
