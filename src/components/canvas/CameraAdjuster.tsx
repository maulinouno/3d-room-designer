import { useThree } from '@react-three/fiber';
import { useEffect, useRef, useMemo } from 'react';
import { useStore } from '../../store/useStore';
import * as THREE from 'three';
import { OrbitControls } from 'three-stdlib';

export const CameraAdjuster = () => {
    const { camera, controls, size } = useThree();
    const corners = useStore(state => state.corners);
    const viewMode = useStore(state => state.viewMode);

    const lastViewModeRef = useRef(viewMode);
    const isInitialMount = useRef(true);

    const roomBounds = useMemo(() => {
        if (corners.length === 0) return { width: 5, depth: 4, centerX: 0, centerZ: 0 };
        let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
        corners.forEach(c => {
            if (c.x < minX) minX = c.x;
            if (c.x > maxX) maxX = c.x;
            if (c.z < minZ) minZ = c.z;
            if (c.z > maxZ) maxZ = c.z;
        });
        return {
            width: maxX - minX,
            depth: maxZ - minZ,
            centerX: (minX + maxX) / 2,
            centerZ: (minZ + maxZ) / 2
        };
    }, [corners]);

    useEffect(() => {
        if (!controls || !camera) return;

        if (lastViewModeRef.current === viewMode && !isInitialMount.current) {
            return;
        }

        lastViewModeRef.current = viewMode;
        isInitialMount.current = false;

        const orbitControls = controls as OrbitControls;

        const target = new THREE.Vector3(roomBounds.centerX, 0, roomBounds.centerZ);

        const maxDim = Math.max(roomBounds.width, roomBounds.depth);
        const padding = 1.2;

        if (viewMode === '3D') {
            if (camera instanceof THREE.PerspectiveCamera) {
                const vFOV = THREE.MathUtils.degToRad(camera.fov);
                let distance = (maxDim * padding) / (2 * Math.tan(vFOV / 2));

                if (camera.aspect < 1) {
                    distance = distance / camera.aspect;
                }

                const currentTarget = orbitControls.target.clone();
                const currentPos = camera.position.clone();
                const directionVector = currentPos.sub(currentTarget).normalize();

                if (directionVector.lengthSq() < 0.001) {
                    directionVector.set(1, 1, 1).normalize();
                }

                orbitControls.target.copy(target);

                const newPos = target.clone().add(directionVector.multiplyScalar(distance));
                camera.position.copy(newPos);
                camera.lookAt(target);
            }
        } else {
            orbitControls.target.copy(target);

            if (camera instanceof THREE.OrthographicCamera) {
                camera.position.set(target.x, 10, target.z);
                camera.lookAt(target.x, 0, target.z);
                camera.rotation.set(-Math.PI / 2, 0, 0);

                const minCanvasDim = Math.min(size.width, size.height);
                const newZoom = minCanvasDim / (maxDim * padding);

                // eslint-disable-next-line react-hooks/immutability
                camera.zoom = newZoom;
                camera.updateProjectionMatrix();
            }
        }

        orbitControls.update();

    }, [camera, controls, size, roomBounds, viewMode]);

    return null;
};
