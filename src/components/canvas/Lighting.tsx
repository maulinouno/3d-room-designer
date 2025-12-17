import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '../../store/useStore';

export const Lighting = () => {
    const roomPosition = useStore((state) => state.roomPosition);
    const fillLightRef = useRef<THREE.PointLight>(null);

    useFrame(({ camera }) => {
        if (fillLightRef.current) {
            fillLightRef.current.position.copy(camera.position).add(new THREE.Vector3(2, 2, 0));
        }
    });

    return (
        <group>
            <ambientLight intensity={0.4} color="#ffffff" />

            <hemisphereLight args={['#ffffff', '#e5e5e5', 0.5]} />

            <pointLight
                position={[roomPosition.x, 2.9, roomPosition.z]}
                intensity={0.8}
                color="#fff0dd"
                castShadow
                shadow-mapSize={[2048, 2048]}
                shadow-bias={-0.0005}
                shadow-radius={4}
                distance={15}
                decay={2}
            />

            <pointLight
                ref={fillLightRef}
                intensity={0.3}
                color="#eef5ff"
                distance={10}
                decay={2}
            />
        </group>
    );
};
