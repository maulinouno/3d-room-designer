import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '../../store/useStore';
import config from '../../data/config.json';
import { getOffsetCorners } from '../../utils/geometry';

const { wallThickness, ceilingHeight } = config.dimensions;

export const Ceiling = () => {
    const corners = useStore((state) => state.corners);
    const meshRef = useRef<THREE.Mesh>(null);
    const materialRef = useRef<THREE.MeshStandardMaterial>(null);

    const shape = useMemo(() => {
        const s = new THREE.Shape();
        if (corners.length === 0) return s;

        const expandedCorners = getOffsetCorners(corners, wallThickness / 2);

        s.moveTo(expandedCorners[0].x, expandedCorners[0].z);
        for (let i = 1; i < expandedCorners.length; i++) {
            s.lineTo(expandedCorners[i].x, expandedCorners[i].z);
        }
        s.closePath();
        return s;
    }, [corners, wallThickness]);

    const geometry = useMemo(() => {
        return new THREE.ExtrudeGeometry(shape, {
            depth: wallThickness,
            bevelEnabled: false,
        });
    }, [shape, wallThickness]);

    useFrame(({ camera }) => {
        if (!meshRef.current || !materialRef.current) return;

        if (camera.position.y > ceilingHeight + wallThickness + 0.1) {
            materialRef.current.visible = false;
        } else {
            materialRef.current.visible = true;
        }
    });

    return (
        <group position={[0, ceilingHeight, 0]}>
            <mesh
                ref={meshRef}
                rotation={[Math.PI / 2, 0, 0]}
                position={[0, wallThickness, 0]}
                castShadow
                receiveShadow
                geometry={geometry}
            >
                <meshStandardMaterial ref={materialRef} color="#666666" side={THREE.DoubleSide} />
            </mesh>
        </group>
    );
};
