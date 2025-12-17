import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '../../store/useStore';

const CEILING_HEIGHT = 3;

export const Ceiling = () => {
    const roomSize = useStore((state) => state.roomSize);
    const roomPosition = useStore((state) => state.roomPosition);
    const meshRef = useRef<THREE.Mesh>(null);
    const materialRef = useRef<THREE.MeshStandardMaterial>(null);

    useFrame(({ camera }) => {
        if (!meshRef.current || !materialRef.current) return;

        const isFrontView = camera.position.z > roomPosition.z + roomSize.depth / 2 + 0.5;

        if (camera.position.y > CEILING_HEIGHT + 0.1 || isFrontView) {
            materialRef.current.visible = false;
        } else {
            materialRef.current.visible = true;
        }
    });

    return (
        <group position={[roomPosition.x, CEILING_HEIGHT, roomPosition.z]}>
            <mesh
                ref={meshRef}
                rotation={[Math.PI / 2, 0, 0]}
                position={[0, 0, 0]}
                castShadow
                receiveShadow
            >
                <planeGeometry args={[roomSize.width, roomSize.depth]} />
                <meshStandardMaterial ref={materialRef} color="#666666" side={THREE.FrontSide} />
            </mesh>
        </group>
    );
};
