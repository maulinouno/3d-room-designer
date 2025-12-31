import { useState } from 'react';
import './css/AssetsCatalog.css';
import assets from '../../data/assets.json';
import { useStore } from '../../store/useStore';

type AssetCategory = keyof typeof assets;

export const AssetsCatalog = () => {
    const [activeCategory, setActiveCategory] = useState<AssetCategory | null>(null);
    const addFurniture = useStore(state => state.addFurniture);
    const updateFloor = useStore(state => state.updateFloor);
    const roomSize = useStore(state => state.roomSize);

    const handleItemClick = (category: AssetCategory, item: any) => {
        if (category === 'floors') {
            updateFloor({
                modelUrl: item.path,
                type: 'tile'
            });
        } else if (category === 'walls') {
            console.log('Wall texture update not yet implemented', item);
        } else {
            const roomDepth = roomSize.depth;
            const wallZ = -roomDepth / 2;

            let position: [number, number, number] = [0, 1, wallZ];
            if (category === 'windows') position = [0, 1.5, wallZ];

            addFurniture({
                name: item.name,
                path: item.path,
                position: position,
                rotation: [0, 0, 0],
                scale: [1, 1, 1],
                attachedToWall: null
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
                                onClick={() => handleItemClick(activeCategory, item)}
                            >
                                <div className="asset-image">
                                    <img src={item.image} alt={item.name} />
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
