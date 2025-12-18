import { Scene } from './components/canvas/Scene';
import { Overlay } from './components/ui/Overlay';
import { Loader } from '@react-three/drei';
import './index.css';

function App() {
  return (
    <div className="App">
      <Scene />
      <Overlay />
      <Loader />
    </div>
  );
}

export default App;
