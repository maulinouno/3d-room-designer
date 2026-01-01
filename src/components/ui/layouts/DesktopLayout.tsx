import { ProductDetailPanel } from '../desktop/ProductDetailPanel';
import { FurnitureDock } from '../desktop/FurnitureDock';
import { PriceSummary } from '../common/PriceSummary';
import { RoomDimensions } from '../common/RoomDimensions';
import { ViewControls } from '../common/ViewControls';
import { AssetsCatalog } from '../desktop/AssetsCatalog';
import { Toast } from '../common/Toast';

export const DesktopLayout = () => {
    return (
        <div className="overlay">
            <PriceSummary />
            <RoomDimensions />
            <ViewControls />
            <ProductDetailPanel />
            <FurnitureDock />
            <AssetsCatalog />
            <Toast />
        </div>
    );
};
