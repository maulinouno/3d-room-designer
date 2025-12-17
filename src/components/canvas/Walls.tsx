import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '../../store/useStore';

const WALL_HEIGHT = 3;
const WALL_THICKNESS = 0.1;

const Wall = ({ position, size, rotation, inwardNormal }: {
    position: [number, number, number];
    size: [number, number, number];
    rotation: [number, number, number];
    inwardNormal: THREE.Vector3;
}) => {
    const meshRef = useRef<THREE.Mesh>(null);

    const materials = useMemo(() => {
        const lightMaterial = new THREE.MeshStandardMaterial({ color: "#eeeeee" });
        return Array(6).fill(null).map(() => lightMaterial);
    }, []);

    useFrame(({ camera }) => {
        if (!meshRef.current) return;

        const cameraPos = camera.position.clone();
        const wallPos = new THREE.Vector3(...position);
        const toCamera = cameraPos.sub(wallPos).normalize();

        const dot = toCamera.dot(inwardNormal);

        if (meshRef.current.material instanceof Array) {
            meshRef.current.material.forEach(mat => {
                if (mat) {
                    if (dot < -0.1) {
                        mat.transparent = true;
                        mat.opacity = 0.2;
                        mat.visible = false;
                    } else {
                        mat.transparent = false;
                        mat.opacity = 1;
                        mat.visible = true;
                    }
                }
            });
        }
    });

    return (
        <mesh
            ref={meshRef}
            position={position}
            rotation={rotation}
            receiveShadow
            castShadow
            material={materials}
        >
            <boxGeometry args={size} />
        </mesh>
    );
};

export const Walls = () => {
    const roomSize = useStore((state) => state.roomSize);
    const roomPosition = useStore((state) => state.roomPosition);

    return (
        <group>
            <Wall
                position={[
                    roomPosition.x,
                    WALL_HEIGHT / 2,
                    roomPosition.z - roomSize.depth / 2 - WALL_THICKNESS / 2
                ]}
                size={[roomSize.width + WALL_THICKNESS * 2, WALL_HEIGHT, WALL_THICKNESS]}
                rotation={[0, 0, 0]}
                inwardNormal={new THREE.Vector3(0, 0, 1)}
            />

            <Wall
                position={[
                    roomPosition.x,
                    WALL_HEIGHT / 2,
                    roomPosition.z + roomSize.depth / 2 + WALL_THICKNESS / 2
                ]}
                size={[roomSize.width + WALL_THICKNESS * 2, WALL_HEIGHT, WALL_THICKNESS]}
                rotation={[0, 0, 0]}
                inwardNormal={new THREE.Vector3(0, 0, -1)}
            />

            <Wall
                position={[
                    roomPosition.x - roomSize.width / 2 - WALL_THICKNESS / 2,
                    WALL_HEIGHT / 2,
                    roomPosition.z
                ]}
                size={[WALL_THICKNESS, WALL_HEIGHT, roomSize.depth]}
                rotation={[0, 0, 0]}
                inwardNormal={new THREE.Vector3(1, 0, 0)}
            />

            <Wall
                position={[
                    roomPosition.x + roomSize.width / 2 + WALL_THICKNESS / 2,
                    WALL_HEIGHT / 2,
                    roomPosition.z
                ]}
                size={[WALL_THICKNESS, WALL_HEIGHT, roomSize.depth]}
                rotation={[0, 0, 0]}
                inwardNormal={new THREE.Vector3(-1, 0, 0)}
            />
        </group>
    );
};
