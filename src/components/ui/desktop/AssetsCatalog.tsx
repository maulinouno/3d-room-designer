import { useState } from 'react';
import '../css/AssetsCatalog.css';
import assets from '../../../data/assets.json';
import { useStore } from '../../../store/useStore';
import DoorIcon from '../../../assets/icons/door.svg';
import WindowIcon from '../../../assets/icons/window.svg';
import FloorIcon from '../../../assets/icons/floor.svg';
import WallIcon from '../../../assets/icons/wall.svg';


const categoryIcons: Record<string, string> = {
    door: DoorIcon,
    window: WindowIcon,
    floor: FloorIcon,
    wall: WallIcon
};

export const AssetsCatalog = () => {
    const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);
    const setDraggedItem = useStore(state => state.setDraggedItem);
    const setIsDragging = useStore(state => state.setIsDragging);
    const updateFloor = useStore(state => state.updateFloor);
    const updateWall = useStore(state => state.updateWall);

    const activeCategory = assets.find((cat: any) => cat.id === activeCategoryId);

    const handleDragStart = (e: React.PointerEvent, categoryId: string, item: any) => {
        if (categoryId === 'floor' || categoryId === 'wall') {
            return;
        }

        e.preventDefault();
        e.currentTarget.releasePointerCapture(e.pointerId);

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
        } else {
            size = [1, 1, 1];
        }

        setIsDragging(true);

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

    const handleItemClick = (categoryId: string, item: any) => {
        if (categoryId === 'floor') {
            updateFloor({
                modelUrl: item.path,
                type: 'tile'
            });
        }
        if (categoryId === 'wall') {
            updateWall({
                type: 'texture',
                textureUrl: item.image,
                scale: 1
            });
        }
    };

    return (
        <>
            <div className="assets-catalog">
                {assets.map((cat: any) => (
                    <div
                        key={cat.id}
                        className={`assets-catalog-item ${activeCategoryId === cat.id ? 'active' : ''}`}
                        onClick={() => setActiveCategoryId(activeCategoryId === cat.id ? null : cat.id)}
                        title={cat.label}
                    >
                        <span style={{ fontSize: '1.5rem', display: 'flex', justifyContent: 'center' }}>
                            <img src={categoryIcons[cat.id]} alt={cat.label} style={{ width: '28px', height: '28px' }} />
                        </span>
                        <span className="label">{cat.label}</span>
                    </div>
                ))}
            </div>

            {activeCategory && (
                <div className="assets-panel">
                    <div className="assets-panel-header">
                        <h3>{activeCategory.label}</h3>
                        <button className="close-btn" onClick={() => setActiveCategoryId(null)}>×</button>
                    </div>
                    <div className="assets-grid">
                        {activeCategory.items.map((item: any) => (
                            <div
                                key={item.id}
                                className="asset-card"
                                onPointerDown={(e) => handleDragStart(e, activeCategory.id, item)}
                                onClick={() => handleItemClick(activeCategory.id, item)}
                                style={{ cursor: activeCategory.id === 'floors' ? 'pointer' : 'grab' }}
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
