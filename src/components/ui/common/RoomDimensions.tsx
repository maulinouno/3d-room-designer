import { useStore } from '../../../store/useStore';
import { Camera, Image as ImageIcon, ChevronDown } from 'lucide-react';
import { useState } from 'react';

export const RoomDimensions = () => {
    const corners = useStore(state => state.corners);
    const furniture = useStore(state => state.furniture);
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

    return (
        <div className="room-dimensions-wrapper">
            {isExpanded && (
                <div className="export-menu">
                    <button onClick={handleExport3D} className="menu-item">
                        <Camera size={14} />
                        <span>Export 3D</span>
                    </button>
                    <button onClick={handleExport} className="menu-item">
                        <ImageIcon size={14} />
                        <span>Export 2D</span>
                    </button>
                </div>
            )}

            <div
                className={`dimensions-pill ${isExpanded ? 'active' : ''}`}
                onClick={() => setIsExpanded(!isExpanded)}
            >
                <div className="content">
                    <span className="label">Room Area:</span>
                    <span className="value">{roomArea.toFixed(2)} m²</span>
                </div>
                <ChevronDown size={14} className={`arrow ${isExpanded ? 'rotated' : ''}`} />
            </div>

            <style>{`
                .room-dimensions-wrapper {
                    position: relative;
                }

                .dimensions-pill {
                    background: var(--bg-panel);
                    border: 1px solid var(--border-color);
                    border-radius: 8px;
                    padding: 8px 12px;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    cursor: pointer;
                    transition: all 0.2s;
                }
                .dimensions-pill:hover {
                    background: var(--bg-hover);
                }
                .dimensions-pill.active {
                    border-color: var(--primary);
                }

                .content {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    font-size: 13px;
                }
                .label {
                    color: var(--text-secondary);
                }
                .value {
                    color: var(--text-primary);
                    font-weight: 600;
                }

                .arrow {
                    color: var(--text-secondary);
                    transition: transform 0.2s;
                }
                .arrow.rotated {
                    transform: rotate(180deg);
                }

                .export-menu {
                    position: absolute;
                    top: 100%;
                    right: 0;
                    margin-top: 8px;
                    background: var(--bg-panel);
                    border: 1px solid var(--border-color);
                    border-radius: 8px;
                    padding: 4px;
                    min-width: 140px;
                    box-shadow: 0 4px 12px rgba(0,0,0,0.2);
                    display: flex;
                    flex-direction: column;
                    gap: 2px;
                }

                .menu-item {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    padding: 8px;
                    color: var(--text-secondary);
                    font-size: 13px;
                    border-radius: 6px;
                    width: 100%;
                    text-align: left;
                }
                .menu-item:hover {
                    background: var(--bg-hover);
                    color: var(--text-primary);
                }
            `}</style>
        </div>
    );
};

