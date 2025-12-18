
import { LibraryPanel } from './LibraryPanel';
import { ProductDetailPanel } from './ProductDetailPanel';
import { FurnitureDock } from './FurnitureDock';

export const Overlay = () => {
    return (
        <div className="overlay">
            <LibraryPanel />
            <ProductDetailPanel />
            <FurnitureDock />
        </div>
    );
};
