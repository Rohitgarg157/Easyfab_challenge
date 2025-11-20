import { useMemo } from 'react';
import { computeJointVolumes } from '../utils/geometry';
import { useTubeStore } from '../state/useTubeStore';

export const JointInsights = () => {
  const tubes = useTubeStore((state) => state.tubes);
  const bounds = useTubeStore((state) => state.bounds);

  const joints = useMemo(() => computeJointVolumes(tubes, bounds), [tubes, bounds]);

  if (!joints.length) {
    return <p className="helper-text">Move tubes so their envelopes touch to preview joints.</p>;
  }

  return (
    <div className="joint-list">
      {joints.map((joint) => (
        <div key={joint.id} className="joint-chip">
          <strong>
            {joint.pair[0]} &amp; {joint.pair[1]}
          </strong>
          <div>
            {joint.preview ? 'preview · ' : ''}
            {joint.size.map((value) => value.toFixed(0)).join(' × ')} mm
          </div>
        </div>
      ))}
    </div>
  );
};


