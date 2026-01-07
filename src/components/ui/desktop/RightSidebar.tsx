import { Trash2, X } from 'lucide-react';
import { useStore } from '../../../store/useStore';
import productsData from '../../../data/products.json';
import assetsData from '../../../data/assets.json';
import { useMemo } from 'react';

// Unified Item Type
type Item = {
    id: string;
    name: string;
    category?: string;
    price?: number;
    description?: string;
    material?: string;
    dimensions?: string;
    image: string;
    link?: string;
    glb?: string;
    type?: string;
};

const allItems = [
    ...productsData.flatMap((c: any) => c.items),
    ...assetsData.flatMap((c: any) => c.items)
] as Item[];

export const RightSidebar = () => {
    const selectedId = useStore(state => state.selectedId);
    const selectFurniture = useStore(state => state.selectFurniture);
    const removeFurniture = useStore(state => state.removeFurniture);
    const updateFurniture = useStore(state => state.updateFurniture);
    const furniture = useStore(state => state.furniture);
    const isDragging = useStore(state => state.isDragging);

    if (isDragging) return null;

    const selectedItem = furniture.find(f => f.id === selectedId);

    const productDetails = useMemo(() => {
        if (!selectedItem) return null;
        return allItems.find(p =>
            p.id === selectedItem.productId ||
            p.name === selectedItem.name
        );
    }, [selectedItem]);

    if (!selectedItem) return null;

    const handleDelete = () => {
        if (selectedItem) {
            removeFurniture(selectedItem.id);
            selectFurniture(null);
        }
    };

    const updatePosition = (axis: 'x' | 'z', value: string) => {
        const num = parseFloat(value);
        if (isNaN(num)) return;

        const currentPos = selectedItem.position;
        const newPos: [number, number, number] = [...currentPos];
        if (axis === 'x') newPos[0] = num;
        if (axis === 'z') newPos[2] = num;

        updateFurniture(selectedItem.id, { position: newPos });
    };

    const updateSize = (axisIdx: number, value: string) => {
        const num = parseFloat(value);
        if (isNaN(num)) return;

        const meters = num / 100;

        const currentSize = selectedItem.size || [1, 1, 1];
        const newSize: [number, number, number] = [...currentSize];
        newSize[axisIdx] = meters;

        updateFurniture(selectedItem.id, { size: newSize });
    };

    // Display values
    const posX = selectedItem.position[0];
    const posZ = selectedItem.position[2]; // Named Y in UI

    const sizeW = (selectedItem.size?.[0] || 1) * 100; // cm
    const sizeD = (selectedItem.size?.[2] || 1) * 100; // cm (Depth/Thick)
    const sizeH = (selectedItem.size?.[1] || 1) * 100; // cm (Height)

    const formatPrice = (price?: number) => {
        if (!price) return '';
        return 'Rp' + new Intl.NumberFormat('id-ID').format(price);
    };

    return (
        <div className="right-sidebar">
            <div className="sidebar-header">
                <h3>Properties</h3>
                <button className="close-icon" onClick={() => selectFurniture(null)}>
                    <X size={18} />
                </button>
            </div>

            <div className="sidebar-content">
                <div className="preview-card">
                    <div className="preview-image">
                        {productDetails?.image && <img src={productDetails.image} alt="Preview" />}
                        {!productDetails?.image && <div className="placeholder-img" />}
                    </div>
                    <div className="preview-info">
                        <h4>{selectedItem.name}</h4>
                        <p className="desc">{productDetails?.description || 'Standard Room Asset'}</p>

                        {productDetails?.link && (
                            <a
                                href={productDetails.link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="view-product-btn"
                            >
                                View Product
                            </a>
                        )}

                        {selectedItem.color !== undefined && (
                            <div className="color-row" style={{ marginBottom: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>Color</span>
                                <div style={{
                                    width: '24px',
                                    height: '24px',
                                    borderRadius: '50%',
                                    background: selectedItem.color,
                                    border: '1px solid var(--border-color)',
                                    position: 'relative',
                                    overflow: 'hidden',
                                    cursor: 'pointer'
                                }}>
                                    <input
                                        type="color"
                                        value={selectedItem.color}
                                        onChange={(e) => updateFurniture(selectedItem.id, { color: e.target.value })}
                                        style={{
                                            position: 'absolute',
                                            top: '-50%',
                                            left: '-50%',
                                            width: '200%',
                                            height: '200%',
                                            opacity: 0,
                                            cursor: 'pointer'
                                        }}
                                    />
                                </div>
                            </div>
                        )}

                        <div className="price-row">
                            {productDetails?.price ? (
                                <span className="price">{formatPrice(productDetails.price)}</span>
                            ) : (
                                <span className="price text-muted">-</span>
                            )}
                            <button
                                className="delete-btn"
                                onClick={handleDelete}
                                style={{
                                    background: 'rgba(255, 68, 68, 0.1)',
                                    color: '#ff4444'
                                }}
                            >
                                <Trash2 size={18} />
                            </button>
                        </div>
                    </div>
                </div>

                <div className="section">
                    <label className="section-label">DIMENSIONS</label>

                    <div className="input-group">
                        <label>Width</label>
                        <div className="input-wrapper">
                            <input
                                type="number"
                                value={Math.round(sizeW)}
                                onChange={(e) => updateSize(0, e.target.value)}
                            />
                            <span className="unit">cm</span>
                        </div>
                    </div>

                    <div className="input-group">
                        <label>Depth</label>
                        <div className="input-wrapper">
                            <input
                                type="number"
                                value={Math.round(sizeD)}
                                onChange={(e) => updateSize(2, e.target.value)}
                            />
                            <span className="unit">cm</span>
                        </div>
                    </div>

                    <div className="input-group">
                        <label>Height</label>
                        <div className="input-wrapper">
                            <input
                                type="number"
                                value={Math.round(sizeH)}
                                onChange={(e) => updateSize(1, e.target.value)}
                            />
                            <span className="unit">cm</span>
                        </div>
                    </div>
                </div>

                <div className="section">
                    <label className="section-label">POSITION</label>
                    <div className="input-group">
                        <label>X Position</label>
                        <div className="input-wrapper">
                            <input
                                type="number"
                                step="0.1"
                                value={posX.toFixed(2)}
                                onChange={(e) => updatePosition('x', e.target.value)}
                            />
                            <span className="unit">m</span>
                        </div>
                    </div>

                    <div className="input-group">
                        <label>Y Position</label>
                        <div className="input-wrapper">
                            <input
                                type="number"
                                step="0.1"
                                value={posZ.toFixed(2)}
                                onChange={(e) => updatePosition('z', e.target.value)}
                            />
                            <span className="unit">m</span>
                        </div>
                    </div>
                </div>
            </div>

            <style>{`
                .right-sidebar {
                    width: var(--sidebar-width-right);
                    background: var(--bg-dark);
                    border-left: 1px solid var(--border-color);
                    display: flex;
                    flex-direction: column;
                    height: calc(100vh - var(--header-height));
                    box-sizing: border-box;
                    z-index: 40;
                }

                .sidebar-header {
                    padding: 20px;
                    display: flex;
                    flex-direction: row;
                    justify-content: space-between;
                    align-items: center;
                    border-bottom: 1px solid var(--border-color);
                    width: 100%;
                    box-sizing: border-box;
                }
                .sidebar-header h3 {
                    margin: 0;
                    font-size: 16px;
                    color: var(--text-primary);
                }
                .close-icon {
                    color: var(--text-secondary);
                }
                .close-icon:hover {
                    color: var(--text-primary);
                }

                .sidebar-content {
                    padding: 20px;
                    overflow-y: auto;
                    flex: 1;
                }

                .preview-card {
                    background: var(--bg-panel);
                    border-radius: 12px;
                    padding: 12px;
                    margin-bottom: 32px;
                    border: 1px solid var(--border-color);
                }

                .preview-image {
                    height: 120px;
                    background: rgba(0,0,0,0.2);
                    border-radius: 8px;
                    margin-bottom: 12px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    overflow: hidden;
                }
                .preview-image img {
                    max-width: 100%;
                    max-height: 100%;
                    object-fit: contain;
                }

                .preview-info h4 {
                    margin: 0 0 4px 0;
                    color: var(--text-primary);
                    font-size: 14px;
                }
                .desc {
                    margin: 0 0 12px 0;
                    color: var(--text-secondary);
                    font-size: 12px;
                    line-height: 1.4;
                }

                .view-product-btn {
                    display: block;
                    width: 100%;
                    padding: 8px 0;
                    margin-bottom: 12px;
                    background: var(--bg-hover);
                    color: var(--text-primary);
                    text-align: center;
                    border-radius: 6px;
                    font-size: 12px;
                    font-weight: 600;
                    text-decoration: none;
                    transition: all 0.2s;
                    box-sizing: border-box;
                    border: 1px solid var(--border-color);
                }
                .view-product-btn:hover {
                    background: var(--primary);
                    color: white;
                    border-color: var(--primary);
                }

                .price-row {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }
                .price {
                    font-size: 18px;
                    font-weight: 700;
                    color: var(--primary);
                }

                .delete-btn {
                    color: var(--accent-red);
                    padding: 8px;
                    border-radius: 6px;
                }
                .delete-btn:hover {
                    background: rgba(255, 87, 87, 0.1);
                }

                .section {
                    margin-bottom: 32px;
                }
                .section-label {
                    display: block;
                    font-size: 11px;
                    font-weight: 700;
                    color: var(--text-secondary);
                    margin-bottom: 16px;
                    letter-spacing: 1px;
                }

                .input-group {
                    margin-bottom: 16px;
                }
                .input-group label {
                    display: block;
                    font-size: 12px;
                    color: var(--text-secondary);
                    margin-bottom: 6px;
                }
                .input-wrapper {
                    position: relative;
                }
                .input-wrapper input {
                    width: 100%;
                    padding-right: 40px;
                    box-sizing: border-box;
                    background: var(--bg-hover);
                    border: 1px solid transparent;
                }
                .input-wrapper input:focus {
                    border-color: var(--primary);
                }
                .unit {
                    position: absolute;
                    right: 12px;
                    top: 50%;
                    transform: translateY(-50%);
                    color: var(--text-secondary);
                    font-size: 12px;
                    pointer-events: none;
                }
            `}</style>
        </div>
    );
};
