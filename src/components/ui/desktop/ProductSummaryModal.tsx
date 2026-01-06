import { X, Package } from 'lucide-react';
import { useStore } from '../../../store/useStore';
import productsData from '../../../data/products.json';
import assetsData from '../../../data/assets.json';
import { useMemo } from 'react';

type ProductSummaryModalProps = {
    onClose: () => void;
};

type Item = {
    id: string;
    name: string;
    category?: string;
    price?: number;
    image: string;
    type?: string;
};

const allItems = [
    ...productsData.flatMap((c: any) => c.items),
    ...assetsData.flatMap((c: any) => c.items)
] as Item[];

export const ProductSummaryModal = ({ onClose }: ProductSummaryModalProps) => {
    const furniture = useStore(state => state.furniture);

    const { totalPrice, groupedItems } = useMemo(() => {
        const details = furniture.map(item => {
            const product = allItems.find(p =>
                p.id === item.productId ||
                p.name === item.name
            );

            return {
                ...item,
                price: product?.price || 0,
                image: product?.image || '',
                displayName: product?.name || item.name,
                catalogueId: product?.id,
                type: product?.type || 'Furniture'
            };
        }).filter(item => {
            const id = (item.catalogueId || '').toLowerCase();
            const type = (item.type || '').toLowerCase();
            const name = item.displayName.toLowerCase();

            if (id.startsWith('door') || id.startsWith('window') || id.startsWith('wall') || id.startsWith('floor')) return false;
            if (type === 'door' || type === 'window' || type === 'wall' || type === 'floor') return false;
            if (name.includes('door') || name.includes('window')) return false;

            return true;
        });

        const total = details.reduce((sum, item) => sum + (item.price || 0), 0);

        const groups: Record<string, { count: number; item: typeof details[0]; ids: string[] }> = {};

        details.forEach(item => {
            const key = item.catalogueId || item.displayName;
            if (!groups[key]) {
                groups[key] = { count: 0, item: item, ids: [] };
            }
            groups[key].count++;
            groups[key].ids.push(item.id);
        });

        return {
            totalPrice: total,
            groupedItems: Object.values(groups)
        };
    }, [furniture]);

    const formatCurrency = (amount: number) => {
        return 'Rp' + new Intl.NumberFormat('id-ID').format(amount);
    };

    return (
        <div className="modal-overlay">
            <div className="product-summary-modal">
                <div className="modal-header">
                    <h3>Product Summary</h3>
                    <button className="close-btn" onClick={onClose}>
                        <X size={20} />
                    </button>
                </div>

                <div className="modal-body">
                    {groupedItems.length === 0 ? (
                        <div className="empty-state">
                            <Package size={48} />
                            <p>No items placed yet.</p>
                        </div>
                    ) : (
                        <div className="items-list">
                            {groupedItems.map(group => (
                                <div key={group.item.catalogueId || group.item.name} className="summary-item">
                                    <div className="item-preview-img">
                                        {group.item.image ? (
                                            <img src={group.item.image} alt={group.item.displayName} />
                                        ) : (
                                            <div className="placeholder-box" />
                                        )}
                                        {group.count > 1 && (
                                            <span className="badge-count">{group.count}</span>
                                        )}
                                    </div>

                                    <div className="item-details">
                                        <h4>{group.item.displayName}</h4>
                                        <p className="item-price">
                                            {group.item.price ? formatCurrency(group.item.price) : 'Included'}
                                            {group.count > 1 && group.item.price ? ` x ${group.count}` : ''}
                                        </p>
                                    </div>

                                    <div className="item-total">
                                        {group.item.price ? formatCurrency(group.item.price * group.count) : '-'}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="modal-footer">
                    <div className="total-row">
                        <span>Total Estimated Cost</span>
                        <span className="total-price">{formatCurrency(totalPrice)}</span>
                    </div>
                </div>
            </div>

            <style>{`
                .modal-overlay {
                    position: fixed;
                    inset: 0;
                    background: rgba(0, 0, 0, 0.7);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 1000;
                    backdrop-filter: blur(4px);
                }

                .product-summary-modal {
                    background: var(--bg-panel);
                    width: 480px;
                    max-height: 80vh;
                    border-radius: 12px;
                    border: 1px solid var(--border-color);
                    display: flex;
                    flex-direction: column;
                    box-shadow: 0 20px 50px rgba(0,0,0,0.5);
                    animation: slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1);
                }

                @keyframes slideUp {
                    from { transform: translateY(20px); opacity: 0; }
                    to { transform: translateY(0); opacity: 1; }
                }

                .modal-header {
                    padding: 20px;
                    border-bottom: 1px solid var(--border-color);
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }
                .modal-header h3 {
                    margin: 0;
                    font-size: 18px;
                    color: var(--text-primary);
                }

                .close-btn {
                    color: var(--text-secondary);
                    padding: 4px;
                    border-radius: 4px;
                    transition: all 0.2s;
                }
                .close-btn:hover {
                    background: var(--bg-hover);
                    color: var(--text-primary);
                }

                .modal-body {
                    flex: 1;
                    overflow-y: auto;
                    padding: 20px;
                }

                .items-list {
                    display: flex;
                    flex-direction: column;
                    gap: 12px;
                }

                .summary-item {
                    display: flex;
                    align-items: center;
                    gap: 16px;
                    padding: 12px;
                    background: var(--bg-dark);
                    border-radius: 8px;
                    border: 1px solid var(--border-color);
                }

                .item-preview-img {
                    width: 48px;
                    height: 48px;
                    border-radius: 6px;
                    overflow: hidden;
                    background: #fff;
                    position: relative;
                    flex-shrink: 0;
                }
                .item-preview-img img {
                    width: 100%;
                    height: 100%;
                    object-fit: contain;
                }
                .placeholder-box {
                    width: 100%;
                    height: 100%;
                    background: var(--bg-hover);
                }

                .badge-count {
                    position: absolute;
                    top: 0;
                    right: 0;
                    background: var(--primary);
                    color: white;
                    font-size: 10px;
                    padding: 2px 4px;
                    border-bottom-left-radius: 6px;
                    font-weight: 700;
                }

                .item-details {
                    flex: 1;
                }
                .item-details h4 {
                    margin: 0 0 4px 0;
                    font-size: 14px;
                    color: var(--text-primary);
                }
                .item-price {
                    margin: 0;
                    font-size: 13px;
                    color: var(--text-secondary);
                }

                .item-total {
                    font-weight: 600;
                    color: var(--text-primary);
                    font-size: 14px;
                }

                .modal-footer {
                    padding: 20px;
                    border-top: 1px solid var(--border-color);
                    background: var(--bg-dark);
                    border-bottom-left-radius: 12px;
                    border-bottom-right-radius: 12px;
                }

                .total-row {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }
                .total-row span {
                    font-size: 15px;
                    color: var(--text-secondary);
                }
                .total-row .total-price {
                    font-size: 20px;
                    font-weight: 700;
                    color: var(--primary);
                }

                .empty-state {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    padding: 40px;
                    color: var(--text-secondary);
                    gap: 12px;
                }
            `}</style>
        </div>
    );
};
