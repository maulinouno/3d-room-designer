import { Html } from '@react-three/drei';
import { type FurnitureItem } from '../../store/useStore';


interface FurnitureControlsProps {
    item: FurnitureItem;
    updateFurniture: (id: string, updates: Partial<FurnitureItem>) => void;
    removeFurniture: (id: string) => void;
}

export const FurnitureControls = ({ item, updateFurniture, removeFurniture }: FurnitureControlsProps) => {
    // Prevent event bubbling to canvas
    const stopPropagation = (e: React.PointerEvent | React.MouseEvent | React.TouchEvent | React.KeyboardEvent) => {
        e.stopPropagation();
    };

    return (
        <Html position={[0, item.size ? item.size[1] + 0.5 : 1.5, 0]} center>
            <div
                className="floating-controls"
                onPointerDown={stopPropagation}
                onMouseDown={stopPropagation}
                onClick={stopPropagation}
                style={{
                    display: 'flex',
                    gap: '10px',
                    pointerEvents: 'auto',
                    userSelect: 'none',
                }}
            >
                {/* Color Circle with Fill Icon */}
                <div style={{
                    position: 'relative',
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    background: item.color || '#ffffff',
                    border: '2px solid white',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                    cursor: 'pointer',
                    overflow: 'hidden',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                }}>
                    {/* Paint Bucket Icon SVG */}
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#555', filter: 'drop-shadow(0px 1px 1px rgba(255,255,255,0.8))' }}>
                        <path d="M19 11l-8-8-8.6 8.6a2 2 0 0 0 0 2.8l5.2 5.2c.8.8 2 .8 2.8 0L19 11z" />
                        <path d="M5 2l5 5" />
                        <path d="M2 13h15" />
                        <path d="M22 20a2 2 0 1 1-4 0c0-1.6 1.7-2.4 2-4 .3 1.6 2 2.4 2 4z" />
                    </svg>
                    <input
                        type="color"
                        value={item.color || '#ffffff'}
                        onChange={(e) => updateFurniture(item.id, { color: e.target.value })}
                        style={{
                            position: 'absolute',
                            top: '-50%',
                            left: '-50%',
                            width: '200%',
                            height: '200%',
                            opacity: 0,
                            cursor: 'pointer'
                        }}
                        title="Change Color"
                    />
                </div>

                {/* Delete Circle */}
                <button
                    onClick={() => removeFurniture(item.id)}
                    style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '50%',
                        background: '#ff4444',
                        border: '2px solid white',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        fontSize: '1.2rem',
                        fontWeight: 'bold',
                        padding: 0
                    }}
                    title="Delete"
                >
                    ×
                </button>
            </div>
        </Html>
    );
};


