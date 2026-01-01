import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import { OrbitControls, PerspectiveCamera, OrthographicCamera, Environment, ContactShadows } from '@react-three/drei';
import { Suspense, useEffect } from 'react';
import { Floor } from './Floor';
import { Walls } from './Walls';
import { Ceiling } from './Ceiling';
import { Furniture } from './Furniture';
import { FurniturePlacer } from './FurniturePlacer';
import { RoomShapeControls } from './RoomShapeControls';
import { useStore } from '../../store/useStore';
import { Lighting } from './Lighting';
import { CameraAdjuster } from './CameraAdjuster';

const WEBGL_AVAILABLE = (() => {
    try {
        const canvas = document.createElement('canvas');
        return !!(window.WebGLRenderingContext && (canvas.getContext('webgl') || canvas.getContext('experimental-webgl')));
    } catch {
        return false;
    }
})();

export const Scene = () => {
    const furniture = useStore((state) => state.furniture);
    const selectFurniture = useStore((state) => state.selectFurniture);
    const isDragging = useStore((state) => state.isDragging);
    const viewMode = useStore((state) => state.viewMode);

    useEffect(() => {
        if (isDragging) {
            document.body.style.cursor = 'grabbing';
        } else {
            document.body.style.cursor = 'auto';
        }
    }, [isDragging]);

    if (!WEBGL_AVAILABLE) {
        return (
            <div style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                alignItems: 'center',
                background: '#f0f0f0',
                color: '#ff4444',
                padding: '20px',
                textAlign: 'center',
                zIndex: 1000,
                fontFamily: 'sans-serif'
            }}>
                <h2 style={{ fontSize: '24px', marginBottom: '10px' }}>WebGL Not Supported</h2>
                <p style={{ maxWidth: '400px', lineHeight: '1.6' }}>
                    Your browser or device does not have WebGL. Please enable hardware acceleration, or use a browser that supports WebGL.
                </p>
                <button
                    onClick={() => window.location.reload()}
                    style={{
                        marginTop: '20px',
                        padding: '10px 20px',
                        fontSize: '16px',
                        background: '#333',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer'
                    }}
                >
                    Reload Page
                </button>
            </div>
        );
    }

    return (
        <Canvas
            shadows
            dpr={[1, 1.5]}
            onPointerMissed={() => selectFurniture(null)}
            gl={{
                antialias: false,
                preserveDrawingBuffer: true,
                failIfMajorPerformanceCaveat: false
            }}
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

            <Lighting />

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

                <Suspense fallback={null}>
                    <FurniturePlacer />
                </Suspense>
            </group>

            <ContactShadows
                position={[0, 0.01, 0]}
                opacity={0.8}
                scale={40}
                blur={2}
                far={4.5}
                frames={isDragging ? 0 : 1}
            />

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
                touches={{
                    ONE: viewMode === '2D' ? THREE.TOUCH.PAN : THREE.TOUCH.ROTATE,
                    TWO: THREE.TOUCH.DOLLY_PAN
                }}
            />

        </Canvas>
    );
};
