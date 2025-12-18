import { useStore } from '../../store/useStore';

export const Lighting = () => {
    const roomPosition = useStore((state) => state.roomPosition);

    return (
        <group>
            <ambientLight intensity={0.4} color="#ffffff" />

            <pointLight
                position={[roomPosition.x, 2.8, roomPosition.z]}
                intensity={10}
                castShadow
                shadow-mapSize={[1024, 1024]}
                shadow-bias={-0.0001}
                distance={20}
                decay={2}
            />

        </group>
    );
};
