import { DesktopLayout } from './layouts/DesktopLayout';
import { MobileLayout } from './layouts/MobileLayout';
import { useIsMobile } from '../../hooks/useIsMobile';

export const Overlay = () => {
    const isMobile = useIsMobile();
    return isMobile ? <MobileLayout /> : <DesktopLayout />;
};
