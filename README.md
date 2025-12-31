# 3D Room Designer

A comprehensive web-based 3D Room Designer built with **React**, **TypeScript**, **Three.js** (@react-three/fiber), and **Vite**. This application allows users to design their dream room layouts in both 2D and 3D with realistic lighting and furniture placement.

## Features

### 🎥 Interactive Visualization
- **Dual View Modes**: Seamlessly switch between **2D (Floor Plan)** and **3D (Immersive)** views.
- **Orbit Controls**: Pan, zoom, and rotate the camera to view the room from any angle.
- **Realistic Lighting**: Ambient and directional lighting simulation for a lifelike experience.

### 🏠 Room Customization
- **Dynamic Walls**: Drag walls and move corners to create unique room shapes.
- **Wall Splitting**: Add new corners to existing walls for complex layouts.
- **Smart Measurements**: Real-time dimension display for walls and room area.
- **Floor Customization**: Change floor textures and adjust scaling.

### 🛋️ Furniture & Interior
- **Drag & Drop**: Easily place furniture from the catalog into the room.
- **Smart Snapping**: Furniture automatically detects walls and snaps to them for precise placement.
- **Object Manipulation**:
  - **Move**: Reposition items freely or along axes.
  - **Rotate**: Adjust the orientation of furniture.
  - **Scale**: Resize items to fit specific spaces.
- **Catalog Categories**: Includes Tables, Beds, and Cabinets.

### 💰 Project Tools
- **Price Calculation**: Real-time summary of the total cost of all placed items.
- **Reset Function**: One-click option to clear the room and start over.
- **Product Details**: View detailed information about selected furniture items.

## Tech Stack

- **[React 19](https://react.dev/)**: specific UI Library
- **[TypeScript](https://www.typescriptlang.org/)**: Static type checking
- **[Vite](https://vitejs.dev/)**: Next Generation Frontend Tooling
- **[Three.js](https://threejs.org/)**: 3D Library
- **[@react-three/fiber](https://docs.pmnd.rs/react-three-fiber)**: React renderer for Three.js
- **[@react-three/drei](https://github.com/pmndrs/drei)**: Useful helpers for react-three-fiber
- **[@react-three/csg](https://github.com/pmndrs/react-three-csg)**: Constructive Solid Geometry for React
- **[Zustand](https://github.com/pmndrs/zustand)**: Small, fast and scalable bearbones state-management solution
- **[Postprocessing](https://github.com/pmndrs/postprocessing)**: Image effect composer for Three.js

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Development Server
```bash
npm run dev
```

### 3. Build for Production
```bash
npm run build
```

## Project Structure

- `src/components/canvas`: 3D objects and scene components (Walls, Floor, Furniture).
- `src/components/ui`: User Interface components (Controls, Furniture Dock, Price Summary).
- `src/store`: Global state management using Zustand.
- `src/data`: Static data for products and configuration.
