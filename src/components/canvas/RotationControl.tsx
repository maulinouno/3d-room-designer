import { useRef, useState, useEffect } from 'react';
import { useThree, type ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import config from '../../data/config.json';

interface RotationControlProps {
    rotation: number;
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

    const { ringThickness, knobSize } = config.rotationControl;
    const RING_THICKNESS = ringThickness;
    const KNOB_SIZE = knobSize;

    const handlePointerDown = (e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        if (!enabled || e.button !== 0) return;

        setIsDragging(true);
        document.body.style.cursor = 'grabbing';

        if (groupRef.current) {
            const worldPos = new THREE.Vector3();
            groupRef.current.getWorldPosition(worldPos);
            planeRef.current.setFromNormalAndCoplanarPoint(new THREE.Vector3(0, 1, 0), worldPos);
        }
    };

    useEffect(() => {
        if (!controls) return;

        if (isDragging) {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const originalEnabled = (controls as any).enabled;
            // eslint-disable-next-line @typescript-eslint/no-explicit-any, react-hooks/immutability
            (controls as any).enabled = false;
            return () => {
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                (controls as any).enabled = originalEnabled;
            };
        }
    }, [isDragging, controls]);

    useEffect(() => {
        if (!isDragging) return;

        const handlePointerMove = (e: PointerEvent) => {
            const rect = gl.domElement.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            const y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

            raycaster.setFromCamera(({ x, y } as THREE.Vector2), camera);

            const target = new THREE.Vector3();
            if (raycaster.ray.intersectPlane(planeRef.current, target)) {
                if (groupRef.current) {
                    const center = new THREE.Vector3();
                    groupRef.current.getWorldPosition(center);

                    const direction = new THREE.Vector3().subVectors(target, center);

                    const angle = Math.atan2(direction.x, direction.z);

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
    }, [isDragging, camera, gl, raycaster, onRotate, onRotateEnd]);


    const knobX = Math.sin(rotation) * radius;
    const knobZ = Math.cos(rotation) * radius;

    return (
        <group ref={groupRef} visible={enabled}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
                <ringGeometry args={[radius * 0.7, radius + RING_THICKNESS, 64]} />
                <meshBasicMaterial color="#000000" opacity={0.6} transparent side={THREE.DoubleSide} />
            </mesh>

            <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
                <ringGeometry args={[radius - 0.02, radius + 0.02, 64]} />
                <meshBasicMaterial color="#ffffff" opacity={0.3} transparent side={THREE.DoubleSide} />
            </mesh>

            <mesh
                rotation={[-Math.PI / 2, 0, 0]}
                onPointerDown={handlePointerDown}
                onPointerOver={() => { document.body.style.cursor = 'grab'; }}
                onPointerOut={() => { if (!isDragging) document.body.style.cursor = 'auto'; }}
            >
                <ringGeometry args={[radius - 0.5, radius + 0.5, 32]} />
                <meshBasicMaterial color="red" visible={false} />
            </mesh>

            <mesh position={[knobX, 0.05, knobZ]} rotation={[-Math.PI / 2, 0, 0]}>
                <circleGeometry args={[KNOB_SIZE, 32]} />
                <meshBasicMaterial color="#ffffff" />
            </mesh>
        </group>
    );
};
