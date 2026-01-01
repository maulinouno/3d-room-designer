import { useState } from 'react';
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
    category: string;
    price: number;
    description: string;
    material: string;
    dimensions: string;
    image: string;
    link: string;
    glb: string;
};

export const MobileFurnitureDock = () => {
    const setDraggedItem = useStore(state => state.setDraggedItem);
    const setIsDragging = useStore(state => state.setIsDragging);
    const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);

    
    const activeCategory = productsData.find((cat: any) => cat.id === activeCategoryId);

    const getDimensions = (dimStr: string): [number, number, number] => {
        const parts = dimStr.match(/(\d+)/g);
        if (!parts) return [1, 1, 1];
        const nums = parts.map(p => parseInt(p) / 100);
        if (nums.length === 3) return [nums[0], nums[2], nums[1]];
        if (nums.length === 2) return [nums[0], 0.5, nums[1]];
        return [1, 1, 1];
    };

    const handleDragStart = (_: React.PointerEvent | React.TouchEvent | React.MouseEvent, product: Product) => {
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

        
        setActiveCategoryId(null);
    };

    return (
        <>
            {}
            {activeCategory && (
                <>
                    <div
                        style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', zIndex: 18 }}
                        onClick={() => setActiveCategoryId(null)}
                    />
                    <div style={{
                        position: 'fixed',
                        bottom: 0,
                        left: 0,
                        width: '100%',
                        background: 'white',
                        padding: '20px 20px 110px 20px', 
                        overflowX: 'auto',
                        whiteSpace: 'nowrap',
                        display: 'flex',
                        gap: '12px',
                        zIndex: 19, 
                        boxShadow: '0 -4px 20px rgba(0,0,0,0.1)',
                        pointerEvents: 'auto',
                        borderTopLeftRadius: '24px',
                        borderTopRightRadius: '24px',
                        animation: 'slideUp 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                    }}>
                        <div style={{
                            position: 'absolute',
                            top: '8px',
                            left: '50%',
                            transform: 'translateX(-50%)',
                            width: '40px',
                            height: '4px',
                            borderRadius: '2px',
                            background: '#e0e0e0'
                        }} />

                        {activeCategory.items.map((product: Product, index: number) => (
                            <div
                                key={index}
                                onClick={(e) => {
                                    handleDragStart(e, product);
                                    
                                    const target = e.currentTarget;
                                    target.style.transform = 'scale(0.95)';
                                    setTimeout(() => target.style.transform = 'scale(1)', 100);
                                }}
                                style={{
                                    display: 'inline-flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    padding: '12px',
                                    borderRadius: '16px',
                                    background: '#f8f9fa',
                                    minWidth: '100px',
                                    flexShrink: 0,
                                    border: '1px solid #eee',
                                    transition: 'transform 0.1s'
                                }}
                            >
                                <img src={product.image} alt={product.description} style={{ width: '60px', height: '60px', objectFit: 'contain', marginBottom: '8px' }} />
                                <span style={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#333' }}>
                                    {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(product.price)}
                                </span>
                            </div>
                        ))}
                        <style>{`
                            @keyframes slideUp {
                                from { transform: translateY(100%); }
                                to { transform: translateY(0); }
                            }
                        `}</style>
                    </div>
                </>
            )}

            {}
            <div style={{
                position: 'fixed',
                bottom: '12px',
                left: '50%',
                transform: 'translateX(-50%)',
                display: 'flex',
                gap: '8px',
                background: 'rgba(33, 33, 33, 0.9)', 
                padding: '12px 20px',
                borderRadius: '50px',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
                backdropFilter: 'blur(10px)',
                pointerEvents: 'auto',
                zIndex: 20
            }}>
                {productsData.map((cat: any) => (
                    <div
                        key={cat.id}
                        onClick={() => setActiveCategoryId(activeCategoryId === cat.id ? null : cat.id)}
                        style={{
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            cursor: 'pointer',
                            padding: '8px 16px',
                            minWidth: '56px',
                            borderRadius: '20px',
                            background: activeCategoryId === cat.id ? '#fff' : 'transparent',
                            color: activeCategoryId === cat.id ? '#000' : '#fff',
                            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)'
                        }}
                    >
                        <span style={{ fontSize: '1.4rem', lineHeight: 0, display: 'flex' }}>
                            <img src={categoryIcons[cat.id]} alt={cat.label} style={{ width: '24px', height: '24px' }} />
                        </span>
                        <span style={{ fontSize: '0.65rem', fontWeight: '600', marginTop: '4px' }}>{cat.label}</span>
                    </div>
                ))}
            </div>
        </>
    );
};
