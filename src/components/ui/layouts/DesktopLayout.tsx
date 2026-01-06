import { TopBar } from '../desktop/TopBar';
import { LeftSidebar } from '../desktop/LeftSidebar';
import { RightSidebar } from '../desktop/RightSidebar';
import { CanvasToolbar } from '../desktop/CanvasToolbar';
import { Toast } from '../common/Toast';


export const DesktopLayout = () => {
    return (
        <div className="app-layout">
            <TopBar />
            <div className="main-content">
                <LeftSidebar />
                <div className="canvas-container">

                    <CanvasToolbar />
                    <Toast />
                </div>
                <RightSidebar />
            </div>

            <style>{`
                .app-layout {
                    position: absolute;
                    inset: 0;
                    display: flex;
                    flex-direction: column;
                    pointer-events: none; /* Let clicks pass through empty spaces */
                }
                
                .main-content {
                    flex: 1;
                    display: flex;
                    overflow: hidden;
                    position: relative;
                    pointer-events: none;
                }
                
                .canvas-container {
                    flex: 1;
                    position: relative;
                    pointer-events: none;
                }

                .canvas-header-overlay {
                    position: absolute;
                    top: 20px;
                    right: 20px;
                    z-index: 20;
                    display: flex;
                    gap: 10px;
                }

                .room-dimensions-pill {
                    pointer-events: auto;
                }
                
                /* Ensure interactive elements re-enable pointer events */
                .top-bar, .left-sidebar, .right-sidebar {
                    pointer-events: auto;
                }
            `}</style>
        </div>
    );
};
