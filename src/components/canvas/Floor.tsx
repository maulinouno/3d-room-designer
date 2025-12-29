import { useMemo } from 'react';
import * as THREE from 'three';
import { useStore } from '../../store/useStore';
import { useGLTF } from '@react-three/drei';

export const Floor = () => {
    const corners = useStore((state) => state.corners);
    const floorConfig = useStore((state) => state.floor);

    const { scene } = useGLTF(floorConfig.modelUrl || '/models/floors/tile_floor.glb');

    const material = useMemo(() => {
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
                clonedMat.map.needsUpdate = true;
            }
            return clonedMat;
        }

        return new THREE.MeshStandardMaterial({ color: '#666666', side: THREE.DoubleSide });
    }, [scene]);


    const shape = useMemo(() => {
        const s = new THREE.Shape();
        if (corners.length === 0) return s;

        s.moveTo(corners[0].x, -corners[0].z);

        for (let i = 1; i < corners.length; i++) {
            s.lineTo(corners[i].x, -corners[i].z);
        }
        s.closePath();
        return s;
    }, [corners]);

    const geometry = useMemo(() => {
        if (!shape) return new THREE.BufferGeometry();

        const geo = new THREE.ShapeGeometry(shape);

        const posAttribute = geo.attributes.position;
        const uvAttribute = geo.attributes.uv;

        const scale = floorConfig.scale || 1;

        for (let i = 0; i < posAttribute.count; i++) {
            const x = posAttribute.getX(i);
            const y = posAttribute.getY(i);
            uvAttribute.setXY(i, x * scale, -y * scale);
        }

        return geo;
    }, [shape, floorConfig.scale]);

    return (
        <group>
            <mesh
                rotation={[-Math.PI / 2, 0, 0]}
                receiveShadow
                position={[0, 0, 0]}
                geometry={geometry}
                material={material}
            >
            </mesh>
        </group>
    );
};
