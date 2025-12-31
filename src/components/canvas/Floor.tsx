import { useMemo } from 'react';
import * as THREE from 'three';
import { useStore } from '../../store/useStore';
import { useGLTF } from '@react-three/drei';
import config from '../../data/config.json';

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

        const getOffsetCorners = (points: { x: number; z: number }[], offset: number) => {
            if (points.length < 3) return points;

            const newPoints: { x: number; z: number }[] = [];
            const n = points.length;

            const edgeNormals: { x: number; z: number }[] = [];

            let cx = 0, cz = 0;
            points.forEach(p => { cx += p.x; cz += p.z; });
            cx /= n; cz /= n;
            const center = { x: cx, z: cz };

            for (let i = 0; i < n; i++) {
                const p1 = points[i];
                const p2 = points[(i + 1) % n];

                const dx = p2.x - p1.x;
                const dz = p2.z - p1.z;
                const length = Math.sqrt(dx * dx + dz * dz);

                let nx = -dz / length;
                let nz = dx / length;

                const midX = (p1.x + p2.x) / 2;
                const midZ = (p1.z + p2.z) / 2;
                const dirToCenterX = center.x - midX;
                const dirToCenterZ = center.z - midZ;

                if (nx * dirToCenterX + nz * dirToCenterZ > 0) {
                    nx = -nx;
                    nz = -nz;
                }

                edgeNormals.push({ x: nx, z: nz });
            }

            for (let i = 0; i < n; i++) {
                const prevIdx = (i - 1 + n) % n;
                const currIdx = i;

                const p = points[i];

                const n1 = edgeNormals[prevIdx];
                const n2 = edgeNormals[currIdx];

                const dist1 = offset;
                const dist2 = offset;

                const A1 = n1.x; const B1 = n1.z;
                const C1 = (p.x * n1.x + p.z * n1.z) + dist1;

                const A2 = n2.x; const B2 = n2.z;
                const C2 = (p.x * n2.x + p.z * n2.z) + dist2;

                const det = A1 * B2 - A2 * B1;

                if (Math.abs(det) < 0.0001) {
                    newPoints.push({ x: p.x + n1.x * offset, z: p.z + n1.z * offset });
                } else {
                    const newX = (B2 * C1 - B1 * C2) / det;
                    const newZ = (A1 * C2 - A2 * C1) / det;
                    newPoints.push({ x: newX, z: newZ });
                }
            }

            return newPoints;
        };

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
