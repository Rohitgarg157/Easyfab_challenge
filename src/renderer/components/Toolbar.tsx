import { useMemo } from 'react';
import { useTubeStore } from '../state/useTubeStore';

export const Toolbar = () => {
  const viewMode = useTubeStore((state) => state.viewMode);
  const setViewMode = useTubeStore((state) => state.setViewMode);
  const snapAngles = useTubeStore((state) => state.snapAngles);
  const setSnapAngles = useTubeStore((state) => state.setSnapAngles);
  const transformMode = useTubeStore((state) => state.transformMode);
  const setTransformMode = useTubeStore((state) => state.setTransformMode);
  const undo = useTubeStore((state) => state.undo);
  const redo = useTubeStore((state) => state.redo);
  const resetScene = useTubeStore((state) => state.resetScene);
  const history = useTubeStore((state) => state.history);
  const future = useTubeStore((state) => state.future);

  const transformModes: Array<{ label: string; value: 'translate' | 'rotate' }> = useMemo(
    () => [
      { label: 'Move', value: 'translate' },
      { label: 'Rotate', value: 'rotate' },
    ],
    [],
  );

  return (
    <div className="toolbar">
      <button
        type="button"
        className={`btn ${viewMode === 'solid' ? 'btn-primary' : 'btn-ghost'}`}
        onClick={() => setViewMode('solid')}
      >
        Solid
      </button>
      <button
        type="button"
        className={`btn ${viewMode === 'wireframe' ? 'btn-primary' : 'btn-ghost'}`}
        onClick={() => setViewMode('wireframe')}
      >
        Wireframe
      </button>
      {transformModes.map((mode) => (
        <button
          key={mode.value}
          type="button"
          className={`btn ${transformMode === mode.value ? 'btn-primary' : 'btn-ghost'}`}
          onClick={() => setTransformMode(mode.value)}
        >
          {mode.label}
        </button>
      ))}
      <button
        type="button"
        className={`btn ${snapAngles ? 'btn-primary' : 'btn-ghost'}`}
        onClick={() => setSnapAngles(!snapAngles)}
      >
        Snap 45°
      </button>
      <button type="button" className="btn" onClick={undo} disabled={!history.length}>
        Undo
      </button>
      <button type="button" className="btn" onClick={redo} disabled={!future.length}>
        Redo
      </button>
      <button type="button" className="btn btn-danger" onClick={resetScene}>
        Reset
      </button>
    </div>
  );
};


