import { useState } from 'react';
import { Html } from '@react-three/drei';

interface WallMeasurementProps {
    start: { x: number, z: number };
    end: { x: number, z: number };
    onUpdate: (val: number) => void;
}

export const WallMeasurement = ({ start, end, onUpdate }: WallMeasurementProps) => {
    const dist = Math.hypot(end.x - start.x, end.z - start.z);
    const [value, setValue] = useState((dist * 100).toFixed(1));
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
            setValue((dist * 100).toFixed(1));
        }
    };

    const dx = end.x - start.x;
    const dz = end.z - start.z;
    let angle = Math.atan2(dz, dx);

    if (angle > Math.PI / 2 || angle < -Math.PI / 2) {
        angle += Math.PI;
    }

    return (
        <Html center position={[0, 0, 0]} zIndexRange={[5, 0]}>
            <div
                onClick={(e) => {
                    e.stopPropagation();
                    setValue((dist * 100).toFixed(1));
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
                    alignItems: 'center',
                    whiteSpace: 'nowrap'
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
                                width: '60px',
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
                        {(dist * 100).toFixed(1)} cm
                    </span>
                )}
            </div>
        </Html>
    );
};
