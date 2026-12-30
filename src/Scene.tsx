import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export type Phase = 'sunrise' | 'day' | 'dusk' | 'night';
export type Tilt = { x: number; y: number };

const PALETTES: Record<Phase, {
  fog: number; ambient: number; ambientI: number; sun: number; sunI: number;
  sunDisc: number; glow: number; glowO: number; sunY: number;
  ridges: number[]; foliage: number; particles: number; particleO: number; starsO: number; birds: number;
}> = {
  sunrise: { fog: 0x0b2018, ambient: 0xffe0b3, ambientI: .9, sun: 0xffb347, sunI: 2.2, sunDisc: 0xffc46b, glow: 0xff9d3c, glowO: .22, sunY: 6.5, ridges: [0x1d4a38, 0x163d2e, 0x0f2f23, 0x0a241b], foliage: 0x1e6b45, particles: 0xffd27a, particleO: .9, starsO: 0, birds: 0x0a1a13 },
  day: { fog: 0x9fc8b4, ambient: 0xffffff, ambientI: 1.25, sun: 0xfff2cf, sunI: 2.6, sunDisc: 0xfff3c4, glow: 0xffe9a8, glowO: .16, sunY: 9.5, ridges: [0x3f8a63, 0x2e7350, 0x1f5c3e, 0x14402c], foliage: 0x2e9e63, particles: 0xfff6d8, particleO: .35, starsO: 0, birds: 0x123524 },
  dusk: { fog: 0x1c2a1e, ambient: 0xffc98a, ambientI: .75, sun: 0xff7a2f, sunI: 1.9, sunDisc: 0xff8c42, glow: 0xff6b1a, glowO: .34, sunY: 3.4, ridges: [0x274d33, 0x1b3d2a, 0x122e20, 0x0a2016], foliage: 0x1a5c3a, particles: 0xffb347, particleO: 1, starsO: .35, birds: 0x071a12 },
  night: { fog: 0x04120d, ambient: 0x9fd8bb, ambientI: .5, sun: 0xcfe8d8, sunI: 1.1, sunDisc: 0xf3ead8, glow: 0x9fd8bb, glowO: .14, sunY: 8.6, ridges: [0x123524, 0x0d2b1e, 0x092117, 0x05170f], foliage: 0x0f4a2e, particles: 0xffd27a, particleO: 1, starsO: 1, birds: 0x9fd8bb },
};

export default function Scene({ phase, mist, tiltRef }: { phase: Phase; mist: boolean; tiltRef: React.MutableRefObject<Tilt> }) {
  const mount = useRef<HTMLDivElement>(null);
  const phaseRef = useRef(phase); phaseRef.current = phase;
  const mistRef = useRef(mist); mistRef.current = mist;
  const renderOnce = useRef<(() => void) | null>(null);

  useEffect(() => { renderOnce.current?.(); }, [phase, mist]);

  useEffect(() => {
    const el = mount.current; if (!el) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const small = innerWidth < 768 || matchMedia('(pointer: coarse)').matches;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: !small, alpha: true, powerPreference: 'high-performance' }); }
    catch { el.classList.add('webgl-fallback'); return; }
    // Mobile-first perf: cap pixel ratio, fewer objects on small/coarse screens
    renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 1.75));
    renderer.setSize(el.clientWidth, el.clientHeight);
    renderer.domElement.style.touchAction = 'pan-y'; // vertical scroll never blocked
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x0b2018, 18, 55);
    const camera = new THREE.PerspectiveCamera(55, el.clientWidth / el.clientHeight, .1, 120);
    camera.position.set(0, 4.2, 16);
    const ambient = new THREE.AmbientLight(0xffe0b3, .9); scene.add(ambient);
    const sunLight = new THREE.DirectionalLight(0xffb347, 2.2); sunLight.position.set(-8, 10, 6); scene.add(sunLight);
    const hemi = new THREE.HemisphereLight(0xbfe8cf, 0x0a241b, .55); scene.add(hemi);

    const sunMat = new THREE.MeshBasicMaterial({ color: 0xffc46b });
    const sun = new THREE.Mesh(new THREE.CircleGeometry(2.1, 40), sunMat);
    sun.position.set(-7, 6.5, -18); scene.add(sun);
    const glowMat = new THREE.MeshBasicMaterial({ color: 0xff9d3c, transparent: true, opacity: .22 });
    const glow = new THREE.Mesh(new THREE.CircleGeometry(3.6, 40), glowMat);
    glow.position.set(-7, 6.5, -18.1); scene.add(glow);

    // Stars (fade in at dusk/night)
    const starCount = small ? 220 : 450;
    const starGeo = new THREE.BufferGeometry(); const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) starPos.set([(Math.random() - .5) * 70, 3 + Math.random() * 15, -26 - Math.random() * 8], i * 3);
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({ color: 0xf3ead8, size: .11, transparent: true, opacity: 0 });
    scene.add(new THREE.Points(starGeo, starMat));

    const ridgeMats: THREE.MeshStandardMaterial[] = [];
    const ridge = (z: number, h: number, color: number, seed: number) => {
      const geo = new THREE.PlaneGeometry(70, 14, small ? 64 : 110, small ? 14 : 22);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), y = pos.getY(i);
        const peak = Math.max(0, Math.sin(x * .28 + seed) * .6 + Math.sin(x * .11 + seed * 2) * .9 + Math.cos(x * .45 + seed) * .35);
        pos.setY(i, Math.min(y, -7 + peak * h + (y + 7) * .12));
        pos.setZ(i, Math.sin(x * .5 + seed) * .5);
      }
      geo.computeVertexNormals();
      const mat = new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 1 });
      ridgeMats.push(mat);
      const m = new THREE.Mesh(geo, mat); m.position.set(0, 0, z); scene.add(m); return m;
    };
    const layers = [ridge(-20, 7, 0x1d4a38, 1), ridge(-14, 6, 0x163d2e, 4), ridge(-8, 5, 0x0f2f23, 8), ridge(-3, 3.6, 0x0a241b, 13)];

    for (let i = 0; i < 7; i++) {
      const cap = new THREE.Mesh(new THREE.ConeGeometry(.9, 1.4, 5), new THREE.MeshStandardMaterial({ color: 0xf5efe2, flatShading: true }));
      cap.position.set(-16 + i * 5.2 + Math.sin(i) * 1.5, 3.4 + Math.sin(i * 2.1) * 1.2, -19.5); scene.add(cap);
    }

    const treeCount = small ? 70 : 160;
    const foliageMat = new THREE.MeshStandardMaterial({ color: 0x1e6b45, flatShading: true });
    const foliage = new THREE.InstancedMesh(new THREE.ConeGeometry(.45, 1.8, 7), foliageMat, treeCount);
    const trunk = new THREE.InstancedMesh(new THREE.CylinderGeometry(.07, .09, .5, 6), new THREE.MeshStandardMaterial({ color: 0x5a3d24 }), treeCount);
    const dummy = new THREE.Object3D();
    for (let i = 0; i < treeCount; i++) {
      const x = (Math.random() - .5) * 46, z = -2 - Math.random() * 9, s = .7 + Math.random() * 1.5;
      const y = -4.6 + Math.abs(Math.sin(x * .3)) * 1.1 + (z + 11) * .06;
      dummy.position.set(x, y + .9 * s, z); dummy.scale.setScalar(s); dummy.rotation.y = Math.random() * 3; dummy.updateMatrix();
      foliage.setMatrixAt(i, dummy.matrix);
      dummy.position.y = y; dummy.updateMatrix(); trunk.setMatrixAt(i, dummy.matrix);
    }
    scene.add(foliage, trunk);

    const pCount = small ? 180 : 420;
    const pGeo = new THREE.BufferGeometry(); const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) pPos.set([(Math.random() - .5) * 42, Math.random() * 11 - 4, -Math.random() * 14 + 2], i * 3);
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const particleMat = new THREE.PointsMaterial({ color: 0xffd27a, size: .09, transparent: true, opacity: .9 });
    const particles = new THREE.Points(pGeo, particleMat); scene.add(particles);

    const birdMat = new THREE.LineBasicMaterial({ color: 0x0a1a13 });
    const birds = new THREE.Group();
    for (let i = 0; i < 9; i++) {
      const b = new THREE.Group();
      const wing = (dir: number) => new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0, 0), new THREE.Vector3(.45 * dir, .18, 0)]), birdMat);
      b.add(wing(1), wing(-1)); b.position.set(i * .8, Math.sin(i) * .5, 0); birds.add(b);
    }
    birds.position.set(-24, 7, -10); scene.add(birds);

    let burst: THREE.Points | null = null, burstVel: Float32Array | null = null, burstLife = 0;
    const spawnBurst = (x: number, y: number) => {
      if (burst) { scene.remove(burst); burst.geometry.dispose(); }
      const n = small ? 70 : 140, g = new THREE.BufferGeometry(), p = new Float32Array(n * 3); burstVel = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        p.set([x * 14, y * 7 + 2, -2], i * 3);
        const a = Math.random() * Math.PI * 2, s = .04 + Math.random() * .14;
        burstVel.set([Math.cos(a) * s, Math.sin(a) * s + .03, (Math.random() - .5) * .05], i * 3);
      }
      g.setAttribute('position', new THREE.BufferAttribute(p, 3));
      burst = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffb347, size: .14, transparent: true }));
      burstLife = 1; scene.add(burst); birds.position.x = -24;
    };

    let mx = 0, my = 0, tx = 0, ty = 0, dragX = 0, scrollP = 0, zoom = 16, zoomT = 16;
    const pointers = new Map<number, { x: number; y: number }>();
    let startX = 0, startY = 0, lastX = 0, orbiting = false, pinchD = 0, moved = false;
    const onMove = (e: PointerEvent) => {
      tx = (e.clientX / innerWidth - .5) * 2; ty = (e.clientY / innerHeight - .5) * 2;
      if (!pointers.has(e.pointerId)) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 2) { // pinch zoom
        const [a, b] = [...pointers.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinchD) zoomT = THREE.MathUtils.clamp(zoomT - (d - pinchD) * .03, 11, 20);
        pinchD = d; moved = true; return;
      }
      const dx = e.clientX - startX, dy = e.clientY - startY;
      if (Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) orbiting = true; // horizontal = orbit, vertical = scroll
      if (orbiting) { dragX += (e.clientX - lastX) * .003; moved = true; }
      lastX = e.clientX;
    };
    const onDown = (e: PointerEvent) => {
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      startX = lastX = e.clientX; startY = e.clientY; orbiting = false; moved = false; pinchD = 0;
    };
    const onUp = (e: PointerEvent) => {
      const wasTap = pointers.size === 1 && !moved && Math.hypot(e.clientX - startX, e.clientY - startY) < 10;
      pointers.delete(e.pointerId); pinchD = 0;
      if (wasTap && !(e.target as HTMLElement).closest('a,button'))
        spawnBurst((e.clientX / innerWidth - .5) * 2, -(e.clientY / innerHeight - .5) * 2);
    };
    const onScroll = () => { const h = document.documentElement; scrollP = h.scrollTop / Math.max(1, h.scrollHeight - innerHeight); };
    addEventListener('pointermove', onMove, { passive: true });
    addEventListener('pointerdown', onDown, { passive: true });
    addEventListener('pointerup', onUp); addEventListener('pointercancel', onUp);
    addEventListener('scroll', onScroll, { passive: true });

    let visible = true;
    const io = new IntersectionObserver(es => es.forEach(en => visible = en.isIntersecting));
    io.observe(el);

    const tmp = new THREE.Color();
    const applyPalette = (k: number) => {
      const p = PALETTES[phaseRef.current];
      scene.fog!.color.lerp(tmp.set(p.fog), k);
      (scene.fog as THREE.Fog).near += ((mistRef.current ? 9 : 18) - (scene.fog as THREE.Fog).near) * k;
      (scene.fog as THREE.Fog).far += ((mistRef.current ? 34 : 55) - (scene.fog as THREE.Fog).far) * k;
      ambient.color.lerp(tmp.set(p.ambient), k); ambient.intensity += (p.ambientI - ambient.intensity) * k;
      sunLight.color.lerp(tmp.set(p.sun), k); sunLight.intensity += (p.sunI - sunLight.intensity) * k;
      sunMat.color.lerp(tmp.set(p.sunDisc), k); glowMat.color.lerp(tmp.set(p.glow), k);
      glowMat.opacity += (p.glowO - glowMat.opacity) * k;
      ridgeMats.forEach((m, i) => m.color.lerp(tmp.set(p.ridges[i]), k));
      foliageMat.color.lerp(tmp.set(p.foliage), k);
      particleMat.color.lerp(tmp.set(p.particles), k);
      particleMat.opacity += (p.particleO - particleMat.opacity) * k;
      starMat.opacity += (p.starsO - starMat.opacity) * k;
      birdMat.color.lerp(tmp.set(p.birds), k);
      return p;
    };

    const clock = new THREE.Clock(); let raf = 0;
    const frame = () => {
      const t = reduced ? 0 : clock.getElapsedTime();
      const p = applyPalette(reduced ? 1 : .035);
      const tilt = tiltRef.current;
      mx += ((tx + tilt.x) - mx) * .045; my += ((ty + tilt.y) - my) * .045;
      zoom += (zoomT - zoom) * .06;
      camera.position.x = mx * 2.4 + Math.sin(dragX) * 3;
      camera.position.y = 4.2 - my * 1.1 + scrollP * 2.2;
      camera.position.z = zoom - scrollP * 4.5;
      camera.lookAt(0, 1.6 + scrollP * 1.4, -8);
      layers.forEach((l, i) => { l.position.x = mx * (i + 1) * .35; });
      sun.position.y += ((p.sunY + Math.sin(t * .3) * .25 + scrollP * 2) - sun.position.y) * .04;
      glow.position.y = sun.position.y;
      particles.rotation.y = t * .018; particles.position.y = Math.sin(t * .5) * .35;
      if (!reduced) {
        birds.position.x += .045; birds.position.y = 7 + Math.sin(t * 1.4) * .4;
        birds.children.forEach((b, i) => { b.rotation.z = Math.sin(t * 6 + i) * .25; });
        if (birds.position.x > 26) birds.position.x = -24;
      }
      if (burst && burstVel && burstLife > 0) {
        const bp = burst.geometry.attributes.position;
        for (let i = 0; i < bp.count; i++) {
          bp.setXYZ(i, bp.getX(i) + burstVel[i * 3], bp.getY(i) + burstVel[i * 3 + 1], bp.getZ(i) + burstVel[i * 3 + 2]);
          burstVel[i * 3 + 1] -= .002;
        }
        bp.needsUpdate = true; burstLife -= .016;
        (burst.material as THREE.PointsMaterial).opacity = Math.max(0, burstLife);
      }
      renderer.render(scene, camera);
    };
    renderOnce.current = () => { if (reduced) frame(); };
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (visible && !document.hidden) frame();
    };
    if (reduced) frame(); else tick();

    const onResize = () => {
      camera.aspect = el.clientWidth / el.clientHeight; camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 768 ? 1.5 : 1.75));
      renderer.setSize(el.clientWidth, el.clientHeight);
      if (reduced) frame();
    };
    addEventListener('resize', onResize);
    return () => {
      cancelAnimationFrame(raf); io.disconnect();
      removeEventListener('pointermove', onMove); removeEventListener('pointerdown', onDown);
      removeEventListener('pointerup', onUp); removeEventListener('pointercancel', onUp);
      removeEventListener('scroll', onScroll); removeEventListener('resize', onResize);
      scene.traverse(o => { if (o instanceof THREE.Mesh || o instanceof THREE.Points) { o.geometry.dispose(); } });
      renderer.dispose(); el.removeChild(renderer.domElement);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return <div ref={mount} className="scene" aria-hidden="true" />;
}
