import { Download, Camera, Image as ImageIcon, ShoppingCart } from 'lucide-react';
import { useStore } from '../../../store/useStore';
import { useState } from 'react';
import { ProductSummaryModal } from './ProductSummaryModal';
export const TopBar = () => {
    const furniture = useStore(state => state.furniture);
    const corners = useStore(state => state.corners);
    const [showExportMenu, setShowExportMenu] = useState(false);
    const [showSummary, setShowSummary] = useState(false);

    const handleExport2D = () => {
        const roomArea = Math.abs(corners.reduce((acc, point, i) => {
            const nextPoint = corners[(i + 1) % corners.length];
            return acc + (point.x * nextPoint.z - nextPoint.x * point.z);
        }, 0) / 2);

        import('../export/FloorPlanExporter').then(({ exportFloorPlan }) => {
            exportFloorPlan(corners, furniture, roomArea);
        });
        setShowExportMenu(false);
    };

    const handleExport3D = () => {
        const canvas = document.querySelector('canvas');
        if (canvas) {
            const link = document.createElement('a');
            link.download = 'room-design-3d.png';
            link.href = canvas.toDataURL('image/png');
            link.click();
        }
        setShowExportMenu(false);
    };

    return (
        <div className="top-bar">
            <div className="logo-section">
                <div className="logo-icon">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M12 2L2 7L12 12L22 7L12 2Z" fill="white" fillOpacity="0.9" />
                        <path d="M2 17L12 22L22 17" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        <path d="M2 12L12 17L22 12" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </div>
                <span className="app-name">RoomDesigner</span>
            </div>

            <div className="actions-section">
                <button
                    className="icon-btn relative"
                    onClick={() => setShowSummary(true)}
                    title="View Product Summary"
                >
                    <ShoppingCart size={20} />
                    {(() => {
                        const productCount = furniture.filter(item => {
                            const id = (item.productId || '').toLowerCase();
                            const name = (item.name || '').toLowerCase();
                            if (id.startsWith('door') || id.startsWith('window') || id.startsWith('wall') || id.startsWith('floor')) return false;
                            if (name.includes('door') || name.includes('window')) return false;
                            return true;
                        }).length;

                        return productCount > 0 && (
                            <span className="badge">{productCount}</span>
                        );
                    })()}
                </button>

                <div className="export-wrapper">
                    <button
                        className="primary-btn"
                        onClick={() => setShowExportMenu(!showExportMenu)}
                    >
                        <Download size={16} />
                        <span>Export</span>
                    </button>

                    {showExportMenu && (
                        <div className="export-menu">
                            <button onClick={handleExport3D} className="menu-item">
                                <Camera size={14} />
                                <span>Export 3D Image</span>
                            </button>
                            <button onClick={handleExport2D} className="menu-item">
                                <ImageIcon size={14} />
                                <span>Export 2D Plan</span>
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {showSummary && (
                <ProductSummaryModal onClose={() => setShowSummary(false)} />
            )}

            <style>{`
                .top-bar {
                    height: var(--header-height);
                    background: var(--bg-dark);
                    border-bottom: 1px solid var(--border-color);
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    padding: 0 24px;
                    width: 100%;
                    box-sizing: border-box;
                    z-index: 50;
                    position: relative;
                }

                .logo-section {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    color: var(--text-primary);
                    font-weight: 700;
                    font-size: 18px;
                }
                
                .logo-icon {
                    width: 32px;
                    height: 32px;
                    background: var(--primary);
                    border-radius: 8px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .actions-section {
                    display: flex;
                    align-items: center;
                    gap: 20px;
                }

                .icon-btn.relative {
                    position: relative;
                }

                .badge {
                    position: absolute;
                    top: -2px;
                    right: -2px;
                    background: var(--primary);
                    color: white;
                    font-size: 10px;
                    font-weight: 700;
                    min-width: 16px;
                    height: 16px;
                    border-radius: 8px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border: 2px solid var(--bg-dark);
                }

                .icon-actions {
                    display: flex;
                    gap: 8px;
                }

                .icon-btn {
                    width: 40px;
                    height: 40px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: var(--text-secondary);
                }
                .icon-btn:hover {
                    background: var(--bg-hover);
                    color: var(--text-primary);
                }

                .export-wrapper {
                    position: relative;
                }

                .primary-btn {
                    background: var(--primary);
                    color: white;
                    padding: 8px 20px;
                    border-radius: 8px;
                    font-weight: 500;
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    font-size: 14px;
                    transition: background 0.2s;
                    border: none;
                    cursor: pointer;
                }
                .primary-btn:hover {
                    background: var(--primary-hover);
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
                    min-width: 160px;
                    box-shadow: 0 4px 12px rgba(0,0,0,0.2);
                    display: flex;
                    flex-direction: column;
                    gap: 2px;
                    z-index: 100;
                }

                .menu-item {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    padding: 10px;
                    color: var(--text-secondary);
                    font-size: 13px;
                    border-radius: 6px;
                    width: 100%;
                    text-align: left;
                    transition: all 0.2s;
                    background: transparent;
                    border: none;
                    cursor: pointer;
                }
                .menu-item:hover {
                    background: var(--bg-hover);
                    color: var(--text-primary);
                }
            `}</style>
        </div>
    );
};
