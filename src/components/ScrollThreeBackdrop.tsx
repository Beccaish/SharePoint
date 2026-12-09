import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import {
  detectSoftwareWebGL,
  prefersReducedMotion,
  scheduleSoftwareFrame,
} from '../utils/webglHelpers';

export const ScrollThreeBackdrop: React.FC = () => {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const reducedMotion = prefersReducedMotion();
    const isSoftwareGl = detectSoftwareWebGL();

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0xf3f2f5, 0.055);

    const camera = new THREE.PerspectiveCamera(
      40,
      window.innerWidth / Math.max(window.innerHeight, 1),
      0.1,
      80
    );
    camera.position.set(0, 4.2, 14);
    camera.lookAt(0, 0, -4);

    // Calm, architectural topographic contour terrain mesh that responds ONLY to scroll
    const terrainGeo = new THREE.PlaneGeometry(34, 24, 56, 40);
    terrainGeo.rotateX(-Math.PI / 2.2);

    const posAttr = terrainGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const z = posAttr.getZ(i);
      const ridge =
        Math.sin(x * 0.28) * Math.cos(z * 0.32) * 0.85 +
        Math.sin(x * 0.14 + z * 0.18) * 0.55;
      posAttr.setY(i, ridge - 2.6);
    }
    terrainGeo.computeVertexNormals();

    const terrainMat = new THREE.MeshBasicMaterial({
      color: 0xc9c4d4,
      wireframe: true,
      transparent: true,
      opacity: 0.26,
    });
    const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
    scene.add(terrainMesh);

    // Single whisper-thin horizontal horizon accent curve
    const accentPoints: THREE.Vector3[] = [];
    for (let i = 0; i <= 32; i++) {
      const t = i / 32;
      const x = -16 + t * 32;
      const y = -1.6 + Math.sin(t * Math.PI * 2) * 0.45;
      const z = -4.5 + Math.cos(t * Math.PI * 2) * 1.2;
      accentPoints.push(new THREE.Vector3(x, y, z));
    }
    const accentGeo = new THREE.BufferGeometry().setFromPoints(accentPoints);
    const accentMat = new THREE.LineBasicMaterial({
      color: 0xb8007e,
      transparent: true,
      opacity: 0.16,
    });
    const accentLine = new THREE.Line(accentGeo, accentMat);
    scene.add(accentLine);

    let scrollTarget = 0;
    let scrollCurrent = 0;
    let disposed = false;
    let frameId = 0;
    let timerId = 0;
    let settled = false;

    const updateScroll = () => {
      const scrollable = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      scrollTarget = THREE.MathUtils.clamp(window.scrollY / scrollable, 0, 1);
      if (settled && !disposed) {
        settled = false;
        requestNextFrame();
      }
    };
    updateScroll();

    const handleResize = () => {
      camera.aspect = window.innerWidth / Math.max(window.innerHeight, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
      if (settled && !disposed) {
        settled = false;
        requestNextFrame();
      }
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      cancelAnimationFrame(frameId);
      clearTimeout(timerId);
    };

    const handleContextRestored = () => {
      if (!disposed) {
        settled = false;
        requestNextFrame();
      }
    };

    function requestNextFrame() {
      if (disposed) return;
      if (isSoftwareGl) {
        scheduleSoftwareFrame(renderer, tick, (id) => {
          timerId = id;
        });
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);
    window.addEventListener('scroll', updateScroll, { passive: true });
    window.addEventListener('resize', handleResize);

    const clock = new THREE.Clock();

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);

      if (!reducedMotion) {
        scrollCurrent = THREE.MathUtils.damp(scrollCurrent, scrollTarget, 7, delta);

        // Smooth, calm architectural glide strictly driven by page scroll
        terrainMesh.position.z = scrollCurrent * 4.5;
        terrainMesh.rotation.y = (scrollCurrent - 0.5) * 0.14;
        accentLine.position.y = -scrollCurrent * 1.4;
        camera.position.y = 4.2 - scrollCurrent * 1.6;
        camera.lookAt(0, -scrollCurrent * 0.8, -4);
      }

      renderer.render(scene, camera);

      if (reducedMotion) return;

      if (Math.abs(scrollCurrent - scrollTarget) > 0.0005) {
        requestNextFrame();
      } else {
        settled = true;
      }
    }

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(timerId);
      window.removeEventListener('scroll', updateScroll);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      terrainGeo.dispose();
      terrainMat.dispose();
      accentGeo.dispose();
      accentMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="fixed inset-0 z-0 pointer-events-none"
      aria-hidden="true"
    />
  );
};
