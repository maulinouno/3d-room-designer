import { useRef, useEffect } from 'react';
import { Settings, X, ChevronRight, Download } from 'lucide-react';

interface MobileLeftSidebarProps {
    isOpen: boolean;
    onClose: () => void;
    onSelect: (sheet: 'furniture' | 'assets' | 'summary' | 'settings' | 'export') => void;
}

export const MobileLeftSidebar = ({ isOpen, onClose, onSelect }: MobileLeftSidebarProps) => {
    const sidebarRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent | TouchEvent) => {
            if (isOpen && sidebarRef.current && !sidebarRef.current.contains(event.target as Node)) {
                onClose();
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
            document.addEventListener('touchstart', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('touchstart', handleClickOutside);
        };
    }, [isOpen, onClose]);

    const handleSelect = (sheet: 'furniture' | 'assets' | 'summary' | 'settings' | 'export') => {
        onSelect(sheet);
        onClose();
    };

    return (
        <>
            <div
                className={`mobile-backdrop ${isOpen ? 'open' : ''}`}
                aria-hidden={!isOpen}
            />

            <div ref={sidebarRef} className={`mobile-sidebar ${isOpen ? 'open' : ''}`}>
                <div className="sidebar-header">
                    <div className="logo-section">
                        <span className="app-name">Menu</span>
                    </div>
                    <button className="close-btn" onClick={onClose}>
                        <X size={20} />
                    </button>
                </div>

                <div className="sidebar-menu">
                    <button className="menu-item" onClick={() => handleSelect('export')}>
                        <span className="icon"><Download size={20} /></span>
                        <span className="label">Export Project</span>
                        <ChevronRight size={16} className="arrow" />
                    </button>
                </div>

                <div className="sidebar-footer">
                    <button className="menu-item" onClick={() => handleSelect('settings')}>
                        <span className="icon"><Settings size={20} /></span>
                        <span className="label">Settings</span>
                    </button>
                </div>
            </div>

            <style>{`
                .mobile-backdrop {
                    position: fixed;
                    inset: 0;
                    background: rgba(0, 0, 0, 0.5);
                    z-index: 90;
                    opacity: 0;
                    pointer-events: none;
                    transition: opacity 0.3s ease;
                    backdrop-filter: blur(2px);
                }
                .mobile-backdrop.open {
                    opacity: 1;
                    pointer-events: auto;
                }

                .mobile-sidebar {
                    position: fixed;
                    top: 0;
                    left: 0;
                    bottom: 0;
                    width: 280px;
                    max-width: 80vw;
                    background: var(--bg-dark, #1a1a2e);
                    z-index: 100;
                    transform: translateX(-100%);
                    transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                    display: flex;
                    flex-direction: column;
                    box-shadow: 4px 0 24px rgba(0,0,0,0.3);
                    border-right: 1px solid rgba(255,255,255,0.1);
                }
                .mobile-sidebar.open {
                    transform: translateX(0);
                }

                .sidebar-header {
                    padding: 20px;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    border-bottom: 1px solid rgba(255,255,255,0.1);
                }

                .logo-section {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    color: white;
                    font-weight: 700;
                    font-size: 16px;
                }
                


                .close-btn {
                    background: none;
                    border: none;
                    color: rgba(255,255,255,0.6);
                    padding: 4px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                .close-btn:active {
                    color: white;
                }

                .sidebar-menu {
                    padding: 16px;
                    flex: 1;
                    overflow-y: auto;
                }

                .sidebar-footer {
                    padding: 16px;
                    border-top: 1px solid rgba(255,255,255,0.1);
                }

                .menu-item {
                    width: 100%;
                    display: flex;
                    align-items: center;
                    gap: 16px;
                    padding: 16px;
                    background: none;
                    border: none;
                    color: rgba(255,255,255,0.8);
                    font-size: 15px;
                    text-align: left;
                    border-radius: 12px;
                    margin-bottom: 4px;
                    transition: all 0.2s;
                }
                .menu-item:active {
                    background: rgba(255,255,255,0.1);
                    color: white;
                    transform: scale(0.98);
                }

                .menu-item .icon {
                    color: var(--primary, #6c5ce7);
                    display: flex;
                }

                .menu-item .arrow {
                    margin-left: auto;
                    color: rgba(255,255,255,0.3);
                }
            `}</style>
        </>
    );
};
