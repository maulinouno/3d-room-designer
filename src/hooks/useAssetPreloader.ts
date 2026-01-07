import { useEffect } from 'react';
import { useGLTF } from '@react-three/drei';
import products from '../data/products.json';

useGLTF.setDecoderPath('/draco/');

export const useAssetPreloader = () => {
    useEffect(() => {
        const glbPaths: string[] = [];

        products.forEach(category => {
            category.items.forEach(item => {
                if (item.glb) {
                    glbPaths.push(item.glb);
                }
            });
        });

        glbPaths.forEach(path => {
            useGLTF.preload(path, '/draco/');
        });

    }, []);
};
