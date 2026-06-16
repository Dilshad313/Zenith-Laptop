import React, { useEffect, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

// Custom Shader for Edge Fading
const EdgeFadeShader = {
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D uTexture;
    uniform float uOpacity;
    uniform float uEdgeFade;
    varying vec2 vUv;

    void main() {
      vec4 texColor = texture2D(uTexture, vUv);
      
      // Calculate distance from center (0.5, 0.5)
      vec2 center = vec2(0.5, 0.5);
      float dist = distance(vUv, center);
      
      // Radial fade: fully opaque inside, fades to transparent at edges
      // Standard plane diagonal is sqrt(0.5^2 + 0.5^2) = 0.707
      float startFade = 0.38 - uEdgeFade;
      float endFade = 0.50;
      float alpha = 1.0 - smoothstep(startFade, endFade, dist);
      
      // Key out extremely bright background pixels to blend even better
      // Background in images is light gray (approx rgb: 0.88, 0.90, 0.92)
      float brightness = (texColor.r + texColor.g + texColor.b) / 3.0;
      if (brightness > 0.86) {
        // Smooth transition for color keying near the edges
        float keyAlpha = 1.0 - smoothstep(0.86, 0.96, brightness);
        alpha = min(alpha, keyAlpha);
      }
      
      gl_FragColor = vec4(texColor.rgb, texColor.a * alpha * uOpacity);
    }
  `
};

export default function LaptopViewer({ onProgress, onLoaded, activeFrame }) {
  const { size } = useThree();
  const totalFrames = 151;
  const [loaded, setLoaded] = useState(false);
  
  const imagesRef = useRef([]);
  const canvasRef = useRef(null);
  const ctxRef = useRef(null);
  const textureRef = useRef(null);
  const meshRef = useRef(null);
  const shaderRef = useRef(null);
  
  const lastFrameIndex = useRef(-1);
  
  // Parallax tracking
  const targetRotationX = useRef(0);
  const targetRotationY = useRef(0);
  const basePositionY = useRef(0);

  // 1. Preload image sequence
  useEffect(() => {
    let loadedCount = 0;
    const images = [];

    // Create offscreen canvas for drawing frames
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 576; // 16:9 ratio
    canvasRef.current = canvas;
    
    const ctx = canvas.getContext('2d', { alpha: true });
    ctxRef.current = ctx;

    // Create CanvasTexture
    const texture = new THREE.CanvasTexture(canvas);
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    textureRef.current = texture;

    for (let i = 1; i <= totalFrames; i++) {
      const img = new Image();
      const frameNum = String(i).padStart(3, '0');
      img.src = `/assets/laptop_images/ezgif-frame-${frameNum}.jpg`;
      
      img.onload = () => {
        loadedCount++;
        const progress = Math.round((loadedCount / totalFrames) * 100);
        if (onProgress) onProgress(progress);
        
        if (loadedCount === totalFrames) {
          imagesRef.current = images;
          setLoaded(true);
          if (onLoaded) onLoaded();
        }
      };
      
      img.onerror = () => {
        console.error(`Error loading frame ${frameNum}`);
        loadedCount++;
        if (loadedCount === totalFrames) {
          imagesRef.current = images;
          setLoaded(true);
          if (onLoaded) onLoaded();
        }
      };
      
      images.push(img);
    }
  }, []);

  // 2. Render loop update
  useFrame((state) => {
    if (!loaded || imagesRef.current.length === 0) return;

    // A. Map activeFrame prop (1-151) directly to 0-indexed frame index
    const frameIndex = THREE.MathUtils.clamp(
      activeFrame - 1, 
      0, 
      totalFrames - 1
    );

    // B. Draw Frame to Offscreen Canvas only when changed
    if (frameIndex !== lastFrameIndex.current && imagesRef.current[frameIndex]) {
      const ctx = ctxRef.current;
      const canvas = canvasRef.current;
      const img = imagesRef.current[frameIndex];

      if (ctx && canvas && img.complete) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        
        if (textureRef.current) {
          textureRef.current.needsUpdate = true;
        }
        lastFrameIndex.current = frameIndex;
      }
    }

    // C. Mouse Parallax (Tilting)
    const pointer = state.pointer; // value between -1 and 1
    targetRotationX.current = -pointer.y * 0.12; // tilt pitch
    targetRotationY.current = pointer.x * 0.18;  // tilt yaw

    if (meshRef.current) {
      meshRef.current.rotation.x = THREE.MathUtils.lerp(
        meshRef.current.rotation.x, 
        targetRotationX.current, 
        0.05
      );
      meshRef.current.rotation.y = THREE.MathUtils.lerp(
        meshRef.current.rotation.y, 
        targetRotationY.current, 
        0.05
      );

      // Subtle vertical floating animation
      const time = state.clock.getElapsedTime();
      meshRef.current.position.y = THREE.MathUtils.lerp(
        meshRef.current.position.y,
        basePositionY.current + Math.sin(time * 1.5) * 0.08,
        0.1
      );
    }
  });

  // Calculate size of plane to fit viewport elegantly (16:9 Aspect ratio)
  const planeAspect = 16 / 9;
  let planeWidth = 7.5;
  let planeHeight = planeWidth / planeAspect;

  // Scale down plane for small screens/mobile
  if (size.width < 768) {
    planeWidth = 4.2;
    planeHeight = planeWidth / planeAspect;
  } else if (size.width < 1024) {
    planeWidth = 6.0;
    planeHeight = planeWidth / planeAspect;
  }

  return (
    <mesh ref={meshRef} position={[0, 0, 0]}>
      <planeGeometry args={[planeWidth, planeHeight]} />
      {textureRef.current && (
        <shaderMaterial
          ref={shaderRef}
          transparent={true}
          vertexShader={EdgeFadeShader.vertexShader}
          fragmentShader={EdgeFadeShader.fragmentShader}
          uniforms={{
            uTexture: { value: textureRef.current },
            uOpacity: { value: 1.0 },
            uEdgeFade: { value: 0.08 }
          }}
        />
      )}
    </mesh>
  );
}
