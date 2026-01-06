import { useStore } from '../../../store/useStore';
import { Camera, Image as ImageIcon, Ruler, ChevronUp } from 'lucide-react';
import { useState } from 'react';

export const RoomDimensions = () => {
    const corners = useStore(state => state.corners);
    const furniture = useStore(state => state.furniture);
    const activeDockCategory = useStore(state => state.activeDockCategory);
    const [isExpanded, setIsExpanded] = useState(false);

    const roomArea = Math.abs(corners.reduce((acc, point, i) => {
        const nextPoint = corners[(i + 1) % corners.length];
        return acc + (point.x * nextPoint.z - nextPoint.x * point.z);
    }, 0) / 2);

    const handleExport = () => {
        import('../export/FloorPlanExporter').then(({ exportFloorPlan }) => {
            exportFloorPlan(corners, furniture, roomArea);
        });
    };

    const handleExport3D = () => {
        const canvas = document.querySelector('canvas');
        if (canvas) {
            const link = document.createElement('a');
            link.download = 'room-design-3d.png';
            link.href = canvas.toDataURL('image/png');
            link.click();
        }
    };

    const containerStyle: React.CSSProperties = {
        position: 'absolute',
        bottom: '120px',
        right: '32px',
        display: 'flex',
        flexDirection: 'column',
        gap: '4px',
        background: '#ffffff',
        padding: '8px',
        borderRadius: '24px',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.12)',
        pointerEvents: activeDockCategory ? 'none' : 'auto',
        zIndex: 10,
        opacity: activeDockCategory ? 0 : 1,
        transform: activeDockCategory ? 'translateY(10px)' : 'none',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        minWidth: '160px',
    };

    const itemStyle = (interactive: boolean): React.CSSProperties => ({
        padding: '12px 16px',
        borderRadius: '16px',
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        fontSize: '0.9rem',
        fontWeight: '600',
        cursor: interactive ? 'pointer' : 'default',
        transition: 'all 0.2s ease',
        color: '#1a1a1a',
        width: '100%',
        boxSizing: 'border-box',
    });

    const optionsContainerStyle: React.CSSProperties = {
        display: 'flex',
        flexDirection: 'column',
        gap: '4px',
        overflow: 'hidden',
        maxHeight: isExpanded ? '200px' : '0px',
        opacity: isExpanded ? 1 : 0,
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    };

    return (
        <div style={containerStyle}>
            {/* Expandable Options */}
            <div style={optionsContainerStyle}>
                <div
                    onClick={handleExport3D}
                    style={itemStyle(true)}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f3f4f6'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                    <Camera size={18} className="text-gray-700" />
                    <span>Export 3D</span>
                </div>

                <div
                    onClick={handleExport}
                    style={itemStyle(true)}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f3f4f6'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                >
                    <ImageIcon size={18} className="text-gray-700" />
                    <span>Export 2D</span>
                </div>
                <div style={{ height: '1px', background: 'rgba(0,0,0,0.06)', margin: '2px 8px' }} />
            </div>

            <div
                onClick={() => setIsExpanded(!isExpanded)}
                style={{
                    ...itemStyle(true),
                    backgroundColor: isExpanded ? '#f3f4f6' : '#ffffff',
                    color: '#4b5563',
                    justifyContent: 'space-between',
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <Ruler size={16} />
                    <span>{roomArea.toFixed(2)} m²</span>
                </div>
                <ChevronUp
                    size={16}
                    style={{
                        transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                        transition: 'transform 0.3s ease'
                    }}
                />
            </div>
        </div>
    );
};
