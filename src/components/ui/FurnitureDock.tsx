import { useState } from 'react';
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
};

const products = productsData as Product[];

export const FurnitureDock = () => {
    const addFurniture = useStore(state => state.addFurniture);
    const [activeCategory, setActiveCategory] = useState<string | null>(null);

    const getProductImage = (category: string) => {
        const product = products.find(p => p.category === category);
        return product ? product.image : '';
    };

    const handleCategoryClick = (category: string) => {
        setActiveCategory(category);
    };

    const handleAddProduct = (product: Product) => {
        const modelPath = `/models/${product.category.toLowerCase()}.glb`;

        let position: [number, number, number] = [0, 0, 0];
        if (product.category === 'Table') position = [2, 0, 0];
        if (product.category === 'Bed') position = [-2, 0, 0];
        if (product.category === 'Cabinet') position = [0, 0, -2];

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

            <div className="bottom-dock">
                <div className="furniture-grid-item" onClick={() => handleCategoryClick('Table')} title="Tables">
                    <img src={getProductImage('Table')} alt="Table" style={{ width: '30px', height: '30px', objectFit: 'contain', marginBottom: '2px' }} />
                    <span style={{ fontSize: '0.6rem', color: '#555', fontWeight: '600' }}>Table</span>
                </div>
                <div className="furniture-grid-item" onClick={() => handleCategoryClick('Bed')} title="Beds">
                    <img src={getProductImage('Bed')} alt="Bed" style={{ width: '30px', height: '30px', objectFit: 'contain', marginBottom: '2px' }} />
                    <span style={{ fontSize: '0.6rem', color: '#555', fontWeight: '600' }}>Bed</span>
                </div>
                <div className="furniture-grid-item" onClick={() => handleCategoryClick('Cabinet')} title="Cabinets">
                    <img src={getProductImage('Cabinet')} alt="Cabinet" style={{ width: '30px', height: '30px', objectFit: 'contain', marginBottom: '2px' }} />
                    <span style={{ fontSize: '0.6rem', color: '#555', fontWeight: '600' }}>Cabinet</span>
                </div>
                {/* We could dynamically render categories from unique values in products array too */}
            </div>
        </>
    );
};
