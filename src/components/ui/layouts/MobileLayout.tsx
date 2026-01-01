import { MobileFurnitureDock } from '../mobile/MobileFurnitureDock';
import { MobileAssetsCatalog } from '../mobile/MobileAssetsCatalog';
import { MobileProductDetailPanel } from '../mobile/MobileProductDetailPanel';
import { ViewControls } from '../common/ViewControls';
import { PriceSummary } from '../common/PriceSummary';
import { RoomDimensions } from '../common/RoomDimensions';
import { Toast } from '../common/Toast';

export const MobileLayout = () => {
    return (
        <div className="mobile-overlay" style={{ pointerEvents: 'none', width: '100%', height: '100%' }}>
            <PriceSummary />
            <RoomDimensions />
            <ViewControls />
            <MobileProductDetailPanel />
            <MobileFurnitureDock />
            <MobileAssetsCatalog />
            <Toast />
        </div>
    );
};
