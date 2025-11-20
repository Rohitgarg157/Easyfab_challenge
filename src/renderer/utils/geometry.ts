import { Euler, Vector3 } from 'three';
import type { Bounds, JointVolume, Tube } from '../state/useTubeStore';

export const degToRad = (deg: number): number => (deg * Math.PI) / 180;
export const radToDeg = (rad: number): number => (rad * 180) / Math.PI;

export const eulerForward = (rotation: [number, number, number]): [number, number, number] => {
  const euler = new Euler(rotation[0], rotation[1], rotation[2], 'XYZ');
  const direction = new Vector3(0, 0, 1);
  direction.applyEuler(euler);
  return [direction.x, direction.y, direction.z];
};

export const toBounds = (box: { min: Vector3; max: Vector3 }): Bounds => ({
  min: [box.min.x, box.min.y, box.min.z],
  max: [box.max.x, box.max.y, box.max.z],
});

const overlapOnAxis = (a: Bounds, b: Bounds, axis: 0 | 1 | 2): number =>
  Math.min(a.max[axis], b.max[axis]) - Math.max(a.min[axis], b.min[axis]);

const gapOnAxis = (a: Bounds, b: Bounds, axis: 0 | 1 | 2): number =>
  Math.max(a.min[axis], b.min[axis]) - Math.min(a.max[axis], b.max[axis]);

export const computeJointVolumes = (
  tubes: Tube[],
  bounds: Record<string, Bounds>,
  previewTolerance = 12,
): JointVolume[] => {
  const result: JointVolume[] = [];
  for (let i = 0; i < tubes.length; i += 1) {
    for (let j = i + 1; j < tubes.length; j += 1) {
      const a = tubes[i];
      const b = tubes[j];
      const boundsA = bounds[a.id];
      const boundsB = bounds[b.id];
      if (!boundsA || !boundsB) continue;
      const overlaps: [number, number, number] = [
        overlapOnAxis(boundsA, boundsB, 0),
        overlapOnAxis(boundsA, boundsB, 1),
        overlapOnAxis(boundsA, boundsB, 2),
      ];
      const intersects = overlaps.every((value) => value > 0);
      if (intersects) {
        const center: [number, number, number] = [
          (Math.max(boundsA.min[0], boundsB.min[0]) + Math.min(boundsA.max[0], boundsB.max[0])) / 2,
          (Math.max(boundsA.min[1], boundsB.min[1]) + Math.min(boundsA.max[1], boundsB.max[1])) / 2,
          (Math.max(boundsA.min[2], boundsB.min[2]) + Math.min(boundsA.max[2], boundsB.max[2])) / 2,
        ];
        result.push({
          id: `${a.id}-${b.id}`,
          pair: [a.label, b.label],
          size: overlaps,
          center,
          preview: false,
        });
        continue;
      }
      const gaps: [number, number, number] = [
        Math.abs(gapOnAxis(boundsA, boundsB, 0)),
        Math.abs(gapOnAxis(boundsA, boundsB, 1)),
        Math.abs(gapOnAxis(boundsA, boundsB, 2)),
      ];
      const nearContact = gaps.filter((gap) => gap > 0).length <= 1 && Math.min(...gaps) < previewTolerance;
      if (nearContact) {
        const axis = gaps.indexOf(Math.min(...gaps)) as 0 | 1 | 2;
        const center: [number, number, number] = [
          (boundsA.min[0] + boundsA.max[0] + boundsB.min[0] + boundsB.max[0]) / 4,
          (boundsA.min[1] + boundsA.max[1] + boundsB.min[1] + boundsB.max[1]) / 4,
          (boundsA.min[2] + boundsA.max[2] + boundsB.min[2] + boundsB.max[2]) / 4,
        ];
        const size: [number, number, number] = [
          Math.max(4, Math.min(boundsA.max[0], boundsB.max[0]) - Math.max(boundsA.min[0], boundsB.min[0])),
          Math.max(4, Math.min(boundsA.max[1], boundsB.max[1]) - Math.max(boundsA.min[1], boundsB.min[1])),
          Math.max(4, Math.min(boundsA.max[2], boundsB.max[2]) - Math.max(boundsA.min[2], boundsB.min[2])),
        ];
        size[axis] = Math.max(0.8, previewTolerance - gaps[axis]);
        result.push({
          id: `${a.id}-${b.id}-preview`,
          pair: [a.label, b.label],
          size,
          center,
          preview: true,
        });
      }
    }
  }
  return result;
};


