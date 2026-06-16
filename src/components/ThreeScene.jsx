import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import LaptopViewer from './LaptopViewer';

// Camera Keyframes mapping scroll progress (0.0 to 1.0 of the pinned animation block) to camera positions and lookAt targets
const cameraKeyframes = [
  { scroll: 0.00, pos: [0, 0.1, 6.2], lookAt: [0, 0, 0] },       // Hero Section (closed/slight open)
  { scroll: 0.15, pos: [0, 0.25, 5.8], lookAt: [0, 0, 0] },      // Opens
  { scroll: 0.40, pos: [1.6, 0.7, 5.2], lookAt: [0, 0.15, 0] },    // Exploded View (side perspective)
  { scroll: 0.65, pos: [0.7, 0.4, 3.8], lookAt: [0.15, 0.1, 0] },  // Component Showcase (macro view)
  { scroll: 0.85, pos: [-1.8, 0.6, 6.0], lookAt: [0, 0.2, 0] },    // Website Transformation (pullback left)
  { scroll: 1.00, pos: [0, 0.1, 5.6], lookAt: [0, 0, 0] }        // Final CTA (assembled/centered)
];

// Handles camera position interpolations inside the R3F loop
function SceneController({ scrollProgress }) {
  const lerpedScroll = useRef(0);

  useFrame((state) => {
    // Smooth scroll progress using lerp
    lerpedScroll.current = THREE.MathUtils.lerp(lerpedScroll.current, scrollProgress, 0.05);
    const p = THREE.MathUtils.clamp(lerpedScroll.current, 0, 1);

    // Find active keyframe interval
    let startKf = cameraKeyframes[0];
    let endKf = cameraKeyframes[cameraKeyframes.length - 1];

    for (let i = 0; i < cameraKeyframes.length - 1; i++) {
      if (p >= cameraKeyframes[i].scroll && p <= cameraKeyframes[i + 1].scroll) {
        startKf = cameraKeyframes[i];
        endKf = cameraKeyframes[i + 1];
        break;
      }
    }

    const range = endKf.scroll - startKf.scroll;
    const localProgress = range > 0 ? (p - startKf.scroll) / range : 0;
    
    // Smooth step for cinematic transition acceleration
    const t = THREE.MathUtils.smoothstep(localProgress, 0, 1);

    // Interpolate camera position
    const targetPos = new THREE.Vector3(
      THREE.MathUtils.lerp(startKf.pos[0], endKf.pos[0], t),
      THREE.MathUtils.lerp(startKf.pos[1], endKf.pos[1], t),
      THREE.MathUtils.lerp(startKf.pos[2], endKf.pos[2], t)
    );

    // Interpolate camera target (lookAt)
    const targetLookAt = new THREE.Vector3(
      THREE.MathUtils.lerp(startKf.lookAt[0], endKf.lookAt[0], t),
      THREE.MathUtils.lerp(startKf.lookAt[1], endKf.lookAt[1], t),
      THREE.MathUtils.lerp(startKf.lookAt[2], endKf.lookAt[2], t)
    );

    // Apply values to camera
    state.camera.position.copy(targetPos);
    state.camera.lookAt(targetLookAt);
  });

  return null;
}

// Beautiful background floating spheres to create glass-like depth of field
function BackgroundSpheres() {
  return (
    <group>
      {/* Soft Cyan Sphere Top-Left */}
      <mesh position={[-6, 4, -8]}>
        <sphereGeometry args={[3.2, 32, 32]} />
        <meshBasicMaterial color="#e0f2fe" opacity={0.2} transparent />
      </mesh>
      
      {/* Soft Blue Sphere Bottom-Right */}
      <mesh position={[7, -4, -10]}>
        <sphereGeometry args={[4.5, 32, 32]} />
        <meshBasicMaterial color="#dbeafe" opacity={0.25} transparent />
      </mesh>

      {/* Subtle White Sphere Center-Left */}
      <mesh position={[-4, -5, -6]}>
        <sphereGeometry args={[2.0, 32, 32]} />
        <meshBasicMaterial color="#f0f9ff" opacity={0.15} transparent />
      </mesh>
    </group>
  );
}

export default function ThreeScene({ onProgress, onLoaded, scrollProgress, activeFrame }) {
  return (
    <div className="canvas-container">
      <Canvas
        camera={{ position: [0, 0.1, 6.2], fov: 45 }}
        gl={{ antialias: true, alpha: true }}
      >
        {/* Lights */}
        <ambientLight intensity={1.2} />
        
        {/* Subtle key light from front-right */}
        <directionalLight position={[5, 4, 6]} intensity={1.8} />
        
        {/* Fill light from left */}
        <directionalLight position={[-6, 2, 4]} intensity={0.8} />
        
        {/* Rim light from behind for edge separation */}
        <directionalLight position={[0, 5, -8]} intensity={1.2} color="#eff6ff" />
        
        {/* Neon blue point light below to reflect in silver metal */}
        <pointLight position={[0, -2.5, 2]} intensity={2.0} color="#0ea5e9" />

        {/* 3D Scene Components */}
        <BackgroundSpheres />
        
        {/* Tech dust sparkles floating in space */}
        <Sparkles 
          count={60} 
          scale={10} 
          size={5} 
          speed={0.3} 
          color="#38bdf8" 
          opacity={0.5} 
        />
        
        <LaptopViewer 
          onProgress={onProgress} 
          onLoaded={onLoaded} 
          scrollProgress={scrollProgress} 
          activeFrame={activeFrame}
        />

        {/* Scene controller for camera animations */}
        <SceneController scrollProgress={scrollProgress} />
      </Canvas>
    </div>
  );
}
