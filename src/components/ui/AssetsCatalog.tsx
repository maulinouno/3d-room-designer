import { useState } from 'react';
import './css/AssetsCatalog.css';
import assets from '../../data/assets.json';
import { useStore } from '../../store/useStore';

type AssetCategory = keyof typeof assets;

export const AssetsCatalog = () => {
    const [activeCategory, setActiveCategory] = useState<AssetCategory | null>(null);
    const setDraggedItem = useStore(state => state.setDraggedItem);
    const updateFloor = useStore(state => state.updateFloor);

    const handleDragStart = (e: React.PointerEvent, category: AssetCategory, item: any) => {
        if (category === 'floors') {
            return;
        }

        e.preventDefault();
        e.currentTarget.releasePointerCapture(e.pointerId);

        let size: [number, number, number] = [1, 1, 1];
        const id = item.id.toLowerCase();

        if (category === 'windows') {
            size = [1.0, 1.2, 0.2];
            if (id.includes('horizontal') || id.includes('sliding') || id.includes('split') || id.includes('double')) {
                size = [2.0, 1.2, 0.2];
            }
        } else if (category === 'doors') {
            size = [0.9, 2.2, 0.2];
            if (id.includes('double') || id.includes('sliding')) {
                size = [1.8, 2.2, 0.2];
            }
        } else {
            size = [1, 1, 1];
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
    };

    const handleItemClick = (category: AssetCategory, item: any) => {
        if (category === 'floors') {
            updateFloor({
                modelUrl: item.path,
                type: 'tile'
            });
        }
    };

    const categories: { key: AssetCategory; label: string; icon: string }[] = [
        { key: 'doors', label: 'Doors', icon: '🚪' },
        { key: 'windows', label: 'Windows', icon: '🪟' },
        { key: 'floors', label: 'Floors', icon: '⬜' },
        { key: 'walls', label: 'Walls', icon: '🧱' },
    ];

    return (
        <>
            <div className="assets-catalog">
                {categories.map((cat) => (
                    <div
                        key={cat.key}
                        className={`assets-catalog-item ${activeCategory === cat.key ? 'active' : ''}`}
                        onClick={() => setActiveCategory(activeCategory === cat.key ? null : cat.key)}
                        title={cat.label}
                    >
                        <span style={{ fontSize: '1.5rem' }}>{cat.icon}</span>
                        <span className="label">{cat.label}</span>
                    </div>
                ))}
            </div>

            {activeCategory && (
                <div className="assets-panel">
                    <div className="assets-panel-header">
                        <h3>{activeCategory.charAt(0).toUpperCase() + activeCategory.slice(1)}</h3>
                        <button className="close-btn" onClick={() => setActiveCategory(null)}>×</button>
                    </div>
                    <div className="assets-grid">
                        {assets[activeCategory].map((item: any) => (
                            <div
                                key={item.id}
                                className="asset-card"
                                onPointerDown={(e) => handleDragStart(e, activeCategory, item)}
                                onClick={() => handleItemClick(activeCategory, item)}
                                style={{ cursor: activeCategory === 'floors' ? 'pointer' : 'grab' }}
                            >
                                <div className="asset-image">
                                    <img src={item.image} alt={item.name} draggable={false} />
                                </div>
                                <div className="asset-name">{item.name}</div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </>
    );
};
