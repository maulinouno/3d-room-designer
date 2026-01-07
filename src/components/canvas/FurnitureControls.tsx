import { type FurnitureItem } from '../../store/useStore';

interface FurnitureControlsProps {
    item: FurnitureItem;
    updateFurniture: (id: string, updates: Partial<FurnitureItem>) => void;
    removeFurniture: (id: string) => void;
}

export const FurnitureControls = ({ }: FurnitureControlsProps) => {



    return null;
};


