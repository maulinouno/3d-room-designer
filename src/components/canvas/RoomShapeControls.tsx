import { useState, useMemo, useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useStore } from '../../store/useStore';
import { Html, Line } from '@react-three/drei';

export const RoomShapeControls = () => {
    const viewMode = useStore((state) => state.viewMode);
    const corners = useStore((state) => state.corners);
    const furniture = useStore((state) => state.furniture);
    const moveCorner = useStore((state) => state.moveCorner);
    const splitWall = useStore((state) => state.splitWall);
    const dragWall = useStore((state) => state.dragWall);
    const setIsDragging = useStore((state) => state.setIsDragging);

    const [dragIndex, setDragIndex] = useState<number | null>(null);
    const [dragWallIndex, setDragWallIndex] = useState<number | null>(null);
    const [wallDragStart, setWallDragStart] = useState<{ x: number, z: number } | null>(null);
    const [initialCorners, setInitialCorners] = useState<{ x: number, z: number }[]>([]);
    const [initialFurniture, setInitialFurniture] = useState<typeof furniture>([]);
    const [alignmentLines, setAlignmentLines] = useState<{ start: [number, number, number], end: [number, number, number] }[]>([]);

    const { camera, raycaster, gl } = useThree();
    const dragPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), []);

    const frameRef = useRef<number | undefined>(undefined);

    useEffect(() => {
        if (dragIndex !== null) {
            if (frameRef.current) cancelAnimationFrame(frameRef.current);
        }
        const handlePointerMove = (e: PointerEvent) => {
            if (dragIndex === null) return;

            const rect = gl.domElement.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            const y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

            raycaster.setFromCamera(new THREE.Vector2(x, y), camera);
            const target = new THREE.Vector3();

            if (raycaster.ray.intersectPlane(dragPlane, target)) {

                const snap = 0.01;
                let snappedX = Math.round(target.x / snap) * snap;
                let snappedZ = Math.round(target.z / snap) * snap;

                const newLines: { start: [number, number, number], end: [number, number, number] }[] = [];
                const alignThreshold = 0.2;

                initialCorners.forEach((c, i) => {
                    if (i === dragIndex) return;

                    if (Math.abs(snappedX - c.x) < alignThreshold) {
                        snappedX = c.x;
                        newLines.push({
                            start: [c.x, 0.1, snappedZ],
                            end: [c.x, 0.1, c.z]
                        });
                    }

                    if (Math.abs(snappedZ - c.z) < alignThreshold) {
                        snappedZ = c.z;
                        newLines.push({
                            start: [snappedX, 0.1, c.z],
                            end: [c.x, 0.1, c.z]
                        });
                    }
                });

                setAlignmentLines(newLines);
                moveCorner(dragIndex, snappedX, snappedZ);
            }
        };

        const handlePointerUp = () => {
            if (dragIndex !== null) {
                setDragIndex(null);
                setAlignmentLines([]);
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
    }, [dragIndex, camera, dragPlane, moveCorner, gl.domElement, setIsDragging, raycaster, initialCorners]);

    useEffect(() => {
        if (dragWallIndex === null || !wallDragStart) {
            return;
        }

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

                const wallDX = Math.abs(c2.x - c1.x);
                const wallDZ = Math.abs(c2.z - c1.z);

                let effectiveDX = dx;
                let effectiveDZ = dz;

                if (wallDX > wallDZ) {
                    effectiveDX = 0;
                } else {
                    effectiveDZ = 0;
                }

                const snap = 0.01;
                const newC1X = Math.round((c1.x + effectiveDX) / snap) * snap;
                const newC1Z = Math.round((c1.z + effectiveDZ) / snap) * snap;
                const newC2X = Math.round((c2.x + effectiveDX) / snap) * snap;
                const newC2Z = Math.round((c2.z + effectiveDZ) / snap) * snap;

                const attachedFurniture = initialFurniture.filter(item => item.attachedToWall === `wall-${dragWallIndex}`);
                const furnitureUpdates = attachedFurniture.map(item => {
                    const initialPos = item.position;
                    const appliedDX = newC1X - c1.x;
                    const appliedDZ = newC1Z - c1.z;

                    return {
                        id: item.id,
                        position: [initialPos[0] + appliedDX, initialPos[1], initialPos[2] + appliedDZ] as [number, number, number]
                    };
                });

                if (frameRef.current) return;

                frameRef.current = requestAnimationFrame(() => {
                    frameRef.current = undefined;
                    dragWall(c1Index, { x: newC1X, z: newC1Z }, { x: newC2X, z: newC2Z }, furnitureUpdates);
                });
            }
        };

        const handleWallPointerUp = () => {
            if (frameRef.current) {
                cancelAnimationFrame(frameRef.current);
                frameRef.current = undefined;
            }

            setDragWallIndex(null);
            setWallDragStart(null);
            setIsDragging(false);

            document.body.style.cursor = 'auto';
        };

        window.addEventListener('pointermove', handleWallPointerMove);
        window.addEventListener('pointerup', handleWallPointerUp);

        return () => {
            window.removeEventListener('pointermove', handleWallPointerMove);
            window.removeEventListener('pointerup', handleWallPointerUp);
        };
    }, [dragWallIndex, wallDragStart, initialCorners, initialFurniture, camera, dragPlane, dragWall, gl.domElement, setIsDragging, raycaster]);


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
                        setInitialCorners(corners);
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

                const wallLen = Math.hypot(dx, dz);
                const angle = Math.atan2(dz, dx);

                return (
                    <group key={`wall-control-${i}`}>
                        <mesh
                            position={[midX, 0.1, midZ]}
                            rotation={[0, -angle, 0]}
                            onPointerDown={(e) => {
                                e.stopPropagation();

                                const rect = gl.domElement.getBoundingClientRect();
                                const mouseX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
                                const mouseY = -((e.clientY - rect.top) / rect.height) * 2 + 1;

                                raycaster.setFromCamera(new THREE.Vector2(mouseX, mouseY), camera);
                                const target = new THREE.Vector3();
                                raycaster.ray.intersectPlane(dragPlane, target);

                                setDragWallIndex(i);
                                setWallDragStart({ x: target.x, z: target.z });
                                setInitialCorners(structuredClone(corners));
                                setInitialFurniture(structuredClone(furniture));
                                setIsDragging(true);
                                document.body.style.cursor = 'grabbing';
                            }}
                            onPointerOver={() => {
                                if (dragIndex === null && dragWallIndex === null) document.body.style.cursor = 'grab';
                            }}
                            onPointerOut={() => {
                                if (dragIndex === null && dragWallIndex === null) document.body.style.cursor = 'auto';
                            }}
                        >
                            <boxGeometry args={[wallLen - 0.2, 0.2, 0.2]} />
                            <meshBasicMaterial color="red" transparent opacity={0} depthWrite={false} />
                        </mesh>

                        <group position={[midX, 0.1, midZ]}>
                            <Html center zIndexRange={[50, 0]}>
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
                                            marginBottom: '30px',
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

            {alignmentLines.map((line, i) => (
                <Line
                    key={`align-${i}`}
                    points={[line.start, line.end]}
                    color="red"
                    lineWidth={2}
                    dashed
                    dashScale={5}
                    gapSize={2}
                    opacity={1}
                    transparent
                />
            ))}
        </group>
    );
};

const WallMeasurement = ({ start, end, onUpdate }: { start: { x: number, z: number }, end: { x: number, z: number }, onUpdate: (val: number) => void }) => {
    const dist = Math.hypot(end.x - start.x, end.z - start.z);
    const [value, setValue] = useState((dist * 100).toFixed(0));
    const [isEditing, setIsEditing] = useState(false);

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
                    setValue((dist * 100).toFixed(0));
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
