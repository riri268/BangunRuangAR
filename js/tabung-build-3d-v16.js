/* Real-time 3D cylinder assembly scene for BangunRuangAR.
   Three.js is loaded as an ES module from jsDelivr; the project already uses
   a CDN-hosted model-viewer component. */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

(() => {
  const stage = document.getElementById('tabungBuildStage');
  const sceneHost = document.getElementById('tabungBuildScene');
  if (!stage || !sceneHost || sceneHost.dataset.threeReady === 'true') return;
  sceneHost.dataset.threeReady = 'true';

  // Replace the former CSS pseudo-3D illustration with a real WebGL canvas.
  sceneHost.replaceChildren();
  sceneHost.classList.add('tabung-three-host');

  const scene = new THREE.Scene();
  scene.background = null;
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  // Framing dibuat lebih dekat agar tabung memenuhi area seperti model Kubus.
  camera.position.set(2.1, 1.25, 3.8);
  camera.lookAt(0, 0, 0);
  const cameraGoal = camera.position.clone();
  // Jaring-jaring memakai kamera ortografis agar semua komponen tetap utuh
  // tanpa distorsi perspektif dan tanpa terpotong pada rasio layar apa pun.
  const netCamera = new THREE.OrthographicCamera(-4, 4, 4, -4, 0.1, 100);
  netCamera.position.set(0, 0, 20);
  netCamera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.className = 'tabung-three-canvas';
  renderer.domElement.setAttribute('aria-label', 'Model tabung tiga dimensi interaktif');
  sceneHost.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xffffff, 0xb7c6e8, 2.0));
  const keyLight = new THREE.DirectionalLight(0xffffff, 2.3);
  keyLight.position.set(4.5, 6.5, 5.5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(1024, 1024);
  keyLight.shadow.camera.left = -5;
  keyLight.shadow.camera.right = 5;
  keyLight.shadow.camera.top = 5;
  keyLight.shadow.camera.bottom = -5;
  scene.add(keyLight);
  const fillLight = new THREE.DirectionalLight(0xd8e7ff, 1.0);
  fillLight.position.set(-5, 2, -4);
  scene.add(fillLight);

  const root = new THREE.Group();
  scene.add(root);
  const model = new THREE.Group();
  root.add(model);

  const radius = 1.0;
  const height = 2.25;
  const thickness = 0.13;
  const radialSegments = 96;
  const verticalSegments = 24;
  const pink = new THREE.MeshStandardMaterial({ color: 0xf58fc9, roughness: 0.26, metalness: 0.045, side: THREE.DoubleSide });
  const yellow = new THREE.MeshStandardMaterial({ color: 0xffd77c, roughness: 0.25, metalness: 0.035 });
  const mint = new THREE.MeshStandardMaterial({ color: 0x83ddc9, roughness: 0.25, metalness: 0.035 });
  const blue = new THREE.MeshStandardMaterial({ color: 0x68c5f4, roughness: 0.24, metalness: 0.025 });
  const whiteEdge = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25, metalness: 0.02 });
  const highlightMaterial = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.88, side: THREE.DoubleSide, depthWrite: false });

  // The mantle uses one parameterized mesh. Its vertices smoothly change from
  // a cylindrical surface to a flat rectangle for the net animation.
  const positions = [];
  const indices = [];
  for (let row = 0; row <= verticalSegments; row++) {
    const v = row / verticalSegments;
    for (let col = 0; col <= radialSegments; col++) {
      const u = col / radialSegments;
      positions.push(0, (v - 0.5) * height, 0);
    }
  }
  for (let row = 0; row < verticalSegments; row++) {
    for (let col = 0; col < radialSegments; col++) {
      const a = row * (radialSegments + 1) + col;
      const b = a + radialSegments + 1;
      indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const mantleGeometry = new THREE.BufferGeometry();
  mantleGeometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  mantleGeometry.setIndex(indices);
  mantleGeometry.computeVertexNormals();
  const mantle = new THREE.Mesh(mantleGeometry, pink);
  mantle.castShadow = true;
  mantle.receiveShadow = true;
  model.add(mantle);

  // Pita pantulan tipis menjadi penanda visual saat tabung berputar otomatis.
  // Pita ini bukan rusuk tambahan dan disembunyikan saat jaring-jaring dibentangkan.
  const highlightPositions = [];
  const highlightIndices = [];
  const highlightRows = 24;
  const highlightCols = 2;
  const highlightAngle = 0.62;
  const highlightWidth = 0.16;
  for (let row = 0; row <= highlightRows; row++) {
    const y = (row / highlightRows - 0.5) * height;
    for (let col = 0; col <= highlightCols; col++) {
      const theta = highlightAngle + (col / highlightCols - 0.5) * highlightWidth;
      highlightPositions.push((radius + 0.008) * Math.cos(theta), y, (radius + 0.008) * Math.sin(theta));
    }
  }
  for (let row = 0; row < highlightRows; row++) {
    for (let col = 0; col < highlightCols; col++) {
      const a = row * (highlightCols + 1) + col;
      const b = a + highlightCols + 1;
      highlightIndices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const highlightGeometry = new THREE.BufferGeometry();
  highlightGeometry.setAttribute('position', new THREE.Float32BufferAttribute(highlightPositions, 3));
  highlightGeometry.setIndex(highlightIndices);
  highlightGeometry.computeVertexNormals();
  const rotationHighlight = new THREE.Mesh(highlightGeometry, highlightMaterial);
  rotationHighlight.renderOrder = 2;
  model.add(rotationHighlight);

  const topCap = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, thickness, radialSegments, 1), yellow);
  const bottomCap = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, thickness, radialSegments, 1), mint);
  topCap.castShadow = bottomCap.castShadow = true;
  topCap.receiveShadow = bottomCap.receiveShadow = true;
  model.add(topCap, bottomCap);

  const topRim = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.995, 0.022, 10, radialSegments), blue);
  const bottomRim = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.995, 0.022, 10, radialSegments), blue);
  topRim.rotation.x = bottomRim.rotation.x = Math.PI / 2;
  topRim.position.y = height / 2;
  bottomRim.position.y = -height / 2;
  model.add(topRim, bottomRim);

  const ground = new THREE.Mesh(new THREE.CircleGeometry(2.15, 64), new THREE.ShadowMaterial({ opacity: 0.13 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -height / 2 - 0.17;
  ground.receiveShadow = true;
  scene.add(ground);

  function updateMantle(curveAmount) {
    const attr = mantleGeometry.attributes.position;
    for (let row = 0; row <= verticalSegments; row++) {
      const v = row / verticalSegments;
      const y = (v - 0.5) * height;
      for (let col = 0; col <= radialSegments; col++) {
        const u = col / radialSegments;
        const theta = u * Math.PI * 2;
        const xCylinder = radius * Math.cos(theta);
        const zCylinder = radius * Math.sin(theta);
        const xFlat = (u - 0.5) * Math.PI * 2 * radius;
        const i = row * (radialSegments + 1) + col;
        attr.setXYZ(i, THREE.MathUtils.lerp(xFlat, xCylinder, curveAmount), y, THREE.MathUtils.lerp(0, zCylinder, curveAmount));
      }
    }
    attr.needsUpdate = true;
    mantleGeometry.computeVertexNormals();
    mantleGeometry.computeBoundingSphere();
  }

  function capTargets(mode) {
    if (mode === 'explode') return { topY: height / 2 + 1.02, bottomY: -height / 2 - 1.02, capRot: 0, curve: 1, rimOpacity: 1 };
    if (mode === 'net') return { topY: height / 2 + radius + 0.24, bottomY: -height / 2 - radius - 0.24, capRot: Math.PI / 2, curve: 0, rimOpacity: 0 };
    return { topY: height / 2, bottomY: -height / 2, capRot: 0, curve: 1, rimOpacity: 1 };
  }

  let currentMode = 'solid';
  let transition = null;
  let yaw = -0.34;
  let pitch = 0.08;
  let dragging = false;
  let previousPointer = null;
  let autoRotate = true;
  let lastTime = 0;
  let visible = false;
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) autoRotate = false;

  function applyState(values) {
    topCap.position.y = values.topY;
    bottomCap.position.y = values.bottomY;
    topCap.rotation.x = values.capRot;
    bottomCap.rotation.x = values.capRot;
    updateMantle(values.curve);
    topRim.visible = bottomRim.visible = values.rimOpacity > 0.5;
    rotationHighlight.visible = values.curve > 0.5;
  }
  applyState(capTargets('solid'));

  // V16: kamera ortografis khusus jaring-jaring.
  // Selimut terbuka membentang selebar 2πr; dua lingkaran berada di atas
  // dan bawah. Frustum dihitung dari ukuran keseluruhan, bukan perkiraan zoom.
  function fitNetCamera() {
    const width = Math.max(1, sceneHost.clientWidth);
    const heightPx = Math.max(1, sceneHost.clientHeight);
    const aspect = width / heightPx;
    const netWidth = Math.PI * 2 * radius;
    const netHeight = height + 4 * radius + 2 * 0.24;
    const padding = 1.12;
    const viewWidth = Math.max(netWidth, netHeight * aspect) * padding;
    const viewHeight = viewWidth / aspect;
    netCamera.left = -viewWidth / 2;
    netCamera.right = viewWidth / 2;
    netCamera.top = viewHeight / 2;
    netCamera.bottom = -viewHeight / 2;
    netCamera.near = 0.1;
    netCamera.far = 100;
    netCamera.position.set(0, 0, 20);
    netCamera.lookAt(0, 0, 0);
    netCamera.updateProjectionMatrix();
  }

  function transitionTo(mode, duration = 1150) {
    const previousMode = currentMode;
    const target = capTargets(mode);
    const start = {
      topY: topCap.position.y,
      bottomY: bottomCap.position.y,
      capRot: topCap.rotation.x,
      curve: previousMode === 'net' ? 0 : 1,
    };
    currentMode = mode;
    autoRotate = mode === 'solid' && !reducedMotion;
    transition = { start, target, startTime: performance.now(), duration, mode };
    if (mode === 'net') {
      root.rotation.set(0, 0, 0);
      // Kamera ortografis memastikan lingkaran atas/bawah dan selimut masuk utuh.
      fitNetCamera();
    } else if (mode === 'explode') {
      cameraGoal.set(2.9, 1.85, 5.7);
    } else {
      cameraGoal.set(2.1, 1.25, 3.8);
    }
  }

  function ease(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function resize() {
    const width = Math.max(1, sceneHost.clientWidth);
    const heightPx = Math.max(1, sceneHost.clientHeight);
    renderer.setSize(width, heightPx, false);
    camera.aspect = width / heightPx;
    camera.updateProjectionMatrix();
    fitNetCamera();
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(sceneHost);
  resize();

  renderer.domElement.addEventListener('pointerdown', (event) => {
    if (currentMode === 'net') return;
    dragging = true;
    previousPointer = { x: event.clientX, y: event.clientY };
    autoRotate = false;
    renderer.domElement.setPointerCapture(event.pointerId);
    sceneHost.classList.add('is-dragging');
  });
  renderer.domElement.addEventListener('pointermove', (event) => {
    if (!dragging || !previousPointer) return;
    const dx = event.clientX - previousPointer.x;
    const dy = event.clientY - previousPointer.y;
    yaw += dx * 0.008;
    pitch = THREE.MathUtils.clamp(pitch + dy * 0.006, -0.75, 0.75);
    previousPointer = { x: event.clientX, y: event.clientY };
  });
  function endDrag() {
    dragging = false;
    previousPointer = null;
    sceneHost.classList.remove('is-dragging');
    if (currentMode === 'solid' && !reducedMotion) autoRotate = true;
  }
  renderer.domElement.addEventListener('pointerup', endDrag);
  renderer.domElement.addEventListener('pointercancel', endDrag);
  renderer.domElement.addEventListener('lostpointercapture', endDrag);
  renderer.domElement.addEventListener('wheel', (event) => {
    if (currentMode === 'net') return;
    event.preventDefault();
    const factor = event.deltaY > 0 ? 1.08 : 0.92;
    cameraGoal.multiplyScalar(factor);
    cameraGoal.clampLength(3.8, 10.5);
  }, { passive: false });

  function render(time) {
    requestAnimationFrame(render);
    const delta = lastTime ? Math.min((time - lastTime) / 1000, 0.04) : 0;
    lastTime = time;
    // Perpindahan kamera ikut di-ease agar pergantian mode terasa halus.
    camera.position.lerp(cameraGoal, 1 - Math.exp(-delta * 5.5));
    camera.lookAt(0, 0, 0);
    if (visible && autoRotate && !dragging && currentMode === 'solid') yaw += delta * 0.48;
    if (transition) {
      const raw = Math.min(1, (time - transition.startTime) / transition.duration);
      const t = ease(raw);
      const s = transition.start, d = transition.target;
      applyState({
        topY: THREE.MathUtils.lerp(s.topY, d.topY, t),
        bottomY: THREE.MathUtils.lerp(s.bottomY, d.bottomY, t),
        capRot: THREE.MathUtils.lerp(s.capRot, d.capRot, t),
        curve: THREE.MathUtils.lerp(s.curve, d.curve, t),
        rimOpacity: d.rimOpacity,
      });
      if (raw >= 1) { applyState(d); transition = null; }
    }
    if (currentMode !== 'net') {
      root.rotation.y = yaw;
      root.rotation.x = pitch;
    }
    renderer.render(scene, currentMode === 'net' ? netCamera : camera);
  }
  requestAnimationFrame(render);

  function setStageActive(active) {
    visible = !!active;
    if (visible && currentMode === 'solid' && !reducedMotion) autoRotate = true;
  }
  window.addEventListener('tabung:stage', (event) => setStageActive(event.detail?.stage === 'build'));
  let rebuildSequence = 0;
  window.addEventListener('tabung:build-mode', (event) => {
    const mode = event.detail?.mode;
    if (!['solid', 'explode', 'net', 'rebuild'].includes(mode)) return;
    rebuildSequence += 1;
    const sequence = rebuildSequence;
    if (mode === 'rebuild') {
      // If already whole, briefly separate the lids first so the rebuild
      // action remains visibly meaningful instead of appearing to do nothing.
      if (currentMode === 'solid') {
        transitionTo('explode', 420);
        window.setTimeout(() => {
          if (sequence === rebuildSequence) transitionTo('solid', 1250);
        }, 430);
      } else {
        transitionTo('solid', 1300);
      }
    } else {
      transitionTo(mode, mode === 'net' ? 1450 : 1150);
    }
  });
  // Initialize to the current panel state; the build panel is initially hidden.
  setStageActive(!document.querySelector('[data-tabung-panel="build"]')?.hidden);
  window.addEventListener('resize', resize);
})();
