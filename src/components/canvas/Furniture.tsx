import { useRef, useState, useCallback, useEffect } from 'react';
import { useStore, type FurnitureItem } from '../../store/useStore';
import { RotationControl } from './RotationControl';
import { FurnitureControls } from './FurnitureControls';
import * as THREE from 'three';
import { type ThreeEvent } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import { useFurnitureDrag } from '../../hooks/useFurnitureDrag';
import { useFurnitureHighlight } from '../../hooks/useFurnitureHighlight';

interface FurnitureProps {
    item: FurnitureItem;
}

export const Furniture = ({ item }: FurnitureProps) => {
    const { scene } = useGLTF(item.path, '/draco/');
    const selectedId = useStore((state) => state.selectedId);
    const updateFurniture = useStore((state) => state.updateFurniture);
    const removeFurniture = useStore((state) => state.removeFurniture);
    const viewMode = useStore((state) => state.viewMode);
    const isDragging = useStore((state) => state.isDragging);

    const groupRef = useRef<THREE.Group>(null);

    const { handlePointerDown, isLocalDragging, isGroupReady, isValidPosition } = useFurnitureDrag(item, groupRef);

    const [hovered, setHovered] = useState(false);

    const isSelected = selectedId === item.id;
    const isRotatable = !['window', 'door'].some(type => item.name.toLowerCase().includes(type));

    const { clone } = useFurnitureHighlight(item, scene, hovered, isSelected, isLocalDragging, isValidPosition, groupRef);

    useEffect(() => {
        if (scene) {
            const box = new THREE.Box3().setFromObject(scene);
            const size = new THREE.Vector3();
            box.getSize(size);
            const center = new THREE.Vector3();
            box.getCenter(center);

            const currentSize = item.size;
            const currentCenter = item.centerOffset;

            const sizeChanged = !currentSize ||
                Math.abs(currentSize[0] - size.x) > 0.001 ||
                Math.abs(currentSize[1] - size.y) > 0.001 ||
                Math.abs(currentSize[2] - size.z) > 0.001;

            const centerChanged = !currentCenter ||
                Math.abs(currentCenter[0] - center.x) > 0.001 ||
                Math.abs(currentCenter[1] - center.y) > 0.001 ||
                Math.abs(currentCenter[2] - center.z) > 0.001;

            if (sizeChanged || centerChanged) {
                updateFurniture(item.id, {
                    size: [size.x, size.y, size.z],
                    centerOffset: [center.x, center.y, center.z]
                });
            }
        }
    }, [scene, item.id, item.size, item.centerOffset, updateFurniture]);

    const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        setHovered(true);
        if (!isDragging) {
            document.body.style.cursor = 'move';
        }
    };

    const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        setHovered(false);
        if (!isDragging) {
            document.body.style.cursor = 'auto';
        }
    };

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


    const width = item.size ? item.size[0] : 1;
    const depth = item.size ? item.size[2] : 1;
    const controlRadius = Math.max(width, depth) / 2 + 0.5;

    return (
        <>
            {isSelected && isGroupReady && !isLocalDragging && (
                <group position={[item.position[0], 0.01, item.position[2]]}>
                    {isRotatable && (
                        <RotationControl
                            rotation={localRotation}
                            onRotate={handleRotate}
                            onRotateEnd={handleRotateEnd}
                            radius={controlRadius}
                        />
                    )}
                    <FurnitureControls
                        item={item}
                        updateFurniture={updateFurniture}
                        removeFurniture={removeFurniture}
                    />
                </group>
            )}
            <group
                ref={groupRef}
                position={item.position}
                rotation={item.rotation}
                scale={item.scale}
                onPointerDown={handlePointerDown}
                onPointerOver={handlePointerOver}
                onPointerOut={handlePointerOut}
                renderOrder={isLocalDragging ? 1000 : 0}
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
