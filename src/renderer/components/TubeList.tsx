import { useTubeStore } from '../state/useTubeStore';

export const TubeList = () => {
  const tubes = useTubeStore((state) => state.tubes);
  const selectedId = useTubeStore((state) => state.selectedId);
  const selectTube = useTubeStore((state) => state.selectTube);

  if (!tubes.length) {
    return <p className="helper-text">No tubes in the scene yet.</p>;
  }

  return (
    <div className="tube-list">
      {tubes.map((tube) => (
        <button
          type="button"
          key={tube.id}
          className={`tube-card ${tube.id === selectedId ? 'active' : ''}`}
          onClick={() => selectTube(tube.id)}
        >
          <strong>{tube.label}</strong>
          <span>
            {tube.width} × {tube.height} × {tube.length} mm · t{tube.thickness}
          </span>
          <span>XYZ: {tube.position.map((value) => value.toFixed(0)).join(', ')}</span>
        </button>
      ))}
    </div>
  );
};


