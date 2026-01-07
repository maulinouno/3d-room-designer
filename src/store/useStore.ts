import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import config from '../data/config.json';


export type FurnitureItem = {
    id: string;
    path: string;
    position: [number, number, number];
    rotation: [number, number, number];
    scale: [number, number, number];
    attachedToWall: string | null;
    color?: string;
    name: string;
    productId?: string;
    size?: [number, number, number];
    centerOffset?: [number, number, number];
    type?: string;
};

type ViewMode = '2D' | '3D';

type StoreState = {
    furniture: FurnitureItem[];
    selectedId: string | null;
    draggedItem: Partial<FurnitureItem> | null;
    isDragging: boolean;
    viewMode: ViewMode;

    corners: { x: number; z: number }[];
    roomSize: { width: number; depth: number };
    roomPosition: { x: number; z: number };
    isRoomComplete: boolean;

    floor: {
        type: string;
        textureUrl?: string;
        modelUrl?: string;
        scale: number;
    };
    updateFloor: (updates: Partial<StoreState['floor']>) => void;

    wall: {
        type: string;
        textureUrl?: string; // Kept for backward compatibility or direct texture loading
        modelUrl?: string;
        color?: string;
        scale: number;
    };
    updateWall: (updates: Partial<StoreState['wall']>) => void;

    setDraggedItem: (item: Partial<FurnitureItem> | null) => void;
    addFurniture: (item: Omit<FurnitureItem, 'id' | 'position' | 'rotation' | 'scale' | 'attachedToWall'> & Partial<Pick<FurnitureItem, 'position' | 'rotation' | 'scale' | 'attachedToWall'>>) => void;
    updateFurniture: (id: string, updates: Partial<FurnitureItem>) => void;
    removeFurniture: (id: string) => void;
    selectFurniture: (id: string | null) => void;

    addCorner: (corner: { x: number; z: number }) => void;
    moveCorner: (index: number, x: number, z: number) => void;
    dragWall: (wallIndex: number, c1: { x: number, z: number }, c2: { x: number, z: number }, furnitureUpdates: { id: string, position: [number, number, number] }[]) => void;
    splitWall: (index: number) => void;
    deleteCorner: (index: number) => void;

    activeSelection: { type: 'corner' | 'wall' | 'furniture', id: string | number } | null;
    setActiveSelection: (selection: { type: 'corner' | 'wall' | 'furniture', id: string | number } | null) => void;

    setRoomComplete: (isComplete: boolean) => void;
    resetRoom: () => void;

    setIsDragging: (isDragging: boolean) => void;
    toggleViewMode: () => void;

    toast: { message: string; type: 'success' | 'error' | 'info'; visible: boolean } | null;
    showToast: (message: string, type: 'success' | 'error' | 'info') => void;
    hideToast: () => void;

    activeDockCategory: string | null;
    setActiveDockCategory: (id: string | null) => void;

    clearFurniture: () => void;
};

const calculateBounds = (corners: { x: number, z: number }[]) => {
    if (corners.length === 0) return { width: 5, depth: 4, x: 0, z: 0 };
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    corners.forEach(c => {
        if (c.x < minX) minX = c.x;
        if (c.x > maxX) maxX = c.x;
        if (c.z < minZ) minZ = c.z;
        if (c.z > maxZ) maxZ = c.z;
    });
    return {
        width: maxX - minX,
        depth: maxZ - minZ,
        x: (minX + maxX) / 2,
        z: (minZ + maxZ) / 2
    };
};

export const useStore = create<StoreState>((set) => {
    const initialCorners = config.initialState.room.initialCorners;

    const initialBounds = calculateBounds(initialCorners);

    const initialFurniture: FurnitureItem[] = config.initialState.furniture.map(item => ({
        ...item,
        position: item.position as [number, number, number],
        rotation: item.rotation as [number, number, number],
        scale: item.scale as [number, number, number],
        attachedToWall: item.attachedToWall
    }));

    return {
        furniture: initialFurniture,
        selectedId: null,
        draggedItem: null,
        isDragging: false,
        viewMode: '3D',

        corners: initialCorners,
        roomSize: { width: initialBounds.width, depth: initialBounds.depth },
        roomPosition: { x: initialBounds.x, z: initialBounds.z },
        isRoomComplete: true,

        floor: config.initialState.room.defaultFloor,
        updateFloor: (updates) =>
            set((state) => ({ floor: { ...state.floor, ...updates } })),

        wall: config.initialState.room.defaultWall,
        updateWall: (updates) =>
            set((state) => ({ wall: { ...state.wall, ...updates } })),

        setDraggedItem: (item) => set({ draggedItem: item }),

        addFurniture: (item: Omit<FurnitureItem, 'id' | 'position' | 'rotation' | 'scale' | 'attachedToWall'> & Partial<Pick<FurnitureItem, 'position' | 'rotation' | 'scale' | 'attachedToWall'>>) =>
            set((state) => {

                const newItem: FurnitureItem = {
                    id: uuidv4(),
                    position: item.position || [0, 0, 0],
                    rotation: item.rotation || [0, 0, 0],
                    scale: item.scale || [1, 1, 1],
                    attachedToWall: item.attachedToWall || null,
                    productId: item.productId,
                    name: item.name,
                    path: item.path,
                    size: item.size,
                    color: item.color,
                    type: item.type
                };

                return { furniture: [...state.furniture, newItem], selectedId: newItem.id, draggedItem: null };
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

        addCorner: (corner) =>
            set((state) => {
                const newCorners = [...state.corners, corner];
                const bounds = calculateBounds(newCorners);
                return {
                    corners: newCorners,
                    roomSize: { width: bounds.width, depth: bounds.depth },
                    roomPosition: { x: bounds.x, z: bounds.z }
                };
            }),

        moveCorner: (index, x, z) =>
            set((state) => {
                const newCorners = [...state.corners];
                if (newCorners[index]) {
                    newCorners[index] = { x, z };
                }
                const bounds = calculateBounds(newCorners);
                return {
                    corners: newCorners,
                    roomSize: { width: bounds.width, depth: bounds.depth },
                    roomPosition: { x: bounds.x, z: bounds.z }
                };
            }),

        dragWall: (wallIndex, c1, c2, furnitureUpdates) =>
            set((state) => {
                const newCorners = [...state.corners];
                const i1 = wallIndex;
                const i2 = (wallIndex + 1) % newCorners.length;

                if (newCorners[i1]) newCorners[i1] = c1;
                if (newCorners[i2]) newCorners[i2] = c2;

                const bounds = calculateBounds(newCorners);

                let newFurniture = state.furniture;
                if (furnitureUpdates && furnitureUpdates.length > 0) {
                    newFurniture = state.furniture.map(item => {
                        const update = furnitureUpdates.find(u => u.id === item.id);
                        if (update) {
                            return { ...item, position: update.position };
                        }
                        return item;
                    });
                }

                return {
                    corners: newCorners,
                    furniture: newFurniture,
                    roomSize: { width: bounds.width, depth: bounds.depth },
                    roomPosition: { x: bounds.x, z: bounds.z }
                };
            }),

        splitWall: (index) =>
            set((state) => {
                const corners = state.corners;
                const p1 = corners[index];
                const p2 = corners[(index + 1) % corners.length];

                const midPoint = {
                    x: (p1.x + p2.x) / 2,
                    z: (p1.z + p2.z) / 2
                };

                const newCorners = [
                    ...corners.slice(0, index + 1),
                    midPoint,
                    ...corners.slice(index + 1)
                ];

                const bounds = calculateBounds(newCorners);

                return {
                    corners: newCorners,
                    roomSize: { width: bounds.width, depth: bounds.depth },
                    roomPosition: { x: bounds.x, z: bounds.z }
                };
            }),

        setIsDragging: (isDragging) => set({ isDragging }),
        setRoomComplete: (isRoomComplete) => set({ isRoomComplete }),
        resetRoom: () => set({
            corners: initialCorners,
            roomSize: { width: initialBounds.width, depth: initialBounds.depth },
            roomPosition: { x: initialBounds.x, z: initialBounds.z },
            isRoomComplete: true,
            furniture: initialFurniture,
            selectedId: null,
            draggedItem: null
        }),

        toggleViewMode: () =>
            set((state) => ({
                viewMode: state.viewMode === '2D' ? '3D' : '2D',
            })),
        toast: null,
        showToast: (message, type) => set({ toast: { message, type, visible: true } }),
        hideToast: () => set((state) => state.toast ? { toast: { ...state.toast, visible: false } } : {}),

        activeDockCategory: null,
        setActiveDockCategory: (id) => set({ activeDockCategory: id }),

        clearFurniture: () => set({ furniture: [], selectedId: null, draggedItem: null }),

        activeSelection: null,
        setActiveSelection: (selection) => set((_state) => {
            const newSelectedId = selection?.type === 'furniture' ? (selection.id as string) : null;
            return {
                activeSelection: selection,
                selectedId: newSelectedId
            };
        }),

        deleteCorner: (index) => set((state) => {
            if (state.corners.length <= 3) return state;

            const newCorners = state.corners.filter((_, i) => i !== index);
            const bounds = calculateBounds(newCorners);

            const newSelection = state.activeSelection?.type === 'corner' && state.activeSelection.id === index
                ? null
                : state.activeSelection;

            return {
                corners: newCorners,
                roomSize: { width: bounds.width, depth: bounds.depth },
                roomPosition: { x: bounds.x, z: bounds.z },
                activeSelection: newSelection
            };
        }),
    };
});
