import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import {
  makeDotTexture,
  createNebulaSky,
  createStarfield,
  createCentralGalaxy,
  createGalaxy
} from '../lib/sceneBuilders.js';

const shortName = (name) => (name.includes('·') ? name.split('·').pop().trim() : name);

/**
 * Universo 3D: galaxia central + 8 galaxias que giran y orbitan.
 * La escena se construye UNA sola vez; los cambios de foto se aplican a la
 * textura en vivo y los textos viven en React (nada se reconstruye al escribir).
 */
export default function UniverseCanvas({
  galaxies,
  hasEntered,
  selectedId,
  onSelect,
  reducedMotion,
  isMobile,
  onReady,
  onError
}) {
  const containerRef = useRef(null);
  const labelRefs = useRef({});
  const entriesRef = useRef([]);
  const galaxiesRef = useRef(galaxies);
  galaxiesRef.current = galaxies;
  const live = useRef({});
  live.current = { hasEntered, selectedId, onSelect, reducedMotion, isMobile };
  const callbacks = useRef({});
  callbacks.current = { onReady, onError };

  // Foto nueva => se actualiza la textura, sin reconstruir la escena
  useEffect(() => {
    entriesRef.current.forEach((entry) => {
      const g = galaxies.find((x) => x.id === entry.id);
      if (g && g.imageUrl !== entry.lastImage) {
        entry.lastImage = g.imageUrl;
        entry.tex.setImage(g.imageUrl);
      }
    });
  }, [galaxies]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;

    const mobile = live.current.isMobile;
    const tracked = [];
    const track = (o) => {
      tracked.push(o);
      return o;
    };

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !mobile,
        powerPreference: 'high-performance',
        alpha: false
      });
    } catch (err) {
      callbacks.current.onError?.(err);
      return undefined;
    }

    const w0 = container.clientWidth || window.innerWidth;
    const h0 = container.clientHeight || window.innerHeight;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.75);
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(w0, h0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.domElement.style.touchAction = 'none';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#020207');
    scene.fog = new THREE.FogExp2('#020207', 0.0042);

    const fov = mobile ? 54 : 44;
    const camera = new THREE.PerspectiveCamera(fov, w0 / h0, 0.1, 400);

    // Escala adaptada: en móvil las órbitas son más compactas y las galaxias más grandes
    const orbitScale = mobile ? 0.68 : 1;
    const sizeScale = mobile ? 1.35 : 1;
    const maxOrbit = Math.max(...galaxiesRef.current.map((g) => g.orbitRadius)) * orbitScale;

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.rotateSpeed = 0.7;
    controls.zoomSpeed = 0.8;
    controls.minDistance = 5;
    controls.maxPolarAngle = Math.PI * 0.84;
    controls.minPolarAngle = Math.PI * 0.08;

    // Encuadre general según la proporción de pantalla (vertical u horizontal)
    const viewDir = new THREE.Vector3(0, 0.5, 0.86).normalize();
    let overviewDist = 50;
    const updateOverview = (w, h) => {
      const aspect = w / h;
      const half = maxOrbit * (mobile ? 1.05 : 0.86);
      overviewDist = half / (Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * Math.min(aspect, 1.15));
      controls.maxDistance = overviewDist * 1.5;
    };
    updateOverview(w0, h0);
    camera.position.copy(viewDir).multiplyScalar(overviewDist * 1.35);

    const dot = track(makeDotTexture());
    const anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());

    const sky = createNebulaSky(scene, track);
    const { stars, dust } = createStarfield(scene, { isMobile: mobile, dot, orbitMax: maxOrbit }, track);
    const center = createCentralGalaxy(scene, { isMobile: mobile, dot }, track);

    const entries = galaxiesRef.current.map((g) =>
      createGalaxy(scene, g, { isMobile: mobile, orbitScale, sizeScale, dot, anisotropy }, track)
    );
    entriesRef.current = entries;
    const hitMeshes = entries.map((e) => e.hit);

    // Resplandor (bloom) + tono cinematográfico. Si el dispositivo no lo soporta, se omite.
    let composer = null;
    try {
      composer = new EffectComposer(renderer);
      composer.setPixelRatio(pixelRatio);
      composer.setSize(w0, h0);
      composer.addPass(new RenderPass(scene, camera));
      composer.addPass(new UnrealBloomPass(new THREE.Vector2(w0, h0), mobile ? 0.42 : 0.65, 0.6, 0.34));
      composer.addPass(new OutputPass());
    } catch {
      composer = null;
    }

    // ---------------------------------------------------------- selección
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let down = null;
    let hoveredId = null;
    const setPointer = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    };
    const pick = () => {
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitMeshes, false);
      return hits.length ? hits[0].object.userData.galaxyId : null;
    };
    const onDown = (e) => {
      down = { x: e.clientX, y: e.clientY, t: performance.now() };
    };
    const onMove = (e) => {
      if (e.pointerType === 'touch') return;
      if (!live.current.hasEntered || live.current.selectedId) {
        if (hoveredId) {
          hoveredId = null;
          renderer.domElement.style.cursor = 'auto';
        }
        return;
      }
      setPointer(e);
      const id = pick();
      if (id !== hoveredId) {
        hoveredId = id;
        renderer.domElement.style.cursor = id ? 'pointer' : 'grab';
      }
    };
    const onUp = (e) => {
      if (!down || !live.current.hasEntered || live.current.selectedId) return;
      const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
      const dt = performance.now() - down.t;
      down = null;
      if (moved > 10 || dt > 700) return; // fue un arrastre, no un toque
      setPointer(e);
      const id = pick();
      if (id) live.current.onSelect?.(id);
    };
    const el = renderer.domElement;
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', () => (down = null));

    // ---------------------------------------------------------- tamaño
    const resize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer?.setSize(w, h);
      updateOverview(w, h);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    // ---------------------------------------------------------- animación
    const clock = new THREE.Clock();
    const camTarget = new THREE.Vector3();
    const lookTarget = new THREE.Vector3();
    const worldPos = new THREE.Vector3();
    const proj = new THREE.Vector3();
    const radial = new THREE.Vector3();
    const side = new THREE.Vector3();
    const toCam = new THREE.Vector3();
    const faceQ = new THREE.Quaternion();
    const NORMAL = new THREE.Vector3(0, 0.976, 0.218).normalize(); // normal del disco
    const wantScale = new THREE.Vector3();

    let prevEntered = live.current.hasEntered;
    let prevSel = live.current.selectedId;
    let transitioning = false;
    let raf = 0;

    callbacks.current.onReady?.();

    const animate = () => {
      raf = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      const { hasEntered: entered, selectedId: sel, reducedMotion: reduced, isMobile: mob } = live.current;

      if (entered !== prevEntered || sel !== prevSel) {
        transitioning = true;
        prevEntered = entered;
        prevSel = sel;
      }
      controls.enabled = entered && !sel && !transitioning;

      if (!reduced) {
        center.disc.rotation.z -= dt * 0.16;
        center.stars.rotation.y += dt * 0.2;
        stars.rotation.y += dt * 0.004;
        dust.rotation.y += dt * 0.02;
        const pulse = 1.25 + Math.sin(elapsed * 1.6) * 0.04;
        center.corona.scale.set(pulse, 0.55, pulse);
      }

      const speed = reduced ? 0.15 : sel ? 0.035 : 1;
      const w = renderer.domElement.clientWidth;
      const h = renderer.domElement.clientHeight;

      entries.forEach((en) => {
        const isSel = sel === en.id;
        const isHover = hoveredId === en.id;
        en.angle += en.data.orbitSpeed * dt * speed;
        en.orbitGroup.position.set(Math.cos(en.angle) * en.orbitRadius, 0, Math.sin(en.angle) * en.orbitRadius);

        const rot = reduced ? 0.1 : isSel ? 0.4 : 1;
        en.spiral.rotation.y += en.data.rotationSpeed * dt * rot;
        en.disc.rotation.z += en.data.rotationSpeed * 0.45 * dt * rot;

        wantScale.setScalar(isSel ? 1.18 : isHover ? 1.1 : 1);
        en.tiltGroup.scale.lerp(wantScale, 0.1);

        // La galaxia seleccionada se gira hacia la cámara; al volver recupera su inclinación
        if (isSel) {
          en.orbitGroup.getWorldPosition(worldPos);
          toCam.copy(camera.position).sub(worldPos).normalize();
          faceQ.setFromUnitVectors(NORMAL, toCam).premultiply(en.planeInv);
          en.tiltGroup.quaternion.slerp(faceQ, 0.06);
        } else {
          en.tiltGroup.quaternion.slerp(en.baseQuat, 0.05);
        }

        en.bulgeMat.opacity = isSel ? 0.16 : isHover ? 0.13 : 0.1;
        en.orbitMat.opacity = isSel || isHover ? 0.5 : sel ? 0.08 : 0.2;

        // Etiqueta flotante proyectada sobre la escena
        const label = labelRefs.current[en.id];
        if (label) {
          if (!entered || sel) {
            label.style.opacity = '0';
          } else {
            en.orbitGroup.getWorldPosition(proj);
            proj.y += en.radius * 1.3;
            proj.project(camera);
            if (proj.z > 1) {
              label.style.opacity = '0';
            } else {
              const sx = (proj.x * 0.5 + 0.5) * w;
              const sy = (-proj.y * 0.5 + 0.5) * h;
              label.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0) translate(-50%, -100%) scale(${isHover ? 1.08 : 0.95})`;
              label.style.opacity = isHover ? '1' : '0.85';
            }
          }
        }
      });

      // Cámara cinematográfica
      const a = 1 - Math.exp(-dt * 2.6);
      if (!entered) {
        camTarget.copy(viewDir).multiplyScalar(overviewDist * 1.35);
        lookTarget.set(0, 0, 0);
        camera.position.lerp(camTarget, a);
        controls.target.lerp(lookTarget, a);
        transitioning = false;
      } else if (sel) {
        const en = entries.find((e) => e.id === sel);
        if (en) {
          en.orbitGroup.getWorldPosition(worldPos);
          radial.copy(worldPos).setY(0);
          if (radial.lengthSq() < 0.01) radial.set(0, 0, 1);
          radial.normalize();
          side.set(-radial.z, 0, radial.x).multiplyScalar(mob ? 0.4 : 1.1);
          const dist = en.radius * (mob ? 11.5 : 5.8);
          camTarget.copy(worldPos).addScaledVector(radial, dist).add(side);
          camTarget.y += en.radius * (mob ? 2.8 : 1.3);
          lookTarget.copy(worldPos);
          if (mob) lookTarget.y -= en.radius * 3.0; // la galaxia queda en la parte alta; el panel va abajo
          else lookTarget.addScaledVector(side, -1.4); // y a la izquierda en escritorio; el panel va a la derecha
          camera.position.lerp(camTarget, a * 1.25);
          controls.target.lerp(lookTarget, a * 1.35);
        }
      } else {
        camTarget.copy(viewDir).multiplyScalar(overviewDist);
        lookTarget.set(0, 0, 0);
        if (transitioning) {
          camera.position.lerp(camTarget, a);
          controls.target.lerp(lookTarget, a);
          if (camera.position.distanceTo(camTarget) < 0.6 && controls.target.length() < 0.2) {
            transitioning = false;
          }
        }
      }

      controls.update();
      if (composer) composer.render();
      else renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      controls.dispose();
      entries.forEach((e) => e.tex.dispose());
      entriesRef.current = [];
      tracked.forEach((o) => o.dispose && o.dispose());
      sky.geometry.dispose();
      if (composer) {
        composer.passes.forEach((p) => p.dispose && p.dispose());
        composer.dispose?.();
      }
      renderer.dispose();
      renderer.forceContextLoss();
      if (el.parentNode === container) container.removeChild(el);
    };
    // La escena se crea una sola vez
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="absolute inset-0 z-0" style={{ touchAction: 'none' }}>
      <div ref={containerRef} className="h-full w-full" />
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {galaxies.map((g) => (
          <div
            key={g.id}
            ref={(node) => {
              labelRefs.current[g.id] = node;
            }}
            style={{ opacity: 0, willChange: 'transform, opacity' }}
            className="absolute left-0 top-0 whitespace-nowrap rounded-full border border-white/20 bg-black/45 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-white/90 shadow-[0_0_16px_rgba(244,114,182,0.3)] backdrop-blur-md transition-opacity duration-200 sm:px-3 sm:text-[11px]"
          >
            {isMobile ? shortName(g.name) : g.name}
          </div>
        ))}
      </div>
    </div>
  );
}
