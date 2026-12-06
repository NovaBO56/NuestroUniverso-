import * as THREE from 'three';
import { createGalaxyTexture } from './galaxyTextures.js';

/** Textura circular suave: estrellas redondas en vez de cuadrados. */
export function makeDotTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.3, 'rgba(255,255,255,0.8)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;

/** Cielo profundo con nebulosas moradas, rosas y azules. */
export function createNebulaSky(scene, track) {
  const cv = document.createElement('canvas');
  cv.width = 1024;
  cv.height = 512;
  const x = cv.getContext('2d');
  x.fillStyle = '#020207';
  x.fillRect(0, 0, 1024, 512);
  x.save();
  x.translate(512, 256);
  x.rotate(-0.32);
  const mw = x.createLinearGradient(0, -110, 0, 110);
  mw.addColorStop(0, 'rgba(30,27,75,0)');
  mw.addColorStop(0.5, 'rgba(139,92,246,0.14)');
  mw.addColorStop(1, 'rgba(30,27,75,0)');
  x.fillStyle = mw;
  x.fillRect(-700, -110, 1400, 220);
  x.restore();
  [
    { x: 240, y: 210, r: 280, c1: 'rgba(139,92,246,0.25)', c2: 'rgba(59,130,246,0.07)' },
    { x: 680, y: 270, r: 300, c1: 'rgba(236,72,153,0.22)', c2: 'rgba(124,58,237,0.07)' },
    { x: 480, y: 160, r: 240, c1: 'rgba(56,189,248,0.18)', c2: 'rgba(30,27,75,0.04)' },
    { x: 860, y: 150, r: 220, c1: 'rgba(192,132,252,0.2)', c2: 'rgba(0,0,0,0)' }
  ].forEach((c) => {
    const g = x.createRadialGradient(c.x, c.y, 10, c.x, c.y, c.r);
    g.addColorStop(0, c.c1);
    g.addColorStop(0.55, c.c2);
    g.addColorStop(1, 'rgba(2,2,7,0)');
    x.fillStyle = g;
    x.fillRect(0, 0, 1024, 512);
  });
  const tex = track(new THREE.CanvasTexture(cv));
  tex.colorSpace = THREE.SRGBColorSpace;
  const geo = track(new THREE.SphereGeometry(150, 32, 32));
  const mat = track(new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, depthWrite: false, fog: false }));
  const mesh = new THREE.Mesh(geo, mat);
  mesh.scale.set(-1, 1, 1);
  scene.add(mesh);
  return mesh;
}

/** Estrellas de fondo + polvo estelar flotante. */
export function createStarfield(scene, { isMobile, dot, orbitMax }, track) {
  const n = isMobile ? 3000 : 6500;
  const pos = new Float32Array(n * 3);
  const col = new Float32Array(n * 3);
  const palette = [new THREE.Color('#fff1e6'), new THREE.Color('#bae6fd'), new THREE.Color('#f5d0fe')];
  for (let i = 0; i < n; i++) {
    const r = 70 + Math.random() * 90;
    const th = Math.random() * Math.PI * 2;
    const ph = Math.acos(2 * Math.random() - 1);
    pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
    pos[i * 3 + 1] = r * Math.cos(ph);
    pos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
    const p = Math.random();
    const c = p < 0.45 ? palette[0] : p < 0.8 ? palette[1] : palette[2];
    const b = 0.55 + Math.pow(Math.random(), 2.2) * 0.45;
    col[i * 3] = c.r * b;
    col[i * 3 + 1] = c.g * b;
    col[i * 3 + 2] = c.b * b;
  }
  const geo = track(new THREE.BufferGeometry());
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const mat = track(
    new THREE.PointsMaterial({
      size: isMobile ? 1.5 : 1.2, map: dot, vertexColors: true, transparent: true, opacity: 0.95,
      depthWrite: false, blending: THREE.AdditiveBlending, fog: false
    })
  );
  const stars = new THREE.Points(geo, mat);
  scene.add(stars);

  const dn = isMobile ? 500 : 1100;
  const dp = new Float32Array(dn * 3);
  for (let i = 0; i < dn; i++) {
    const r = 5 + Math.random() * (orbitMax + 6);
    const a = Math.random() * Math.PI * 2;
    dp[i * 3] = Math.cos(a) * r;
    dp[i * 3 + 1] = (Math.random() - 0.5) * 4;
    dp[i * 3 + 2] = Math.sin(a) * r;
  }
  const dgeo = track(new THREE.BufferGeometry());
  dgeo.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  const dmat = track(
    new THREE.PointsMaterial({
      color: '#e9d5ff', size: 0.12, map: dot, transparent: true, opacity: 0.38,
      blending: THREE.AdditiveBlending, depthWrite: false
    })
  );
  const dust = new THREE.Points(dgeo, dmat);
  scene.add(dust);
  return { stars, dust };
}

/** Galaxia central: el «corazón» del universo. */
export function createCentralGalaxy(scene, { isMobile, dot }, track) {
  const group = new THREE.Group();
  group.rotation.set(0.42, 0, -0.22);
  scene.add(group);

  const cv = document.createElement('canvas');
  cv.width = cv.height = 512;
  const x = cv.getContext('2d');
  const g = x.createRadialGradient(256, 256, 8, 256, 256, 248);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.24, '#fae8ff');
  g.addColorStop(0.55, 'rgba(192,132,252,0.52)');
  g.addColorStop(0.82, 'rgba(124,58,237,0.16)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g;
  x.beginPath();
  x.arc(256, 256, 248, 0, Math.PI * 2);
  x.fill();
  x.save();
  x.translate(256, 256);
  const ARMS = 4;
  for (let a = 0; a < ARMS; a++) {
    const base = (a / ARMS) * Math.PI * 2;
    for (let s = 0; s < 85; s++) {
      const t = s / 85;
      const r = 24 + t * 210;
      const ang = base + t * 3.8;
      const px = Math.cos(ang) * r;
      const py = Math.sin(ang) * r;
      const rad = (1 - t * 0.55) * 28;
      const ag = x.createRadialGradient(px, py, 1, px, py, rad);
      ag.addColorStop(0, 'rgba(253,244,255,0.55)');
      ag.addColorStop(0.5, 'rgba(217,70,239,0.24)');
      ag.addColorStop(1, 'rgba(0,0,0,0)');
      x.globalAlpha = (1 - t * 0.72) * 0.45;
      x.fillStyle = ag;
      x.beginPath();
      x.arc(px, py, rad, 0, Math.PI * 2);
      x.fill();
    }
  }
  x.restore();
  const tex = track(new THREE.CanvasTexture(cv));
  tex.colorSpace = THREE.SRGBColorSpace;
  const geo = track(new THREE.CircleGeometry(4.2, 64));
  const mat = track(
    new THREE.MeshBasicMaterial({
      map: tex, transparent: true, opacity: 0.96, blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide, depthWrite: false
    })
  );
  const disc = new THREE.Mesh(geo, mat);
  disc.rotation.x = -Math.PI / 2;
  group.add(disc);

  const coronaMat = track(
    new THREE.ShaderMaterial({
      uniforms: { uIn: { value: new THREE.Color('#ffffff') }, uOut: { value: new THREE.Color('#e879f9') } },
      vertexShader: `varying vec3 vN; varying vec3 vV;
        void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vN = normalize(normalMatrix*normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
      fragmentShader: `uniform vec3 uIn; uniform vec3 uOut; varying vec3 vN; varying vec3 vV;
        void main(){ float f = pow(1.0 - max(dot(vN,vV),0.0), 1.8); gl_FragColor = vec4(mix(uIn,uOut,f), (1.0 - f*0.45)*0.78); }`,
      transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
    })
  );
  const coronaGeo = track(new THREE.SphereGeometry(1.15, 40, 40));
  const corona = new THREE.Mesh(coronaGeo, coronaMat);
  corona.scale.set(1.25, 0.55, 1.25);
  group.add(corona);

  const n = isMobile ? 650 : 1300;
  const pos = new Float32Array(n * 3);
  const col = new Float32Array(n * 3);
  const c0 = new THREE.Color('#ffffff');
  const c1 = new THREE.Color('#e879f9');
  const c2 = new THREE.Color('#60a5fa');
  const tmp = new THREE.Color();
  for (let i = 0; i < n; i++) {
    const ratio = Math.pow(Math.random(), 0.72);
    const dist = 0.45 + ratio * 3.85;
    const ang = ((i % ARMS) / ARMS) * Math.PI * 2 + ratio * 3.8 + (Math.random() - 0.5) * 0.35;
    const spread = (1 - ratio * 0.4) * 0.55;
    pos[i * 3] = Math.cos(ang) * dist + (Math.random() - 0.5) * spread;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 0.35 * (1 - ratio * 0.5);
    pos[i * 3 + 2] = Math.sin(ang) * dist + (Math.random() - 0.5) * spread;
    tmp.copy(c0).lerp(c1, Math.min(1, ratio * 1.3)).lerp(c2, Math.max(0, (ratio - 0.45) * 1.4));
    col[i * 3] = tmp.r;
    col[i * 3 + 1] = tmp.g;
    col[i * 3 + 2] = tmp.b;
  }
  const pgeo = track(new THREE.BufferGeometry());
  pgeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  pgeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const pmat = track(
    new THREE.PointsMaterial({
      size: isMobile ? 0.34 : 0.28, map: dot, vertexColors: true, transparent: true, opacity: 0.95,
      blending: THREE.AdditiveBlending, depthWrite: false
    })
  );
  const stars = new THREE.Points(pgeo, pmat);
  group.add(stars);
  return { group, disc, corona, stars };
}

/** Partículas de una galaxia según su tipo: espiral, barrada, anillo o elíptica. */
function galaxyParticles(g, R, count) {
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const cCore = new THREE.Color(g.atmosphereColor);
  const cArm = new THREE.Color(g.primaryColor);
  const cEdge = new THREE.Color(g.secondaryColor).lerp(cArm, 0.4);
  const tmp = new THREE.Color();
  const type = g.galaxyType || 'spiral';
  const arms = type === 'barred' ? 2 : Math.max(2, g.arms || 3);

  for (let i = 0; i < count; i++) {
    let x, y, z, t;
    if (type === 'elliptical') {
      const u = Math.pow(Math.random(), 0.65);
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      const r = R * 1.75 * u;
      x = r * Math.sin(ph) * Math.cos(th) * 1.2;
      y = r * Math.cos(ph) * 0.5;
      z = r * Math.sin(ph) * Math.sin(th);
      t = u;
    } else if (type === 'ring') {
      const a = Math.random() * Math.PI * 2;
      let r;
      if (Math.random() < 0.2) {
        t = Math.pow(Math.random(), 1.3) * 0.3;
        r = R * (0.1 + t * 1.2);
      } else {
        t = 0.62 + gauss() * 0.1;
        r = R * 1.75 * t;
      }
      x = Math.cos(a) * r;
      z = Math.sin(a) * r;
      y = (Math.random() - 0.5) * R * 0.1;
    } else if (type === 'barred' && Math.random() < 0.28) {
      t = Math.random() * 0.3;
      const along = (Math.random() * 2 - 1) * R * 0.62;
      x = Math.cos(-0.25) * along - Math.sin(-0.25) * gauss() * R * 0.05;
      z = Math.sin(-0.25) * along + Math.cos(-0.25) * gauss() * R * 0.05;
      y = (Math.random() - 0.5) * R * 0.06;
    } else {
      const rr = Math.pow(Math.random(), 0.78);
      t = rr;
      const base = type === 'barred' ? 0.62 : 0.22;
      const r = R * (base + rr * (type === 'barred' ? 1.2 : 1.65));
      const branch = ((i % arms) / arms) * Math.PI * 2 + (type === 'barred' ? -0.25 : 0);
      const ang = branch + rr * (type === 'barred' ? 3.0 : 3.4);
      const spread = (1 - rr * 0.45) * 0.32 * R;
      x = Math.cos(ang) * r + (Math.random() - 0.5) * spread;
      z = Math.sin(ang) * r + (Math.random() - 0.5) * spread;
      y = (Math.random() - 0.5) * spread * 0.32;
    }
    pos[i * 3] = x;
    pos[i * 3 + 1] = y;
    pos[i * 3 + 2] = z;
    const tt = Math.max(0, Math.min(1, t));
    tmp.copy(cCore).lerp(cArm, tt).lerp(cEdge, tt * 0.55).multiplyScalar(0.7 + Math.random() * 0.5);
    col[i * 3] = tmp.r;
    col[i * 3 + 1] = tmp.g;
    col[i * 3 + 2] = tmp.b;
  }
  return { pos, col };
}

/**
 * Una galaxia completa: órbita luminosa, disco con foto, bulbo, partículas y
 * zona táctil ampliada. La inclinación de la órbita es coherente con el
 * movimiento (la galaxia viaja exactamente por su línea orbital).
 */
export function createGalaxy(scene, galaxy, { isMobile, orbitScale, sizeScale, dot, anisotropy }, track) {
  const R = galaxy.radius * sizeScale;
  const orbitR = galaxy.orbitRadius * orbitScale;

  const plane = new THREE.Group();
  plane.rotation.set(galaxy.orbitTilt, 0, galaxy.orbitTilt * 0.5);
  scene.add(plane);

  const pts = [];
  for (let i = 0; i <= 180; i++) {
    const a = (i / 180) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * orbitR, 0, Math.sin(a) * orbitR));
  }
  const orbitGeo = track(new THREE.BufferGeometry().setFromPoints(pts));
  const orbitMat = track(new THREE.LineBasicMaterial({ color: galaxy.primaryColor, transparent: true, opacity: 0.2, fog: false }));
  plane.add(new THREE.Line(orbitGeo, orbitMat));

  const orbitGroup = new THREE.Group();
  plane.add(orbitGroup);
  const tiltGroup = new THREE.Group();
  tiltGroup.rotation.set(galaxy.axialTilt, 0, galaxy.axialTilt * 0.45);
  orbitGroup.add(tiltGroup);

  const tex = createGalaxyTexture(galaxy, { size: isMobile ? 512 : 1024, anisotropy });
  const discGeo = track(new THREE.CircleGeometry(R * 1.45, 64));
  const discMat = track(
    new THREE.MeshBasicMaterial({ map: tex.texture, transparent: true, opacity: 0.96, side: THREE.DoubleSide, depthWrite: false })
  );
  const disc = new THREE.Mesh(discGeo, discMat);
  disc.rotation.x = -Math.PI / 2.35;
  tiltGroup.add(disc);

  // FOTO en el centro: malla propia, siempre encima del brillo y de las partículas
  const photoGroup = new THREE.Group();
  photoGroup.rotation.x = -Math.PI / 2.35; // misma inclinación que el disco
  const photoGeo = track(new THREE.CircleGeometry(R * 0.82, 64));
  const photoMat = track(
    new THREE.MeshBasicMaterial({
      map: tex.photoTexture, transparent: true, side: THREE.DoubleSide,
      depthWrite: false, depthTest: false, toneMapped: false
    })
  );
  const photo = new THREE.Mesh(photoGeo, photoMat);
  photo.position.z = 0.02;
  photo.renderOrder = 10;
  photoGroup.add(photo);
  tiltGroup.add(photoGroup);

  const bulgeGeo = track(new THREE.SphereGeometry(R * 0.34, 24, 24));
  const bulgeMat = track(
    new THREE.MeshBasicMaterial({ color: galaxy.atmosphereColor, transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false })
  );
  const bulge = new THREE.Mesh(bulgeGeo, bulgeMat);
  bulge.scale.set(1.2, 0.55, 1.2);
  tiltGroup.add(bulge);

  const { pos, col } = galaxyParticles(galaxy, R, isMobile ? 460 : 900);
  const sgeo = track(new THREE.BufferGeometry());
  sgeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  sgeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const smat = track(
    new THREE.PointsMaterial({
      size: R * (isMobile ? 0.17 : 0.14), map: dot, vertexColors: true, transparent: true, opacity: 0.95,
      blending: THREE.AdditiveBlending, depthWrite: false
    })
  );
  const spiral = new THREE.Points(sgeo, smat);
  spiral.rotation.x = 0.22; // coplanar con el disco
  tiltGroup.add(spiral);

  const hitGeo = track(new THREE.SphereGeometry(Math.max(R * (isMobile ? 2.0 : 1.65), 1.5), 12, 12));
  const hitMat = track(new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }));
  const hit = new THREE.Mesh(hitGeo, hitMat);
  hit.userData.galaxyId = galaxy.id;
  tiltGroup.add(hit);

  return {
    id: galaxy.id,
    data: galaxy,
    radius: R,
    orbitRadius: orbitR,
    plane,
    planeInv: plane.quaternion.clone().invert(),
    orbitGroup,
    tiltGroup,
    baseQuat: tiltGroup.quaternion.clone(),
    disc,
    spiral,
    bulgeMat,
    orbitMat,
    discMat,
    hit,
    tex,
    angle: galaxy.initialAngle,
    lastImage: galaxy.imageUrl
  };
}
