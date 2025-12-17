import { useRef, useState, useEffect } from 'react';
import { useThree, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';

interface RotationControlProps {
    rotation: number; // Current Y rotation in radians
    onRotate: (newRotation: number) => void;
    onRotateEnd?: () => void;
    radius?: number;
    enabled?: boolean;
}

export const RotationControl = ({ rotation, onRotate, onRotateEnd, radius = 0.5, enabled = true }: RotationControlProps) => {
    const { camera, raycaster, gl, controls } = useThree();
    const [isDragging, setIsDragging] = useState(false);
    const planeRef = useRef(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0));
    const groupRef = useRef<THREE.Group>(null);

    // Visual Constants
    const RING_THICKNESS = 0.06;
    const KNOB_SIZE = 0.06;

    const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        if (!enabled || e.button !== 0) return;

        setIsDragging(true);
        // Set cursor
        document.body.style.cursor = 'grabbing';

        // Initial set plane to current height (usually 0 if on floor)
        if (groupRef.current) {
            const worldPos = new THREE.Vector3();
            groupRef.current.getWorldPosition(worldPos);
            planeRef.current.setFromNormalAndCoplanarPoint(new THREE.Vector3(0, 1, 0), worldPos);
        }
    };

    // Lock controls when dragging
    useEffect(() => {
        if (!controls) return;

        if (isDragging) {
            const originalEnabled = (controls as any).enabled;
            (controls as any).enabled = false;
            return () => {
                (controls as any).enabled = originalEnabled;
            };
        }
    }, [isDragging, controls]);

    useEffect(() => {
        if (!isDragging) return;

        const handlePointerMove = (e: PointerEvent) => {
            // Normalized Device Coordinates
            const rect = gl.domElement.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            const y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

            raycaster.setFromCamera(({ x, y } as THREE.Vector2), camera);

            const target = new THREE.Vector3();
            if (raycaster.ray.intersectPlane(planeRef.current, target)) {
                if (groupRef.current) {
                    const center = new THREE.Vector3();
                    groupRef.current.getWorldPosition(center);

                    // Vector from center to mouse point
                    const direction = new THREE.Vector3().subVectors(target, center);

                    // Calculate angle
                    // In 3D standard (x right, z forward), atan2(z, x) gives angle from X axis.
                    // We typically want 0 to be "forward" (-Z) or "back" (+Z)? 
                    // Let's stick to standard math first: atan2(x, z) is often easier for Y-axis rotation logic

                    // Standard atan2(y, x) is angle from positve X axis.
                    // In Top-down view (X right, -Z up):
                    // We want consistent rotation. 
                    let angle = Math.atan2(direction.x, direction.z);

                    onRotate(angle);
                }
            }
        };

        const handlePointerUp = () => {
            setIsDragging(false);
            document.body.style.cursor = 'auto';
            if (onRotateEnd) onRotateEnd();
        };

        window.addEventListener('pointermove', handlePointerMove);
        window.addEventListener('pointerup', handlePointerUp);

        return () => {
            window.removeEventListener('pointermove', handlePointerMove);
            window.removeEventListener('pointerup', handlePointerUp);
            document.body.style.cursor = 'auto';
        };
    }, [isDragging, camera, gl, raycaster, onRotate]);


    // Calculate knob position based on rotation
    // x = sin(angle) * r, z = cos(angle) * r  matches the atan2(x, z) logic
    const knobX = Math.sin(rotation) * radius;
    const knobZ = Math.cos(rotation) * radius;

    return (
        <group ref={groupRef} visible={enabled}>
            {/* Main Dark Circle Background */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
                <ringGeometry args={[radius * 0.7, radius + RING_THICKNESS, 64]} />
                <meshBasicMaterial color="#000000" opacity={0.6} transparent side={THREE.DoubleSide} />
            </mesh>

            {/* Visual Ring Stroke (Thinner, Lighter) */}
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
                <ringGeometry args={[radius - 0.02, radius + 0.02, 64]} />
                <meshBasicMaterial color="#ffffff" opacity={0.3} transparent side={THREE.DoubleSide} />
            </mesh>

            {/* Interaction Hit Zone (Invisible, slightly larger) */}
            <mesh
                rotation={[-Math.PI / 2, 0, 0]}
                onPointerDown={handlePointerDown}
                onPointerOver={() => { document.body.style.cursor = 'grab'; }}
                onPointerOut={() => { if (!isDragging) document.body.style.cursor = 'auto'; }}
            >
                <ringGeometry args={[radius - 0.5, radius + 0.5, 32]} />
                <meshBasicMaterial color="red" visible={false} />
            </mesh>

            {/* The Knob */}
            <mesh position={[knobX, 0.05, knobZ]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[KNOB_SIZE, 32]} />
                <meshBasicMaterial color="#ffffff" />
            </mesh>

            {/* Small line to knob for style? */}
            {/* Optional: could use a cylinder or line to connect center to knob if desired, but user image shows floating knob on ring */}
        </group>
    );
};
