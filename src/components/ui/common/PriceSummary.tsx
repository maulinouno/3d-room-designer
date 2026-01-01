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

    const { totalPrice, totalItems, groupedItems } = useMemo(() => {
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

        const groups = details.reduce((acc, item) => {
            const existing = acc.find(g => g.name === item.name);
            if (existing) {
                existing.count += 1;
                existing.ids.push(item.id);
            } else {
                acc.push({
                    ...item,
                    count: 1,
                    ids: [item.id]
                });
            }
            return acc;
        }, [] as (FurnitureItem & { price: number; image: string; displayName: string, count: number, ids: string[] })[]);

        return {
            totalPrice: total,
            totalItems: details.length,
            groupedItems: groups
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
                    background: '#333',
                    color: 'white',
                    border: 'none',
                    padding: '10px 20px',
                    borderRadius: '50px',
                    fontSize: '1rem',
                    fontWeight: '600',
                    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    transition: 'transform 0.2s',
                    transform: isOpen ? 'scale(0.95)' : 'scale(1)',
                    pointerEvents: 'auto',
                    minWidth: '140px',
                    justifyContent: 'space-between'
                }}
            >
                <span>💰</span>
                {formatCurrency(totalPrice)}
                <span style={{
                    background: 'rgba(255,255,255,0.15)',
                    color: '#fff',
                    padding: '2px 8px',
                    borderRadius: '12px',
                    fontSize: '0.8rem',
                    fontWeight: '500',
                    minWidth: '20px',
                    textAlign: 'center'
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
                        {groupedItems.map((item) => {
                            const isGroupSelected = selectedId && item.ids.includes(selectedId);
                            return (
                                <div
                                    key={item.id}
                                    onClick={() => {
                                        selectFurniture(item.ids[0]);
                                    }}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        padding: '8px',
                                        marginBottom: '8px',
                                        borderRadius: '8px',
                                        background: isGroupSelected ? '#e3f2fd' : '#f8f9fa',
                                        border: isGroupSelected ? '1px solid #90caf9' : '1px solid transparent',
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
                                            textOverflow: 'ellipsis',
                                            display: 'flex',
                                            justifyContent: 'space-between'
                                        }}>
                                            <span>{item.displayName}</span>
                                            {item.count > 1 && (
                                                <span style={{
                                                    background: '#333',
                                                    color: 'white',
                                                    borderRadius: '12px',
                                                    padding: '2px 8px',
                                                    fontSize: '0.75rem',
                                                    marginLeft: '8px'
                                                }}>x{item.count}</span>
                                            )}
                                        </div>
                                        <div style={{
                                            fontSize: '0.85rem',
                                            color: '#333',
                                            fontWeight: '500'
                                        }}>
                                            {formatCurrency(item.price)}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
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
                        <span style={{ fontSize: '1.2rem', fontWeight: '800', color: '#333' }}>
                            {formatCurrency(totalPrice)}
                        </span>
                    </div>
                </div>
            )}
        </div>
    );
};
