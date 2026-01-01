import { useStore, type FurnitureItem } from '../../../store/useStore';
import productsData from '../../../data/products.json';
import { useMemo, useState } from 'react';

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

const products = productsData.flatMap((category: any) => category.items) as Product[];

export const PriceSummary = () => {
    const furniture = useStore(state => state.furniture);
    const selectFurniture = useStore(state => state.selectFurniture);
    const selectedId = useStore(state => state.selectedId);

    const [isOpen, setIsOpen] = useState(false);

    const { totalPrice, totalItems, groupedItems } = useMemo(() => {
        const details = furniture.map(item => {
            const product = products.find(p =>
                p.id === item.productId ||
                p.name === item.name ||
                p.category === item.name
            );

            if (!product) return null;

            return {
                ...item,
                price: product.price,
                image: product.image,
                displayName: product.name,
                productId: product.id
            };
        }).filter(item => item !== null) as (FurnitureItem & { price: number; image: string; displayName: string; productId: string })[];

        const total = details.reduce((sum, item) => sum + item.price, 0);

        // Group by productId
        const groups: Record<string, { count: number; item: typeof details[0]; ids: string[] }> = {};

        details.forEach(item => {
            const key = item.productId || item.displayName;
            if (!groups[key]) {
                groups[key] = {
                    count: 0,
                    item: item,
                    ids: []
                };
            }
            groups[key].count++;
            groups[key].ids.push(item.id);
        });

        return {
            totalPrice: total,
            totalItems: details.length,
            groupedItems: Object.values(groups)
        };
    }, [furniture]);

    if (totalItems === 0) return null;

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(amount).replace(/\s/g, '');
    };

    return (
        <>
            {isOpen && (
                <div
                    style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        width: '100vw',
                        height: '100vh',
                        zIndex: 9999999,
                        cursor: 'default'
                    }}
                    onClick={() => setIsOpen(false)}
                />
            )}
            <div style={{
                position: 'absolute',
                top: '20px',
                right: '20px',
                zIndex: 10000000,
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
                        </div>

                        <div style={{
                            flex: 1,
                            maxHeight: '60vh',
                            overflowY: 'auto',
                            paddingRight: '5px'
                        }}>
                            {groupedItems.map((group) => (
                                <div
                                    key={group.item.productId || group.item.id}
                                    onClick={() => {
                                        selectFurniture(group.ids[0]);
                                        setIsOpen(false);
                                    }}
                                    style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        padding: '10px 0',
                                        borderBottom: '1px solid #eee',
                                        cursor: 'pointer',
                                        background: group.ids.includes(selectedId!) ? '#f0f0f0' : 'transparent',
                                        borderRadius: '8px',
                                        paddingLeft: '8px',
                                        paddingRight: '8px',
                                        marginBottom: '4px'
                                    }}
                                >
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>

                                        <div style={{ width: '40px', height: '40px', borderRadius: '4px', overflow: 'hidden', background: '#f5f5f5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <img src={group.item.image} alt={group.item.displayName} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                                        </div>
                                        <div style={{ display: 'flex', flexDirection: 'column' }}>
                                            <span style={{ fontSize: '0.9rem', fontWeight: '500' }}>{group.item.displayName}</span>
                                        </div>
                                    </div>
                                    <div style={{
                                        fontSize: '0.85rem',
                                        color: '#333',
                                        fontWeight: '500',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '4px'
                                    }}>
                                        {group.count > 1 ? (
                                            <span>{group.count} x {formatCurrency(group.item.price)}</span>
                                        ) : (
                                            <span>{formatCurrency(group.item.price)}</span>
                                        )}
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
                            <span style={{ fontSize: '1.2rem', fontWeight: '800', color: '#333' }}>
                                {formatCurrency(totalPrice)}
                            </span>
                        </div>
                    </div>
                )}
            </div>
        </>
    );
};
