import { useEffect } from 'react';
import { TubeScene } from './components/TubeScene';
import { TubeForm } from './components/TubeForm';
import { TubeList } from './components/TubeList';
import { JointInsights } from './components/JointInsights';
import { ActiveTubePanel } from './components/ActiveTubePanel';
import { Toolbar } from './components/Toolbar';
import { useTubeStore } from './state/useTubeStore';

export const App = () => {
  const selectTube = useTubeStore((state) => state.selectTube);
  const tubes = useTubeStore((state) => state.tubes);
  const selectedId = useTubeStore((state) => state.selectedId);

  useEffect(() => {
    if (!selectedId && tubes.length) {
      selectTube(tubes[0].id);
    }
  }, [selectTube, selectedId, tubes]);

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="brand-title">
          <span>🧩 EasyFab Joint Studio</span>
          <span className="tag">desktop prototype</span>
        </div>
        <Toolbar />
      </header>
      <main className="workspace">
        <section className="viewport">
          <TubeScene />
        </section>
        <aside className="sidebar">
          <div className="panel">
            <h2>Create Tube</h2>
            <TubeForm />
          </div>
          <div className="panel">
            <h2>Active Tube</h2>
            <ActiveTubePanel />
          </div>
          <div className="panel">
            <h2>Assembly</h2>
            <TubeList />
          </div>
          <div className="panel">
            <h2>Joints</h2>
            <JointInsights />
          </div>
        </aside>
      </main>
    </div>
  );
};


