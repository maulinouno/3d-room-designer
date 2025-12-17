import { useStore } from '../../store/useStore';
import { useState, useEffect, type ChangeEvent } from 'react';

export const Overlay = () => {
    const addFurniture = useStore(state => state.addFurniture);
    const selectedId = useStore(state => state.selectedId);
    const updateFurniture = useStore(state => state.updateFurniture);
    const removeFurniture = useStore(state => state.removeFurniture);
    const selectFurniture = useStore(state => state.selectFurniture);
    const furniture = useStore(state => state.furniture);
    const viewMode = useStore(state => state.viewMode);
    const toggleViewMode = useStore(state => state.toggleViewMode);
    const roomSize = useStore(state => state.roomSize);
    const selectedItem = furniture.find(f => f.id === selectedId);

    const roomArea = roomSize.width * roomSize.depth;

    const handleAddTable = () => {
        addFurniture({
            name: 'Table',
            path: '/models/table.glb',
            position: [2, 0, 0],
            rotation: [0, 0, 0],
            scale: [1, 1, 1],
            color: '#ffffff'
        });
    };

    const handleAddBed = () => {
        addFurniture({
            name: 'Bed',
            path: '/models/bed.glb',
            position: [-2, 0, 0],
            rotation: [0, 0, 0],
            scale: [1, 1, 1],
            color: '#ffffff'
        });
    };

    const handleAddCabinet = () => {
        addFurniture({
            name: 'Cabinet',
            path: '/models/cabinet.glb',
            position: [0, 0, -2],
            rotation: [0, 0, 0],
            scale: [1, 1, 1],
            color: '#ffffff'
        });
    };

    return (
        <div className="overlay">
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
                </div>
                <button onClick={handleAddTable}>Add Table</button>
                <button onClick={handleAddBed}>Add Bed</button>
                <button onClick={handleAddCabinet}>Add Cabinet</button>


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
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                            <span>Width:</span>
                            <strong>{roomSize.width.toFixed(1)} m</strong>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem' }}>
                            <span>Depth:</span>
                            <strong>{roomSize.depth.toFixed(1)} m</strong>
                        </div>
                        <div style={{
                            borderTop: '1px solid rgba(255,255,255,0.3)',
                            marginTop: '0.5rem',
                            paddingTop: '0.5rem',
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

            {selectedItem && (
                <div className="panel right">
                    <div className="panel-header" style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '1rem',
                        borderBottom: '1px solid #eee',
                        paddingBottom: '0.5rem'
                    }}>
                        <h3 style={{ margin: 0 }}>Properties</h3>
                        <button
                            className="close-btn"
                            onClick={() => selectFurniture(null)}
                            style={{
                                background: '#ff5555',
                                color: 'white',
                                border: 'none',
                                borderRadius: '4px',
                                width: '24px',
                                height: '24px',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '14px',
                                fontWeight: 'bold'
                            }}
                        >
                            ✕
                        </button>
                    </div>

                    <div className="property-row" style={{ marginBottom: '10px' }}>
                        <small style={{ color: '#888' }}>ID: {selectedItem.id.slice(0, 8)}</small>
                    </div>
                    <div className="control-group">
                        <label>Color</label>
                        <input
                            type="color"
                            value={selectedItem.color || '#ffffff'}
                            onChange={(e) => updateFurniture(selectedItem.id, { color: e.target.value })}
                        />
                    </div>
                    {!selectedItem.attachedToWall && (
                        <div className="control-group">
                            <label>Rotation Y</label>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                <input
                                    type="range"
                                    min="0"
                                    max="360"
                                    step="1"
                                    value={Math.round(selectedItem.rotation[1] * (180 / Math.PI))}
                                    onChange={(e) => updateFurniture(selectedItem.id, {
                                        rotation: [
                                            selectedItem.rotation[0],
                                            parseFloat(e.target.value) * (Math.PI / 180),
                                            selectedItem.rotation[2]
                                        ]
                                    })}
                                    style={{ flex: 1 }}
                                />
                                <RotationInput
                                    value={selectedItem.rotation[1] * (180 / Math.PI)}
                                    onChange={(val) => updateFurniture(selectedItem.id, {
                                        rotation: [
                                            selectedItem.rotation[0],
                                            val * (Math.PI / 180),
                                            selectedItem.rotation[2]
                                        ]
                                    })}
                                />
                                <span style={{ fontSize: '0.8rem' }}>°</span>
                            </div>
                        </div>
                    )}
                    <button className="danger" onClick={() => removeFurniture(selectedItem.id)}>Delete</button>
                </div>
            )}
        </div>
    );
};

const RotationInput = ({ value, onChange }: { value: number, onChange: (val: number) => void }) => {
    const [localValue, setLocalValue] = useState(String(Math.round(value)));

    useEffect(() => {
        const num = parseFloat(localValue);

        const propVal = Math.round(value);
        if (isNaN(num) || num !== propVal) {
            setLocalValue(String(propVal));
        }
    }, [value]);

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        const str = e.target.value;
        setLocalValue(str);

        const num = parseFloat(str);
        if (!isNaN(num)) {
            let clamped = num;
            if (clamped < 0) clamped = 0;
            if (clamped > 360) clamped = 360;
            onChange(clamped);
        }
    };

    return (
        <input
            type="number"
            min="0"
            max="360"
            value={localValue}
            onChange={handleChange}
            style={{ width: '60px' }}
        />
    );
};
