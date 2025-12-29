import { ProductDetailPanel } from './ProductDetailPanel';
import { FurnitureDock } from './FurnitureDock';
import { PriceSummary } from './PriceSummary';
import { RoomDimensions } from './RoomDimensions';
import { ViewControls } from './ViewControls';

export const Overlay = () => {
    return (
        <div className="overlay">
            <PriceSummary />
            <RoomDimensions />
            <ViewControls />
            <ProductDetailPanel />
            <FurnitureDock />
        </div>
    );
};
