import { useState } from 'react';
import assets from '../../../data/assets.json';
import { useStore } from '../../../store/useStore';
import { X, Search, DoorOpen, Component, Layers, Box, ArrowLeft } from 'lucide-react';

const AssetIcon = ({ type }: { type: string }) => {
    switch (type.toLowerCase()) {
        case 'door': return <DoorOpen size={40} color="rgba(255,255,255,0.4)" />;
        case 'window': return <Component size={40} color="rgba(255,255,255,0.4)" />;
        case 'floor': return <Layers size={40} color="rgba(255,255,255,0.4)" />;
        case 'wall': return <Box size={40} color="rgba(255,255,255,0.4)" />;
        default: return <Box size={40} color="rgba(255,255,255,0.4)" />;
    }
};

interface MobileAssetsSheetProps {
    isOpen: boolean;
    onClose: () => void;
}

export const MobileAssetsSheet = ({ isOpen, onClose }: MobileAssetsSheetProps) => {
    const [activeCategory, setActiveCategory] = useState<any | null>(null);
    const [searchQuery, setSearchQuery] = useState('');

    const setDraggedItem = useStore(state => state.setDraggedItem);
    const setIsDragging = useStore(state => state.setIsDragging);
    const updateFloor = useStore(state => state.updateFloor);
    const updateWall = useStore(state => state.updateWall);

    const handleItemClick = (categoryId: string, item: any) => {
        if (categoryId === 'floor') {
            updateFloor({
                modelUrl: item.path,
                type: 'tile'
            });
            onClose();
            return;
        }

        if (categoryId === 'wall') {
            updateWall({
                type: 'model',
                modelUrl: item.path,
                scale: 1
            });
            onClose();
            return;
        }

        let size: [number, number, number] = [1, 1, 1];
        const id = item.id.toLowerCase();

        if (categoryId === 'window') {
            size = [1.0, 1.2, 0.2];
            if (id.includes('horizontal') || id.includes('sliding') || id.includes('split') || id.includes('double')) {
                size = [2.0, 1.2, 0.2];
            }
        } else if (categoryId === 'door') {
            size = [0.9, 2.2, 0.2];
            if (id.includes('double') || id.includes('sliding')) {
                size = [1.8, 2.2, 0.2];
            }
        }

        setDraggedItem({
            name: item.name,
            path: item.path,
            type: item.type,
            size: size,
            rotation: [0, 0, 0],
            scale: [1, 1, 1],
            attachedToWall: null,
            color: '#ffffff',
        });

        setIsDragging(true);
        onClose();
    };

    if (!isOpen) return null;

    const displayItems = activeCategory
        ? activeCategory.items.filter((item: any) => item.name.toLowerCase().includes(searchQuery.toLowerCase()))
        : [];

    const categories = assets.filter(c => c.label.toLowerCase().includes(searchQuery.toLowerCase()));

    return (
        <div className="sheet-container">
            <div className="sheet-header">
                <div className="header-left">
                    {activeCategory && (
                        <button className="back-btn" onClick={() => setActiveCategory(null)}>
                            <ArrowLeft size={20} />
                        </button>
                    )}
                    <h3>{activeCategory ? activeCategory.label : 'Asset Catalog'}</h3>
                </div>
                <button className="close-btn" onClick={onClose}>
                    <X size={20} />
                </button>
            </div>

            <div className="search-bar-container">
                <div className="search-input-wrapper">
                    <Search size={18} className="search-icon" />
                    <input
                        type="text"
                        placeholder="Search assets..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
            </div>

            <div className="sheet-content">
                {!activeCategory ? (
                    <>
                        <div className="section-title">CATEGORIES</div>
                        <div className="categories-grid">
                            {categories.map((cat: any) => (
                                <button
                                    key={cat.id}
                                    className="category-card"
                                    onClick={() => setActiveCategory(cat)}
                                >
                                    <div className="category-icon">
                                        <AssetIcon type={cat.id} />
                                    </div>
                                    <span className="cat-label">{cat.label}</span>
                                </button>
                            ))}
                        </div>
                    </>
                ) : (
                    <>
                        <div className="section-title">{activeCategory.label.toUpperCase()}</div>
                        <div className="products-grid">
                            {displayItems.map((item: any) => (
                                <div
                                    key={item.id}
                                    className="product-card"
                                    onClick={() => handleItemClick(activeCategory.id, item)}
                                    onPointerDown={() => {
                                        if (activeCategory.id !== 'floor' && activeCategory.id !== 'wall') {
                                            handleItemClick(activeCategory.id, item);
                                        }
                                    }}
                                >
                                    <div className="product-img-placeholder">
                                        {item.image ? (
                                            <img src={item.image} alt={item.name} />
                                        ) : (
                                            <AssetIcon type={activeCategory.id} />
                                        )}
                                    </div>
                                    <div className="product-info">
                                        <span className="name">{item.name}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </div>

            <style>{`
                .sheet-container {
                    position: absolute;
                    bottom: 0;
                    left: 0;
                    width: 100%;
                    height: 70vh;
                    background: #151620;
                    border-top-left-radius: 20px;
                    border-top-right-radius: 20px;
                    box-shadow: 0 -4px 24px rgba(0,0,0,0.5);
                    display: flex;
                    flex-direction: column;
                    pointer-events: auto;
                    z-index: 50;
                    animation: slideUp 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                }

                @keyframes slideUp {
                    from { transform: translateY(100%); }
                    to { transform: translateY(0); }
                }

                .sheet-header {
                    padding: 20px 20px 10px 20px;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    color: white;
                }
                .header-left {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                }
                .sheet-header h3 {
                    margin: 0;
                    font-size: 18px;
                    font-weight: 700;
                    letter-spacing: 0.5px;
                }

                .back-btn, .close-btn {
                    background: transparent;
                    border: none;
                    color: rgba(255,255,255,0.7);
                    padding: 4px;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .search-bar-container {
                    padding: 10px 20px 20px 20px;
                }
                .search-input-wrapper {
                    background: rgba(255,255,255,0.08);
                    border-radius: 12px;
                    display: flex;
                    align-items: center;
                    padding: 12px 16px;
                    gap: 12px;
                    border: 1px solid rgba(255,255,255,0.05);
                }
                .search-icon {
                    color: rgba(255,255,255,0.4);
                }
                .search-input-wrapper input {
                    background: transparent;
                    border: none;
                    color: white;
                    font-size: 14px;
                    width: 100%;
                    outline: none;
                    font-family: inherit;
                }
                .search-input-wrapper input::placeholder {
                    color: rgba(255,255,255,0.4);
                }

                .sheet-content {
                    flex: 1;
                    overflow-y: auto;
                    padding: 0 20px 20px 20px;
                }
                /* Hide scrollbar */
                .sheet-content::-webkit-scrollbar { display: none; }
                .sheet-content { -ms-overflow-style: none; scrollbar-width: none; }

                .section-title {
                    color: rgba(255,255,255,0.5);
                    font-size: 12px;
                    font-weight: 700;
                    letter-spacing: 1px;
                    margin-bottom: 16px;
                    text-transform: uppercase;
                }

                .categories-grid {
                    display: grid;
                    grid-template-columns: repeat(2, 1fr);
                    gap: 16px;
                    padding-bottom: 20px;
                }
                .category-card {
                    background: #252636;
                    border-radius: 16px;
                    padding: 20px;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    gap: 12px;
                    border: 1px solid transparent;
                    cursor: pointer;
                    height: 120px;
                }
                .category-card:active {
                    transform: scale(0.98);
                    border-color: rgba(255,255,255,0.1);
                    background: #303144;
                }
                 .category-icon {
                    width: 48px;
                    height: 48px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    opacity: 0.8;
                }
                .cat-label {
                    color: white;
                    font-size: 14px;
                    font-weight: 600;
                }

                .products-grid {
                    display: grid;
                    grid-template-columns: repeat(2, 1fr);
                    gap: 16px;
                    padding-bottom: 20px;
                }

                .product-card {
                    background: #252636;
                    border-radius: 16px;
                    padding: 16px;
                    display: flex;
                    flex-direction: column;
                    gap: 12px;
                    transition: transform 0.1s;
                    border: 1px solid transparent;
                }
                .product-card:active {
                    transform: scale(0.98);
                    border-color: rgba(255,255,255,0.1);
                }

                .product-img-placeholder {
                    width: 100%;
                    aspect-ratio: 1.2;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: rgba(255,255,255,0.03);
                    border-radius: 12px;
                    margin-bottom: 4px;
                }
                .product-img-placeholder img {
                    width: 80%;
                    height: 80%;
                    object-fit: contain;
                }

                .product-info {
                    display: flex;
                    flex-direction: column;
                    gap: 4px;
                }
                .product-info .name {
                    color: white;
                    font-size: 14px;
                    font-weight: 500;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }
            `}</style>
        </div>
    );
};
