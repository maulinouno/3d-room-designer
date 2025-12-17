import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';

export type FurnitureItem = {
    id: string;
    path: string;
    position: [number, number, number];
    rotation: [number, number, number];
    scale: [number, number, number];
    attachedToWall: 'front' | 'back' | 'left' | 'right' | null;
    color?: string;
    name: string;
    size?: [number, number, number];
};

type ViewMode = '2D' | '3D';

type StoreState = {
    furniture: FurnitureItem[];
    selectedId: string | null;
    isDragging: boolean;
    viewMode: ViewMode;
    roomSize: { width: number; depth: number };
    roomPosition: { x: number; z: number };

    addFurniture: (item: Omit<FurnitureItem, 'id' | 'position' | 'rotation' | 'scale' | 'attachedToWall'> & Partial<Pick<FurnitureItem, 'position' | 'rotation' | 'scale' | 'attachedToWall'>>) => void;
    updateFurniture: (id: string, updates: Partial<FurnitureItem>) => void;
    removeFurniture: (id: string) => void;
    selectFurniture: (id: string | null) => void;
    setRoomSize: (size: { width: number; depth: number }) => void;
    setRoomPosition: (pos: { x: number; z: number }) => void;
    updateRoomDimensions: (size: { width: number; depth: number }, pos: { x: number; z: number }) => void;
    setIsDragging: (isDragging: boolean) => void;
    toggleViewMode: () => void;
};

const syncFurniture = (items: FurnitureItem[], size: { width: number; depth: number }, pos: { x: number; z: number }) => {
    return items.map(item => {
        let [x, y, z] = item.position;

        const itemSize = item.size || [0, 0, 0];
        const rotY = item.rotation[1];

        const isRotated90 = Math.abs(Math.sin(rotY)) > 0.7;

        const width = isRotated90 ? itemSize[2] : itemSize[0];
        const depth = isRotated90 ? itemSize[0] : itemSize[2];

        const halfW = size.width / 2;
        const halfD = size.depth / 2;

        const halfItemW = width / 2;
        const halfItemD = depth / 2;

        const minX = pos.x - halfW;
        const maxX = pos.x + halfW;
        const minZ = pos.z - halfD;
        const maxZ = pos.z + halfD;

        if (item.attachedToWall === 'back') {
            z = minZ;
            x = Math.max(minX + halfItemW, Math.min(maxX - halfItemW, x));
        } else if (item.attachedToWall === 'front') {
            z = maxZ;
            x = Math.max(minX + halfItemW, Math.min(maxX - halfItemW, x));
        } else if (item.attachedToWall === 'left') {
            x = minX;
            z = Math.max(minZ + halfItemD, Math.min(maxZ - halfItemD, z));
        } else if (item.attachedToWall === 'right') {
            x = maxX;
            z = Math.max(minZ + halfItemD, Math.min(maxZ - halfItemD, z));
        } else {
            x = Math.max(minX + halfItemW, Math.min(maxX - halfItemW, x));
            z = Math.max(minZ + halfItemD, Math.min(maxZ - halfItemD, z));
        }

        return { ...item, position: [x, y, z] } as FurnitureItem;
    });
};

export const useStore = create<StoreState>((set) => ({
    furniture: [
        {
            id: 'door-1',
            path: '/models/door.glb',
            name: 'Door',
            position: [0, 1.1, 2],
            rotation: [0, 0, 0],
            scale: [1, 1, 1],
            attachedToWall: 'front'
        },
        {
            id: 'window-1',
            path: '/models/window.glb',
            name: 'Window',
            position: [0, 1.5, -2],
            rotation: [0, Math.PI, 0],
            scale: [1, 1, 1],
            attachedToWall: 'back'
        }
    ],
    selectedId: null,
    isDragging: false,
    viewMode: '3D',
    roomSize: { width: 5, depth: 4 },
    roomPosition: { x: 0, z: 0 },

    addFurniture: (item) =>
        set((state) => {
            const newItem: FurnitureItem = {
                id: uuidv4(),
                position: [state.roomPosition.x, 0, state.roomPosition.z],
                rotation: [0, 0, 0],
                scale: [1, 1, 1],
                attachedToWall: null,
                ...item,
            };
            return { furniture: [...state.furniture, newItem], selectedId: newItem.id };
        }),

    updateFurniture: (id, updates) =>
        set((state) => ({
            furniture: state.furniture.map((item) =>
                item.id === id ? { ...item, ...updates } : item
            ),
        })),

    removeFurniture: (id) =>
        set((state) => ({
            furniture: state.furniture.filter((item) => item.id !== id),
            selectedId: state.selectedId === id ? null : state.selectedId,
        })),

    selectFurniture: (id) => set({ selectedId: id }),

    setRoomSize: (size) =>
        set((state) => ({
            roomSize: size,
            furniture: syncFurniture(state.furniture, size, state.roomPosition)
        })),

    setRoomPosition: (pos) =>
        set((state) => ({
            roomPosition: pos,
            furniture: syncFurniture(state.furniture, state.roomSize, pos)
        })),

    updateRoomDimensions: (size, pos) =>
        set((state) => ({
            roomSize: size,
            roomPosition: pos,
            furniture: syncFurniture(state.furniture, size, pos)
        })),

    setIsDragging: (isDragging) => set({ isDragging }),

    toggleViewMode: () =>
        set((state) => ({
            viewMode: state.viewMode === '2D' ? '3D' : '2D',
        })),
}));
