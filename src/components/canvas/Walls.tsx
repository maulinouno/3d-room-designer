import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '../../store/useStore';
import { Geometry, Base, Subtraction } from '@react-three/csg';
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

    const texture = useMemo(() => {
        if (!wallMaterial.textureUrl) return null;
        const loader = new THREE.TextureLoader();
        const tex = loader.load(wallMaterial.textureUrl);
        tex.wrapS = THREE.RepeatWrapping;
        tex.wrapT = THREE.RepeatWrapping;
        return tex;
    }, [wallMaterial.textureUrl]);

    useMemo(() => {
        if (texture) {
            const repeatX = (size[0] / 2) * (wallMaterial.scale || 1);
            const repeatY = (size[1] / 2) * (wallMaterial.scale || 1);
            texture.repeat.set(repeatX, repeatY);
        }
    }, [texture, size, wallMaterial.scale]);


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
                        {texture ? (
                            <meshStandardMaterial map={texture} />
                        ) : (
                            <meshStandardMaterial color={wallMaterial.color || "#888888"} />
                        )}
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

        const sum = corners.reduce((acc: THREE.Vector3, c) => acc.add(new THREE.Vector3(c.x, 0, c.z)), new THREE.Vector3());
        const center = sum.clone().divideScalar(corners.length);

        const segs = corners.map((start, i) => {
            const end = corners[(i + 1) % corners.length];

            const dx = end.x - start.x;
            const dz = end.z - start.z;
            const length = Math.sqrt(dx * dx + dz * dz);

            const midX = (start.x + end.x) / 2;
            const midZ = (start.z + end.z) / 2;

            const rotationY = -Math.atan2(dz, dx);


            const nx = Math.sin(rotationY);
            const nz = Math.cos(rotationY);

            const dirToCenterX = center.x - midX;
            const dirToCenterZ = center.z - midZ;

            let finalNx = nx;
            let finalNz = nz;

            const dotToCenter = finalNx * dirToCenterX + finalNz * dirToCenterZ;

            if (dotToCenter < 0) {
                finalNx = -finalNx;
                finalNz = -finalNz;
            }

            return {
                id: `wall-${i}`,
                position: [midX, wallHeight / 2, midZ] as [number, number, number],
                size: [length + wallThickness, wallHeight, wallThickness] as [number, number, number],
                rotation: [0, rotationY, 0] as [number, number, number],
                normal: [finalNx, 0, finalNz] as [number, number, number],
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
