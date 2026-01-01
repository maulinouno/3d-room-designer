import { useState } from 'react';
import '../css/FurnitureDock.css';
import { useStore } from '../../../store/useStore';
import productsData from '../../../data/products.json';
import TableIcon from '../../../assets/icons/table.svg';
import BedIcon from '../../../assets/icons/bed.svg';
import CabinetIcon from '../../../assets/icons/cabinet.svg';
import ChairIcon from '../../../assets/icons/chair.svg';


const categoryIcons: Record<string, string> = {
    table: TableIcon,
    bed: BedIcon,
    cabinet: CabinetIcon,
    chair: ChairIcon
};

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

export const FurnitureDock = () => {
    const setDraggedItem = useStore(state => state.setDraggedItem);
    const setIsDragging = useStore(state => state.setIsDragging);
    const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);


    const activeCategory = productsData.find((cat: any) => cat.id === activeCategoryId);

    const handleCategoryClick = (categoryId: string) => {
        setActiveCategoryId(categoryId === activeCategoryId ? null : categoryId);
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

        setActiveCategoryId(null);

        setIsDragging(true);

        const size = getDimensions(product.dimensions);

        setDraggedItem({
            name: product.name,
            productId: product.id,
            path: product.glb,
            size: size,
            rotation: [0, 0, 0],
            scale: [1, 1, 1],
            type: product.category,
            color: '#ffffff'
        });
    };

    return (
        <>
            {activeCategory && (
                <>
                    <div className="modal-backdrop" onClick={() => setActiveCategoryId(null)} />
                    <div className="product-selector-bar">
                        {activeCategory.items.map((product: Product, index: number) => (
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
                                <span style={{ fontSize: '0.8rem', fontWeight: '600', textAlign: 'center' }}>{product.name}</span>
                                <span style={{ fontSize: '0.75rem', color: '#333', fontWeight: 'bold' }}>
                                    {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(product.price)}
                                </span>
                            </div>
                        ))}
                    </div>
                </>
            )}

            <div className="bottom-dock-container">
                {productsData.map((cat: any) => (
                    <div
                        key={cat.id}
                        className={`furniture-grid-item ${activeCategoryId === cat.id ? 'active' : ''}`}
                        onClick={() => handleCategoryClick(cat.id)}
                        title={cat.label}
                    >
                        <img src={categoryIcons[cat.id]} alt={cat.label} style={{ width: '32px', height: '32px' }} />
                        <span className="label">{cat.label}</span>
                    </div>
                ))}
            </div>
        </>
    );
};
