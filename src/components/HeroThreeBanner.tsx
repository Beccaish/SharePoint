import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  detectSoftwareWebGL,
  prefersReducedMotion,
  scheduleSoftwareFrame,
} from '../utils/webglHelpers';

import heroMountainImage from '../assets/images/hero_mountain_hikers_1796774674129.jpg';

const HERO_IMAGE_URL = heroMountainImage;

const _targetPointer = new THREE.Vector2(0, 0);

export const HeroThreeBanner: React.FC<{ className?: string }> = ({ className = '' }) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const imgRef = useRef<HTMLImageElement | null>(null);
  const [imgFailed, setImgFailed] = useState(false);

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

    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 220);
    renderer.setSize(width, height);
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    // Subtle, studio-grade golden-hour atmospheric light sweep (no distortion, no noisy particles)
    const planeGeo = new THREE.PlaneGeometry(2, 2);
    const atmosphereMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uScroll: { value: 0 },
        uMouse: { value: new THREE.Vector2(0, 0) },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uScroll;
        uniform vec2 uMouse;
        varying vec2 vUv;

        void main() {
          // Soft golden-hour sun source positioned behind the alpine ridge
          vec2 sunCenter = vec2(0.72 + uMouse.x * 0.04, 0.78 - uScroll * 0.14 + uMouse.y * 0.03);
          float dist = distance(vUv, sunCenter);
          float sunHalo = exp(-dist * 3.6) * (0.14 + uScroll * 0.06);

          // Subtle diagonal sunbeam angle
          float beamAngle = (vUv.x - sunCenter.x) * 0.85 + (vUv.y - sunCenter.y) * 0.55;
          float beam = exp(-abs(beamAngle) * 5.0) * smoothstep(0.0, 0.8, 1.0 - dist) * 0.06;

          // Gentle bottom-edge depth vignette as user scrolls down
          float bottomShade = smoothstep(0.45, 0.0, vUv.y) * (0.06 + uScroll * 0.12);

          vec3 warmLight = vec3(1.0, 0.93, 0.82) * (sunHalo + beam);
          vec3 coolDepth = vec3(0.10, 0.08, 0.16) * bottomShade;

          float alpha = clamp(sunHalo + beam + bottomShade, 0.0, 0.24);
          vec3 col = warmLight + coolDepth;
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });

    const quad = new THREE.Mesh(planeGeo, atmosphereMat);
    scene.add(quad);

    let scrollTarget = 0;
    let scrollCurrent = 0;
    const pointerCurrent = new THREE.Vector2(0, 0);
    let disposed = false;
    let frameId = 0;
    let timerId = 0;
    let settled = false;

    const updateScrollTarget = () => {
      const maxScroll = Math.max(400, window.innerHeight * 0.8);
      scrollTarget = THREE.MathUtils.clamp(window.scrollY / maxScroll, 0, 1);
      if (settled && !disposed) {
        settled = false;
        requestNextFrame();
      }
    };
    updateScrollTarget();

    const handlePointerMove = (e: PointerEvent) => {
      const parent = container.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      _targetPointer.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -(((e.clientY - rect.top) / rect.height) * 2 - 1)
      );
      if (settled && !disposed) {
        settled = false;
        requestNextFrame();
      }
    };

    const handlePointerLeave = () => {
      _targetPointer.set(0, 0);
      if (settled && !disposed) {
        settled = false;
        requestNextFrame();
      }
    };

    const handleResize = () => {
      if (!container) return;
      const w = Math.max(container.clientWidth, 320);
      const h = Math.max(container.clientHeight, 220);
      renderer.setSize(w, h);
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
    window.addEventListener('scroll', updateScrollTarget, { passive: true });
    window.addEventListener('resize', handleResize);
    const parentEl = container.parentElement;
    parentEl?.addEventListener('pointermove', handlePointerMove, { passive: true });
    parentEl?.addEventListener('pointerleave', handlePointerLeave);

    const clock = new THREE.Clock();

    function tick() {
      if (disposed) return;
      const delta = Math.min(clock.getDelta(), 0.05);

      if (!reducedMotion) {
        scrollCurrent = THREE.MathUtils.damp(scrollCurrent, scrollTarget, 8, delta);
        pointerCurrent.x = THREE.MathUtils.damp(pointerCurrent.x, _targetPointer.x, 7, delta);
        pointerCurrent.y = THREE.MathUtils.damp(pointerCurrent.y, _targetPointer.y, 7, delta);

        atmosphereMat.uniforms.uScroll.value = scrollCurrent;
        atmosphereMat.uniforms.uMouse.value.copy(pointerCurrent);

        // Apply crisp, subtle GPU transform parallax to the sharp photo without distorting it
        if (imgRef.current) {
          const translateY = -scrollCurrent * 14;
          const translateX = -pointerCurrent.x * 5;
          const scale = 1.02 + scrollCurrent * 0.035;
          imgRef.current.style.transform = `translate3d(${translateX.toFixed(2)}px, ${translateY.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
        }
      }

      renderer.render(scene, camera);

      if (reducedMotion) return;

      const stillMoving =
        Math.abs(scrollCurrent - scrollTarget) > 0.0008 ||
        Math.abs(pointerCurrent.x - _targetPointer.x) > 0.0008 ||
        Math.abs(pointerCurrent.y - _targetPointer.y) > 0.0008;

      if (stillMoving) {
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
      window.removeEventListener('scroll', updateScrollTarget);
      window.removeEventListener('resize', handleResize);
      parentEl?.removeEventListener('pointermove', handlePointerMove);
      parentEl?.removeEventListener('pointerleave', handlePointerLeave);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      planeGeo.dispose();
      atmosphereMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className={`${className} overflow-hidden bg-[#6D8CB0]`}>
      {!imgFailed ? (
        <img
          ref={imgRef}
          src={HERO_IMAGE_URL}
          alt="Three colleagues looking out over sunlit mountain peaks"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="absolute inset-0 w-full h-full object-cover object-center will-change-transform"
          style={{ transform: 'scale(1.02)' }}
        />
      ) : (
        <div
          className="absolute inset-0 bg-gradient-to-br from-[#6D8CB0] via-[#9DBAD8] to-[#857360]"
          aria-hidden="true"
        />
      )}
      <div
        ref={mountRef}
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      />
    </div>
  );
};
