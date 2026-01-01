import { useStore } from '../../../store/useStore';

export const RoomDimensions = () => {
    const corners = useStore(state => state.corners);

    const roomArea = Math.abs(corners.reduce((acc, point, i) => {
        const nextPoint = corners[(i + 1) % corners.length];
        return acc + (point.x * nextPoint.z - nextPoint.x * point.z);
    }, 0) / 2);

    return (
        <div style={{
            position: 'absolute',
            top: '20px',
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'rgba(255, 255, 255, 0.8)',
            backdropFilter: 'blur(4px)',
            padding: '8px 20px',
            borderRadius: '20px',
            color: '#333',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
            pointerEvents: 'auto',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '0.9rem',
            fontWeight: '600',
            border: '1px solid rgba(255,255,255,0.8)'
        }}>
            <span style={{ fontSize: '1.1em' }}>📐</span>
            <span>{roomArea.toFixed(2)} m²</span>
        </div>
    );
};
