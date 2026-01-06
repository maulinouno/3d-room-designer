import { useState, useMemo } from 'react';
import { Search, ChevronDown, ChevronRight, PenTool, LayoutGrid, Sofa, Lightbulb, Droplet, Settings } from 'lucide-react';
import { useStore } from '../../../store/useStore';
import productsData from '../../../data/products.json';
import assetsData from '../../../data/assets.json';

import DoorIcon from '../../../assets/icons/door.svg';
import WindowIcon from '../../../assets/icons/window.svg';
import FloorIcon from '../../../assets/icons/floor.svg';
import WallIcon from '../../../assets/icons/wall.svg';
import TableIcon from '../../../assets/icons/table.svg';
import BedIcon from '../../../assets/icons/bed.svg';
import CabinetIcon from '../../../assets/icons/cabinet.svg';
import ChairIcon from '../../../assets/icons/chair.svg';

const categoryIcons: Record<string, string> = {
    door: DoorIcon,
    window: WindowIcon,
    floor: FloorIcon,
    wall: WallIcon,
    table: TableIcon,
    bed: BedIcon,
    cabinet: CabinetIcon,
    chair: ChairIcon
};

// Unified Item Type


const allCategories = [
    ...assetsData.map(c => ({ ...c, type: 'asset' })),
    ...productsData.map(c => ({ ...c, type: 'product' }))
];

export const LeftSidebar = () => {
    const [activeTab, setActiveTab] = useState<'furniture' | 'assets' | 'design' | 'materials'>('furniture');
    const [isDrawerOpen, setIsDrawerOpen] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [expandedCategories, setExpandedCategories] = useState<string[]>(allCategories.map(c => c.id));

    const setDraggedItem = useStore(state => state.setDraggedItem);
    const setIsDragging = useStore(state => state.setIsDragging);
    const updateFloor = useStore(state => state.updateFloor);
    const updateWall = useStore(state => state.updateWall);

    const toggleCategory = (id: string) => {
        setExpandedCategories(prev =>
            prev.includes(id)
                ? prev.filter(catId => catId !== id)
                : [...prev, id]
        );
    };

    const handleTabClick = (tab: 'furniture' | 'assets' | 'design' | 'materials') => {
        if (activeTab === tab) {
            setIsDrawerOpen(!isDrawerOpen);
        } else {
            setActiveTab(tab);
            setIsDrawerOpen(true);
        }
    };

    const activeCategories = useMemo(() => {
        let categories = allCategories;

        if (activeTab === 'furniture') {
            categories = productsData.map(c => ({ ...c, type: 'product' }));
        } else if (activeTab === 'assets') {
            categories = assetsData.map(c => ({ ...c, type: 'asset' }));
        } else {
            return [];
        }

        if (!searchQuery) return categories;
        const lowerQuery = searchQuery.toLowerCase();

        return categories.map(cat => ({
            ...cat,
            items: cat.items.filter((item: any) =>
                item.name.toLowerCase().includes(lowerQuery) ||
                cat.label.toLowerCase().includes(lowerQuery)
            )
        })).filter(cat => cat.items.length > 0);
    }, [activeTab, searchQuery]);

    // Drag Logic
    const handleDragStart = (e: React.PointerEvent, item: any, categoryId: string, isAsset: boolean) => {
        if (categoryId === 'floor') return;

        e.preventDefault();
        e.currentTarget.releasePointerCapture(e.pointerId);
        setIsDragging(true);

        if (isAsset) {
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
            });
        } else {
            const getDimensions = (dimStr: string): [number, number, number] => {
                const parts = dimStr?.match(/(\d+)/g);
                if (!parts) return [1, 1, 1];
                const nums = parts.map(p => parseInt(p) / 100);
                if (nums.length === 3) return [nums[0], nums[2], nums[1]];
                if (nums.length === 2) return [nums[0], 0.5, nums[1]];
                return [1, 1, 1];
            };

            const size = getDimensions(item.dimensions);

            setDraggedItem({
                name: item.name,
                productId: item.id,
                path: item.glb,
                size: size,
                rotation: [0, 0, 0],
                scale: [1, 1, 1],
                type: item.category,
                color: '#ffffff'
            });
        }
    };

    const handleClick = (item: any, categoryId: string) => {
        if (categoryId === 'floor') {
            updateFloor({ modelUrl: item.path, type: 'tile' });
        }
        if (categoryId === 'wall') {
            updateWall({ type: 'model', modelUrl: item.path, scale: 1 });
        }
    };

    const formatPrice = (price?: number) => {
        if (!price) return null;
        return 'Rp' + new Intl.NumberFormat('id-ID').format(price);
    };

    const NavRailItem = ({ icon: Icon, label, isActive, onClick }: any) => (
        <button
            className={`nav-rail-item ${isActive ? 'active' : ''}`}
            onClick={onClick}
            title={label}
        >
            <div className="icon-wrapper">
                <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
            </div>
        </button>
    );

    return (
        <div className="left-sidebar-container">
            <div className="sidebar-rail">
                <div className="rail-group top">
                    <NavRailItem
                        id="design"
                        icon={PenTool}
                        label="Design"
                        isActive={activeTab === 'design' && isDrawerOpen}
                        onClick={() => handleTabClick('design')}
                    />
                    <NavRailItem
                        id="assets"
                        icon={LayoutGrid}
                        label="Asset Catalog"
                        isActive={activeTab === 'assets' && isDrawerOpen}
                        onClick={() => handleTabClick('assets')}
                    />
                    <NavRailItem
                        id="furniture"
                        icon={Sofa}
                        label="Furniture Catalog"
                        isActive={activeTab === 'furniture' && isDrawerOpen}
                        onClick={() => handleTabClick('furniture')}
                    />
                    <NavRailItem
                        id="decor"
                        icon={Lightbulb}
                        label="Decor"
                        isActive={false}
                        onClick={() => { }}
                    />
                    <NavRailItem
                        id="materials"
                        icon={Droplet}
                        label="Materials"
                        isActive={activeTab === 'materials' && isDrawerOpen}
                        onClick={() => handleTabClick('materials')}
                    />
                </div>

                <div className="rail-group bottom">
                    <NavRailItem
                        id="settings"
                        icon={Settings}
                        label="Settings"
                        isActive={false}
                        onClick={() => { }}
                    />
                </div>
            </div>

            <div className={`sidebar-drawer ${isDrawerOpen ? 'visible' : ''}`}>
                <div className="sidebar-header">
                    <h2>
                        {activeTab === 'furniture' && 'Furniture Catalog'}
                        {activeTab === 'assets' && 'Asset Catalog'}
                        {activeTab === 'design' && 'Design Tools'}
                        {activeTab === 'materials' && 'Materials'}
                    </h2>
                    <div className="search-bar">
                        <Search size={16} className="search-icon" />
                        <input
                            type="text"
                            placeholder="Search items..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                </div>

                <div className="sidebar-content">
                    {activeCategories.length === 0 && (
                        <div className="empty-state">
                            <p>No items found for this category.</p>
                        </div>
                    )}

                    {activeCategories.map((category: any) => (
                        <div key={category.id} className="category-section">
                            <div
                                className="category-header"
                                onClick={() => toggleCategory(category.id)}
                            >
                                {expandedCategories.includes(category.id)
                                    ? <ChevronDown size={14} style={{ marginRight: 8 }} />
                                    : <ChevronRight size={14} style={{ marginRight: 8 }} />
                                }
                                {categoryIcons[category.id] && (
                                    <img src={categoryIcons[category.id]} alt="" style={{ width: 16, height: 16, marginRight: 8, filter: 'invert(1) opacity(0.7)' }} />
                                )}
                                <span className="cat-title">{category.label.toUpperCase()}</span>
                            </div>

                            {expandedCategories.includes(category.id) && (
                                <div className="category-grid">
                                    {category.items.map((item: any) => (
                                        <div
                                            key={item.id}
                                            className="catalog-item"
                                            onPointerDown={(e) => handleDragStart(e, item, category.id, category.type === 'asset')}
                                            onClick={() => handleClick(item, category.id)}
                                        >
                                            <div className="item-preview">
                                                <img src={item.image} alt={item.name} draggable={false} />
                                            </div>
                                            <div className="item-info">
                                                <span className="item-name">{item.name}</span>
                                                {item.price && <span className="item-price">{formatPrice(item.price)}</span>}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>

            <style>{`
                .left-sidebar-container {
                    display: flex;
                    height: calc(100vh - var(--header-height));
                    z-index: 40;
                    pointer-events: auto; /* Enable interaction */
                }

                /* RAIL */
                .sidebar-rail {
                    width: 60px;
                    background: var(--bg-panel); /* Lighter than dark drawer to distinguish */
                    border-right: 1px solid var(--border-color);
                    display: flex;
                    flex-direction: column;
                    justify-content: space-between; /* Top vs Bottom icons */
                    padding: 16px 0;
                    box-sizing: border-box;
                    flex-shrink: 0;
                }

                .rail-group {
                    display: flex;
                    flex-direction: column;
                    gap: 12px;
                    align-items: center;
                }

                .nav-rail-item {
                    width: 44px;
                    height: 44px;
                    border-radius: 12px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: var(--text-secondary);
                    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
                    position: relative;
                }
                .nav-rail-item:hover {
                    color: var(--text-primary);
                    background: var(--bg-hover);
                }
                .nav-rail-item.active {
                    background: var(--primary); /* Active Purple */
                    color: white;
                    box-shadow: 0 4px 12px rgba(108, 93, 211, 0.3);
                }
                .nav-rail-item.active::after {
                    content: '';
                    position: absolute;
                    right: -10px; /* Connect to drawer */
                    top: 50%;
                    transform: translateY(-50%);
                    border-width: 6px;
                    border-style: solid;
                    border-color: transparent transparent transparent var(--primary); /* Triangle pointing right? Or left? */
                    display: none; /* Maybe cleaner without triangle */
                }

                /* DRAWER */
                .sidebar-drawer {
                    width: 0;
                    overflow: hidden;
                    background: var(--bg-dark);
                    display: flex;
                    flex-direction: column;
                    box-sizing: border-box;
                    transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.2s;
                    opacity: 0;
                    border-right: 0;
                }
                .sidebar-drawer.visible {
                    width: 280px;
                    opacity: 1;
                    border-right: 1px solid var(--border-color);
                }


                .sidebar-header {
                    padding: 20px 16px;
                    border-bottom: 1px solid var(--border-color);
                    display: flex;
                    flex-direction: column;
                    gap: 16px;
                }
                .sidebar-header h2 {
                    margin: 0;
                    font-size: 20px;
                    font-weight: 700;
                    color: var(--text-primary);
                    letter-spacing: -0.02em;
                }

                .search-bar {
                    position: relative;
                }
                .search-icon {
                    position: absolute;
                    left: 10px;
                    top: 50%;
                    transform: translateY(-50%);
                    color: var(--text-secondary);
                }
                .search-bar input {
                    width: 100%;
                    padding-left: 36px;
                    box-sizing: border-box;
                    background: var(--bg-panel);
                    border: 1px solid var(--border-color);
                }

                .sidebar-content {
                    flex: 1;
                    overflow-y: auto;
                    padding: 16px;
                }
                
                .empty-state {
                    padding: 20px;
                    color: var(--text-secondary);
                    font-size: 14px;
                    text-align: center;
                }

                /* Keep Catalog Item Styles */
                .category-section { margin-bottom: 24px; }
                .category-header {
                    display: flex;
                    align-items: center;
                    cursor: pointer;
                    margin-bottom: 12px;
                    color: var(--text-secondary);
                    font-size: 12px;
                    font-weight: 700;
                    letter-spacing: 0.5px;
                }
                .category-header:hover { color: var(--text-primary); }
                .category-grid {
                    display: grid;
                    grid-template-columns: repeat(2, 1fr);
                    gap: 12px;
                }
                .catalog-item {
                    background: var(--bg-panel);
                    border-radius: 8px;
                    padding: 12px;
                    cursor: grab;
                    transition: all 0.2s;
                    border: 1px solid transparent;
                    height: 150px; /* Reduced height */
                    display: flex;
                    flex-direction: column;
                    box-sizing: border-box;
                    width: 100%; /* Ensure full width of grid cell */
                    min-width: 0; /* Prevent grid blowout from content */
                }
                .catalog-item:hover {
                    background: var(--bg-hover);
                    border-color: var(--border-color);
                }
                .catalog-item:active { cursor: grabbing; }
                .item-preview {
                    height: 80px; /* Reduced image height */
                    width: 100%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin-bottom: 8px;
                    background: rgba(255,255,255,0.05);
                    border-radius: 6px;
                    overflow: hidden;
                    padding: 8px;
                    box-sizing: border-box;
                }
                .item-preview img {
                    width: 100%;
                    height: 100%;
                    object-fit: contain;
                }
                .item-info {
                    display: flex;
                    flex-direction: column;
                    gap: 4px;
                    margin-top: auto; /* Push to bottom */
                }
                .item-name {
                    font-size: 11px;
                    font-weight: 500;
                    color: var(--text-primary);
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }
                .item-price {
                    font-size: 11px;
                    font-weight: 600;
                    color: var(--accent-blue);
                }
            `}</style>
        </div>
    );
};
