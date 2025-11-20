import { Canvas } from '@react-three/fiber';
import { OrbitControls, TransformControls } from '@react-three/drei';
import { Box3, Color, ExtrudeGeometry, Group, MeshStandardMaterial, Path, Shape } from 'three';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { computeJointVolumes, toBounds } from '../utils/geometry';
import { JointVolume, Tube, useTubeStore } from '../state/useTubeStore';

const useTubeGeometry = (tube: Tube) =>
  useMemo(() => {
    const shape = new Shape();
    const halfWidth = tube.width / 2;
    const halfHeight = tube.height / 2;
    shape.moveTo(-halfWidth, -halfHeight);
    shape.lineTo(halfWidth, -halfHeight);
    shape.lineTo(halfWidth, halfHeight);
    shape.lineTo(-halfWidth, halfHeight);
    shape.lineTo(-halfWidth, -halfHeight);

    const hole = new Path();
    const offsetX = halfWidth - tube.thickness;
    const offsetY = halfHeight - tube.thickness;
    hole.moveTo(-offsetX, -offsetY);
    hole.lineTo(offsetX, -offsetY);
    hole.lineTo(offsetX, offsetY);
    hole.lineTo(-offsetX, offsetY);
    hole.lineTo(-offsetX, -offsetY);
    shape.holes.push(hole);

    const geometry = new ExtrudeGeometry(shape, {
      steps: 1,
      depth: tube.length,
      bevelEnabled: false,
    });
    geometry.center();
    return geometry;
  }, [tube.height, tube.length, tube.thickness, tube.width]);

const TubeMesh = ({
  tube,
  viewMode,
  onPointerDown,
  registerRef,
}: {
  tube: Tube;
  viewMode: 'solid' | 'wireframe';
  onPointerDown: () => void;
  registerRef: (id: string, ref: Group | null) => void;
}) => {
  const geometry = useTubeGeometry(tube);
  const material = useMemo(
    () =>
      new MeshStandardMaterial({
        color: new Color(tube.color),
        metalness: 0.1,
        roughness: 0.2,
        wireframe: viewMode === 'wireframe',
      }),
    [tube.color, viewMode],
  );
  const groupRef = useRef<Group>(null);
  const updateTubeBounds = useTubeStore((state) => state.updateTubeBounds);

  useEffect(() => {
    registerRef(tube.id, groupRef.current);
    return () => registerRef(tube.id, null);
  }, [registerRef, tube.id]);

  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);

  useEffect(() => {
    if (!groupRef.current) return;
    const box = new Box3().setFromObject(groupRef.current);
    updateTubeBounds(tube.id, toBounds(box));
  }, [geometry, tube.id, tube.position, tube.rotation, updateTubeBounds]);

  return (
    <group ref={groupRef} position={tube.position} rotation={tube.rotation} onPointerDown={onPointerDown}>
      <mesh geometry={geometry} material={material} castShadow receiveShadow />
    </group>
  );
};

const JointHighlight = ({ volume }: { volume: JointVolume }) => (
  <mesh position={volume.center}>
    <boxGeometry args={[Math.max(volume.size[0], 1), Math.max(volume.size[1], 1), Math.max(volume.size[2], 1)]} />
    <meshStandardMaterial
      color={volume.preview ? '#facc15' : '#f43f5e'}
      transparent
      opacity={volume.preview ? 0.25 : 0.35}
      depthWrite={false}
    />
  </mesh>
);

const SceneContents = () => {
  const tubes = useTubeStore((state) => state.tubes);
  const bounds = useTubeStore((state) => state.bounds);
  const viewMode = useTubeStore((state) => state.viewMode);
  const selectedId = useTubeStore((state) => state.selectedId);
  const selectTube = useTubeStore((state) => state.selectTube);
  const setTubeTransform = useTubeStore((state) => state.setTubeTransform);
  const snapAngles = useTubeStore((state) => state.snapAngles);
  const transformMode = useTubeStore((state) => state.transformMode);
  const [joints, setJoints] = useState<JointVolume[]>([]);
  const orbitRef = useRef<any>(null);
  const transformRef = useRef<any>(null);
  const tubeRefs = useRef<Record<string, Group | null>>({});

  const registerRef = useCallback((id: string, ref: Group | null) => {
    tubeRefs.current[id] = ref;
  }, []);

  useEffect(() => {
    const object = selectedId ? tubeRefs.current[selectedId] : null;
    if (!transformRef.current) return;
    if (object) {
      transformRef.current.attach(object);
    } else {
      transformRef.current.detach();
    }
  }, [selectedId, tubes]);

  useEffect(() => {
    const controls = transformRef.current;
    const orbit = orbitRef.current;
    if (!controls || !orbit) return;
    const onDragStart = () => {
      orbit.enabled = false;
    };
    const onDragEnd = () => {
      orbit.enabled = true;
    };
    controls.addEventListener('mouseDown', onDragStart);
    controls.addEventListener('mouseUp', onDragEnd);
    return () => {
      controls.removeEventListener('mouseDown', onDragStart);
      controls.removeEventListener('mouseUp', onDragEnd);
    };
  }, []);

  useEffect(() => {
    if (!transformRef.current) return;
    transformRef.current.setTranslationSnap(snapAngles ? 10 : undefined);
    transformRef.current.setRotationSnap(snapAngles ? Math.PI / 4 : undefined);
  }, [snapAngles]);

  useEffect(() => {
    setJoints(computeJointVolumes(tubes, bounds));
  }, [bounds, tubes]);

  const handleObjectChange = () => {
    if (!transformRef.current || !selectedId || !transformRef.current.object) return;
    const object = transformRef.current.object as Group;
    const position = object.position.toArray().slice(0, 3) as [number, number, number];
    const rotation = object.rotation.toArray().slice(0, 3) as [number, number, number];
    setTubeTransform(selectedId, position, rotation);
  };

  return (
    <>
      <color attach="background" args={['#050c17']} />
      <fog attach="fog" args={['#050c17', 20, 90]} />
      <ambientLight intensity={0.5} />
      <directionalLight position={[8, 12, 6]} intensity={0.8} castShadow shadow-mapSize={[2048, 2048]} />
      <pointLight position={[-8, 6, -6]} intensity={0.4} />
      <gridHelper args={[80, 40, '#374151', '#111827']} position={[0, -10, 0]} />
      <axesHelper args={[3]} />
      {tubes.map((tube) => (
        <TubeMesh
          key={tube.id}
          tube={tube}
          viewMode={viewMode}
          registerRef={registerRef}
          onPointerDown={() => selectTube(tube.id)}
        />
      ))}
      {selectedId && (
        <TransformControls
          ref={transformRef}
          mode={transformMode}
          enabled={Boolean(selectedId)}
          showX
          showY
          showZ
          onObjectChange={handleObjectChange}
        />
      )}
      {joints.map((volume) => (
        <JointHighlight key={volume.id} volume={volume} />
      ))}
      <OrbitControls ref={orbitRef} makeDefault enableDamping dampingFactor={0.09} maxPolarAngle={Math.PI * 0.95} />
    </>
  );
};

export const TubeScene = () => (
  <Canvas shadows camera={{ position: [8, 6, 12], fov: 45, near: 0.1, far: 200 }} style={{ width: '100%', height: '100%' }}>
    <SceneContents />
  </Canvas>
);

