import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function Scene() {
  const mount = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = mount.current; if (!el) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); }
    catch { el.classList.add('webgl-fallback'); return; }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(el.clientWidth, el.clientHeight);
    el.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x0b2018, 18, 55);
    const camera = new THREE.PerspectiveCamera(55, el.clientWidth / el.clientHeight, .1, 100);
    camera.position.set(0, 4.2, 16);
    scene.add(new THREE.AmbientLight(0xffe0b3, .9));
    const sunLight = new THREE.DirectionalLight(0xffb347, 2.2); sunLight.position.set(-8, 10, 6); scene.add(sunLight);

    // Sun disc + glow
    const sun = new THREE.Mesh(new THREE.CircleGeometry(2.1, 48), new THREE.MeshBasicMaterial({ color: 0xffc46b }));
    sun.position.set(-7, 6.5, -18); scene.add(sun);
    const glow = new THREE.Mesh(new THREE.CircleGeometry(3.6, 48), new THREE.MeshBasicMaterial({ color: 0xff9d3c, transparent: true, opacity: .22 }));
    glow.position.copy(sun.position).z -= .1; scene.add(glow);

    // Layered mountain ridges from displaced plane geometry
    const ridge = (z: number, h: number, color: number, seed: number) => {
      const geo = new THREE.PlaneGeometry(70, 14, 110, 22);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), y = pos.getY(i);
        const peak = Math.max(0, Math.sin(x * .28 + seed) * .6 + Math.sin(x * .11 + seed * 2) * .9 + Math.cos(x * .45 + seed) * .35);
        const ridgeY = -7 + peak * h + (y + 7) * .12;
        pos.setY(i, Math.min(y, ridgeY));
        pos.setZ(i, Math.sin(x * .5 + seed) * .5);
      }
      geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 1 }));
      m.position.set(0, 0, z); scene.add(m); return m;
    };
    const layers = [ridge(-20, 7, 0x1d4a38, 1), ridge(-14, 6, 0x163d2e, 4), ridge(-8, 5, 0x0f2f23, 8), ridge(-3, 3.6, 0x0a241b, 13)];

    // Snow caps: small white cones on far peaks
    for (let i = 0; i < 7; i++) {
      const cap = new THREE.Mesh(new THREE.ConeGeometry(.9, 1.4, 5), new THREE.MeshStandardMaterial({ color: 0xf5efe2, flatShading: true }));
      cap.position.set(-16 + i * 5.2 + Math.sin(i) * 1.5, 3.4 + Math.sin(i * 2.1) * 1.2, -19.5); scene.add(cap);
    }

    // Pine trees (instanced cones + trunks)
    const treeCount = 160;
    const foliage = new THREE.InstancedMesh(new THREE.ConeGeometry(.45, 1.8, 7), new THREE.MeshStandardMaterial({ color: 0x1e6b45, flatShading: true }), treeCount);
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

    // Fireflies / leaves particles
    const pCount = 420, pGeo = new THREE.BufferGeometry(), pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) { pPos[i*3] = (Math.random()-.5)*42; pPos[i*3+1] = Math.random()*11-4; pPos[i*3+2] = -Math.random()*14+2; }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const particles = new THREE.Points(pGeo, new THREE.PointsMaterial({ color: 0xffd27a, size: .09, transparent: true, opacity: .9 }));
    scene.add(particles);

    // Birds: simple V shapes that fly across on click / periodically
    const birds = new THREE.Group();
    for (let i = 0; i < 9; i++) {
      const b = new THREE.Group();
      const mat = new THREE.LineBasicMaterial({ color: 0x0a1a13 });
      const wing = (dir: number) => { const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,0,0), new THREE.Vector3(.45*dir,.18,0)]); return new THREE.Line(g, mat); };
      b.add(wing(1), wing(-1)); b.position.set(i * .8, Math.sin(i) * .5, 0); birds.add(b);
    }
    birds.position.set(-24, 7, -10); scene.add(birds);

    // Click burst particles
    let burst: THREE.Points | null = null, burstVel: Float32Array | null = null, burstLife = 0;
    const spawnBurst = (x: number, y: number) => {
      if (burst) { scene.remove(burst); burst.geometry.dispose(); }
      const n = 140, g = new THREE.BufferGeometry(), p = new Float32Array(n*3); burstVel = new Float32Array(n*3);
      const wx = x * 14, wy = y * 7 + 2;
      for (let i = 0; i < n; i++) { p.set([wx, wy, -2], i*3); const a = Math.random()*Math.PI*2, s = .04+Math.random()*.14;
        burstVel.set([Math.cos(a)*s, Math.sin(a)*s+.03, (Math.random()-.5)*.05], i*3); }
      g.setAttribute('position', new THREE.BufferAttribute(p, 3));
      burst = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffb347, size: .14, transparent: true }));
      burstLife = 1; scene.add(burst);
      birds.position.x = -24; // birds take flight on click
    };

    let mx = 0, my = 0, tx = 0, ty = 0, dragX = 0, dragging = false, lastX = 0, scrollP = 0;
    const onMove = (e: PointerEvent) => { tx = (e.clientX / innerWidth - .5) * 2; ty = (e.clientY / innerHeight - .5) * 2;
      if (dragging) { dragX += (e.clientX - lastX) * .003; lastX = e.clientX; } };
    const onDown = (e: PointerEvent) => { dragging = true; lastX = e.clientX;
      if ((e.target as HTMLElement).closest('a,button')) return;
      spawnBurst((e.clientX/innerWidth-.5)*2, -(e.clientY/innerHeight-.5)*2); };
    const onUp = () => dragging = false;
    const onScroll = () => { const h = document.documentElement; scrollP = h.scrollTop / Math.max(1, h.scrollHeight - innerHeight); };
    addEventListener('pointermove', onMove); addEventListener('pointerdown', onDown); addEventListener('pointerup', onUp); addEventListener('scroll', onScroll, { passive: true });

    const clock = new THREE.Clock(); let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const t = clock.getElapsedTime();
      mx += (tx - mx) * .045; my += (ty - my) * .045;
      camera.position.x = mx * 2.4 + Math.sin(dragX) * 3;
      camera.position.y = 4.2 - my * 1.1 + scrollP * 2.2;
      camera.position.z = 16 - scrollP * 4.5;
      camera.lookAt(0, 1.6 + scrollP * 1.4, -8);
      layers.forEach((l, i) => { l.position.x = mx * (i + 1) * .35; });
      sun.position.y = 6.5 + Math.sin(t * .3) * .25 + scrollP * 2;
      particles.rotation.y = t * .018; particles.position.y = Math.sin(t * .5) * .35;
      birds.position.x += .045; birds.position.y = 7 + Math.sin(t * 1.4) * .4;
      birds.children.forEach((b, i) => { b.rotation.z = Math.sin(t * 6 + i) * .25; });
      if (birds.position.x > 26) birds.position.x = -24;
      if (burst && burstVel && burstLife > 0) {
        const p = burst.geometry.attributes.position;
        for (let i = 0; i < p.count; i++) { p.setXYZ(i, p.getX(i)+burstVel[i*3], p.getY(i)+burstVel[i*3+1], p.getZ(i)+burstVel[i*3+2]); burstVel[i*3+1] -= .002; }
        p.needsUpdate = true; burstLife -= .016;
        (burst.material as THREE.PointsMaterial).opacity = Math.max(0, burstLife);
      }
      renderer.render(scene, camera);
      if (reduced) cancelAnimationFrame(raf);
    };
    tick();
    const onResize = () => { camera.aspect = el.clientWidth / el.clientHeight; camera.updateProjectionMatrix(); renderer.setSize(el.clientWidth, el.clientHeight); };
    addEventListener('resize', onResize);
    return () => { cancelAnimationFrame(raf); removeEventListener('pointermove', onMove); removeEventListener('pointerdown', onDown);
      removeEventListener('pointerup', onUp); removeEventListener('scroll', onScroll); removeEventListener('resize', onResize);
      renderer.dispose(); el.removeChild(renderer.domElement); };
  }, []);
  return <div ref={mount} className="scene" aria-hidden="true" />;
}
