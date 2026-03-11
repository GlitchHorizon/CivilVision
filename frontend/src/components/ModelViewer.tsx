'use client';

import React, { Suspense, useLayoutEffect, useMemo } from 'react';
import { Canvas, useLoader } from '@react-three/fiber';
import { OrbitControls, useGLTF, Environment, Bounds, Grid } from '@react-three/drei';
import * as THREE from 'three';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';

// Common function to format materials and center the geometry
function setupScene(scene: THREE.Object3D, isRawGeometry = false) {
  scene.traverse((node) => {
    if ((node as THREE.Mesh).isMesh) {
      const mesh = node as THREE.Mesh;
      
      // If it's pure geometry like STL or OBJ without MTL, force our custom blue material
      if (isRawGeometry) {
        mesh.material = new THREE.MeshStandardMaterial({
          color: '#2563eb', // Stronger blue
          roughness: 0.4,
          metalness: 0.3,
          side: THREE.DoubleSide
        });
      } else if (mesh.material) {
        // Otherwise, just ensure existing GLTF materials render double-sided
        if (Array.isArray(mesh.material)) {
          mesh.material.forEach(m => {
            m.side = THREE.DoubleSide;
            m.needsUpdate = true;
          });
        } else {
          mesh.material.side = THREE.DoubleSide;
          mesh.material.needsUpdate = true;
        }
      }
      
      mesh.castShadow = true;
      mesh.receiveShadow = true;
    }
  });

  scene.position.set(0, 0, 0);
  scene.updateMatrixWorld();

  const box = new THREE.Box3().setFromObject(scene);
  const center = box.getCenter(new THREE.Vector3());

  scene.position.x = -center.x;
  scene.position.z = -center.z;
  scene.position.y = -box.min.y;
}

// Separate components for each loader so Hooks are called optimally
function GltfModel({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  const clonedScene = useMemo(() => scene.clone(), [scene]);
  
  useLayoutEffect(() => {
    if (clonedScene) setupScene(clonedScene, false);
  }, [clonedScene]);

  return <primitive object={clonedScene} />;
}

function ObjModel({ url }: { url: string }) {
  const obj = useLoader(OBJLoader, url);
  const clonedObj = useMemo(() => obj.clone(), [obj]);

  useLayoutEffect(() => {
    if (clonedObj) setupScene(clonedObj, true);
  }, [clonedObj]);

  return <primitive object={clonedObj} />;
}

function StlModel({ url }: { url: string }) {
  const geometry = useLoader(STLLoader, url);
  
  // STL loader returns pure geometry, hook it inside a mesh
  const mesh = useMemo(() => {
    return new THREE.Mesh(
      geometry,
      new THREE.MeshStandardMaterial({ color: '#2563eb', roughness: 0.4, metalness: 0.3, side: THREE.DoubleSide })
    );
  }, [geometry]);

  useLayoutEffect(() => {
    if (mesh) setupScene(mesh, true);
  }, [mesh]);

  return <primitive object={mesh} />;
}

// Router component
function ModelRouter({ url }: { url: string }) {
  const lowerUrl = url.toLowerCase();
  if (lowerUrl.includes('.obj')) return <ObjModel url={url} />;
  if (lowerUrl.includes('.stl')) return <StlModel url={url} />;
  // GLTF/GLB is default
  return <GltfModel url={url} />;
}

export interface ModelViewerHandle {
  exportScene: () => void;
}

// Inner component that actually has access to the Three.js context
function ExportHandler({ exportRef }: { exportRef: React.MutableRefObject<(() => void) | null> }) {
  const { scene } = require('@react-three/fiber').useThree();

  useLayoutEffect(() => {
    if (scene) {
      exportRef.current = async () => {
        const { GLTFExporter } = await import('three/examples/jsm/exporters/GLTFExporter.js');
        const exporter = new GLTFExporter();
        
        // We only want to export the model, not the grid/lights which are in the main scene
        // so we traverse to find the actual loaded model group
        let modelGroup: THREE.Object3D | null = null;
        scene.traverse((node: THREE.Object3D) => {
           // We know our custom models are primitives wrapped inside Bounds
           // We can heuristically find the group containing the mesh
           const isMeshNode = (node as THREE.Mesh).isMesh;
           if (!modelGroup && (node.type === 'Group' || node.type === 'Scene' || isMeshNode) && node.parent?.type !== 'Scene') {
              if (node.children.some(c => (c as THREE.Mesh).isMesh) || isMeshNode) {
                // To avoid exporting OrbitControls or GridHelper, we just export the first major mesh/group
                if (node.type !== 'GridHelper' && node.name !== 'Grid') {
                  modelGroup = node;
                }
              }
           }
        });

        const exportTarget = modelGroup || scene;

        exporter.parse(
          exportTarget,
          (gltf) => {
            const blob = new Blob([gltf as ArrayBuffer], { type: 'model/gltf-binary' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.style.display = 'none';
            link.href = url;
            link.download = 'exported_model.glb';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
          },
          (error) => {
            console.error('An error happened during export:', error);
          },
          { binary: true } // Export as GLB
        );
      };
    }
  }, [scene, exportRef]);

  return null;
}

const ModelViewer = React.forwardRef<ModelViewerHandle, { url: string }>(({ url }, ref) => {
  const exportFnRef = React.useRef<(() => void) | null>(null);

  React.useImperativeHandle(ref, () => ({
    exportScene: () => {
      if (exportFnRef.current) {
        exportFnRef.current();
      } else {
        console.warn("Export function not ready yet.");
      }
    }
  }));

  return (
    <div className="w-full h-full bg-gradient-to-br from-gray-900 to-black rounded-lg shadow-2xl overflow-hidden relative">
      <Canvas shadows dpr={[1, 2]} camera={{ position: [4, 4, 4], fov: 50 }}>
        <ExportHandler exportRef={exportFnRef} />
        <color attach="background" args={['#09090b']} />
        <ambientLight intensity={0.8} />
        <directionalLight position={[10, 10, 10]} intensity={1.5} castShadow />
        <directionalLight position={[-10, 10, -10]} intensity={0.5} />
        <Environment preset="city" />
        
        <Suspense fallback={null}>
          <Bounds fit clip observe margin={1.2}>
            <ModelRouter url={url} />
          </Bounds>
          {/* Infinite grid ground */}
          <Grid 
            name="Grid"
            position={[0, -0.01, 0]} 
            infiniteGrid 
            fadeDistance={50} 
            sectionColor="#3b82f6" 
            cellColor="#27272a" 
            cellThickness={0.5} 
            sectionThickness={1} 
          />
        </Suspense>
        <OrbitControls makeDefault autoRotate autoRotateSpeed={0.5} maxPolarAngle={Math.PI / 2 - 0.05} />
      </Canvas>
      <div className="absolute top-4 left-4 text-white/50 text-sm font-medium tracking-wider">
        3D VIEWER {url.includes('glb') ? 'GLB' : 'OBJ/STL'}
      </div>
    </div>
  );
});

ModelViewer.displayName = 'ModelViewer';
export default ModelViewer;
