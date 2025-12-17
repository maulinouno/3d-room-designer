import { useGLTF } from '@react-three/drei';
import { useMemo, useState, useEffect } from 'react';
import { type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { useThree } from '@react-three/fiber';
import { useStore } from '../../store/useStore';

const HOVER_MARGIN = 0.5;

export const Floor = () => {
    const { scene } = useGLTF('/models/tile_floor.glb', true);
    const roomSize = useStore((state) => state.roomSize);
    const roomPosition = useStore((state) => state.roomPosition);
    const updateRoomDimensions = useStore((state) => state.updateRoomDimensions);
    const setIsDragging = useStore((state) => state.setIsDragging);

    const [hoveredEdge, setHoveredEdge] = useState<'left' | 'right' | 'front' | 'back' | null>(null);
    const [draggingEdge, setDraggingEdge] = useState<'left' | 'right' | 'front' | 'back' | null>(null);

    const { camera, gl, raycaster } = useThree();
    const dragPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), []);

    useEffect(() => {
        if (!draggingEdge) return;

        const handleGlobalMove = (e: PointerEvent) => {
            const rect = gl.domElement.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            const y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

            raycaster.setFromCamera(new THREE.Vector2(x, y), camera);
            const target = new THREE.Vector3();

            if (raycaster.ray.intersectPlane(dragPlane, target)) {
                if (draggingEdge === 'right') {
                    const fixedLeftX = roomPosition.x - roomSize.width / 2;
                    const newWidth = Math.max(1, target.x - fixedLeftX);
                    const newCenterX = fixedLeftX + newWidth / 2;
                    updateRoomDimensions({ ...roomSize, width: newWidth }, { ...roomPosition, x: newCenterX });
                } else if (draggingEdge === 'left') {
                    const fixedRightX = roomPosition.x + roomSize.width / 2;
                    const newWidth = Math.max(1, fixedRightX - target.x);
                    const newCenterX = fixedRightX - newWidth / 2;
                    updateRoomDimensions({ ...roomSize, width: newWidth }, { ...roomPosition, x: newCenterX });
                } else if (draggingEdge === 'front') {
                    const fixedBackZ = roomPosition.z - roomSize.depth / 2;
                    const newDepth = Math.max(1, target.z - fixedBackZ);
                    const newCenterZ = fixedBackZ + newDepth / 2;
                    updateRoomDimensions({ ...roomSize, depth: newDepth }, { ...roomPosition, z: newCenterZ });
                } else if (draggingEdge === 'back') {
                    const fixedFrontZ = roomPosition.z + roomSize.depth / 2;
                    const newDepth = Math.max(1, fixedFrontZ - target.z);
                    const newCenterZ = fixedFrontZ - newDepth / 2;
                    updateRoomDimensions({ ...roomSize, depth: newDepth }, { ...roomPosition, z: newCenterZ });
                }
            }
        };

        const handleGlobalUp = () => {
            setDraggingEdge(null);
            setIsDragging(false);
            document.body.style.cursor = 'auto';
        };

        window.addEventListener('pointermove', handleGlobalMove);
        window.addEventListener('pointerup', handleGlobalUp);

        return () => {
            window.removeEventListener('pointermove', handleGlobalMove);
            window.removeEventListener('pointerup', handleGlobalUp);
        };
    }, [draggingEdge, camera, gl, raycaster, dragPlane, roomSize, roomPosition, updateRoomDimensions, setIsDragging]);

    const tileClone = useMemo(() => {
        const cloned = scene.clone();
        cloned.traverse((child) => {
            if ((child as THREE.Mesh).isMesh) {
                const mesh = child as THREE.Mesh;
                mesh.material = (mesh.material as THREE.Material).clone();
                if ((mesh.material as THREE.MeshStandardMaterial).color) {
                    (mesh.material as THREE.MeshStandardMaterial).color.set('#555555');
                }
                mesh.receiveShadow = true;
            }
        });
        return cloned;
    }, [scene]);

    const originalTileSize = useMemo(() => {
        const box = new THREE.Box3().setFromObject(tileClone);
        const size = new THREE.Vector3();
        box.getSize(size);
        return {
            x: size.x || 1,
            z: size.z || 1,
            y: size.y || 1
        };
    }, [tileClone]);

    const tiles = useMemo(() => {
        if (!originalTileSize.x || !originalTileSize.z) return null;

        const generatedTiles: React.JSX.Element[] = [];
        const TILE_SIZE_M_X = originalTileSize.x;
        const TILE_SIZE_M_Z = originalTileSize.z;

        const fullTilesX = Math.floor(roomSize.width / TILE_SIZE_M_X);
        const fullTilesZ = Math.floor(roomSize.depth / TILE_SIZE_M_Z);
        const remainderX = roomSize.width % TILE_SIZE_M_X;
        const remainderZ = roomSize.depth % TILE_SIZE_M_Z;

        const startX = roomPosition.x - roomSize.width / 2;
        const startZ = roomPosition.z - roomSize.depth / 2;

        for (let x = 0; x < fullTilesX; x++) {
            for (let z = 0; z < fullTilesZ; z++) {
                generatedTiles.push(
                    <primitive
                        key={`tile-${x}-${z}`}
                        object={tileClone.clone()}
                        position={[
                            startX + x * TILE_SIZE_M_X + TILE_SIZE_M_X / 2,
                            0,
                            startZ + z * TILE_SIZE_M_Z + TILE_SIZE_M_Z / 2
                        ]}
                        scale={[1, 1, 1]}
                    />
                );
            }

            if (remainderZ > 0.01) {
                generatedTiles.push(
                    <primitive
                        key={`tile-${x}-remZ`}
                        object={tileClone.clone()}
                        position={[
                            startX + x * TILE_SIZE_M_X + TILE_SIZE_M_X / 2,
                            0,
                            startZ + fullTilesZ * TILE_SIZE_M_Z + remainderZ / 2
                        ]}
                        scale={[1, 1, remainderZ / TILE_SIZE_M_Z]}
                    />
                );
            }
        }

        if (remainderX > 0.01) {
            for (let z = 0; z < fullTilesZ; z++) {
                generatedTiles.push(
                    <primitive
                        key={`tile-remX-${z}`}
                        object={tileClone.clone()}
                        position={[
                            startX + fullTilesX * TILE_SIZE_M_X + remainderX / 2,
                            0,
                            startZ + z * TILE_SIZE_M_Z + TILE_SIZE_M_Z / 2
                        ]}
                        scale={[remainderX / TILE_SIZE_M_X, 1, 1]}
                    />
                );
            }

            if (remainderZ > 0.01) {
                generatedTiles.push(
                    <primitive
                        key={`tile-remX-remZ`}
                        object={tileClone.clone()}
                        position={[
                            startX + fullTilesX * TILE_SIZE_M_X + remainderX / 2,
                            0,
                            startZ + fullTilesZ * TILE_SIZE_M_Z + remainderZ / 2
                        ]}
                        scale={[remainderX / TILE_SIZE_M_X, 1, remainderZ / TILE_SIZE_M_Z]}
                    />
                );
            }
        }

        return generatedTiles;
    }, [tileClone, originalTileSize, roomSize.width, roomSize.depth, roomPosition.x, roomPosition.z]);

    const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
        const point = e.point;

        if (draggingEdge) return;


        const x = point.x;
        const z = point.z;
        const halfW = roomSize.width / 2;
        const halfD = roomSize.depth / 2;
        const centerX = roomPosition.x;
        const centerZ = roomPosition.z;

        const isRight = Math.abs(x - (centerX + halfW)) < HOVER_MARGIN && Math.abs(z - centerZ) < halfD;
        const isLeft = Math.abs(x - (centerX - halfW)) < HOVER_MARGIN && Math.abs(z - centerZ) < halfD;
        const isFront = Math.abs(z - (centerZ + halfD)) < HOVER_MARGIN && Math.abs(x - centerX) < halfW;
        const isBack = Math.abs(z - (centerZ - halfD)) < HOVER_MARGIN && Math.abs(x - centerX) < halfW;


        if (isRight) {
            setHoveredEdge('right');
            document.body.style.cursor = 'ew-resize';
        } else if (isLeft) {
            setHoveredEdge('left');
            document.body.style.cursor = 'ew-resize';
        } else if (isFront) {
            setHoveredEdge('front');
            document.body.style.cursor = 'ns-resize';
        } else if (isBack) {
            setHoveredEdge('back');
            document.body.style.cursor = 'ns-resize';
        } else {
            setHoveredEdge(null);
            document.body.style.cursor = 'auto';
        }
    };

    const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
        if (hoveredEdge) {
            e.stopPropagation();
            setDraggingEdge(hoveredEdge);
            setIsDragging(true);
        }
    };

    const handlePointerUp = () => {
    };

    return (
        <group>
            {tiles}

            {/* Interaction Plane */}
            <mesh
                rotation={[-Math.PI / 2, 0, 0]}
                position={[roomPosition.x, 0.01, roomPosition.z]}
                onPointerMove={handlePointerMove}
                onPointerDown={handlePointerDown}
                onPointerUp={handlePointerUp}
                onPointerLeave={() => {
                    if (!draggingEdge) {
                        setHoveredEdge(null);
                        document.body.style.cursor = 'auto';
                    }
                }}
            >
                <planeGeometry args={[roomSize.width + 1, roomSize.depth + 1]} />
                <meshBasicMaterial
                    transparent
                    opacity={0}
                    depthWrite={false}
                />
            </mesh>

            {(hoveredEdge === 'right' || draggingEdge === 'right') && (
                <mesh position={[roomPosition.x + roomSize.width / 2, 0.1, roomPosition.z]} rotation={[0, 0, 0]}>
                    <boxGeometry args={[0.02, 0.02, roomSize.depth]} />
                    <meshBasicMaterial color="yellow" />
                </mesh>
            )}
            {(hoveredEdge === 'left' || draggingEdge === 'left') && (
                <mesh position={[roomPosition.x - roomSize.width / 2, 0.1, roomPosition.z]} rotation={[0, 0, 0]}>
                    <boxGeometry args={[0.02, 0.02, roomSize.depth]} />
                    <meshBasicMaterial color="yellow" />
                </mesh>
            )}
            {(hoveredEdge === 'front' || draggingEdge === 'front') && (
                <mesh position={[roomPosition.x, 0.1, roomPosition.z + roomSize.depth / 2]} rotation={[0, 0, 0]}>
                    <boxGeometry args={[roomSize.width, 0.02, 0.02]} />
                    <meshBasicMaterial color="yellow" />
                </mesh>
            )}
            {(hoveredEdge === 'back' || draggingEdge === 'back') && (
                <mesh position={[roomPosition.x, 0.1, roomPosition.z - roomSize.depth / 2]} rotation={[0, 0, 0]}>
                    <boxGeometry args={[roomSize.width, 0.02, 0.02]} />
                    <meshBasicMaterial color="yellow" />
                </mesh>
            )}
        </group>
    );
};
