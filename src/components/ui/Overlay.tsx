import { ProductDetailPanel } from './ProductDetailPanel';
import { FurnitureDock } from './FurnitureDock';
import { PriceSummary } from './PriceSummary';
import { RoomDimensions } from './RoomDimensions';
import { ViewControls } from './ViewControls';
import { AssetsCatalog } from './AssetsCatalog';

export const Overlay = () => {
    return (
        <div className="overlay">
            <PriceSummary />
            <RoomDimensions />
            <ViewControls />
            <ProductDetailPanel />
            <FurnitureDock />
            <AssetsCatalog />
        </div>
    );
};
