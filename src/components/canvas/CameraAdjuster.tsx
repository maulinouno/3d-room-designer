import { useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import { useStore } from '../../store/useStore';
import * as THREE from 'three';
import { OrbitControls } from 'three-stdlib';

export const CameraAdjuster = () => {
    const { camera, controls, size } = useThree();
    const roomSize = useStore(state => state.roomSize);
    const roomPosition = useStore(state => state.roomPosition);
    const viewMode = useStore(state => state.viewMode);
    const isDragging = useStore(state => state.isDragging);

    const previousZoomRef = useRef<number | null>(null);
    const previousDistanceRef = useRef<number | null>(null);

    useEffect(() => {
        if (!controls || !camera) return;
        if (isDragging) return;
        const orbitControls = controls as OrbitControls;

        const target = new THREE.Vector3(roomPosition.x, 0, roomPosition.z);

        // Calculate max dimension to fit
        const maxDim = Math.max(roomSize.width, roomSize.depth);
        const padding = 1.2; // 20% padding

        if (viewMode === '3D') {
            if (camera instanceof THREE.PerspectiveCamera) {
                // Calculate distance needed to fit the room in view
                // We use the vertical FOV for calculation
                const vFOV = THREE.MathUtils.degToRad(camera.fov);

                // Calculate distance based on fitting the max dimension vertically
                // Note: To be safe we should check aspect ratio to fit horizontally too
                // but usually fitting the bounding sphere or just max dim is enough.
                let distance = (maxDim * padding) / (2 * Math.tan(vFOV / 2));

                // If aspect ratio is < 1 (portrait), we need to adjust because horizontal FOV is smaller
                if (camera.aspect < 1) {
                    distance = distance / camera.aspect;
                }

                // Maintain current camera direction relative to the OLD target
                const currentTarget = orbitControls.target.clone();
                const currentPos = camera.position.clone();
                const directionVector = currentPos.sub(currentTarget).normalize();

                // Check if direction is valid
                if (directionVector.lengthSq() < 0.001) {
                    directionVector.set(1, 1, 1).normalize();
                }

                // Update Control Target
                orbitControls.target.copy(target);

                // Set new position, but only if distance is greater or equal (zoom out or stay)
                if (previousDistanceRef.current === null || distance >= previousDistanceRef.current) {
                    const newPos = target.clone().add(directionVector.multiplyScalar(distance));
                    camera.position.copy(newPos);
                    camera.lookAt(target);
                    previousDistanceRef.current = distance;
                } else {
                    // Keep current distance, just update target
                    const currentDistance = camera.position.distanceTo(orbitControls.target);
                    const newPos = target.clone().add(directionVector.multiplyScalar(currentDistance));
                    camera.position.copy(newPos);
                    camera.lookAt(target);
                }
            }
        } else {
            // 2D Mode (Orthographic)
            // Update Control Target
            orbitControls.target.copy(target);

            if (camera instanceof THREE.OrthographicCamera) {
                // Center above the room
                camera.position.set(target.x, 10, target.z);
                camera.lookAt(target.x, 0, target.z); // Look straight down

                // Calculate required zoom to fit the room
                // R3F default OrthographicCamera uses zoom as pixels-per-unit approximately if bounds aren't set?
                // Actually, let's look at how we calculate zoom to fit.
                // The visible height in world units is `canvasHeight / zoom`.
                // We want `visibleHeight >= maxDim * padding`.
                // So `canvasHeight / zoom >= maxDim * padding`
                // `zoom <= canvasHeight / (maxDim * padding)`

                // We also need to fit width: `canvasWidth / zoom >= maxDim * padding`
                // So we pick the smaller dimension of the canvas to be safe
                const minCanvasDim = Math.min(size.width, size.height);

                // Calculate new zoom
                const newZoom = minCanvasDim / (maxDim * padding);

                // Only apply zoom if it's less than or equal to previous (zoom out or stay)
                if (previousZoomRef.current === null || newZoom <= previousZoomRef.current) {
                    camera.zoom = newZoom;
                    camera.updateProjectionMatrix();
                    previousZoomRef.current = newZoom;
                }
            }
        }

        orbitControls.update();

    }, [camera, controls, size, roomSize, roomPosition, viewMode, isDragging]);

    return null;
};
