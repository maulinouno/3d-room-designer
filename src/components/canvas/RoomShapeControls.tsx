import { useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '../../store/useStore';
import { Html, Line } from '@react-three/drei';
import { WallMeasurement } from './WallMeasurement';
import { useCornerDrag } from '../../hooks/useCornerDrag';
import { useWallDrag } from '../../hooks/useWallDrag';

export const RoomShapeControls = () => {
    const viewMode = useStore((state) => state.viewMode);
    const corners = useStore((state) => state.corners);
    const moveCorner = useStore((state) => state.moveCorner);
    const splitWall = useStore((state) => state.splitWall);
    const deleteCorner = useStore((state) => state.deleteCorner);

    const activeSelection = useStore((state) => state.activeSelection);
    const setActiveSelection = useStore((state) => state.setActiveSelection);

    const { camera, raycaster, gl } = useThree();
    const dragPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), []);

    const { dragIndex, startDrag, alignmentLines } = useCornerDrag(dragPlane);
    const { dragWallIndex, startWallDrag } = useWallDrag(dragPlane);

    const centroid = useMemo(() => {
        if (corners.length === 0) return { x: 0, z: 0 };
        const sum = corners.reduce((acc, c) => ({ x: acc.x + c.x, z: acc.z + c.z }), { x: 0, z: 0 });
        return { x: sum.x / corners.length, z: sum.z / corners.length };
    }, [corners]);

    if (viewMode !== '2D') return null;

    return (
        <group>
            {corners.map((corner, i) => {
                const isSelected = activeSelection?.type === 'corner' && activeSelection.id === i;
                const isDragging = dragIndex === i;

                return (
                    <group key={`corner-${i}`} position={[corner.x, 0.1, corner.z]}>
                        <mesh
                            onPointerDown={(e) => {
                                e.stopPropagation();
                                startDrag(i);
                                setActiveSelection({ type: 'corner', id: i });
                            }}
                            onPointerOver={() => {
                                if (dragIndex === null && dragWallIndex === null) document.body.style.cursor = 'grab';
                            }}
                            onPointerOut={() => {
                                if (dragIndex === null && dragWallIndex === null) document.body.style.cursor = 'auto';
                            }}
                        >
                            <cylinderGeometry args={[0.2, 0.2, 0.1, 16]} />
                            <meshBasicMaterial color="red" visible={false} />
                        </mesh>

                        <Html center zIndexRange={[10, 0]} style={{ pointerEvents: 'none' }}>
                            <div style={{ position: 'relative', width: 0, height: 0 }}>
                                <div
                                    onPointerDown={() => { }}
                                    style={{
                                        position: 'absolute',
                                        left: '-10px',
                                        top: '-10px',
                                        width: '20px',
                                        height: '20px',
                                        borderRadius: '50%',
                                        background: isSelected ? '#ffdd00' : '#d15a0bff',
                                        border: '2px solid #333',
                                        boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
                                        pointerEvents: 'none',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        transition: 'background 0.2s, transform 0.1s',
                                        transform: isDragging ? 'scale(1.2)' : 'scale(1)',
                                    }}
                                >
                                </div>

                                {isSelected && corners.length > 3 && (
                                    <div
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            deleteCorner(i);
                                        }}
                                        style={{
                                            position: 'absolute',
                                            top: '-40px',
                                            left: '-15px',
                                            background: '#ff4444',
                                            color: 'white',
                                            padding: '4px 8px',
                                            borderRadius: '4px',
                                            fontSize: '12px',
                                            fontWeight: 'bold',
                                            cursor: 'pointer',
                                            pointerEvents: 'auto',
                                            boxShadow: '0 2px 5px rgba(0,0,0,0.2)',
                                            whiteSpace: 'nowrap'
                                        }}
                                    >
                                        Delete
                                    </div>
                                )}
                            </div>
                        </Html>
                    </group>
                );
            })}

            {corners.map((start, i) => {
                const end = corners[(i + 1) % corners.length];
                const midX = (start.x + end.x) / 2;
                const midZ = (start.z + end.z) / 2;

                const dx = end.x - start.x;
                const dz = end.z - start.z;

                let nx = -dz;
                let nz = dx;

                const cx = midX - centroid.x;
                const cz = midZ - centroid.z;

                if (nx * cx + nz * cz < 0) {
                    nx = -nx;
                    nz = -nz;
                }

                const len = Math.hypot(nx, nz);
                const offset = 0.8;
                const labelX = midX + (nx / len) * offset;
                const labelZ = midZ + (nz / len) * offset;

                const wallLen = Math.hypot(dx, dz);
                const angle = Math.atan2(dz, dx);

                const isWallSelected = activeSelection?.type === 'wall' && activeSelection.id === i;

                return (
                    <group key={`wall-control-${i}`}>
                        <mesh
                            position={[midX, 0.1, midZ]}
                            rotation={[0, -angle, 0]}
                            onPointerDown={(e) => {
                                e.stopPropagation();

                                setActiveSelection({ type: 'wall', id: i });

                                const rect = gl.domElement.getBoundingClientRect();
                                const mouseX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
                                const mouseY = -((e.clientY - rect.top) / rect.height) * 2 + 1;

                                raycaster.setFromCamera(new THREE.Vector2(mouseX, mouseY), camera);
                                const target = new THREE.Vector3();
                                raycaster.ray.intersectPlane(dragPlane, target);

                                startWallDrag(i, { x: target.x, z: target.z }, structuredClone(corners));
                            }}
                            onPointerOver={() => {
                                if (dragIndex === null && dragWallIndex === null) document.body.style.cursor = 'grab';
                            }}
                            onPointerOut={() => {
                                if (dragIndex === null && dragWallIndex === null) document.body.style.cursor = 'auto';
                            }}
                        >
                            <boxGeometry args={[wallLen - 0.2, 0.2, 0.2]} />
                            <meshBasicMaterial
                                color="#ffdd00"
                                transparent
                                opacity={isWallSelected ? 1 : 0}
                                depthWrite={false}
                            />
                        </mesh>

                        <group position={[midX, 0.1, midZ]}>
                            <Html center zIndexRange={[5, 0]}>
                                <div style={{ position: 'relative' }}>
                                    <div
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            splitWall(i);
                                        }}
                                        style={{
                                            width: '20px',
                                            height: '20px',
                                            background: 'white',
                                            borderRadius: '50%',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
                                            opacity: 0.8,
                                            border: '1px solid #ccc',
                                            fontSize: '14px',
                                            fontWeight: 'bold',
                                            color: '#555',
                                            cursor: 'pointer',
                                            pointerEvents: 'auto',
                                        }}
                                        onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
                                        onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                                    >
                                        +
                                    </div>
                                </div>
                            </Html>
                        </group>
                        <group position={[labelX, 0.1, labelZ]}>
                            <WallMeasurement
                                start={start}
                                end={end}
                                onUpdate={(newLen) => {
                                    const currentDist = Math.hypot(end.x - start.x, end.z - start.z);
                                    if (currentDist < 0.001) return;
                                    const ratio = newLen / currentDist;
                                    const newEndX = start.x + (end.x - start.x) * ratio;
                                    const newEndZ = start.z + (end.z - start.z) * ratio;
                                    moveCorner((i + 1) % corners.length, newEndX, newEndZ);
                                }}
                            />
                        </group>
                    </group>
                );
            })}

            {alignmentLines.map((line, i) => {
                const dist = Math.hypot(line.end[0] - line.start[0], line.end[2] - line.start[2]);
                const midX = (line.start[0] + line.end[0]) / 2;
                const midZ = (line.start[2] + line.end[2]) / 2;

                return (
                    <group key={`align-${i}`}>
                        <Line
                            points={[line.start, line.end]}
                            color="red"
                            lineWidth={2}
                            dashed
                            dashScale={5}
                            gapSize={2}
                            opacity={1}
                            transparent
                        />
                        <Html position={[midX, 0.1, midZ]} center zIndexRange={[5, 0]}>
                            <div style={{
                                background: 'white',
                                padding: '2px 4px',
                                borderRadius: '4px',
                                fontSize: '10px',
                                border: '1px solid #ff0000',
                                color: 'red',
                                whiteSpace: 'nowrap',
                                fontWeight: 'bold'
                            }}>
                                {(dist * 100).toFixed(1)} cm
                            </div>
                        </Html>
                    </group>
                );
            })}
        </group>
    );
};
