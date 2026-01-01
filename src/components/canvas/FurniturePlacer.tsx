
import { useState, useEffect, useMemo } from 'react';
import { useThree, useFrame } from '@react-three/fiber';
import { useStore } from '../../store/useStore';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import { validatePlacement } from '../../utils/placement';

const GhostFurniture = ({ item, position, rotation, valid, onSizeCalculated }: any) => {
    const gltf = useGLTF(item.path) as any;
    const scene = gltf.scene;

    // Memoize the clone so we don't recreate it every frame
    const clonedScene = useMemo(() => scene.clone(true), [scene]);
    const [calculated, setCalculated] = useState(false);

    useEffect(() => {
        // Calculate size from the ORIGINAL scene to be safe/consistent, 
        // or the clone. Using clone is fine too.
        if (clonedScene && !calculated) {
            const box = new THREE.Box3().setFromObject(clonedScene);
            const size = new THREE.Vector3();
            box.getSize(size);

            if (Math.abs(size.x - item.size[0]) > 0.01 ||
                Math.abs(size.y - item.size[1]) > 0.01 ||
                Math.abs(size.z - item.size[2]) > 0.01) {
                onSizeCalculated([size.x, size.y, size.z]);
            }
            setCalculated(true);
        }
    }, [clonedScene, item.size, onSizeCalculated, calculated]);

    useFrame(() => {
        if (!clonedScene) return;

        clonedScene.traverse((child: any) => {
            if (child.isMesh) {
                // Ensure we are working with a cloned material
                if (!child.userData.materialCloned) {
                    child.material = child.material.clone();
                    child.userData.materialCloned = true;
                    // Force update for new material flags
                    child.material.needsUpdate = true;
                }

                const mat = child.material as THREE.MeshStandardMaterial;

                // Emissive Highlight
                if (mat.emissive) {
                    mat.emissive.setHex(valid ? 0x00ff00 : 0xff0000); // Green : Red
                    mat.emissiveIntensity = valid ? 0.5 : 0.8;
                }

                // X-ray effect
                if (mat.depthTest !== false) {
                    mat.depthTest = false;
                    mat.needsUpdate = true;
                }
                if (mat.depthWrite !== false) {
                    mat.depthWrite = false;
                    mat.needsUpdate = true;
                }
                if (mat.transparent !== true) {
                    mat.transparent = true;
                    mat.needsUpdate = true;
                }
                if (mat.opacity !== 0.8) {
                    mat.opacity = 0.8;
                    // Opacity usually doesn't need needsUpdate but transparency mode does
                }
            }
        });
    });

    return (
        <group position={position} rotation={rotation} renderOrder={1000}>
            <primitive object={clonedScene} />
        </group>
    );
};

export const FurniturePlacer = () => {
    const draggedItem = useStore(state => state.draggedItem);
    const setDraggedItem = useStore(state => state.setDraggedItem);

    const setIsDragging = useStore(state => state.setIsDragging);
    const addFurniture = useStore(state => state.addFurniture);
    const corners = useStore(state => state.corners);
    const furniture = useStore(state => state.furniture);

    const roomState = { corners, furniture };

    const { raycaster, pointer, camera } = useThree();

    const [currentPos, setCurrentPos] = useState<[number, number, number] | null>(null);
    const [currentRot, setCurrentRot] = useState<[number, number, number]>([0, 0, 0]);
    const [isValid, setIsValid] = useState(false);
    const [attachedToWall, setAttachedToWall] = useState<string | null>(null);

    const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

    const handleSizeCalculated = (newSize: [number, number, number]) => {
        if (draggedItem) {
            setDraggedItem({ ...draggedItem, size: newSize });
        }
    };

    useFrame(() => {
        if (!draggedItem) return;

        raycaster.setFromCamera(pointer, camera);

        let pos: THREE.Vector3 | null = null;
        let rot = [0, 0, 0] as [number, number, number];
        let wallId: string | null = null;

        const isWallItem = (draggedItem as any).type === 'Door' || (draggedItem as any).type === 'Window';

        if (isWallItem) {
            const itemHeight = (draggedItem as any).type === 'Window' ? 1.5 : 1.1;
            const wallPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -itemHeight);

            const target = new THREE.Vector3();
            raycaster.ray.intersectPlane(wallPlane, target);

            if (target) {
                let minProps = { dist: Infinity, point: null as any, angle: 0, index: -1 };

                for (let i = 0; i < corners.length; i++) {
                    const p1 = corners[i];
                    const p2 = corners[(i + 1) % corners.length];

                    const l2 = (p2.x - p1.x) ** 2 + (p2.z - p1.z) ** 2;
                    let t = ((target.x - p1.x) * (p2.x - p1.x) + (target.z - p1.z) * (p2.z - p1.z)) / l2;
                    t = Math.max(0, Math.min(1, t));

                    const projX = p1.x + t * (p2.x - p1.x);
                    const projZ = p1.z + t * (p2.z - p1.z);

                    const dist = Math.sqrt((target.x - projX) ** 2 + (target.z - projZ) ** 2);

                    if (dist < minProps.dist) {
                        minProps = {
                            dist,
                            point: { x: projX, z: projZ },
                            angle: Math.atan2(p2.z - p1.z, p2.x - p1.x),
                            index: i
                        };
                    }
                }

                if (minProps.dist < 2.0 && minProps.index !== -1) {

                    const p1 = corners[minProps.index];
                    const p2 = corners[(minProps.index + 1) % corners.length];
                    const wallLength = Math.sqrt((p2.x - p1.x) ** 2 + (p2.z - p1.z) ** 2);

                    const itemWidth = draggedItem.size ? draggedItem.size[0] : 1;

                    const tLimit = (itemWidth / 2) / wallLength;

                    const l2 = wallLength ** 2;
                    const dot = ((target.x - p1.x) * (p2.x - p1.x) + (target.z - p1.z) * (p2.z - p1.z));
                    let t = dot / l2;

                    let clampedT = t;
                    if (tLimit > 0.5) {
                        clampedT = 0.5;
                    } else {
                        clampedT = Math.max(tLimit, Math.min(1 - tLimit, t));
                    }

                    const clampedX = p1.x + clampedT * (p2.x - p1.x);
                    const clampedZ = p1.z + clampedT * (p2.z - p1.z);

                    pos = new THREE.Vector3(clampedX, itemHeight, clampedZ);
                    rot = [0, minProps.angle, 0];
                    wallId = `wall-${minProps.index}`;
                } else {
                    pos = new THREE.Vector3(target.x, itemHeight, target.z);
                    rot = [0, 0, 0];
                    wallId = null;
                }
            }

        } else {
            const target = new THREE.Vector3();
            raycaster.ray.intersectPlane(floorPlane, target);
            if (target) {
                pos = target;
                pos.y = 0;
            }
        }

        if (pos) {
            setCurrentPos([pos.x, pos.y, pos.z]);
            setCurrentRot(rot);
            setAttachedToWall(wallId);

            if (draggedItem.size) {
                const check = validatePlacement(
                    { ...draggedItem, size: draggedItem.size, attachedToWall: wallId } as any,
                    [pos.x, pos.y, pos.z],
                    rot,
                    roomState
                );
                setIsValid(check.valid);
            }
        } else {
            setCurrentPos(null);
            setIsValid(false);
        }
    });

    useEffect(() => {
        const handlePointerUp = () => {
            if (draggedItem && currentPos && isValid) {
                addFurniture({
                    ...draggedItem,
                    position: currentPos,
                    rotation: currentRot,
                    attachedToWall: attachedToWall
                } as any);
                setDraggedItem(null);
                setIsDragging(false);
            } else if (draggedItem) {
                setDraggedItem(null);
                setIsDragging(false);
            }
        };

        window.addEventListener('pointerup', handlePointerUp);
        return () => window.removeEventListener('pointerup', handlePointerUp);
    }, [draggedItem, currentPos, isValid, currentRot, attachedToWall, addFurniture, setDraggedItem, setIsDragging]);

    if (!draggedItem || !currentPos) return null;

    return (
        <GhostFurniture
            item={draggedItem}
            position={currentPos}
            rotation={currentRot}
            valid={isValid}
            onSizeCalculated={handleSizeCalculated}
        />
    );
};
