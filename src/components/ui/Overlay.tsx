import { LibraryPanel } from './LibraryPanel';
import { ProductDetailPanel } from './ProductDetailPanel';
import { FurnitureDock } from './FurnitureDock';
import { PriceSummary } from './PriceSummary';

export const Overlay = () => {
    return (
        <div className="overlay">
            <PriceSummary />
            <LibraryPanel />
            <ProductDetailPanel />
            <FurnitureDock />
        </div>
    );
};
