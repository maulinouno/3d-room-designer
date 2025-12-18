import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { useGLTF } from '@react-three/drei'
import './index.css'
import App from './App.tsx'

// Preload common assets
useGLTF.preload('/models/tile_floor.glb');
useGLTF.preload('/models/door.glb');
useGLTF.preload('/models/window.glb');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
