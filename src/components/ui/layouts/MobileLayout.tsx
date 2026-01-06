import { useState } from 'react';
import { Menu, MoreVertical, Box, Cuboid, RotateCcw, Image as ImageIcon, Camera, X, ShoppingCart } from 'lucide-react';
import { MobileLeftSidebar } from '../mobile/MobileLeftSidebar';
import { MobileFurnitureSheet } from '../mobile/MobileFurnitureSheet';
import { MobileAssetsSheet } from '../mobile/MobileAssetsSheet';
import { MobileProductDetailPanel } from '../mobile/MobileProductDetailPanel';
import { MobileProductSummarySheet } from '../mobile/MobileProductSummarySheet';
import { MobileFooter } from '../mobile/MobileFooter';
import { useStore } from '../../../store/useStore';

export const MobileLayout = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [activeSheet, setActiveSheet] = useState<'furniture' | 'assets' | 'summary' | 'settings' | null>(null);
    const viewMode = useStore(state => state.viewMode);
    const toggleViewMode = useStore(state => state.toggleViewMode);
    const corners = useStore(state => state.corners);
    const furniture = useStore(state => state.furniture);
    const resetRoom = useStore(state => state.resetRoom);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [showResetModal, setShowResetModal] = useState(false);
    const [showExportModal, setShowExportModal] = useState(false);

    const roomArea = Math.abs(corners.reduce((acc, point, i) => {
        const nextPoint = corners[(i + 1) % corners.length];
        return acc + (point.x * nextPoint.z - nextPoint.x * point.z);
    }, 0) / 2);

    const cartItemCount = furniture.filter(item => {
        const id = (item.productId || '').toLowerCase();
        const name = (item.name || '').toLowerCase();
        if (id.startsWith('door') || id.startsWith('window') || id.startsWith('wall') || id.startsWith('floor')) return false;
        if (name.includes('door') || name.includes('window')) return false;
        return true;
    }).length;

    const handleExport2D = () => {
        import('../export/FloorPlanExporter').then(({ exportFloorPlan }) => {
            exportFloorPlan(corners, furniture, roomArea);
        });
        setShowExportModal(false);
    };

    const handleExport3D = () => {
        const canvas = document.querySelector('canvas');
        if (canvas) {
            const link = document.createElement('a');
            link.download = 'room-design-3d.png';
            link.href = canvas.toDataURL('image/png');
            link.click();
        }
        setShowExportModal(false);
    };

    return (
        <div className="mobile-layout">
            <div className="mobile-header-bar">
                <button
                    className="icon-btn"
                    onClick={() => setIsSidebarOpen(true)}
                >
                    <Menu size={24} color="white" />
                </button>
                <div className="app-title">
                    <div className="logo-placeholder">
                        <Box size={20} color="white" />
                    </div>
                    <span>RoomDesigner</span>
                </div>

                <div className="header-actions" style={{ display: 'flex', gap: '8px' }}>
                    <button
                        className="icon-btn relative"
                        onClick={() => setActiveSheet(activeSheet === 'summary' ? null : 'summary')}
                    >
                        <ShoppingCart size={24} color="white" />
                        {cartItemCount > 0 && (
                            <span className="header-badge">{cartItemCount}</span>
                        )}
                    </button>

                    <div style={{ position: 'relative' }}>
                        <button
                            className="icon-btn"
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                        >
                            <MoreVertical size={24} color="white" />
                        </button>

                        {isMenuOpen && (
                            <>
                                <div
                                    className="menu-backdrop"
                                    onClick={() => setIsMenuOpen(false)}
                                />
                                <div className="mobile-menu-dropdown">
                                    <button
                                        className="dropdown-item danger"
                                        onClick={() => {
                                            setShowResetModal(true);
                                            setIsMenuOpen(false);
                                        }}
                                    >
                                        <RotateCcw size={16} />
                                        <span>Reset Room</span>
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>

            <div className="top-controls">
                <div className="view-toggle">
                    <button
                        className={`toggle-btn ${viewMode === '2D' ? 'active' : ''}`}
                        onClick={() => viewMode !== '2D' && toggleViewMode()}
                    >
                        <Cuboid size={16} /> 2D
                    </button>
                    <button
                        className={`toggle-btn ${viewMode === '3D' ? 'active' : ''}`}
                        onClick={() => viewMode !== '3D' && toggleViewMode()}
                    >
                        <Box size={16} /> 3D
                    </button>
                </div>
            </div>

            <MobileLeftSidebar
                isOpen={isSidebarOpen}
                onClose={() => setIsSidebarOpen(false)}
                onSelect={(sheet) => {
                    if (sheet === 'export') {
                        setShowExportModal(true);
                    } else {
                        setActiveSheet(sheet);
                    }
                }}
            />

            <div className="game-overlay" style={{ pointerEvents: 'none', width: '100%', height: '100%', paddingTop: '60px', paddingBottom: '70px' }}>
                <MobileFooter
                    onOpenAssets={() => setActiveSheet('assets')}
                    onOpenFurniture={() => setActiveSheet('furniture')}
                    roomArea={roomArea}
                />

                <MobileFurnitureSheet
                    isOpen={activeSheet === 'furniture'}
                    onClose={() => setActiveSheet(null)}
                />

                <MobileAssetsSheet
                    isOpen={activeSheet === 'assets'}
                    onClose={() => setActiveSheet(null)}
                />

                <MobileProductSummarySheet
                    isOpen={activeSheet === 'summary'}
                    onClose={() => setActiveSheet(null)}
                />

                <MobileProductDetailPanel />
            </div>

            {showResetModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h3>Reset Room?</h3>
                        <p>Are you sure you want to clear the entire room? This action cannot be undone.</p>
                        <div className="modal-actions">
                            <button
                                className="modal-btn cancel"
                                onClick={() => setShowResetModal(false)}
                            >
                                Cancel
                            </button>
                            <button
                                className="modal-btn confirm"
                                onClick={() => {
                                    resetRoom();
                                    setShowResetModal(false);
                                }}
                            >
                                Reset Room
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {showExportModal && (
                <div className="modal-overlay">
                    <div className="modal-content export-modal">
                        <div className="modal-header">
                            <h3>Export Project</h3>
                            <button className="close-btn-modal" onClick={() => setShowExportModal(false)}>
                                <X size={20} />
                            </button>
                        </div>
                        <p>Choose an export format needed.</p>

                        <div className="export-options">
                            <button className="export-option-btn" onClick={handleExport3D}>
                                <div className="icon-box">
                                    <Camera size={24} />
                                </div>
                                <div className="text-box">
                                    <span className="title">Export 3D Image</span>
                                    <span className="desc">Capture current view as PNG</span>
                                </div>
                            </button>

                            <button className="export-option-btn" onClick={handleExport2D}>
                                <div className="icon-box">
                                    <ImageIcon size={24} />
                                </div>
                                <div className="text-box">
                                    <span className="title">Export 2D Plan</span>
                                    <span className="desc">Download floor plan layout</span>
                                </div>
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <style>{`
                .modal-overlay {
                    position: fixed;
                    inset: 0;
                    background: rgba(0,0,0,0.7);
                    z-index: 200;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 20px;
                    backdrop-filter: blur(4px);
                    pointer-events: auto;
                }
                .modal-content {
                    background: #252636;
                    border-radius: 20px;
                    padding: 24px;
                    width: 100%;
                    max-width: 320px;
                    text-align: center;
                    box-shadow: 0 10px 40px rgba(0,0,0,0.5);
                    border: 1px solid rgba(255,255,255,0.1);
                    animation: scaleIn 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275);
                }
                .modal-content h3 {
                    margin: 0 0 12px 0;
                    color: white;
                    font-size: 18px;
                }
                .modal-content p {
                    margin: 0 0 24px 0;
                    color: rgba(255,255,255,0.6);
                    font-size: 14px;
                    line-height: 1.4;
                }
                .modal-actions {
                    display: flex;
                    gap: 12px;
                }
                .modal-btn {
                    flex: 1;
                    padding: 12px;
                    border-radius: 12px;
                    border: none;
                    font-weight: 600;
                    font-size: 14px;
                    cursor: pointer;
                }
                .modal-btn.cancel {
                    background: rgba(255,255,255,0.1);
                    color: white;
                }
                .modal-btn.confirm {
                    background: #ff6b6b;
                    color: white;
                }
                @keyframes scaleIn {
                    from { transform: scale(0.9); opacity: 0; }
                    to { transform: scale(1); opacity: 1; }
                }

                .mobile-layout {
                    position: absolute;
                    inset: 0;
                    pointer-events: none;
                    background: transparent;
                }
                
                .mobile-header-bar {
                    position: absolute;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 60px;
                    background: var(--bg-dark, #1a1a2e);
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    padding: 0 16px;
                    box-sizing: border-box;
                    z-index: 50;
                    pointer-events: auto;
                    border-bottom: 1px solid rgba(255,255,255,0.1);
                }

                .icon-btn {
                    width: 40px;
                    height: 40px;
                    background: transparent;
                    border: none;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 8px;
                }
                .icon-btn:active {
                    background: rgba(255,255,255,0.1);
                }
                .icon-btn.relative {
                    position: relative;
                }
                .header-badge {
                    position: absolute;
                    top: -2px;
                    right: -2px;
                    background: var(--primary, #6c5ce7);
                    color: white;
                    font-size: 10px;
                    font-weight: 700;
                    min-width: 16px;
                    height: 16px;
                    border-radius: 8px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border: 2px solid var(--bg-dark, #1a1a2e);
                }

                .app-title {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    color: white;
                    font-weight: 700;
                    font-size: 18px;
                }

                .logo-placeholder {
                    width: 32px;
                    height: 32px;
                    background: var(--primary, #6c5ce7);
                    border-radius: 8px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                /* Top Controls */
                .top-controls {
                    position: absolute;
                    top: 76px; /* Header + padding */
                    left: 0;
                    width: 100%;
                    padding: 0 16px;
                    box-sizing: border-box;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    z-index: 45;
                    pointer-events: auto;
                }

                .view-toggle {
                    display: flex;
                    background: var(--bg-dark, #1a1a2e);
                    border: 1px solid rgba(255,255,255,0.2);
                    border-radius: 8px;
                    padding: 2px;
                }
                
                .toggle-btn {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    padding: 8px 16px;
                    border-radius: 6px;
                    border: none;
                    background: transparent;
                    color: rgba(255,255,255,0.6);
                    font-size: 13px;
                    font-weight: 600;
                }
                .toggle-btn.active {
                    background: var(--primary, #6c5ce7);
                    color: white;
                }

                .area-pill {
                    background: var(--bg-dark, #1a1a2e);
                    border: 1px solid rgba(255,255,255,0.2);
                    padding: 8px 12px;
                    border-radius: 8px;
                    color: rgba(255,255,255,0.6);
                    font-size: 13px;
                }
                .area-pill strong {
                    color: white;
                    margin-left: 4px;
                }

                /* Dropdown Menu */
                .menu-backdrop {
                    position: fixed;
                    inset: 0;
                    z-index: 90;
                }
                
                .mobile-menu-dropdown {
                    position: absolute;
                    top: 100%;
                    right: 0;
                    margin-top: 8px;
                    background: #252636;
                    border-radius: 12px;
                    border: 1px solid rgba(255,255,255,0.1);
                    padding: 4px;
                    min-width: 140px;
                    box-shadow: 0 4px 20px rgba(0,0,0,0.5);
                    z-index: 100;
                    animation: fadeIn 0.2s ease;
                }
                
                .dropdown-item {
                    width: 100%;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    padding: 12px 16px;
                    background: transparent;
                    border: none;
                    color: white;
                    font-size: 14px;
                    text-align: left;
                    border-radius: 8px;
                }
                .dropdown-item:active {
                    background: rgba(255,255,255,0.05);
                }
                .dropdown-item.danger {
                    color: #ff6b6b;
                }

                /* Export Modal Styles */
                .modal-content.export-modal {
                    text-align: left;
                    padding: 0;
                    overflow: hidden;
                }
                .modal-header {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    padding: 20px 24px;
                    border-bottom: 1px solid rgba(255,255,255,0.1);
                }
                .close-btn-modal {
                    background: transparent;
                    border: none;
                    color: rgba(255,255,255,0.5);
                    cursor: pointer;
                    display: flex;
                }
                .export-modal p {
                    padding: 0 24px;
                    margin: 16px 0;
                }
                .export-options {
                    display: flex;
                    flex-direction: column;
                    gap: 12px;
                    padding: 0 24px 24px 24px;
                }
                .export-option-btn {
                    display: flex;
                    align-items: center;
                    gap: 16px;
                    background: rgba(255,255,255,0.05);
                    border: 1px solid rgba(255,255,255,0.1);
                    border-radius: 12px;
                    padding: 16px;
                    text-align: left;
                    cursor: pointer;
                    transition: background 0.2s;
                    color: white;
                }
                .export-option-btn:active {
                    background: rgba(255,255,255,0.1);
                }
                .icon-box {
                    width: 48px;
                    height: 48px;
                    background: rgba(108, 92, 231, 0.2);
                    border-radius: 10px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: #6c5ce7;
                }
                .text-box {
                    display: flex;
                    flex-direction: column;
                    gap: 4px;
                }
                .text-box .title {
                    font-weight: 600;
                    font-size: 15px;
                }
                .text-box .desc {
                    color: rgba(255,255,255,0.5);
                    font-size: 12px;
                }
                
                @keyframes fadeIn {
                    from { opacity: 0; transform: translateY(-4px); }
                    to { opacity: 1; transform: translateY(0); }
                }
            `}</style>
        </div>
    );
};
