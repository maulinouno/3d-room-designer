import { LayoutGrid, Armchair } from 'lucide-react';

interface MobileFooterProps {
    onOpenAssets: () => void;
    onOpenFurniture: () => void;
    roomArea: number;
}

export const MobileFooter = ({ onOpenAssets, onOpenFurniture, roomArea }: MobileFooterProps) => {

    return (
        <div className="mobile-footer">
            <div className="left-controls">
                <button className="footer-action-btn" onClick={onOpenAssets}>
                    <LayoutGrid size={20} />
                    <span>Assets</span>
                </button>
                <button className="footer-action-btn" onClick={onOpenFurniture}>
                    <Armchair size={20} />
                    <span>Furniture</span>
                </button>
            </div>

            <div className="right-controls">
                <div className="area-display">
                    <span className="label">Area</span>
                    <span className="value">{roomArea.toFixed(1)} m²</span>
                </div>
            </div>

            <style>{`
                .mobile-footer {
                    position: absolute;
                    bottom: 0;
                    left: 0;
                    width: 100%;
                    height: 70px;
                    background: var(--bg-dark, #1a1a2e);
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    padding: 0 16px;
                    box-sizing: border-box;
                    z-index: 40;
                    pointer-events: auto;
                    border-top: 1px solid rgba(255,255,255,0.1);
                }

                .left-controls {
                    display: flex;
                    gap: 16px;
                }

                .footer-action-btn {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    background: transparent;
                    border: none;
                    color: rgba(255,255,255,0.6);
                    font-size: 11px;
                    gap: 4px;
                    cursor: pointer;
                    width: 48px;
                }
                .footer-action-btn:active {
                    color: white;
                }

                .right-controls {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                }

                .icon-badge-wrapper {
                    position: relative;
                }
                .badge-dot {
                    position: absolute;
                    top: -2px;
                    right: -2px;
                    width: 8px;
                    height: 8px;
                    background: var(--primary, #6c5ce7);
                    border-radius: 50%;
                    border: 1px solid var(--bg-dark, #1a1a2e);
                }

                .divider {
                    width: 1px;
                    height: 24px;
                    background: rgba(255,255,255,0.1);
                }

                .area-display {
                    background: rgba(255,255,255,0.05);
                    border-radius: 8px;
                    padding: 4px 12px;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    height: 48px;
                    border: 1px solid rgba(255,255,255,0.1);
                    min-width: 60px;
                }
                .area-display .label {
                    font-size: 10px;
                    color: rgba(255,255,255,0.4);
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                }
                .area-display .value {
                    font-size: 13px;
                    color: white;
                    font-weight: 700;
                }
            `}</style>
        </div>
    );
};
