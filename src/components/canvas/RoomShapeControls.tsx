import { useState, useMemo, useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '../../store/useStore';
import { Html } from '@react-three/drei';

export const RoomShapeControls = () => {
    const viewMode = useStore((state) => state.viewMode);
    const corners = useStore((state) => state.corners);
    const moveCorner = useStore((state) => state.moveCorner);
    const splitWall = useStore((state) => state.splitWall);
    const setIsDragging = useStore((state) => state.setIsDragging);

    const [dragIndex, setDragIndex] = useState<number | null>(null);
    const [activeWallIndex, setActiveWallIndex] = useState<number | null>(null);
    const [dragWallIndex, setDragWallIndex] = useState<number | null>(null);
    const [wallDragStart, setWallDragStart] = useState<{ x: number, z: number } | null>(null);
    const [initialCorners, setInitialCorners] = useState<{ x: number, z: number }[]>([]);

    const { camera, raycaster, gl } = useThree();
    const dragPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), []);

    useEffect(() => {
        const handlePointerMove = (e: PointerEvent) => {
            if (dragIndex === null) return;

            const rect = gl.domElement.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            const y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

            raycaster.setFromCamera(new THREE.Vector2(x, y), camera);
            const target = new THREE.Vector3();

            if (raycaster.ray.intersectPlane(dragPlane, target)) {

                const snap = 0.01;
                const snappedX = Math.round(target.x / snap) * snap;
                const snappedZ = Math.round(target.z / snap) * snap;
                moveCorner(dragIndex, snappedX, snappedZ);
            }
        };

        const handlePointerUp = () => {
            if (dragIndex !== null) {
                setDragIndex(null);
                setIsDragging(false);
                document.body.style.cursor = 'auto';
            }
        };

        if (dragIndex !== null) {
            window.addEventListener('pointermove', handlePointerMove);
            window.addEventListener('pointerup', handlePointerUp);
        }

        return () => {
            window.removeEventListener('pointermove', handlePointerMove);
            window.removeEventListener('pointerup', handlePointerUp);
        };
    }, [dragIndex, camera, dragPlane, moveCorner, gl.domElement, setIsDragging, raycaster]);

    useEffect(() => {
        if (dragWallIndex === null || !wallDragStart) return;

        const handleWallPointerMove = (e: PointerEvent) => {
            const rect = gl.domElement.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            const y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

            raycaster.setFromCamera(new THREE.Vector2(x, y), camera);
            const target = new THREE.Vector3();

            if (raycaster.ray.intersectPlane(dragPlane, target)) {

                const dx = target.x - wallDragStart.x;
                const dz = target.z - wallDragStart.z;

                const c1Index = dragWallIndex;
                const c2Index = (dragWallIndex + 1) % initialCorners.length;

                const c1 = initialCorners[c1Index];
                const c2 = initialCorners[c2Index];

                const snap = 0.01;
                const newC1X = Math.round((c1.x + dx) / snap) * snap;
                const newC1Z = Math.round((c1.z + dz) / snap) * snap;
                const newC2X = Math.round((c2.x + dx) / snap) * snap;
                const newC2Z = Math.round((c2.z + dz) / snap) * snap;

                moveCorner(c1Index, newC1X, newC1Z);
                moveCorner(c2Index, newC2X, newC2Z);
            }
        };

        const handleWallClick = () => {
            setDragWallIndex(null);
            setWallDragStart(null);
            setIsDragging(false);
            document.body.style.cursor = 'auto';
        };

        window.addEventListener('pointermove', handleWallPointerMove);
        window.addEventListener('pointerdown', handleWallClick);

        return () => {
            window.removeEventListener('pointermove', handleWallPointerMove);
            window.removeEventListener('pointerdown', handleWallClick);
        };
    }, [dragWallIndex, wallDragStart, initialCorners, camera, dragPlane, moveCorner, gl.domElement, setIsDragging, raycaster]);


    const centroid = useMemo(() => {
        if (corners.length === 0) return { x: 0, z: 0 };
        const sum = corners.reduce((acc, c) => ({ x: acc.x + c.x, z: acc.z + c.z }), { x: 0, z: 0 });
        return { x: sum.x / corners.length, z: sum.z / corners.length };
    }, [corners]);

    if (viewMode !== '2D') return null;

    return (
        <group>
            {corners.map((corner, i) => (
                <mesh
                    key={`corner-${i}`}
                    position={[corner.x, 0.1, corner.z]}
                    onPointerDown={(e) => {
                        e.stopPropagation();
                        setDragIndex(i);
                        setIsDragging(true);
                        document.body.style.cursor = 'grab';
                    }}
                    onPointerOver={() => {
                        if (dragIndex === null && dragWallIndex === null) document.body.style.cursor = 'grab';
                    }}
                    onPointerOut={() => {
                        if (dragIndex === null && dragWallIndex === null) document.body.style.cursor = 'auto';
                    }}
                >
                    <cylinderGeometry args={[0.05, 0.05, 0.05, 16]} />
                    <meshBasicMaterial color={dragIndex === i ? "#ffdd00" : "#333333"} depthTest={false} transparent opacity={0.8} />
                </mesh>
            ))}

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
                const offset = 0.35;
                const labelX = midX + (nx / len) * offset;
                const labelZ = midZ + (nz / len) * offset;

                return (
                    <group key={`wall-control-${i}`}>
                        <group position={[midX, 0.1, midZ]}>
                            <Html center zIndexRange={[50, 0]}>
                                <div style={{ position: 'relative' }}>
                                    <div
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            if (dragWallIndex !== null) return;
                                            if (activeWallIndex === i) {
                                                setActiveWallIndex(null);
                                            } else {
                                                setActiveWallIndex(i);
                                            }
                                        }}
                                        style={{
                                            width: '20px',
                                            height: '20px',
                                            background: activeWallIndex === i ? '#4a90e2' : 'white',
                                            borderRadius: '50%',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
                                            opacity: 0.8,
                                            border: '1px solid #ccc',
                                            fontSize: '14px',
                                            fontWeight: 'bold',
                                            color: activeWallIndex === i ? 'white' : '#555',
                                            marginBottom: '30px',
                                            cursor: 'pointer',
                                            pointerEvents: 'auto',
                                            transform: activeWallIndex === i ? 'scale(1.1)' : 'scale(1)'
                                        }}
                                    >
                                        {activeWallIndex === i ? '×' : '+'}
                                    </div>

                                    {activeWallIndex === i && (
                                        <div style={{
                                            position: 'absolute',
                                            top: '-40px',
                                            left: '50%',
                                            transform: 'translateX(-50%)',
                                            background: '#222',
                                            padding: '4px',
                                            borderRadius: '6px',
                                            boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                                            display: 'flex',
                                            gap: '4px',
                                            zIndex: 100
                                        }}>
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();

                                                    const rect = gl.domElement.getBoundingClientRect();

                                                    const mouseX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
                                                    const mouseY = -((e.clientY - rect.top) / rect.height) * 2 + 1;

                                                    raycaster.setFromCamera(new THREE.Vector2(mouseX, mouseY), camera);
                                                    const target = new THREE.Vector3();
                                                    raycaster.ray.intersectPlane(dragPlane, target);

                                                    setDragWallIndex(i);
                                                    setWallDragStart({ x: target.x, z: target.z });
                                                    setInitialCorners(JSON.parse(JSON.stringify(corners)));
                                                    setActiveWallIndex(null);
                                                    setIsDragging(true);
                                                    document.body.style.cursor = 'move';
                                                }}
                                                style={{
                                                    padding: '4px 8px',
                                                    border: 'none',
                                                    borderRadius: '4px',
                                                    background: 'transparent',
                                                    cursor: 'pointer',
                                                    fontSize: '11px',
                                                    whiteSpace: 'nowrap',
                                                    color: '#fff',
                                                    fontWeight: '500'
                                                }}
                                                onMouseEnter={(e) => e.currentTarget.style.background = '#444'}
                                                onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                                            >
                                                Drag
                                            </button>
                                            <div style={{ width: '1px', background: '#444', margin: '2px 0' }} />
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    splitWall(i);
                                                    setActiveWallIndex(null);
                                                }}
                                                style={{
                                                    padding: '4px 8px',
                                                    border: 'none',
                                                    borderRadius: '4px',
                                                    background: 'transparent',
                                                    cursor: 'pointer',
                                                    fontSize: '11px',
                                                    whiteSpace: 'nowrap',
                                                    color: '#fff',
                                                    fontWeight: '500'
                                                }}
                                                onMouseEnter={(e) => e.currentTarget.style.background = '#444'}
                                                onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                                            >
                                                Split
                                            </button>
                                        </div>
                                    )}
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
        </group>
    );
};

const WallMeasurement = ({ start, end, onUpdate }: { start: { x: number, z: number }, end: { x: number, z: number }, onUpdate: (val: number) => void }) => {
    const dist = Math.hypot(end.x - start.x, end.z - start.z);
    const [value, setValue] = useState((dist * 100).toFixed(0));
    const [isEditing, setIsEditing] = useState(false);

    useEffect(() => {
        if (!isEditing) {
            setValue((dist * 100).toFixed(0));
        }
    }, [dist, isEditing]);

    const handleCommit = () => {
        setIsEditing(false);
        const num = parseFloat(value);
        if (!isNaN(num) && num > 0) {
            const numMeters = num / 100;
            if (Math.abs(numMeters - dist) > 0.001) {
                onUpdate(numMeters);
            }
        } else {
            setValue((dist * 100).toFixed(0));
        }
    };

    const dx = end.x - start.x;
    const dz = end.z - start.z;
    let angle = Math.atan2(dz, dx);

    if (angle > Math.PI / 2 || angle < -Math.PI / 2) {
        angle += Math.PI;
    }

    return (
        <Html center position={[0, 0, 0]}>
            <div
                onClick={(e) => {
                    e.stopPropagation();
                    setValue(dist.toFixed(2));
                    setIsEditing(true);
                }}
                style={{
                    pointerEvents: 'auto',
                    background: 'rgba(255, 255, 255, 0.95)',
                    padding: '2px 6px',
                    borderRadius: '4px',
                    border: '1px solid #999',
                    boxShadow: '0 1px 2px rgba(0,0,0,0.15)',
                    transform: `rotate(${angle}rad)`,
                    transformOrigin: 'center center',
                    cursor: isEditing ? 'text' : 'pointer',
                    minWidth: '40px',
                    textAlign: 'center',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center'
                }}
            >
                {isEditing ? (
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                        <input
                            autoFocus
                            value={value}
                            onChange={(e) => setValue(e.target.value)}
                            onBlur={handleCommit}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    handleCommit();
                                }
                            }}
                            style={{
                                width: '40px',
                                textAlign: 'right',
                                fontSize: '11px',
                                padding: '0',
                                border: 'none',
                                outline: 'none',
                                background: 'transparent',
                                color: '#000',
                                fontWeight: '500',
                                fontFamily: 'monospace'
                            }}
                        />
                        <span style={{ fontSize: '11px', color: '#444', marginLeft: '2px', fontWeight: '500' }}>cm</span>
                    </div>
                ) : (
                    <span style={{
                        fontSize: '11px',
                        color: '#000',
                        fontWeight: '500',
                        fontFamily: 'monospace',
                        userSelect: 'none'
                    }}>
                        {(dist * 100).toFixed(0)} cm
                    </span>
                )}
            </div>
        </Html>
    );
};
