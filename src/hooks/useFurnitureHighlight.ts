import { useMemo } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useStore, type FurnitureItem } from '../store/useStore';

export const useFurnitureHighlight = (
    item: FurnitureItem,
    scene: THREE.Group,
    hovered: boolean,
    isSelected: boolean,
    isLocalDragging: boolean,
    isValidPosition: boolean,
    groupRef: React.RefObject<THREE.Group | null>
) => {
    const viewMode = useStore((state) => state.viewMode);
    const corners = useStore((state) => state.corners);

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

    useMemo(() => {
        clone.traverse((child: THREE.Object3D) => {
            if ((child as THREE.Mesh).isMesh) {
                const mesh = child as THREE.Mesh;
                const mat = mesh.material as THREE.MeshStandardMaterial;

                if (!mesh.userData.originalEmissive) {
                    mesh.userData.originalEmissive = mat.emissive ? mat.emissive.clone() : new THREE.Color(0, 0, 0);
                    mesh.userData.originalEmissiveIntensity = mat.emissiveIntensity || 1;

                    const minOpacity = 0.8;
                    mesh.userData.originalOpacity = (mat.transparent && mat.opacity < minOpacity) ? minOpacity : mat.opacity;
                    mesh.userData.originalTransparent = mat.transparent;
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

                if (!isValidPosition && isLocalDragging) {
                    mat.emissive.setHex(0xff0000);
                    mat.emissiveIntensity = 0.8;
                } else if (isLocalDragging && isValidPosition) {
                    mat.emissive.setHex(0x00ff00);
                    mat.emissiveIntensity = 0.5;
                } else if (hovered || isSelected) {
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
    }, [clone, item.color, hovered, isSelected, isLocalDragging, isValidPosition, item.attachedToWall, item.name, viewMode]);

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

        group.traverse((child) => {
            if ((child as THREE.Mesh).isMesh) {
                const mat = (child as THREE.Mesh).material as THREE.MeshStandardMaterial;

                const targetOpacity = shouldHide ? 0.1 : (child.userData.originalOpacity ?? 1.0);
                const targetTransparent = shouldHide ? true : (child.userData.originalTransparent ?? false);

                if (mat.opacity !== targetOpacity) {
                    mat.opacity = targetOpacity;
                    mat.transparent = targetTransparent;
                    mat.needsUpdate = true;
                }
            }
        });
    });

    return { clone };
};
