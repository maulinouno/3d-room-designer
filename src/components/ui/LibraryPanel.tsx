import { useStore } from '../../store/useStore';

export const LibraryPanel = () => {
    const viewMode = useStore(state => state.viewMode);
    const toggleViewMode = useStore(state => state.toggleViewMode);
    const resetRoom = useStore(state => state.resetRoom);
    const corners = useStore(state => state.corners);

    const roomArea = Math.abs(corners.reduce((acc, point, i) => {
        const nextPoint = corners[(i + 1) % corners.length];
        return acc + (point.x * nextPoint.z - nextPoint.x * point.z);
    }, 0) / 2);

    return (
        <div className="panel left">
            <h3>Library</h3>
            <div style={{ marginBottom: '1rem' }}>
                <button
                    onClick={toggleViewMode}
                    style={{
                        width: '100%',
                        background: viewMode === '2D' ? '#4a90e2' : '#666',
                        marginBottom: '10px'
                    }}
                >
                    Switch to {viewMode === '3D' ? '2D' : '3D'}
                </button>
                <button
                    onClick={resetRoom}
                    style={{
                        width: '100%',
                        background: '#ff9900',
                        marginBottom: '10px'
                    }}
                >
                    Reset Room
                </button>
            </div>
            <div style={{
                marginTop: '1.5rem',
                padding: '1rem',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                borderRadius: '8px',
                color: 'white'
            }}>
                <h4 style={{ margin: '0 0 0.75rem 0', fontSize: '0.9rem', fontWeight: '600' }}>
                    📐 Room Dimensions
                </h4>
                <div style={{ fontSize: '0.85rem', lineHeight: '1.6' }}>
                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between'
                    }}>
                        <span style={{ fontWeight: '600' }}>Total Area:</span>
                        <strong style={{ fontSize: '1.1rem' }}>{roomArea.toFixed(2)} m²</strong>
                    </div>
                </div>
            </div>


            <div className="info">
                <small>Local models loaded</small>
            </div>
        </div>
    );
};
