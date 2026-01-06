import { X, Package } from 'lucide-react';
import { useStore } from '../../../store/useStore';
import productsData from '../../../data/products.json';
import assetsData from '../../../data/assets.json';
import { useMemo } from 'react';

type MobileProductSummarySheetProps = {
    isOpen: boolean;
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

export const MobileProductSummarySheet = ({ isOpen, onClose }: MobileProductSummarySheetProps) => {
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

    if (!isOpen) return null;

    return (
        <div className="sheet-container">
            <div className="sheet-header">
                <h3>Product Summary</h3>
                <button className="close-btn" onClick={onClose}>
                    <X size={20} />
                </button>
            </div>

            <div className="sheet-body">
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

            <div className="sheet-footer-summary">
                <div className="total-row">
                    <span>Total Estimated Cost</span>
                    <span className="total-price">{formatCurrency(totalPrice)}</span>
                </div>
            </div>

            <style>{`
                .sheet-container {
                    position: absolute;
                    bottom: 70px; /* Above footer */
                    left: 0;
                    width: 100%;
                    height: 60vh;
                    background: var(--bg-dark, #1a1a2e);
                    border-top-left-radius: 20px;
                    border-top-right-radius: 20px;
                    box-shadow: 0 -4px 24px rgba(0,0,0,0.4);
                    display: flex;
                    flex-direction: column;
                    pointer-events: auto;
                    z-index: 50;
                    animation: slideUp 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                    border-top: 1px solid rgba(255,255,255,0.1);
                }

                .sheet-header {
                    padding: 16px 20px;
                    border-bottom: 1px solid rgba(255,255,255,0.1);
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }
                .sheet-header h3 {
                    margin: 0;
                    font-size: 16px;
                    color: white;
                }

                .close-btn {
                    background: transparent;
                    border: none;
                    color: rgba(255,255,255,0.6);
                    padding: 4px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .sheet-body {
                    flex: 1;
                    overflow-y: auto;
                    padding: 16px;
                }

                .items-list {
                    display: flex;
                    flex-direction: column;
                    gap: 12px;
                }

                .summary-item {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                    padding: 12px;
                    background: rgba(255,255,255,0.05);
                    border-radius: 12px;
                    border: 1px solid rgba(255,255,255,0.05);
                }

                .item-preview-img {
                    width: 48px;
                    height: 48px;
                    border-radius: 8px;
                    background: white;
                    overflow: hidden;
                    position: relative;
                    flex-shrink: 0;
                }
                .item-preview-img img {
                    width: 100%;
                    height: 100%;
                    object-fit: contain;
                }
                .badge-count {
                    position: absolute;
                    top: 0;
                    right: 0;
                    background: var(--primary, #6c5ce7);
                    color: white;
                    font-size: 9px;
                    padding: 2px 4px;
                    border-bottom-left-radius: 4px;
                    font-weight: 700;
                }

                .item-details { flex: 1; }
                .item-details h4 {
                    margin: 0 0 4px 0;
                    font-size: 14px;
                    color: white;
                }
                .item-price {
                    margin: 0;
                    font-size: 12px;
                    color: rgba(255,255,255,0.6);
                }

                .item-total {
                    font-weight: 700;
                    color: white;
                    font-size: 14px;
                }

                .sheet-footer-summary {
                    padding: 20px;
                    border-top: 1px solid rgba(255,255,255,0.1);
                    background: rgba(0,0,0,0.2);
                }

                .total-row {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    color: white;
                }
                .total-price {
                    font-size: 18px;
                    font-weight: 700;
                    color: var(--primary, #6c5ce7);
                }

                .empty-state {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    padding: 40px 0;
                    color: rgba(255,255,255,0.4);
                    gap: 12px;
                }
            `}</style>
        </div>
    );
};
