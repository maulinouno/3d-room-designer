import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '../../store/useStore';
import { Geometry, Base, Subtraction } from '@react-three/csg';
import { useGLTF } from '@react-three/drei';
import config from '../../data/config.json';

const { wallThickness, wallHeight } = config.dimensions;

const Wall = ({ id, position, size, rotation, normal }: {
    id: string;
    position: [number, number, number];
    size: [number, number, number];
    rotation: [number, number, number];
    normal: [number, number, number];
}) => {
    const meshRef = useRef<THREE.Mesh>(null);
    const furniture = useStore(state => state.furniture);
    const wallMaterial = useStore(state => state.wall);

    const { scene } = useGLTF(wallMaterial.modelUrl || '/assets/walls/wall.glb');

    const texture = useMemo(() => {
        if (wallMaterial.type === 'model') return null;
        if (!wallMaterial.textureUrl) return null;
        const loader = new THREE.TextureLoader();
        const tex = loader.load(wallMaterial.textureUrl);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        return tex;
    }, [wallMaterial.textureUrl, wallMaterial.type]);


    const finalMaterial = useMemo(() => {
        if (wallMaterial.type === 'model' && wallMaterial.modelUrl) {
            let mat: THREE.Material | undefined;
            scene.traverse((child) => {
                if (!mat && (child as THREE.Mesh).isMesh) {
                    const mesh = child as THREE.Mesh;
                    if (Array.isArray(mesh.material)) {
                        mat = mesh.material[0];
                    } else {
                        mat = mesh.material;
                    }
                }
            });

            if (mat) {
                const clonedMat = mat.clone() as THREE.MeshStandardMaterial;
                if (clonedMat.map) {
                    clonedMat.map = clonedMat.map.clone();
                    clonedMat.map.wrapS = THREE.RepeatWrapping;
                    clonedMat.map.wrapT = THREE.RepeatWrapping;

                    const repeatX = (size[0] / 2) * (wallMaterial.scale || 1);
                    const repeatY = (size[1] / 2) * (wallMaterial.scale || 1);
                    clonedMat.map.repeat.set(repeatX, repeatY);

                    clonedMat.map.needsUpdate = true;
                }
                return clonedMat;
            }
        }

        if (texture) {
            const repeatX = (size[0] / 2) * (wallMaterial.scale || 1);
            const repeatY = (size[1] / 2) * (wallMaterial.scale || 1);
            texture.repeat.set(repeatX, repeatY);
            return new THREE.MeshStandardMaterial({ map: texture });
        }

        return new THREE.MeshStandardMaterial({ color: wallMaterial.color || "#888888" });

    }, [scene, wallMaterial, size, texture]);

    const attachedItems = useMemo(() => {
        const items = furniture.filter(item =>
            item.attachedToWall === id &&
            ['window', 'door'].some(t => item.name.toLowerCase().includes(t))
        );
        return items;
    }, [furniture, id]);

    const viewMode = useStore(state => state.viewMode);

    useFrame(({ camera }) => {
        if (!meshRef.current) return;

        if (viewMode === '2D') {
            meshRef.current.visible = true;
            return;
        }

        const wallPos = new THREE.Vector3();
        meshRef.current.getWorldPosition(wallPos);

        const toCamera = new THREE.Vector3().subVectors(camera.position, wallPos);
        const wallNormal = new THREE.Vector3(...normal);

        if (meshRef.current.parent?.parent) {
            const worldQuat = new THREE.Quaternion();
            meshRef.current.parent.parent.getWorldQuaternion(worldQuat);
            wallNormal.applyQuaternion(worldQuat);
        }

        const shouldHide = toCamera.dot(wallNormal) < 0;

        meshRef.current.visible = !shouldHide;
    });

    const getLocalPos = (worldPos: [number, number, number]) => {
        const wallQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(...rotation));
        const wallP = new THREE.Vector3(...position);

        const itemP = new THREE.Vector3(...worldPos);

        itemP.sub(wallP);
        itemP.applyQuaternion(wallQ.clone().invert());

        return itemP;
    };

    return (
        <group position={position} rotation={rotation}>
            <mesh ref={meshRef} castShadow receiveShadow>
                <Geometry useGroups>
                    <Base>
                        <boxGeometry args={size} />
                        <primitive object={finalMaterial} attach="material" />
                    </Base>
                    {attachedItems.map(item => {

                        const localPos = getLocalPos(item.position);
                        const width = item.size ? item.size[0] * 0.95 : 1;
                        const height = item.size ? item.size[1] * 0.95 : 2;
                        const depth = wallThickness * 2;

                        const isDoor = item.name.toLowerCase().includes('door');

                        const yPos = isDoor
                            ? -wallHeight / 2 + height / 2
                            : localPos.y + (item.centerOffset?.[1] ?? 0);

                        return (
                            <Subtraction key={item.id} position={[localPos.x, yPos, 0]}>
                                <boxGeometry args={[width, height, depth]} />
                            </Subtraction>
                        );
                    })}
                </Geometry>
            </mesh>
        </group>
    );
};

export const Walls = () => {
    const corners = useStore((state) => state.corners);

    const { segments } = useMemo(() => {
        if (corners.length < 3) return { segments: [] };

        const signedArea = corners.reduce((acc, p, i) => {
            const next = corners[(i + 1) % corners.length];
            return acc + (p.x * next.z - next.x * p.z);
        }, 0);
        const isCCW = signedArea > 0;

        const segs = corners.map((start, i) => {
            const end = corners[(i + 1) % corners.length];

            const dx = end.x - start.x;
            const dz = end.z - start.z;
            const length = Math.sqrt(dx * dx + dz * dz);

            const midX = (start.x + end.x) / 2;
            const midZ = (start.z + end.z) / 2;

            const rotationY = -Math.atan2(dz, dx);

            let nx = -dz;
            let nz = dx;

            if (!isCCW) {
                nx = -nx;
                nz = -nz;
            }

            const len = Math.sqrt(nx * nx + nz * nz);
            nx /= len;
            nz /= len;

            return {
                id: `wall-${i}`,
                position: [midX, wallHeight / 2, midZ] as [number, number, number],
                size: [length + wallThickness, wallHeight, wallThickness] as [number, number, number],
                rotation: [0, rotationY, 0] as [number, number, number],
                normal: [nx, 0, nz] as [number, number, number],
                key: `wall-${i}-csg`
            };
        });

        return { segments: segs };
    }, [corners]);

    return (
        <group>
            {segments.map((segment) => (
                <Wall
                    key={segment.key}
                    id={segment.id}
                    position={segment.position}
                    size={segment.size}
                    rotation={segment.rotation}
                    normal={segment.normal}
                />
            ))}
        </group>
    );
};
