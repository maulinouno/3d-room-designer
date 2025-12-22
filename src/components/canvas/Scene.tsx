import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { OrbitControls, PerspectiveCamera, OrthographicCamera, Environment } from '@react-three/drei';
import { Suspense } from 'react';
import { Floor } from './Floor';
import { Walls } from './Walls';
import { Ceiling } from './Ceiling';
import { Furniture } from './Furniture';
import { RoomShapeControls } from './RoomShapeControls';
import { useStore } from '../../store/useStore';
import { CameraAdjuster } from './CameraAdjuster';

export const Scene = () => {
    const furniture = useStore((state) => state.furniture);
    const selectFurniture = useStore((state) => state.selectFurniture);
    const isDragging = useStore((state) => state.isDragging);
    const viewMode = useStore((state) => state.viewMode);

    return (
        <Canvas
            dpr={[1, 1.5]}
            onPointerMissed={() => selectFurniture(null)}
            gl={{ antialias: true, preserveDrawingBuffer: true }}
        >
            {viewMode === '3D' ? (
                <PerspectiveCamera position={[5, 8, 8]} fov={50} makeDefault />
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

            <color attach="background" args={['#e5e5e5']} />

            <Environment preset="apartment" blur={0.8} />

            <ambientLight intensity={0.7} />
            <directionalLight
                position={[5, 10, 5]}
                intensity={1}
            />

            <group>
                <Suspense fallback={null}>
                    <Floor />
                    <Walls />
                    {viewMode === '3D' && <Ceiling />}
                    <RoomShapeControls />
                </Suspense>

                {furniture.map((item) => (
                    <Suspense key={item.id} fallback={null}>
                        <Furniture item={item} />
                    </Suspense>
                ))}
            </group>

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
            {/* <axesHelper args={[5]} />
            <gridHelper args={[20, 20]} /> */}
        </Canvas>
    );
};
