import { useMemo } from 'react';
import * as THREE from 'three';
import { useStore } from '../../store/useStore';
import { useGLTF } from '@react-three/drei';
import config from '../../data/config.json';
import { getOffsetCorners } from '../../utils/geometry';

export const Floor = () => {
    const corners = useStore((state) => state.corners);
    const floorConfig = useStore((state) => state.floor);

    const { scene } = useGLTF(floorConfig.modelUrl || '/models/floors/floor.glb');
    const { wallThickness } = config.dimensions;

    const floorMaterial = useMemo(() => {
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

    const soilMaterial = useMemo(() => {
        return new THREE.MeshStandardMaterial({
            color: '#5d4037',

            roughness: 0.9,
            side: THREE.DoubleSide
        });
    }, []);

    const shape = useMemo(() => {
        const s = new THREE.Shape();
        if (corners.length === 0) return s;



        const expandedCorners = getOffsetCorners(corners, wallThickness / 2);

        s.moveTo(expandedCorners[0].x, -expandedCorners[0].z);

        for (let i = 1; i < expandedCorners.length; i++) {
            s.lineTo(expandedCorners[i].x, -expandedCorners[i].z);
        }
        s.closePath();
        return s;
    }, [corners, wallThickness]);

    const geometry = useMemo(() => {
        if (!shape) return new THREE.BufferGeometry();

        const geo = new THREE.ExtrudeGeometry(shape, {
            depth: wallThickness,
            bevelEnabled: false,
        });

        const posAttribute = geo.attributes.position;
        const uvAttribute = geo.attributes.uv;

        const scale = floorConfig.scale || 1;

        for (let i = 0; i < posAttribute.count; i++) {
            const x = posAttribute.getX(i);
            const y = posAttribute.getY(i);
            uvAttribute.setXY(i, x * scale, -y * scale);
        }

        return geo;
    }, [shape, floorConfig.scale, wallThickness]);

    return (
        <group>
            <mesh
                rotation={[-Math.PI / 2, 0, 0]}
                receiveShadow
                position={[0, -wallThickness, 0]}

                geometry={geometry}
                material={[floorMaterial, soilMaterial]}
            >
            </mesh>
        </group>
    );
};
