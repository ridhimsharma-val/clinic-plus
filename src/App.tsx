import { ToothCanvas } from './components/three/ToothCanvas';
import { LenisProvider } from './hooks/useLenisGsap';

export function App() {
  return (
    <LenisProvider>
      <main className="min-h-screen bg-canvas">
        <ToothCanvas forceVisible />
      </main>
    </LenisProvider>
  );
}

export default App;
