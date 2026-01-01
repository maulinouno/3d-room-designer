import { useStore, type FurnitureItem } from '../../../store/useStore';
import productsData from '../../../data/products.json';
import { useMemo, useState } from 'react';

type Product = {
    category: string;
    price: number;
    description: string;
    material: string;
    dimensions: string;
    image: string;
    link: string;
};

const products = (productsData as any[]).flatMap(cat => cat.items) as Product[];

export const PriceSummary = () => {
    const furniture = useStore(state => state.furniture);
    const selectFurniture = useStore(state => state.selectFurniture);
    const selectedId = useStore(state => state.selectedId);

    const { totalPrice, totalItems, itemDetails } = useMemo(() => {
        const details = furniture.map(item => {
            const product = products.find(p => p.category === item.name);
            if (!product) return null;

            return {
                ...item,
                price: product.price,
                image: product.image,
                displayName: product.category
            };
        }).filter(item => item !== null) as (FurnitureItem & { price: number; image: string; displayName: string })[];

        const total = details.reduce((sum, item) => sum + item.price, 0);

        return {
            totalPrice: total,
            totalItems: details.length,
            itemDetails: details
        };
    }, [furniture]);

    const [isOpen, setIsOpen] = useState(false);

    if (totalItems === 0) return null;

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(amount);
    };

    return (
        <div style={{
            position: 'absolute',
            top: '20px',
            right: '20px',
            zIndex: 100,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-end',
            pointerEvents: 'none'
        }}>
            <button
                onClick={() => setIsOpen(!isOpen)}
                style={{
                    background: '#2ecc71',
                    color: 'white',
                    border: 'none',
                    padding: '12px 24px',
                    borderRadius: '50px',
                    fontSize: '1rem',
                    fontWeight: 'bold',
                    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    transition: 'transform 0.2s',
                    transform: isOpen ? 'scale(0.95)' : 'scale(1)',
                    pointerEvents: 'auto'
                }}
            >
                <span>💰</span>
                {formatCurrency(totalPrice)}
                <span style={{
                    background: 'rgba(255,255,255,0.2)',
                    padding: '2px 8px',
                    borderRadius: '10px',
                    fontSize: '0.8rem'
                }}>{totalItems}</span>
            </button>

            {isOpen && (
                <div style={{
                    marginTop: '12px',
                    background: 'rgba(255, 255, 255, 0.95)',
                    backdropFilter: 'blur(10px)',
                    padding: '16px',
                    borderRadius: '12px',
                    boxShadow: '0 8px 32px rgba(0,0,0,0.1)',
                    width: '320px',
                    maxHeight: 'calc(100vh - 100px)',
                    display: 'flex',
                    flexDirection: 'column',
                    border: '1px solid rgba(255,255,255,0.2)',
                    animation: 'fadeIn 0.2s ease-out',
                    pointerEvents: 'auto'
                }}>
                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '16px',
                        borderBottom: '1px solid #eee',
                        paddingBottom: '8px'
                    }}>
                        <h3 style={{ margin: 0, fontSize: '1.1rem', color: '#333' }}>Selected Items</h3>
                        <button
                            onClick={() => setIsOpen(false)}
                            style={{
                                background: 'none',
                                border: 'none',
                                fontSize: '1.2rem',
                                cursor: 'pointer',
                                color: '#999'
                            }}
                        >✕</button>
                    </div>

                    <div style={{
                        flex: 1,
                        overflowY: 'auto',
                        marginBottom: '16px',
                        paddingRight: '4px'
                    }}>
                        {itemDetails.map((item) => (
                            <div
                                key={item.id}
                                onClick={() => selectFurniture(item.id)}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    padding: '8px',
                                    marginBottom: '8px',
                                    borderRadius: '8px',
                                    background: item.id === selectedId ? '#e3f2fd' : '#f8f9fa',
                                    border: item.id === selectedId ? '1px solid #90caf9' : '1px solid transparent',
                                    cursor: 'pointer',
                                    transition: 'all 0.2s ease'
                                }}
                            >
                                <div style={{
                                    width: '40px',
                                    height: '40px',
                                    borderRadius: '6px',
                                    background: '#fff',
                                    overflow: 'hidden',
                                    marginRight: '12px',
                                    flexShrink: 0,
                                    border: '1px solid #eee'
                                }}>
                                    {item.image && (
                                        <img
                                            src={item.image}
                                            alt={item.displayName}
                                            style={{
                                                width: '100%',
                                                height: '100%',
                                                objectFit: 'contain'
                                            }}
                                        />
                                    )}
                                </div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{
                                        fontWeight: '600',
                                        fontSize: '0.9rem',
                                        color: '#343a40',
                                        whiteSpace: 'nowrap',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis'
                                    }}>
                                        {item.displayName}
                                    </div>
                                    <div style={{
                                        fontSize: '0.85rem',
                                        color: '#2ecc71',
                                        fontWeight: '500'
                                    }}>
                                        {formatCurrency(item.price)}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginTop: 'auto',
                        paddingTop: '12px',
                        borderTop: '2px dashed #eee'
                    }}>
                        <span style={{ color: '#666', fontWeight: '500' }}>Total</span>
                        <span style={{ fontSize: '1.2rem', fontWeight: '800', color: '#2ecc71' }}>
                            {formatCurrency(totalPrice)}
                        </span>
                    </div>
                </div>
            )}
        </div>
    );
};
