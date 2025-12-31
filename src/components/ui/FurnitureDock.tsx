import { useState } from 'react';
import './css/FurnitureDock.css';
import { useStore } from '../../store/useStore';
import productsData from '../../data/products.json';

type Product = {
    category: string;
    price: number;
    description: string;
    material: string;
    dimensions: string;
    image: string;
    link: string;
    glb: string;
};

const products = productsData as Product[];

export const FurnitureDock = () => {
    const addFurniture = useStore(state => state.addFurniture);
    const [activeCategory, setActiveCategory] = useState<string | null>(null);



    const handleCategoryClick = (category: string) => {
        setActiveCategory(category);
    };

    const handleAddProduct = (product: Product) => {
        const modelPath = product.glb;

        let position: [number, number, number] = [0, 0, 0];
        if (product.category === 'Table') position = [2, 0, 0];
        if (product.category === 'Bed') position = [-2, 0, 0];
        if (product.category === 'Cabinet') position = [0, 0, -2];
        if (product.category === 'Chair') position = [0, 0, 2];

        addFurniture({
            name: product.category,
            path: modelPath,
            position: position,
            rotation: [0, 0, 0],
            scale: [1, 1, 1],
            color: '#ffffff'
        });
    };

    const filteredProducts = activeCategory
        ? products.filter(p => p.category === activeCategory)
        : [];

    return (
        <>
            {/* Product Selector Bar */}
            {activeCategory && (
                <>
                    <div className="modal-backdrop" onClick={() => setActiveCategory(null)} />
                    <div className="product-selector-bar">
                        {filteredProducts.map((product, index) => (
                            <div
                                key={index}
                                onClick={() => handleAddProduct(product)}
                                style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    cursor: 'pointer',
                                    padding: '8px',
                                    borderRadius: '8px',
                                    background: '#f8f9fa',
                                    transition: 'all 0.2s',
                                    width: '100px'
                                }}
                                onMouseOver={(e) => e.currentTarget.style.background = '#e9ecef'}
                                onMouseOut={(e) => e.currentTarget.style.background = '#f8f9fa'}
                            >
                                <img src={product.image} alt={product.description} style={{ width: '50px', height: '50px', objectFit: 'contain', marginBottom: '5px' }} />
                                <span style={{ fontSize: '0.8rem', fontWeight: '600', textAlign: 'center' }}>{product.category}</span>
                                <span style={{ fontSize: '0.75rem', color: '#2ecc71', fontWeight: 'bold' }}>
                                    {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(product.price)}
                                </span>
                            </div>
                        ))}
                    </div>
                </>
            )}

            <div className="bottom-dock-container">
                <div className="furniture-grid-item" onClick={() => handleCategoryClick('Table')} title="Tables">
                    <span style={{ fontSize: '1.5rem' }}>🪑</span>
                    <span className="label">Table</span>
                </div>
                <div className="furniture-grid-item" onClick={() => handleCategoryClick('Bed')} title="Beds">
                    <span style={{ fontSize: '1.5rem' }}>🛏️</span>
                    <span className="label">Bed</span>
                </div>
                <div className="furniture-grid-item" onClick={() => handleCategoryClick('Cabinet')} title="Cabinets">
                    <span style={{ fontSize: '1.5rem' }}>🗄️</span>
                    <span className="label">Cabinet</span>
                </div>
                <div className="furniture-grid-item" onClick={() => handleCategoryClick('Chair')} title="Chairs">
                    <span style={{ fontSize: '1.5rem' }}>🛋️</span>
                    <span className="label">Chair</span>
                </div>
            </div>
        </>
    );
};
