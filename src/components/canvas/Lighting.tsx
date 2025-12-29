import { useStore } from '../../store/useStore';

export const Lighting = () => {
    const roomPosition = useStore((state) => state.roomPosition);

    return (
        <group>
            <ambientLight intensity={0.3} color="#ffffff" />

            <pointLight
                position={[roomPosition.x, 2.8, roomPosition.z]}
                intensity={20}
                castShadow
                shadow-mapSize={[2048, 2048]}
                shadow-bias={-0.0001}
                distance={20}
                decay={2}
            />
        </group>
    );
};
