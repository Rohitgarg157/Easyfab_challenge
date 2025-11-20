import { ChangeEvent } from 'react';
import { degToRad, radToDeg } from '../utils/geometry';
import { Tube, useTubeStore } from '../state/useTubeStore';

const anglePresets = [0, 30, 45, 60, 90, 120, 135];

const NumberField = ({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  disabled = false,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
}) => (
  <div className="field">
    <label>{label}</label>
    <input
      type="number"
      value={Number.isNaN(value) ? 0 : value}
      onChange={(event: ChangeEvent<HTMLInputElement>) => onChange(parseFloat(event.target.value))}
      min={min}
      max={max}
      step={step}
      disabled={disabled}
    />
  </div>
);

export const ActiveTubePanel = () => {
  const selectedId = useTubeStore((state) => state.selectedId);
  const tube = useTubeStore((state) => state.tubes.find((candidate) => candidate.id === selectedId));
  const updateTube = useTubeStore((state) => state.updateTube);
  const duplicateTube = useTubeStore((state) => state.duplicateTube);
  const removeTube = useTubeStore((state) => state.removeTube);

  if (!tube) {
    return <p className="helper-text">Select or create a tube to edit its parameters.</p>;
  }

  const setPosition = (axis: 0 | 1 | 2, value: number) => {
    const position: Tube['position'] = [...tube.position];
    position[axis] = value;
    updateTube(tube.id, { position });
  };

  const setRotationDeg = (axis: 0 | 1 | 2, degrees: number) => {
    const rotation: Tube['rotation'] = [...tube.rotation];
    rotation[axis] = degToRad(degrees);
    updateTube(tube.id, { rotation });
  };

  const setDimension = (key: 'width' | 'height' | 'thickness' | 'length', value: number) => {
    updateTube(tube.id, { [key]: value });
  };

  return (
    <>
      <div className="status-row">
        <span className="status-dot" />
        <strong>{tube.label}</strong>
        <span className="tag">{tube.profile}</span>
      </div>
      <div className="controls-grid">
        <NumberField label="Width" value={tube.width} min={20} max={1000} onChange={(value) => setDimension('width', value)} />
        <NumberField
          label="Height"
          value={tube.height}
          min={20}
          max={1000}
          onChange={(value) => setDimension('height', value)}
          disabled={tube.profile === 'square'}
        />
        <NumberField label="Thickness" value={tube.thickness} min={1} max={80} onChange={(value) => setDimension('thickness', value)} />
        <NumberField label="Length" value={tube.length} min={100} max={2500} onChange={(value) => setDimension('length', value)} />
      </div>
      <p className="helper-text">Position (mm)</p>
      <div className="controls-grid">
        <NumberField label="X" value={tube.position[0]} step={5} onChange={(value) => setPosition(0, value)} />
        <NumberField label="Y" value={tube.position[1]} step={5} onChange={(value) => setPosition(1, value)} />
        <NumberField label="Z" value={tube.position[2]} step={5} onChange={(value) => setPosition(2, value)} />
      </div>
      <p className="helper-text">Rotation (degrees)</p>
      <div className="controls-grid">
        <NumberField label="Pitch" value={radToDeg(tube.rotation[0])} step={5} onChange={(value) => setRotationDeg(0, value)} />
        <NumberField label="Yaw" value={radToDeg(tube.rotation[1])} step={5} onChange={(value) => setRotationDeg(1, value)} />
        <NumberField label="Roll" value={radToDeg(tube.rotation[2])} step={5} onChange={(value) => setRotationDeg(2, value)} />
      </div>
      <div className="angle-pills">
        {anglePresets.map((preset) => (
          <button
            key={preset}
            type="button"
            className={`pill ${Math.round(radToDeg(tube.rotation[1])) === preset ? 'active' : ''}`}
            onClick={() => setRotationDeg(1, preset)}
          >
            {preset}°
          </button>
        ))}
        <button type="button" className="pill" onClick={() => updateTube(tube.id, { rotation: [0, 0, 0] })}>
          Reset
        </button>
      </div>
      <div className="toolbar">
        <button type="button" className="btn" onClick={() => duplicateTube(tube.id)}>
          Duplicate
        </button>
        <button type="button" className="btn btn-danger" onClick={() => removeTube(tube.id)}>
          Remove
        </button>
      </div>
    </>
  );
};


