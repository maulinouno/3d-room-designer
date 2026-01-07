import { useStore } from '../../../store/useStore';
import productsData from '../../../data/products.json';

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

const products = (productsData as any[]).flatMap(cat => cat.items) as Product[];

export const ProductDetailPanel = () => {
    const selectedId = useStore(state => state.selectedId);
    const selectFurniture = useStore(state => state.selectFurniture);
    const furniture = useStore(state => state.furniture);

    const selectedItem = furniture.find(f => f.id === selectedId);

    const productDetails = selectedItem
        ? products.find(p =>
            p.id === selectedItem.productId ||
            p.name === selectedItem.name ||
            p.category === selectedItem.name
        )
        : null;

    if (!selectedItem || !productDetails) return null;

    const formattedPrice = productDetails
        ? new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(productDetails.price).replace(/\s/g, '')
        : '';

    return (
        <div style={{
            position: 'absolute',
            top: '80px',
            right: '20px',
            zIndex: 10000000,
            width: '260px',
            background: 'rgba(255, 255, 255, 0.9)',
            padding: '15px',
            borderRadius: '12px',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
            pointerEvents: 'auto',
            display: 'flex',
            flexDirection: 'column',
            gap: '10px',
            maxHeight: 'calc(100vh - 120px)',
            overflowY: 'auto'
        }}>
            <div className="panel-header" style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '1rem',
                borderBottom: '1px solid #eee',
                paddingBottom: '0.5rem'
            }}>
                <h3 style={{ margin: 0 }}>Product Detail</h3>
                <button
                    className="close-btn"
                    onClick={() => selectFurniture(null)}
                    style={{
                        background: '#ff5555',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        width: '24px',
                        height: '24px',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '14px',
                        fontWeight: 'bold'
                    }}
                >
                    ✕
                </button>
            </div>

            <div style={{ marginBottom: '1.5rem', paddingBottom: '1rem', borderBottom: '1px solid #eee' }}>
                <div style={{ width: '100%', height: '150px', background: '#f5f5f5', borderRadius: '8px', marginBottom: '1rem', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <img src={productDetails.image} alt={selectedItem.name} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                </div>
                <h4 style={{ margin: '0 0 5px 0', fontSize: '1.1rem', color: '#333' }}>{selectedItem.name}</h4>
                <p style={{ margin: '0 0 10px 0', fontSize: '1.2rem', fontWeight: 'bold', color: '#333' }}>
                    {formattedPrice}
                </p>
                <p style={{ fontSize: '0.9rem', color: '#666', marginBottom: '10px', lineHeight: '1.4' }}>
                    {productDetails.description}
                </p>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', fontSize: '0.85rem', marginBottom: '10px' }}>
                    <div style={{ background: '#f8f9fa', padding: '8px', borderRadius: '4px' }}>
                        <span style={{ display: 'block', color: '#888', marginBottom: '2px' }}>Material</span>
                        <strong>{productDetails.material}</strong>
                    </div>
                    <div style={{ background: '#f8f9fa', padding: '8px', borderRadius: '4px' }}>
                        <span style={{ display: 'block', color: '#888', marginBottom: '2px' }}>Dimensions</span>
                        <strong>{productDetails.dimensions}</strong>
                    </div>
                </div>

                {selectedItem.color !== undefined && (
                    <div style={{ marginTop: '1rem', paddingTop: '1rem', borderTop: '1px solid #eee' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <span style={{ fontSize: '0.9rem', color: '#666' }}>Color</span>
                            <div style={{
                                width: '24px',
                                height: '24px',
                                borderRadius: '50%',
                                background: selectedItem.color,
                                border: '1px solid #ddd',
                                position: 'relative',
                                overflow: 'hidden',
                                cursor: 'pointer'
                            }}>
                                <input
                                    type="color"
                                    value={selectedItem.color}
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
                )}

                <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
                    <a
                        href={productDetails.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                            flex: 1,
                            padding: '10px',
                            background: '#007bff',
                            color: 'white',
                            textAlign: 'center',
                            borderRadius: '6px',
                            textDecoration: 'none',
                            fontSize: '0.9rem',
                            fontWeight: '500',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}
                    >
                        View Product
                    </a>
                    <button
                        onClick={() => {
                            useStore.getState().removeFurniture(selectedItem.id);
                            selectFurniture(null);
                        }}
                        style={{
                            width: '44px',
                            padding: '0',
                            background: 'rgba(255, 68, 68, 0.1)',
                            color: '#ff4444',
                            border: '1px solid rgba(255, 68, 68, 0.2)',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '1.2rem',
                            flexShrink: 0
                        }}
                        title="Delete"
                    >
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        </svg>
                    </button>
                </div>
            </div>

            <div className="property-row" style={{ marginBottom: '10px' }}>
                <small style={{ color: '#888' }}>ID: {selectedItem.id.slice(0, 8)}</small>
            </div>
        </div >
    );
};
