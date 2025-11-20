import { FormEvent, useMemo, useState } from 'react';
import { TubeProfile, useTubeStore } from '../state/useTubeStore';

const anglePresets = [30, 45, 60, 90, 120, 135];

export const TubeForm = () => {
  const addTube = useTubeStore((state) => state.addTube);
  const tubes = useTubeStore((state) => state.tubes);
  const selectedId = useTubeStore((state) => state.selectedId);

  const [profile, setProfile] = useState<TubeProfile>('rectangular');
  const [width, setWidth] = useState(120);
  const [height, setHeight] = useState(60);
  const [thickness, setThickness] = useState(5);
  const [length, setLength] = useState(350);
  const [angle, setAngle] = useState(45);
  const [parentId, setParentId] = useState<string | undefined>(undefined);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    addTube({
      profile,
      width,
      height: profile === 'square' ? width : height,
      thickness,
      length,
      parentId: parentId || selectedId,
      angle,
    });
  };

  const parentOptions = useMemo(
    () => [{ id: '', label: 'Free placement' }, ...tubes.map((tube) => ({ id: tube.id, label: tube.label }))],
    [tubes],
  );

  return (
    <form className="controls-grid" onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="profile">Tube Profile</label>
        <select
          id="profile"
          value={profile}
          onChange={(event) => setProfile(event.target.value as TubeProfile)}
        >
          <option value="rectangular">Rectangular</option>
          <option value="square">Square</option>
        </select>
      </div>
      <div className="field">
        <label htmlFor="width">Width (mm)</label>
        <input
          id="width"
          type="number"
          min={20}
          max={800}
          value={width}
          onChange={(event) => setWidth(parseFloat(event.target.value))}
        />
      </div>
      {profile === 'rectangular' && (
        <div className="field">
          <label htmlFor="height">Height (mm)</label>
          <input
            id="height"
            type="number"
            min={20}
            max={800}
            value={height}
            onChange={(event) => setHeight(parseFloat(event.target.value))}
          />
        </div>
      )}
      <div className="field">
        <label htmlFor="thickness">Thickness (mm)</label>
        <input
          id="thickness"
          type="number"
          min={1}
          max={80}
          value={thickness}
          onChange={(event) => setThickness(parseFloat(event.target.value))}
        />
      </div>
      <div className="field">
        <label htmlFor="length">Tube Length (mm)</label>
        <input
          id="length"
          type="number"
          min={100}
          max={2000}
          value={length}
          onChange={(event) => setLength(parseFloat(event.target.value))}
        />
      </div>
      <div className="field">
        <label htmlFor="angle">Joint Angle</label>
        <input
          id="angle"
          type="number"
          min={0}
          max={180}
          value={angle}
          onChange={(event) => setAngle(parseFloat(event.target.value))}
        />
        <div className="angle-pills">
          {anglePresets.map((preset) => (
            <button
              key={preset}
              type="button"
              className={`pill ${preset === angle ? 'active' : ''}`}
              onClick={() => setAngle(preset)}
            >
              {preset}°
            </button>
          ))}
        </div>
      </div>
      <div className="field">
        <label htmlFor="parent">Attach to</label>
        <select id="parent" value={parentId ?? ''} onChange={(event) => setParentId(event.target.value || undefined)}>
          {parentOptions.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label>&nbsp;</label>
        <button className="btn btn-primary" type="submit">
          Add Tube
        </button>
      </div>
    </form>
  );
};


