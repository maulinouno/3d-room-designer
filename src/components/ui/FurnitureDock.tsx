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
    const setDraggedItem = useStore(state => state.setDraggedItem);
    const setIsDragging = useStore(state => state.setIsDragging);
    const [activeCategory, setActiveCategory] = useState<string | null>(null);



    const handleCategoryClick = (category: string) => {
        setActiveCategory(category);
    };

    const getDimensions = (dimStr: string): [number, number, number] => {
        const parts = dimStr.match(/(\d+)/g);
        if (!parts) return [1, 1, 1];
        const nums = parts.map(p => parseInt(p) / 100);
        if (nums.length === 3) return [nums[0], nums[2], nums[1]];
        if (nums.length === 2) return [nums[0], 0.5, nums[1]];
        return [1, 1, 1];
    };

    const handleDragStart = (e: React.PointerEvent, product: Product) => {
        e.preventDefault();
        e.currentTarget.releasePointerCapture(e.pointerId);

        setActiveCategory(null);

        setIsDragging(true);

        const size = getDimensions(product.dimensions);

        setDraggedItem({
            name: product.category,
            path: product.glb,
            size: size,
            rotation: [0, 0, 0],
            scale: [1, 1, 1],
            type: product.category,
            color: '#ffffff'
        });
    };

    const filteredProducts = activeCategory
        ? products.filter(p => p.category === activeCategory)
        : [];

    return (
        <>
            {activeCategory && (
                <>
                    <div className="modal-backdrop" onClick={() => setActiveCategory(null)} />
                    <div className="product-selector-bar">
                        {filteredProducts.map((product, index) => (
                            <div
                                key={index}
                                onPointerDown={(e) => handleDragStart(e, product)}
                                style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    cursor: 'grab',
                                    padding: '8px',
                                    borderRadius: '8px',
                                    background: '#f8f9fa',
                                    transition: 'all 0.2s',
                                    width: '100px'
                                }}
                                onMouseOver={(e) => e.currentTarget.style.background = '#e9ecef'}
                                onMouseOut={(e) => e.currentTarget.style.background = '#f8f9fa'}
                            >
                                <img src={product.image} alt={product.description} draggable={false} style={{ width: '50px', height: '50px', objectFit: 'contain', marginBottom: '5px' }} />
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
