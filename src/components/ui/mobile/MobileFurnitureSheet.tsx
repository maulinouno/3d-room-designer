import { useState } from 'react';
import { useStore } from '../../../store/useStore';
import productsData from '../../../data/products.json';
import { X, Search, Sofa, Monitor, Armchair, LayoutGrid, ArrowLeft, BedDouble, Table, Archive } from 'lucide-react';

const ProductIcon = ({ type }: { type: string }) => {
    switch (type.toLowerCase()) {
        case 'sofa':
        case 'sofas':
            return <Sofa size={40} color="rgba(255,255,255,0.4)" />;
        case 'table':
        case 'tables':
            return <Table size={40} color="rgba(255,255,255,0.4)" />;
        case 'chair':
        case 'chairs':
            return <Armchair size={40} color="rgba(255,255,255,0.4)" />;
        case 'bed':
        case 'beds':
            return <BedDouble size={40} color="rgba(255,255,255,0.4)" />;
        case 'cabinet':
        case 'cabinets':
            return <Archive size={40} color="rgba(255,255,255,0.4)" />;
        case 'tv':
        case 'electronics':
            return <Monitor size={40} color="rgba(255,255,255,0.4)" />;
        default: return <LayoutGrid size={40} color="rgba(255,255,255,0.4)" />;
    }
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

interface MobileFurnitureSheetProps {
    isOpen: boolean;
    onClose: () => void;
}

export const MobileFurnitureSheet = ({ isOpen, onClose }: MobileFurnitureSheetProps) => {
    const setDraggedItem = useStore(state => state.setDraggedItem);
    const setIsDragging = useStore(state => state.setIsDragging);
    const [activeCategory, setActiveCategory] = useState<any | null>(null);
    const [searchQuery, setSearchQuery] = useState('');

    const handleDragStart = (_: React.PointerEvent | React.TouchEvent | React.MouseEvent, product: Product) => {
        setIsDragging(true);
        const getDimensions = (dimStr: string): [number, number, number] => {
            const parts = dimStr.match(/(\d+)/g);
            if (!parts) return [1, 1, 1];
            const nums = parts.map(p => parseInt(p) / 100);
            return nums.length === 3 ? [nums[0], nums[2], nums[1]] : [1, 1, 1];
        };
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
        onClose();
    };

    if (!isOpen) return null;

    const displayItems = activeCategory
        ? activeCategory.items.filter((p: Product) => p.name.toLowerCase().includes(searchQuery.toLowerCase()))
        : [];

    const categories = productsData.filter(c => c.label.toLowerCase().includes(searchQuery.toLowerCase()));

    return (
        <div className="sheet-container">
            <div className="sheet-header">
                <div className="header-left">
                    {activeCategory && (
                        <button className="back-btn" onClick={() => setActiveCategory(null)}>
                            <ArrowLeft size={20} />
                        </button>
                    )}
                    <h3>{activeCategory ? activeCategory.label : 'Furniture Catalog'}</h3>
                </div>
                <button className="close-btn" onClick={onClose}>
                    <X size={20} />
                </button>
            </div>

            <div className="search-bar-container">
                <div className="search-input-wrapper">
                    <Search size={18} className="search-icon" />
                    <input
                        type="text"
                        placeholder="Search items..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>
            </div>

            <div className="sheet-content">
                {!activeCategory ? (
                    <>
                        <div className="section-title">CATEGORIES</div>
                        <div className="categories-grid">
                            {categories.map((cat: any) => (
                                <button
                                    key={cat.id}
                                    className="category-card"
                                    onClick={() => setActiveCategory(cat)}
                                >
                                    <div className="category-icon">
                                        <ProductIcon type={cat.id} />
                                    </div>
                                    <span className="cat-label">{cat.label}</span>
                                </button>
                            ))}
                        </div>
                    </>
                ) : (
                    <>
                        <div className="section-title">{activeCategory.label.toUpperCase()}</div>
                        <div className="products-grid">
                            {displayItems.map((product: any) => (
                                <div
                                    key={product.id}
                                    className="product-card"
                                    onPointerDown={(e) => handleDragStart(e, product)}
                                    onClick={(e) => handleDragStart(e, product)}
                                >
                                    <div className="product-img-placeholder">
                                        {product.image && !product.image.includes('placeholder') ? (
                                            <img src={product.image} alt={product.name} />
                                        ) : (
                                            <ProductIcon type={product.category || 'furniture'} />
                                        )}
                                    </div>
                                    <div className="product-info">
                                        <span className="name">{product.name}</span>
                                        <span className="price">
                                            {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(product.price)}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                )}
            </div>

            <style>{`
                .sheet-container {
                    position: absolute;
                    bottom: 0;
                    left: 0;
                    width: 100%;
                    height: 70vh;
                    background: #151620;
                    border-top-left-radius: 20px;
                    border-top-right-radius: 20px;
                    box-shadow: 0 -4px 24px rgba(0,0,0,0.5);
                    display: flex;
                    flex-direction: column;
                    pointer-events: auto;
                    z-index: 50;
                    animation: slideUp 0.3s cubic-bezier(0.4, 0, 0.2, 1);
                }

                @keyframes slideUp {
                    from { transform: translateY(100%); }
                    to { transform: translateY(0); }
                }

                .sheet-header {
                    padding: 20px 20px 10px 20px;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    color: white;
                }
                .header-left {
                    display: flex;
                    align-items: center;
                    gap: 12px;
                }
                .sheet-header h3 {
                    margin: 0;
                    font-size: 18px;
                    font-weight: 700;
                    letter-spacing: 0.5px;
                }

                .back-btn, .close-btn {
                    background: transparent;
                    border: none;
                    color: rgba(255,255,255,0.7);
                    padding: 4px;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .search-bar-container {
                    padding: 10px 20px 20px 20px;
                }
                .search-input-wrapper {
                    background: rgba(255,255,255,0.08);
                    border-radius: 12px;
                    display: flex;
                    align-items: center;
                    padding: 12px 16px;
                    gap: 12px;
                    border: 1px solid rgba(255,255,255,0.05);
                }
                .search-icon {
                    color: rgba(255,255,255,0.4);
                }
                .search-input-wrapper input {
                    background: transparent;
                    border: none;
                    color: white;
                    font-size: 14px;
                    width: 100%;
                    outline: none;
                    font-family: inherit;
                }
                .search-input-wrapper input::placeholder {
                    color: rgba(255,255,255,0.4);
                }

                .sheet-content {
                    flex: 1;
                    overflow-y: auto;
                    padding: 0 20px 20px 20px;
                }
                /* Hide scrollbar */
                .sheet-content::-webkit-scrollbar { display: none; }
                .sheet-content { -ms-overflow-style: none; scrollbar-width: none; }

                .section-title {
                    color: rgba(255,255,255,0.5);
                    font-size: 12px;
                    font-weight: 700;
                    letter-spacing: 1px;
                    margin-bottom: 16px;
                    text-transform: uppercase;
                }

                /* Categories Grid */
                .categories-grid {
                    display: grid;
                    grid-template-columns: repeat(2, 1fr);
                    gap: 16px;
                    padding-bottom: 20px;
                }
                .category-card {
                    background: #252636;
                    border-radius: 16px;
                    padding: 20px;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    gap: 12px;
                    border: 1px solid transparent;
                    cursor: pointer;
                    height: 120px;
                }
                .category-card:active {
                    transform: scale(0.98);
                    border-color: rgba(255,255,255,0.1);
                    background: #2f3042;
                }
                
                .category-icon {
                    width: 48px;
                    height: 48px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    opacity: 0.8;
                }
                .cat-label {
                    color: white;
                    font-size: 14px;
                    font-weight: 600;
                }

                /* Products Grid */
                .products-grid {
                    display: grid;
                    grid-template-columns: repeat(2, 1fr);
                    gap: 16px;
                    padding-bottom: 20px;
                }

                .product-card {
                    background: #252636;
                    border-radius: 16px;
                    padding: 16px;
                    display: flex;
                    flex-direction: column;
                    gap: 12px;
                    transition: transform 0.1s;
                    border: 1px solid transparent;
                }
                .product-card:active {
                    transform: scale(0.98);
                    border-color: rgba(255,255,255,0.1);
                }

                .product-img-placeholder {
                    width: 100%;
                    aspect-ratio: 1.2;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: rgba(255,255,255,0.03);
                    border-radius: 12px;
                    margin-bottom: 4px;
                }
                .product-img-placeholder img {
                    width: 80%;
                    height: 80%;
                    object-fit: contain;
                }

                .product-info {
                    display: flex;
                    flex-direction: column;
                    gap: 4px;
                }
                .product-info .name {
                    color: white;
                    font-size: 14px;
                    font-weight: 500;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }
                .product-info .price {
                    color: #5b9bd5;
                    font-size: 13px;
                    font-weight: 600;
                    letter-spacing: 0.3px;
                }
            `}</style>
        </div>
    );
};
