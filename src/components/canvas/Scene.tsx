import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { Environment, OrbitControls, PerspectiveCamera, OrthographicCamera } from '@react-three/drei';
import { Suspense } from 'react';
import { Floor } from './Floor';
import { Walls } from './Walls';
import { Ceiling } from './Ceiling';
import { Furniture } from './Furniture';
import { useStore } from '../../store/useStore';
import { CameraAdjuster } from './CameraAdjuster';
import { Lighting } from './Lighting';

export const Scene = () => {
    const furniture = useStore((state) => state.furniture);
    const selectFurniture = useStore((state) => state.selectFurniture);
    const isDragging = useStore((state) => state.isDragging);
    const viewMode = useStore((state) => state.viewMode);

    return (
        <Canvas
            shadows
            dpr={[1, 2]}
            onPointerMissed={() => selectFurniture(null)}
        >
            {viewMode === '3D' ? (
                <PerspectiveCamera position={[5, 5, 5]} fov={45} makeDefault />
            ) : (
                <OrthographicCamera
                    position={[0, 10, 0]}
                    zoom={50}
                    near={0.1}
                    far={100}
                    makeDefault
                    onUpdate={c => c.lookAt(0, 0, 0)}
                />
            )}

            <color attach="background" args={['#bbbbbb']} />

            <Lighting />

            <Suspense fallback={null}>
                <Environment preset="apartment" />
                <group>
                    <Floor />
                    <Walls />
                    {viewMode === '3D' && <Ceiling />}
                    {furniture.map((item) => (
                        <Furniture key={item.id} item={item} />
                    ))}
                </group>
            </Suspense>

            <CameraAdjuster />

            <OrbitControls
                makeDefault
                enabled={!isDragging}
                minPolarAngle={0}
                maxPolarAngle={viewMode === '2D' ? 0 : Math.PI / 2}
                enableRotate={viewMode === '3D'}
                mouseButtons={{
                    LEFT: viewMode === '2D' ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE,
                    MIDDLE: THREE.MOUSE.DOLLY,
                    RIGHT: viewMode === '2D' ? THREE.MOUSE.ROTATE : THREE.MOUSE.PAN
                }}
            />
            <axesHelper args={[5]} />
            <gridHelper args={[20, 20]} />
        </Canvas>
    );
};
