import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const VERTEX_SHADER = `
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uPointerActive;
  uniform float uPixelRatio;

  attribute float aSize;
  attribute vec3 aColor;
  attribute float aPhase;

  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vColor = aColor;
    vec3 pos = position;

    float wave = sin(uTime * 0.55 + aPhase) * 0.14;
    float wave2 = cos(uTime * 0.38 + aPhase * 1.3) * 0.10;
    pos.x += wave;
    pos.y += wave2;
    pos.z += sin(uTime * 0.45 + pos.x * 0.6) * 0.12;

    vec3 pointerPos = vec3(uPointer.x * 4.5, uPointer.y * 3.0, 0.5);
    vec3 diff = pos - pointerPos;
    float dist = length(diff);
    float radius = 2.4;
    if (dist < radius && uPointerActive > 0.01) {
      float force = (1.0 - dist / radius);
      force = force * force * uPointerActive * 1.15;
      vec3 dir = normalize(diff + vec3(0.0001));
      pos += dir * force;
      pos.z += force * 0.45;
    }

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = aSize * uPixelRatio * (18.0 / max(1.0, -mvPosition.z));

    vAlpha = clamp(0.45 + (pos.z + 2.0) * 0.15, 0.25, 0.92);
  }
`;

const FRAGMENT_SHADER = `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    float strength = 1.0 - smoothstep(0.05, 0.5, d);
    strength = pow(strength, 1.6);

    gl_FragColor = vec4(vColor, strength * vAlpha);
  }
`;

function checkWebGLAvailable() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

export default function ParticleBackground() {
  const mountRef = useRef(null);
  const [webglAvailable] = useState(checkWebGLAvailable);

  useEffect(() => {
    if (!webglAvailable) return;
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: false,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const width = window.innerWidth;
    const height = window.innerHeight;
    const isMobile = width < 640;
    const isTablet = width >= 640 && width < 1024;
    const count = isMobile ? 1400 : isTablet ? 3000 : 5200;
    const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);

    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height);
    renderer.setClearColor(0x060b18, 1);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, 10.5);

    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const phases = new Float32Array(count);

    const white = new THREE.Color('#F4F7FC');
    const grey = new THREE.Color('#5A6E94');
    const lavender = new THREE.Color('#2E7BFF');

    for (let i = 0; i < count; i++) {
      const u = Math.random() * Math.PI * 2;
      const v = Math.random() * Math.PI * 2;

      const majorR = 3.15 + Math.sin(u * 3.0) * 0.25;
      const minorR = (0.65 + Math.random() * 0.72) * (0.85 + 0.2 * Math.cos(u * 2.0));

      const x = (majorR + minorR * Math.cos(v)) * Math.cos(u);
      const y = (majorR + minorR * Math.cos(v)) * Math.sin(u) * 0.78;
      const z = minorR * Math.sin(v) + Math.sin(u * 2.0) * 0.45;

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      const roll = Math.random();
      const c = roll < 0.13 ? lavender : roll < 0.55 ? white : grey;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;

      sizes[i] = roll < 0.13 ? 1.9 + Math.random() * 1.4 : 1.0 + Math.random() * 1.3;
      phases[i] = Math.random() * Math.PI * 2;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));

    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms: {
        uTime: { value: 0 },
        uPointer: { value: new THREE.Vector2(0, 0) },
        uPointerActive: { value: 0 },
        uPixelRatio: { value: dpr },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(geometry, material);
    points.rotation.x = 0.32;
    points.rotation.y = -0.18;
    scene.add(points);

    const targetPointer = new THREE.Vector2(0, 0);
    let pointerActiveTarget = 0;

    const updatePointer = (clientX, clientY) => {
      targetPointer.x = (clientX / window.innerWidth) * 2 - 1;
      targetPointer.y = -(clientY / window.innerHeight) * 2 + 1;
      pointerActiveTarget = 1;
    };

    const onMouseMove = (e) => updatePointer(e.clientX, e.clientY);
    const onTouchMove = (e) => {
      if (e.touches?.[0]) {
        updatePointer(e.touches[0].clientX, e.touches[0].clientY);
      }
    };
    const onPointerLeave = () => {
      pointerActiveTarget = 0;
    };

    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('mouseleave', onPointerLeave);
    window.addEventListener('resize', onResize);

    let rafId = null;
    let lastTime = performance.now();

    const renderFrame = (now) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!prefersReducedMotion) {
        material.uniforms.uTime.value += dt;
        points.rotation.z += dt * 0.035;
      }

      material.uniforms.uPointer.value.lerp(targetPointer, 0.08);
      material.uniforms.uPointerActive.value +=
        (pointerActiveTarget - material.uniforms.uPointerActive.value) * 0.06;
      pointerActiveTarget *= 0.985;

      camera.position.x += (targetPointer.x * 0.45 - camera.position.x) * 0.04;
      camera.position.y += (targetPointer.y * 0.35 - camera.position.y) * 0.04;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);

      if (!prefersReducedMotion && !document.hidden) {
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        if (rafId) cancelAnimationFrame(rafId);
        rafId = null;
      } else if (!prefersReducedMotion && !rafId) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    renderer.render(scene, camera);
    if (!prefersReducedMotion) {
      rafId = requestAnimationFrame(renderFrame);
    }

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('mouseleave', onPointerLeave);
      window.removeEventListener('resize', onResize);

      geometry.dispose();
      material.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [webglAvailable]);

  if (!webglAvailable) {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-[#060B18]"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 50%, rgba(46, 123, 255, 0.14) 0%, rgba(6, 11, 24, 0) 60%)',
        }}
      />
    );
  }

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0"
    />
  );
}
