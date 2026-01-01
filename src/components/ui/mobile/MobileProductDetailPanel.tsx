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

export const MobileProductDetailPanel = () => {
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

    const formattedPrice = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(productDetails.price).replace(/\s/g, '');

    return (
        <>
            { }
            <div
                style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: 29 }}
                onClick={() => selectFurniture(null)}
            />
            { }
            <div style={{
                position: 'fixed',
                bottom: 0,
                left: 0,
                width: '100%',
                background: 'white',
                borderTopLeftRadius: '20px',
                borderTopRightRadius: '20px',
                padding: '20px 0',
                boxShadow: '0 -4px 20px rgba(0,0,0,0.1)',
                zIndex: 30,
                pointerEvents: 'auto',
                animation: 'slideUp 0.3s ease-out',
                maxHeight: '60vh',
                overflowY: 'auto'
            }}>
                <div style={{ display: 'flex', gap: '15px', padding: '0 20px' }}>
                    <div style={{ width: '80px', height: '80px', background: '#f5f5f5', borderRadius: '10px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <img src={productDetails.image} alt={selectedItem.name} style={{ maxWidth: '90%', maxHeight: '90%' }} />
                    </div>
                    <div style={{ flex: 1 }}>
                        <h3 style={{ margin: '0 0 5px 0', fontSize: '1.1rem' }}>{selectedItem.name}</h3>
                        <div style={{ color: '#333', fontWeight: 'bold', fontSize: '1.2rem', marginBottom: '5px' }}>{formattedPrice}</div>
                        <div style={{ fontSize: '0.8rem', color: '#666' }}>{productDetails.material} • {productDetails.dimensions}</div>
                    </div>
                </div>

                <div style={{ margin: '15px 0', fontSize: '0.9rem', color: '#444', lineHeight: '1.5', padding: '0 20px' }}>
                    {productDetails.description}
                </div>

                <div style={{ display: 'flex', gap: '10px', padding: '0 20px' }}>
                    <a
                        href={productDetails.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                            flex: 1,
                            padding: '12px',
                            background: '#333',
                            color: 'white',
                            textAlign: 'center',
                            borderRadius: '10px',
                            textDecoration: 'none',
                            fontWeight: '600',
                            fontSize: '0.9rem'
                        }}
                    >
                        View Details
                    </a>
                </div>
            </div>
        </>
    );
};
