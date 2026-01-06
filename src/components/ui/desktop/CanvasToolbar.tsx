import { RotateCcw, AlertTriangle } from 'lucide-react';
import { useStore } from '../../../store/useStore';
import { useState } from 'react';

export const CanvasToolbar = () => {
    const viewMode = useStore(state => state.viewMode);
    const toggleViewMode = useStore(state => state.toggleViewMode);
    const corners = useStore(state => state.corners);
    const furniture = useStore(state => state.furniture);
    const resetRoom = useStore(state => state.resetRoom);
    const [showResetConfirm, setShowResetConfirm] = useState(false);

    const roomArea = Math.abs(corners.reduce((acc, point, i) => {
        const nextPoint = corners[(i + 1) % corners.length];
        return acc + (point.x * nextPoint.z - nextPoint.x * point.z);
    }, 0) / 2);

    const handleResetClick = () => {
        setShowResetConfirm(true);
    };

    const confirmReset = () => {
        resetRoom();
        setShowResetConfirm(false);
    };

    return (
        <div className="canvas-overlays">
            <div className="view-controls">
                <button
                    className={`control-btn ${viewMode === '2D' ? 'active' : ''}`}
                    onClick={() => viewMode !== '2D' && toggleViewMode()}
                >
                    2D
                </button>
                <button
                    className={`control-btn ${viewMode === '3D' ? 'active' : ''}`}
                    onClick={() => viewMode !== '3D' && toggleViewMode()}
                >
                    3D
                </button>
            </div>

            <div className="footer-bar">
                <div className="footer-group left">
                    <span className="footer-info">
                        Room Area: <strong>{roomArea.toFixed(2)} m²</strong>
                    </span>
                    <div className="divider" />
                    <span className="footer-info">
                        {furniture.filter(item => {
                            const id = (item.productId || '').toLowerCase();
                            const name = (item.name || '').toLowerCase();
                            if (id.startsWith('door') || id.startsWith('window') || id.startsWith('wall') || id.startsWith('floor')) return false;
                            if (name.includes('door') || name.includes('window')) return false;
                            return true;
                        }).length} items placed
                    </span>
                </div>

                <div className="footer-group right">
                    <div className="divider" />
                    <button
                        className="footer-btn danger"
                        onClick={handleResetClick}
                    >
                        <RotateCcw size={16} />
                        <span>Reset All</span>
                    </button>
                </div>
            </div>

            {showResetConfirm && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div className="modal-header">
                            <AlertTriangle size={24} className="warning-icon" />
                            <h3>Reset Room?</h3>
                        </div>
                        <p>This will remove all placed furniture. This action cannot be undone.</p>
                        <div className="modal-actions">
                            <button className="cancel-btn" onClick={() => setShowResetConfirm(false)}>
                                Cancel
                            </button>
                            <button className="confirm-btn" onClick={confirmReset}>
                                Yes, Reset All
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <style>{`
                .canvas-overlays {
                    position: absolute;
                    inset: 0;
                    pointer-events: none;
                    z-index: 10;
                    display: flex;
                    flex-direction: column;
                    justify-content: space-between;
                }

                .view-controls {
                    position: absolute;
                    top: 20px;
                    left: 20px;
                    display: flex;
                    background: var(--bg-panel);
                    padding: 4px;
                    border-radius: 8px;
                    pointer-events: auto;
                    border: 1px solid var(--border-color);
                }

                .control-btn {
                    padding: 6px 16px;
                    border-radius: 6px;
                    font-weight: 600;
                    font-size: 14px;
                    color: var(--text-secondary);
                }
                .control-btn.active {
                    background: var(--primary);
                    color: white;
                }
                .control-btn:hover:not(.active) {
                    background: var(--bg-hover);
                }

                /* Footer Styles */
                .footer-bar {
                    margin-top: auto;
                    width: 100%;
                    height: 48px;
                    background: var(--bg-dark);
                    border-top: 1px solid var(--border-color);
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    padding: 0 20px;
                    pointer-events: auto;
                    box-sizing: border-box;
                }

                .footer-group {
                    display: flex;
                    align-items: center;
                    gap: 16px;
                }

                .footer-btn {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    color: var(--text-secondary);
                    font-size: 13px;
                    font-weight: 500;
                    padding: 6px 12px;
                    border-radius: 6px;
                    transition: all 0.2s;
                }
                .footer-btn:hover {
                    background: var(--bg-hover);
                    color: var(--text-primary);
                }
                .footer-btn.danger {
                    color: #ff4d4f;
                }
                .footer-btn.danger:hover {
                    background: rgba(255, 77, 79, 0.1);
                }

                .footer-info {
                    font-size: 13px;
                    color: var(--text-secondary);
                    display: flex;
                    align-items: center;
                    gap: 6px;
                }
                .footer-info strong {
                    color: var(--text-primary);
                    font-weight: 600;
                }

                .divider {
                    width: 1px;
                    height: 20px;
                    background: var(--border-color);
                }

                .footer-btn.disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
                    pointer-events: none;
                }

                /* Modal Styles */
                .modal-overlay {
                    position: fixed;
                    inset: 0;
                    background: rgba(0, 0, 0, 0.7);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    pointer-events: auto;
                    z-index: 100;
                    backdrop-filter: blur(4px);
                }

                .modal-content {
                    background: var(--bg-panel);
                    border: 1px solid var(--border-color);
                    border-radius: 12px;
                    padding: 24px;
                    width: 320px;
                    box-shadow: 0 20px 50px rgba(0,0,0,0.5);
                    animation: modalPop 0.2s cubic-bezier(0.34, 1.56, 0.64, 1);
                }

                @keyframes modalPop {
                    from { opacity: 0; transform: scale(0.95); }
                    to { opacity: 1; transform: scale(1); }
                }

                .modal-header {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    margin-bottom: 12px;
                }
                .warning-icon {
                    color: var(--accent-red);
                }
                .modal-header h3 {
                    margin: 0;
                    color: var(--text-primary);
                    font-size: 18px;
                }

                .modal-content p {
                    color: var(--text-secondary);
                    font-size: 14px;
                    margin: 0 0 24px 0;
                    line-height: 1.5;
                }

                .modal-actions {
                    display: flex;
                    gap: 12px;
                    justify-content: flex-end;
                }

                .cancel-btn, .confirm-btn {
                    padding: 10px 16px;
                    border-radius: 8px;
                    font-size: 14px;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.2s;
                }

                .cancel-btn {
                    background: transparent;
                    color: var(--text-primary);
                    border: 1px solid var(--border-color);
                }
                .cancel-btn:hover {
                    background: var(--bg-hover);
                }

                .confirm-btn {
                    background: var(--accent-red);
                    color: white;
                    border: none;
                }
                .confirm-btn:hover {
                    background: #ff3333;
                }
            `}</style>
        </div>
    );
};
