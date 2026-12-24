import { ToothCanvas } from './components/three/ToothCanvas';
import { LenisProvider } from './hooks/useLenisGsap';

export function App() {
  return (
    <LenisProvider>
      <main className="min-h-screen bg-transparent">
        <ToothCanvas forceVisible />
      </main>
    </LenisProvider>
  );
}

export default App;
