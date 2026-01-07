import { useStore } from '../../../store/useStore';
import productsData from '../../../data/products.json';
import assetsData from '../../../data/assets.json';

type Product = {
    id: string;
    name: string;
    category: string;
    price: number;
    description: string;
    material: string;
    dimensions: string;
    image: string;
    link: string;
    glb: string;
};

type Asset = {
    id: string;
    name: string;
    path: string;
    image: string;
    type: string;
    label?: string;
}

const products = (productsData as any[]).flatMap(cat => cat.items) as Product[];

const assets = (assetsData as any[]).flatMap(cat =>
    cat.items.map((item: any) => ({ ...item, label: cat.label }))
) as Asset[];

export const MobileProductDetailPanel = () => {
    const selectedId = useStore(state => state.selectedId);
    const selectFurniture = useStore(state => state.selectFurniture);
    const furniture = useStore(state => state.furniture);
    const isDragging = useStore(state => state.isDragging);

    if (isDragging) return null;

    const selectedItem = furniture.find(f => f.id === selectedId);

    if (!selectedItem) return null;

    let productDetails: Product | null = products.find(p =>
        p.id === selectedItem.productId ||
        p.name === selectedItem.name ||
        p.category === selectedItem.name
    ) || null;

    if (!productDetails) {
        const foundAsset = assets.find(a =>
            a.path === selectedItem.path ||
            a.id === selectedItem.productId ||
            selectedItem.name.includes(a.name)
        );

        if (foundAsset) {
            productDetails = {
                id: foundAsset.id,
                name: foundAsset.name,
                category: foundAsset.label || foundAsset.type,
                price: 0,
                description: `Standard ${foundAsset.name} texture/model.`,
                material: "Standard",
                dimensions: "Customizable",
                image: foundAsset.image,
                link: "",
                glb: foundAsset.path
            };
        }
    }

    if (!productDetails) return null;

    const formattedPrice = productDetails.price > 0
        ? new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(productDetails.price).replace(/\s/g, '')
        : "Custom";

    return (
        <div className="detail-sheet">


            <div className="sheet-handle" />

            <div className="detail-header">
                <div className="product-thumb">
                    <img src={productDetails.image} alt={selectedItem.name} />
                </div>
                <div className="product-meta">
                    <h3>{selectedItem.name}</h3>
                    <div className="price">{formattedPrice}</div>
                    <div className="specs">{productDetails.material} • {productDetails.dimensions}</div>
                </div>
            </div>

            <div className="detail-body">
                <p>{productDetails.description}</p>
                <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontSize: '14px', color: 'rgba(255,255,255,0.8)' }}>Color</span>
                        <div style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '50%',
                            background: selectedItem.color || '#ffffff',
                            border: '2px solid rgba(255,255,255,0.2)',
                            position: 'relative',
                            overflow: 'hidden',
                            cursor: 'pointer'
                        }}>
                            <input
                                type="color"
                                value={selectedItem.color || '#ffffff'}
                                onChange={(e) => {
                                    useStore.getState().updateFurniture(selectedItem.id, { color: e.target.value });
                                }}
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
                </div>
            </div>

            <div className="detail-actions">
                {productDetails.link ? (
                    <a
                        href={productDetails.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="action-btn"
                    >
                        View Product
                    </a>
                ) : (
                    <button className="action-btn" style={{ background: 'rgba(255,255,255,0.1)', cursor: 'default' }}>
                        Structural Item
                    </button>
                )}
                <button
                    className="action-btn delete"
                    onClick={() => {
                        useStore.getState().removeFurniture(selectedItem.id);
                        selectFurniture(null);
                    }}
                    style={{ gap: '8px' }}
                >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    </svg>
                    Remove
                </button>
            </div>

            <style>{`
                .detail-sheet {
                    position: fixed;
                    bottom: 0;
                    left: 0;
                    width: 100%;
                    background: var(--bg-dark, #1a1a2e);
                    border-top-left-radius: 20px;
                    border-top-right-radius: 20px;
                    padding: 24px 20px 32px 20px; /* Extra bottom padding for safety */
                    box-shadow: 0 -4px 32px rgba(0,0,0,0.4);
                    z-index: 60;
                    color: white;
                    animation: slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1);
                    border-top: 1px solid rgba(255,255,255,0.1);
                    box-sizing: border-box;
                    max-height: 80vh;
                    overflow-y: auto;
                    pointer-events: auto;
                }

                .sheet-handle {
                    width: 40px;
                    height: 4px;
                    background: rgba(255,255,255,0.2);
                    border-radius: 2px;
                    margin: -10px auto 20px auto;
                }

                .detail-header {
                    display: flex;
                    gap: 16px;
                    margin-bottom: 20px;
                }

                .product-thumb {
                    width: 80px;
                    height: 80px;
                    background: rgba(255,255,255,0.05);
                    border-radius: 12px;
                    border: 1px solid rgba(255,255,255,0.1);
                    padding: 8px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    flex-shrink: 0;
                }
                .product-thumb img {
                    max-width: 100%;
                    max-height: 100%;
                    object-fit: contain;
                }

                .product-meta {
                    flex: 1;
                    display: flex;
                    flex-direction: column;
                    justify-content: center;
                }
                .product-meta h3 {
                    margin: 0 0 4px 0;
                    font-size: 18px;
                    font-weight: 600;
                }
                .product-meta .price {
                    font-size: 16px;
                    font-weight: 700;
                    color: var(--primary, #6c5ce7);
                    margin-bottom: 4px;
                }
                .product-meta .specs {
                    font-size: 12px;
                    color: rgba(255,255,255,0.6);
                }

                .detail-body {
                    margin-bottom: 24px;
                    font-size: 14px;
                    line-height: 1.5;
                    color: rgba(255,255,255,0.8);
                }

                .detail-actions {
                    display: flex;
                    gap: 12px;
                }
                
                .action-btn {
                    flex: 1;
                    padding: 14px;
                    border-radius: 12px;
                    font-weight: 600;
                    text-align: center;
                    text-decoration: none;
                    font-size: 14px;
                    border: none;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                .action-btn:not(.delete) {
                    background: var(--primary, #6c5ce7);
                    color: white;
                }
                .action-btn.delete {
                    background: rgba(255, 82, 82, 0.1);
                    color: #ff5252;
                }
                
                @keyframes slideUp {
                    from { transform: translateY(100%); }
                    to { transform: translateY(0); }
                }
            `}</style>
        </div>
    );
};
