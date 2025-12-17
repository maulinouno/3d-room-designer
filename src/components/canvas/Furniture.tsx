import { useStore, type FurnitureItem } from '../../store/useStore';
import { useMemo, useState, useRef, useEffect, useCallback } from 'react';
import { RotationControl } from './RotationControl';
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
    const setIsDragging = useStore((state) => state.setIsDragging);

    const roomSize = useStore((state) => state.roomSize);
    const roomPosition = useStore((state) => state.roomPosition);

    const { camera, gl, raycaster } = useThree();

    const [group, setGroup] = useState<THREE.Group | null>(null);
    const [hovered, setHovered] = useState(false);
    const [isLocalDragging, setIsLocalDragging] = useState(false);

    const dragOffset = useRef(new THREE.Vector3());
    const dragPlane = useRef(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0));

    const clone = useMemo(() => {
        const clonedScene = scene.clone();
        clonedScene.traverse((child: THREE.Object3D) => {
            if ((child as THREE.Mesh).isMesh) {
                const mesh = child as THREE.Mesh;
                mesh.material = (mesh.material as THREE.Material).clone();
            }
        });
        return clonedScene;
    }, [scene]);

    const isSelected = selectedId === item.id;
    const isRotatable = !['window', 'door'].some(type => item.name.toLowerCase().includes(type));

    const snapToWalls = (currentPos: THREE.Vector3, rotationY: number): { pos: THREE.Vector3, rot: number, wallId?: 'front' | 'back' | 'left' | 'right' } => {
        if (!item.attachedToWall) return { pos: currentPos, rot: rotationY };

        const x = currentPos.x;
        const z = currentPos.z;

        const walls = [
            { id: 'back', dist: Math.abs(z - (roomPosition.z - roomSize.depth / 2)), targetVal: roomPosition.z - roomSize.depth / 2, axis: 'z', rot: Math.PI },
            { id: 'front', dist: Math.abs(z - (roomPosition.z + roomSize.depth / 2)), targetVal: roomPosition.z + roomSize.depth / 2, axis: 'z', rot: 0 },
            { id: 'left', dist: Math.abs(x - (roomPosition.x - roomSize.width / 2)), targetVal: roomPosition.x - roomSize.width / 2, axis: 'x', rot: Math.PI / 2 },
            { id: 'right', dist: Math.abs(x - (roomPosition.x + roomSize.width / 2)), targetVal: roomPosition.x + roomSize.width / 2, axis: 'x', rot: -Math.PI / 2 },
        ] as const;

        const closest = walls.reduce((prev, curr) => prev.dist < curr.dist ? prev : curr);

        const newPos = currentPos.clone();

        if (closest.axis === 'z') {
            newPos.z = closest.targetVal;
            const halfWidth = roomSize.width / 2;
            newPos.x = Math.max(roomPosition.x - halfWidth, Math.min(roomPosition.x + halfWidth, newPos.x));
        } else {
            newPos.x = closest.targetVal;
            const halfDepth = roomSize.depth / 2;
            newPos.z = Math.max(roomPosition.z - halfDepth, Math.min(roomPosition.z + halfDepth, newPos.z));
        }

        return { pos: newPos, rot: closest.rot, wallId: closest.id };
    };

    const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        if (e.button !== 0) return;

        selectFurniture(item.id);
        setIsDragging(true);
        setIsLocalDragging(true);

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
        if (!isLocalDragging) return;

        const handlePointerMove = (e: PointerEvent) => {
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
                }
            }
        };

        const handlePointerUp = () => {
            setIsDragging(false);
            setIsLocalDragging(false);

            if (group) {
                const updates: Partial<FurnitureItem> = {
                    position: [group.position.x, group.position.y, group.position.z],
                    rotation: [group.rotation.x, group.rotation.y, group.rotation.z],
                    attachedToWall: newAttachedToWall || item.attachedToWall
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
    }, [isLocalDragging, camera, gl, raycaster, group, item.id, item.attachedToWall, roomSize, roomPosition, setIsDragging, updateFurniture]);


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

    useMemo(() => {
        clone.traverse((child: THREE.Object3D) => {
            if ((child as THREE.Mesh).isMesh) {
                const mesh = child as THREE.Mesh;
                const mat = mesh.material as THREE.MeshStandardMaterial;

                if (item.color) {
                    mat.color.set(item.color);
                }

                if (hovered || isSelected || isLocalDragging) {
                    mat.emissive.setHex(0xaaaaaa);
                    mat.emissiveIntensity = 0.2;
                } else {
                    mat.emissive.setHex(0x000000);
                    mat.emissiveIntensity = 0;
                }
            }
        });
    }, [clone, item.color, hovered, isSelected, isLocalDragging]);



    useFrame(({ camera }) => {
        if (!item.attachedToWall || !group) return;

        let inwardNormal = new THREE.Vector3();
        switch (item.attachedToWall) {
            case 'back': inwardNormal.set(0, 0, 1); break;
            case 'front': inwardNormal.set(0, 0, -1); break;
            case 'left': inwardNormal.set(1, 0, 0); break;
            case 'right': inwardNormal.set(-1, 0, 0); break;
        }

        const worldPos = new THREE.Vector3();
        group.getWorldPosition(worldPos);

        const cameraToObj = new THREE.Vector3().subVectors(camera.position, worldPos).normalize();
        const dot = cameraToObj.dot(inwardNormal);

        const shouldHide = dot < -0.1;
        const targetOpacity = shouldHide ? 0.1 : 1.0;
        const targetTransparent = shouldHide;
        const targetDepthWrite = !shouldHide;

        group.traverse((child) => {
            if ((child as THREE.Mesh).isMesh) {
                const mat = (child as THREE.Mesh).material as THREE.MeshStandardMaterial;

                if (mat.opacity !== targetOpacity) {
                    mat.opacity = targetOpacity;
                    mat.transparent = targetTransparent;
                    mat.depthWrite = targetDepthWrite;
                    mat.needsUpdate = true;
                }
            }
        });
    });

    const [localRotation, setLocalRotation] = useState(item.rotation[1]);
    const currentRotationRef = useRef(item.rotation[1]);

    useEffect(() => {
        setLocalRotation(item.rotation[1]);
        currentRotationRef.current = item.rotation[1];
    }, [item.rotation[1]]);

    const handleRotate = useCallback((angle: number) => {
        if (group) {
            group.rotation.y = angle;
            setLocalRotation(angle);
            currentRotationRef.current = angle;
        }
    }, [group]);

    const handleRotateEnd = useCallback(() => {
        if (group) {
            updateFurniture(item.id, {
                rotation: [group.rotation.x, currentRotationRef.current, group.rotation.z]
            });
        }
    }, [group, item.id, updateFurniture]);

    return (
        <>
            {isSelected && group && !isLocalDragging && isRotatable && (
                <group position={[group.position.x, 0.01, group.position.z]}>
                    <RotationControl
                        rotation={localRotation}
                        onRotate={handleRotate}
                        onRotateEnd={handleRotateEnd}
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
                <primitive object={clone} />
            </group>
        </>
    );
};
