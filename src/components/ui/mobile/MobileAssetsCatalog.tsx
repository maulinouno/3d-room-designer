import { useState } from 'react';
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

export const MobileAssetsCatalog = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);
    const setDraggedItem = useStore(state => state.setDraggedItem);
    const setIsDragging = useStore(state => state.setIsDragging);
    const updateFloor = useStore(state => state.updateFloor);
    const updateWall = useStore(state => state.updateWall);
    const activeDockCategory = useStore(state => state.activeDockCategory);


    const activeCategory = assets.find((cat: any) => cat.id === activeCategoryId);

    const handleItemClick = (categoryId: string, item: any) => {
        if (categoryId === 'floor') {
            updateFloor({
                modelUrl: item.path,
                type: 'tile'
            });
            setIsOpen(false);
            return;
        }

        if (categoryId === 'wall') {
            updateWall({
                type: 'model',
                modelUrl: item.path,
                scale: 1
            });
            setIsOpen(false);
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
        });

        setIsDragging(true);

        setIsOpen(false);
    };

    return (
        <>
            { }
            <button
                onClick={() => { setIsOpen(true); setActiveCategoryId(null); }}
                style={{
                    position: 'fixed',
                    bottom: '120px',
                    left: '20px',
                    width: '50px',
                    height: '50px',
                    borderRadius: '50%',
                    background: '#333',
                    color: 'white',
                    border: 'none',
                    boxShadow: '0 4px 15px rgba(9, 132, 227, 0.4)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '2rem',
                    zIndex: 21,
                    transition: 'transform 0.2s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.2s',
                    opacity: activeDockCategory ? 0 : 1,
                    pointerEvents: activeDockCategory ? 'none' : 'auto',
                }}
                onPointerDown={(e) => e.currentTarget.style.transform = 'scale(0.9)'}
                onPointerUp={(e) => e.currentTarget.style.transform = 'scale(1)'}
            >
                <span style={{ marginTop: '-4px' }}>+</span>
            </button>

            { }
            {isOpen && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    background: 'rgba(0,0,0,0.6)',
                    zIndex: 100,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'flex-end',
                    pointerEvents: 'auto'
                }}>
                    <div style={{
                        background: 'white',
                        borderTopLeftRadius: '20px',
                        borderTopRightRadius: '20px',
                        height: '70vh',
                        display: 'flex',
                        flexDirection: 'column',
                        overflow: 'hidden'
                    }}>
                        <div style={{ padding: '15px', borderBottom: '1px solid #eee', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3 style={{ margin: 0 }}>Assets</h3>
                            <button onClick={() => setIsOpen(false)} style={{ background: 'none', border: 'none', fontSize: '1.5rem', padding: '0 10px' }}>×</button>
                        </div>

                        <div style={{ display: 'flex', overflowX: 'auto', padding: '10px', gap: '10px', borderBottom: '1px solid #eee' }}>
                            {assets.map((cat: any) => (
                                <button
                                    key={cat.id}
                                    onClick={() => setActiveCategoryId(cat.id)}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        padding: '8px 16px',
                                        borderRadius: '20px',
                                        border: 'none',
                                        background: activeCategoryId === cat.id ? '#6c5ce7' : '#f0f0f0',
                                        color: activeCategoryId === cat.id ? 'white' : '#333',
                                        whiteSpace: 'nowrap',
                                        flexShrink: 0,
                                        fontSize: '0.9rem',
                                        fontWeight: '600',
                                        transition: 'all 0.2s',
                                        height: '36px'
                                    }}
                                >
                                    <span style={{ display: 'flex', alignItems: 'center' }}>
                                        <img src={categoryIcons[cat.id]} alt={cat.label} style={{ width: '20px', height: '20px' }} />
                                    </span>
                                    <span style={{ marginLeft: '8px', lineHeight: '1' }}>{cat.label}</span>
                                </button>
                            ))}
                        </div>

                        <div style={{ flex: 1, overflowY: 'auto', padding: '15px' }}>
                            {!activeCategory ? (
                                <p style={{ textAlign: 'center', color: '#888', marginTop: '20px' }}>Select a category above</p>
                            ) : (
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                                    {activeCategory.items.map((item: any) => (
                                        <div
                                            key={item.id}
                                            onClick={() => handleItemClick(activeCategory.id, item)}
                                            style={{
                                                background: '#f8f9fa',
                                                borderRadius: '8px',
                                                padding: '8px',
                                                textAlign: 'center',
                                                display: 'flex',
                                                flexDirection: 'column',
                                                gap: '5px'
                                            }}
                                        >
                                            <img src={item.image} alt={item.name} style={{ width: '100%', aspectRatio: '1', objectFit: 'contain' }} />
                                            <span style={{ fontSize: '0.7rem' }}>{item.name}</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};
