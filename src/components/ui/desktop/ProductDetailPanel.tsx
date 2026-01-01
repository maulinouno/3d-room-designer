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

            {productDetails && (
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

                    <a
                        href={productDetails.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                            display: 'block',
                            width: '100%',
                            boxSizing: 'border-box',
                            marginTop: '10px',
                            padding: '6px',
                            background: '#007bff',
                            color: 'white',
                            textAlign: 'center',
                            borderRadius: '4px',
                            textDecoration: 'none',
                            fontSize: '0.8rem',
                            fontWeight: '500'
                        }}
                    >
                        View Product
                    </a>
                </div>
            )}

            <div className="property-row" style={{ marginBottom: '10px' }}>
                <small style={{ color: '#888' }}>ID: {selectedItem.id.slice(0, 8)}</small>
            </div>
        </div>
    );
};
