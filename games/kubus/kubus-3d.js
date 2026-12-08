import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";
import { OrbitControls } from "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/controls/OrbitControls.js";

(() => {
  "use strict";
  const $ = (s, r=document) => r.querySelector(s);
  const $$ = (s, r=document) => [...r.querySelectorAll(s)];
  const canvas = $("#kubus3DCanvas");
  if (!canvas) return;

  const STORE = "brKubusBuilder.v1";
  const SIZE = 1;
  const MAX_CUBES = 12;
  const TARGET = [
    [0,0,0],[1,0,0],[2,0,0],
    [1,1,0],[2,1,0],[2,2,0]
  ];
  const state = {
    mode: "challenge", cubes: [], selected: null, inventory: MAX_CUBES,
    availableSlots: Array.from({length:MAX_CUBES},(_,i)=>i),
    history: [], future: [], stars: 0, earned: {}, hintUsed: false,
    dragging: null, ghost: null, targetVisible: true
  };

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#8edcff");
  scene.fog = new THREE.Fog("#bcecff", 25, 58);

  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 120);
  camera.position.set(8, 8, 10);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias:true, alpha:false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.065;
  controls.minDistance = 6;
  controls.maxDistance = 20;
  controls.minPolarAngle = 0.24;
  controls.maxPolarAngle = Math.PI * 0.47;
  controls.target.set(0, 1.05, 0);

  // Soft daylight and gentle fill lighting.
  scene.add(new THREE.HemisphereLight(0xeafaff, 0x609b65, 2.15));
  const sun = new THREE.DirectionalLight(0xfff5df, 2.65);
  sun.position.set(-8, 15, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536,1536);
  sun.shadow.camera.left=-14; sun.shadow.camera.right=14;
  sun.shadow.camera.top=14; sun.shadow.camera.bottom=-14;
  sun.shadow.bias=-0.00025;
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0xa6eaff, .8);
  fill.position.set(8,7,-8); scene.add(fill);

  const mat = (color, roughness=.72, extra={}) =>
    new THREE.MeshStandardMaterial({color,roughness,...extra});
  const grassTop = mat("#76d98a");
  const grassLight = mat("#9ce77e");
  const grassDark = mat("#4fbd75");
  const earth = mat("#a97852");
  const rock = mat("#8b91a9");
  const rockLight = mat("#b0b8ca");
  const platformSide = mat("#9385d6",.38,{metalness:.08});
  const platformTrim = mat("#d8d2ff",.3,{metalness:.12});
  const platformTop = mat("#effaff",.28,{metalness:.04});
  // Each placed cube keeps one cheerful pastel color; six faces use lighter/darker shades.
  const cubePalettes = [
    ["#bd83e8","#a968d5","#f0d2ff","#9452c4","#d6a4f2","#ad73d8"], // purple
    ["#55bde8","#369ed0","#c8f1ff","#287fb6","#83d8f4","#4aaedb"], // blue
    ["#ee8fb7","#d96d9b","#ffe0ed","#c85686","#f5b3cf","#df7fa9"], // pink
    ["#e7bd50","#c99b31","#fff0b3","#b88620","#f6d778","#d8aa3e"], // yellow
    ["#69c987","#48ad68","#d5f8d8","#359354","#9ce2ae","#58b977"], // green
    ["#ee9a5e","#d77b43","#ffe0c4","#bd6332","#f6b27e","#df8951"]  // orange
  ].map(shades=>shades.map(color=>mat(color,.32,{metalness:.04})));
  const edgeMat = new THREE.LineBasicMaterial({color:"#fff0ff",transparent:true,opacity:.92});

  // Sky: distant soft hills and floating clouds frame the island without covering the build zone.
  const skyGroup = new THREE.Group(); scene.add(skyGroup);
  const hillMats = [mat("#83d5b3"),mat("#6fc8a8"),mat("#9be0c1")];
  for(let i=0;i<9;i++){
    const a=i/9*Math.PI*2, r=20+(i%3)*1.7;
    const h=new THREE.Mesh(new THREE.SphereGeometry(4.4+(i%3)*.55,18,12),hillMats[i%3]);
    h.scale.set(1.65,.48,.72);
    h.position.set(Math.cos(a)*r,1.1+(i%2)*.8,Math.sin(a)*r);
    h.rotation.y=-a; skyGroup.add(h);
  }

  const cloudGroup = new THREE.Group(); scene.add(cloudGroup);
  const cloudMat = new THREE.MeshStandardMaterial({color:"#ffffff",roughness:1,transparent:true,opacity:.94});
  const cloudUnits=[];
  function addCloud(x,y,z,scale=1){
    const g=new THREE.Group();
    [[0,0,0,1.05],[.72,.12,.02,.78],[-.72,.06,.03,.72],[.22,.42,0,.72]].forEach(([cx,cy,cz,r])=>{
      const puff=new THREE.Mesh(new THREE.SphereGeometry(r,14,10),cloudMat);
      puff.position.set(cx,cy,cz); puff.scale.y=.72; g.add(puff);
    });
    g.position.set(x,y,z); g.scale.setScalar(scale); cloudGroup.add(g);
    cloudUnits.push({mesh:g,speed:.12+Math.random()*.08,origin:x,baseY:y});
  }
  addCloud(-10,7,-5,1.15); addCloud(9,8,-8,1.35);
  addCloud(-5,9,11,.85); addCloud(12,6,7,.8);
  addCloud(1,10,-16,1.1);

  // Floating island: layered earth, rocky underside and soft grassy crown.
  const islandBase = new THREE.Mesh(new THREE.CylinderGeometry(9.8,7.4,1.45,72,1,false),earth);
  islandBase.position.y=-1.0; islandBase.castShadow=true; islandBase.receiveShadow=true; scene.add(islandBase);
  const islandLower = new THREE.Mesh(new THREE.ConeGeometry(7.55,3.5,48,1),rock);
  islandLower.position.y=-3.15; islandLower.scale.set(1,1,1); islandLower.castShadow=true; scene.add(islandLower);
  const rockBand = new THREE.Mesh(new THREE.CylinderGeometry(9.55,9.35,.34,72),rockLight);
  rockBand.position.y=-1.62; rockBand.castShadow=true; scene.add(rockBand);
  const grassRim = new THREE.Mesh(new THREE.CylinderGeometry(10.0,9.75,.34,72),grassDark);
  grassRim.position.y=-.22; grassRim.receiveShadow=true; scene.add(grassRim);
  const grassSurface = new THREE.Mesh(new THREE.CylinderGeometry(9.85,9.85,.18,72),grassTop);
  grassSurface.position.y=-.04; grassSurface.receiveShadow=true; scene.add(grassSurface);

  // Small grassy mounds around the perimeter add a natural, layered silhouette.
  for(let i=0;i<16;i++){
    const a=i/16*Math.PI*2, r=7.9+(i%3)*.45;
    const mound=new THREE.Mesh(new THREE.SphereGeometry(.95+(i%3)*.12,14,10),i%2?grassLight:grassTop);
    mound.scale.set(1.35,.28,1.0);
    mound.position.set(Math.cos(a)*r,.015,Math.sin(a)*r);
    mound.receiveShadow=true; scene.add(mound);
  }

  // Waterfall ribbons on the island edge; subtle movement is added in the render loop.
  const waterMat = new THREE.MeshStandardMaterial({
    color:"#65d9f4",roughness:.2,metalness:.08,transparent:true,opacity:.78,
    side:THREE.DoubleSide
  });
  const foamMat = new THREE.MeshStandardMaterial({color:"#e8ffff",roughness:.25,transparent:true,opacity:.82});
  const waterfallMeshes=[];
  function addWaterfall(angle,width=1.0,height=2.9){
    const radius=9.1, x=Math.cos(angle)*radius, z=Math.sin(angle)*radius;
    const g=new THREE.Group();
    const ribbon=new THREE.Mesh(new THREE.PlaneGeometry(width,height,1,8),waterMat);
    ribbon.position.set(0,-height*.52,0); ribbon.rotation.y=-angle+Math.PI/2;
    g.add(ribbon);
    const foam=new THREE.Mesh(new THREE.PlaneGeometry(width*.55,height*.88),foamMat);
    foam.position.set(0,-height*.52,.035); foam.rotation.y=ribbon.rotation.y; g.add(foam);
    g.position.set(x,-.42,z); scene.add(g); waterfallMeshes.push({group:g,phase:Math.random()*6});
  }
  addWaterfall(-.25,1.25,3.5); addWaterfall(2.15,.9,2.8); addWaterfall(3.85,1.05,3.2); addWaterfall(5.35,.8,2.5);

  // Circular construction dais: layered rings, bevel-like trim and a clean work surface.
  const daisShadow = new THREE.Mesh(new THREE.CylinderGeometry(4.48,4.68,.22,80),platformSide);
  daisShadow.position.y=-.34; daisShadow.castShadow=true; daisShadow.receiveShadow=true; scene.add(daisShadow);
  const platform = new THREE.Mesh(new THREE.CylinderGeometry(4.34,4.52,.34,80),platformSide);
  platform.position.y=-.13; platform.castShadow=true; platform.receiveShadow=true; scene.add(platform);
  const trimRing = new THREE.Mesh(new THREE.TorusGeometry(4.16,.105,10,96),platformTrim);
  trimRing.rotation.x=Math.PI/2; trimRing.position.y=.055; trimRing.castShadow=true; scene.add(trimRing);
  const platformTopMesh = new THREE.Mesh(new THREE.CylinderGeometry(4.12,4.12,.10,80),platformTop);
  platformTopMesh.position.y=.015; platformTopMesh.receiveShadow=true; scene.add(platformTopMesh);
  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(3.82,.018,6,96),new THREE.MeshBasicMaterial({color:"#8adcf2",transparent:true,opacity:.8}));
  innerRing.rotation.x=Math.PI/2; innerRing.position.y=.071; scene.add(innerRing);

  // Circular grid: straight grid segments clipped to the circular work area.
  const gridPositions=[];
  const gridRadius=3.72;
  for(let v=-3;v<=3;v++){
    const half=Math.sqrt(Math.max(0,gridRadius*gridRadius-v*v));
    gridPositions.push(-half,.083,v,half,.083,v);
    gridPositions.push(v,.083,-half,v,.083,half);
  }
  const gridGeometry=new THREE.BufferGeometry();
  gridGeometry.setAttribute("position",new THREE.Float32BufferAttribute(gridPositions,3));
  const gridLines=new THREE.LineSegments(gridGeometry,new THREE.LineBasicMaterial({color:"#a6dfee",transparent:true,opacity:.66}));
  scene.add(gridLines);
  const centerMark=new THREE.Mesh(new THREE.CircleGeometry(.12,24),new THREE.MeshBasicMaterial({color:"#79d8ed",transparent:true,opacity:.42}));
  centerMark.rotation.x=-Math.PI/2; centerMark.position.y=.086; scene.add(centerMark);

  // Natural trees: tapered trunks, layered foliage and colored fruit-like accents.
  const trunkMat=mat("#9b6540");
  const leafMats=[mat("#4fbd69"),mat("#72d66f"),mat("#a4e66f"),mat("#35ad79")];
  const blossomMats=[mat("#ff9bd0"),mat("#ffcae4"),mat("#fff0a6")];
  const treeGroup=new THREE.Group(); scene.add(treeGroup);
  function addTree(x,z,scale=1,variant=0){
    const g=new THREE.Group();
    const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.11*scale,.2*scale,1.05*scale,9),trunkMat);
    trunk.position.y=.48*scale; trunk.castShadow=true; g.add(trunk);
    const branch1=new THREE.Mesh(new THREE.CylinderGeometry(.055*scale,.09*scale,.55*scale,7),trunkMat);
    branch1.position.set(.22*scale,.82*scale,0); branch1.rotation.z=-.58; g.add(branch1);
    const count=variant===2?4:3;
    for(let j=0;j<count;j++){
      const crown=new THREE.Mesh(
        variant===1?new THREE.ConeGeometry((.62-j*.07)*scale,.95*scale,9):new THREE.SphereGeometry((.48+(j===0?.08:0))*scale,14,11),
        variant===2?blossomMats[j%blossomMats.length]:leafMats[(j+variant)%leafMats.length]
      );
      crown.position.set((j%2?-.27:.18)*scale,(1.18+j*.29)*scale,(j===2?.18:0)*scale);
      crown.castShadow=true; g.add(crown);
    }
    g.position.set(x,.03,z); treeGroup.add(g);
  }
  [
    [-7.1,-3.8,1.2,0],[-7.8,2.0,.92,1],[-5.5,6.2,1.05,2],
    [6.8,-4.2,1.15,1],[7.9,1.6,1.0,0],[5.7,6.0,1.18,2],
    [-2.7,8.0,.82,0],[2.7,8.0,.9,1],[-8.1,-.8,.78,2],[8.2,-.7,.82,0]
  ].forEach(v=>addTree(...v));

  // Flowers, shrubs and stones along the outside rim only; keep the build zone clear.
  const flowerColors=["#ff8fca","#ffe17d","#a9a0ff","#ffffff"];
  for(let i=0;i<42;i++){
    const a=i/42*Math.PI*2, r=6.35+(i%4)*.43;
    const x=Math.cos(a)*r,z=Math.sin(a)*r;
    const stem=new THREE.Mesh(new THREE.CylinderGeometry(.018,.025,.24,5),mat("#4caa62"));
    stem.position.set(x,.12,z); scene.add(stem);
    const petals=new THREE.Mesh(new THREE.SphereGeometry(.12,9,7),mat(flowerColors[i%flowerColors.length]));
    petals.scale.set(1,.58,1); petals.position.set(x,.27,z); scene.add(petals);
    const center=new THREE.Mesh(new THREE.SphereGeometry(.045,8,6),mat("#fff0a2"));
    center.position.set(x,.31,z); scene.add(center);
  }
  for(let i=0;i<24;i++){
    const a=i/24*Math.PI*2,r=8.75+(i%2)*.35;
    const stoneMesh=new THREE.Mesh(new THREE.DodecahedronGeometry(.28+(i%3)*.07,0),i%2?rock:rockLight);
    stoneMesh.position.set(Math.cos(a)*r,-.01,Math.sin(a)*r);
    stoneMesh.scale.y=.62; stoneMesh.rotation.set(.2*i,.3*i,.1*i); stoneMesh.castShadow=true; scene.add(stoneMesh);
  }

  const cubeGeometry = new THREE.BoxGeometry(SIZE,SIZE,SIZE);
  const edgesGeometry = new THREE.EdgesGeometry(cubeGeometry);
  const cubeMeshes = new Set();
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const floorPlane = new THREE.Plane(new THREE.Vector3(0,1,0),-.083);
  const planeHit = new THREE.Vector3();

  function makeCube(x,y,z, colorIndex=0, id=(globalThis.crypto?.randomUUID?.() || String(Date.now()+Math.random()))) {
    const paletteIndex=((colorIndex%cubePalettes.length)+cubePalettes.length)%cubePalettes.length;
    const mesh = new THREE.Mesh(cubeGeometry,cubePalettes[paletteIndex]);
    mesh.userData.colorIndex=paletteIndex;
    mesh.position.set(x,y,z);
    mesh.castShadow=true; mesh.receiveShadow=true;
    mesh.userData.cubeId=id;
    const edges = new THREE.LineSegments(edgesGeometry,edgeMat);
    mesh.add(edges);
    mesh.userData.edges=edges;
    scene.add(mesh); cubeMeshes.add(mesh);
    return mesh;
  }
  function disposeCube(mesh){
    scene.remove(mesh); cubeMeshes.delete(mesh);
    if (mesh.userData.edges) mesh.remove(mesh.userData.edges);
  }
  function key(x,y,z){return `${Math.round(x)},${Math.round(y)},${Math.round(z)}`;}
  function occupied(x,y,z, except=null){
    return state.cubes.some(c=>c!==except && key(c.position.x,c.position.y,c.position.z)===key(x,y,z));
  }
  function syncInventory(){
    state.inventory=state.availableSlots.length;
    $("#inventoryCount").textContent=`${state.inventory} kubus`;
    $$(".inventory-cube").forEach((b,i)=>{
      const available=state.availableSlots.includes(i);
      b.dataset.inventoryIndex=String(i);
      b.dataset.colorIndex=String(i%cubePalettes.length);
      b.classList.toggle("is-empty",!available);
      b.draggable=false;
      b.setAttribute("aria-label",available?`Kubus warna ${["ungu","biru","pink","kuning","hijau","oranye"][i%6]}`:"Kubus sudah digunakan");
    });
  }
  function setProgress(){
    const count=state.cubes.length;
    let pct=0, label="0% selesai";
    if(state.mode==="explore"){pct=Math.min(100,Math.round(count/3*100));}
    else if(state.mode==="challenge"){
      const matches=state.cubes.filter(c=>TARGET.some(t=>key(c.position.x,c.position.y-.5,c.position.z)===key(t[0],t[1],t[2]))).length;
      pct=Math.round(matches/TARGET.length*100);
    } else {pct=Math.min(100,Math.round(count/6*100));}
    label=state.mode==="explore"?`${count}/3 kubus dieksplorasi`:state.mode==="create"?`${count} kubus digunakan`:`${pct}% sesuai target`;
    $("#missionProgressText").textContent=label;
    $("#missionProgressBar").style.width=`${pct}%`;
    $("#finishButton").disabled = state.mode==="explore" ? count<3 : state.mode==="challenge" ? !isTargetComplete() : count<4;
  }
  function isTargetComplete(){
    if(state.cubes.length!==TARGET.length) return false;
    const have=new Set(state.cubes.map(c=>key(c.position.x,c.position.y-.5,c.position.z)));
    return TARGET.every(t=>have.has(key(...t)));
  }
  function snapshot(){
    return {
      cubes:state.cubes.map(c=>[c.position.x,c.position.y,c.position.z,c.userData.colorIndex||0,c.userData.inventorySlot]),
      availableSlots:[...state.availableSlots],
      inventory:state.inventory
    };
  }
  function saveHistory(){
    state.history.push(snapshot()); if(state.history.length>40)state.history.shift();
    state.future=[];
  }
  function restore(snap){
    state.cubes.forEach(disposeCube); state.cubes=[];
    snap.cubes.forEach(p=>{
      const cube=makeCube(p[0],p[1],p[2],p[3]||0);
      cube.userData.inventorySlot=p[4];
      state.cubes.push(cube);
    });
    state.availableSlots=snap.availableSlots||Array.from({length:snap.inventory},(_,i)=>i);
    state.inventory=state.availableSlots.length; state.selected=null;
    syncInventory(); setProgress();
  }
  function setMode(mode){
    state.mode=mode; state.hintUsed=false;
    if(mode==="explore"){
      $("#missionLevelLabel").textContent="EXPLORE · LEVEL 1";
      $("#missionTitle").textContent="Jelajahi Kubus";
      $("#missionDescription").textContent="Kenali cara menyusun kubus. Buat susunan bebas menggunakan minimal 3 kubus, lalu amati dari berbagai arah.";
      $("#missionSteps").innerHTML="<b>Tujuan: mengenal bentuk dan posisi kubus</b><ol><li>Pilih kubus dari persediaan (warna bebas).</li><li>Seret minimal 3 kubus ke atas grid.</li><li>Putar kamera untuk melihat sisi depan, samping, dan atas.</li><li>Tekan Selesai jika sudah mengamati susunanmu.</li></ol>";
      $("#targetToggle").hidden=true; $(".target-card").style.opacity=".55";
    } else if(mode==="challenge"){
      $("#missionLevelLabel").textContent="CHALLENGE · LEVEL 2";
      $("#missionTitle").textContent="Membangun Tangga Kubus";
      $("#missionDescription").textContent="Gunakan tepat 6 kubus untuk meniru model tangga. Perhatikan jumlah kubus pada setiap tingkat dan posisi yang saling bertumpu.";
      $("#missionSteps").innerHTML="<b>Tujuan: membangun tangga 3 tingkat (6 kubus)</b><ol><li>Dasar: susun 3 kubus berjajar pada grid.</li><li>Tingkat kedua: letakkan 2 kubus di atas kubus ke-2 dan ke-3.</li><li>Puncak: letakkan 1 kubus di atas kubus paling kanan.</li><li>Cocokkan susunan dengan gambar target, lalu tekan Selesai.</li></ol>";
      $("#targetToggle").hidden=false; $(".target-card").style.opacity="1";
    } else {
      $("#missionLevelLabel").textContent="CREATE · LEVEL 3";
      $("#missionTitle").textContent="Ciptakan Bangunanmu";
      $("#missionDescription").textContent="Buat karya 3D versimu sendiri. Kamu bebas memilih warna dan bentuk, asalkan menggunakan minimal 4 kubus.";
      $("#missionSteps").innerHTML="<b>Tujuan: membuat bangunan hasil kreasimu</b><ol><li>Pilih warna kubus yang kamu sukai.</li><li>Susun minimal 4 kubus menjadi rumah, robot, menara, jembatan, atau bentuk lain.</li><li>Putar kamera dan periksa hasil karyamu dari beberapa arah.</li><li>Tekan Selesai untuk menyimpan bintang kreasimu.</li></ol>";
      $("#targetToggle").hidden=true; $(".target-card").style.opacity=".55";
    }
    $$(".mission-tab").forEach(b=>{const active=b.dataset.tab===mode;b.classList.toggle("is-active",active);b.setAttribute("aria-pressed",String(active));});
    $$(".level-dot").forEach(b=>b.classList.toggle("current",b.dataset.level===(mode==="explore"?"1":mode==="challenge"?"2":"3")));
    if(mode==="challenge" && state.cubes.length===0) drawTargetPreview();
    setProgress();
  }
  let previewGroup=null;
  function drawTargetPreview(){
    if(previewGroup)scene.remove(previewGroup);
    previewGroup=new THREE.Group();
    TARGET.forEach(([x,y,z])=>{
      const m=new THREE.Mesh(cubeGeometry,new THREE.MeshBasicMaterial({color:"#f5caff",transparent:true,opacity:.12,wireframe:true}));
      m.position.set(x,y+.5,z); previewGroup.add(m);
    });
    scene.add(previewGroup);
  }
  function setPointer(event){
    const rect=canvas.getBoundingClientRect();
    pointer.x=((event.clientX-rect.left)/rect.width)*2-1;
    pointer.y=-((event.clientY-rect.top)/rect.height)*2+1;
    raycaster.setFromCamera(pointer,camera);
  }
  function placementFrom(event, moving=null){
    setPointer(event);
    const candidates=[...cubeMeshes].filter(mesh=>mesh!==moving);
    const hits=raycaster.intersectObjects(candidates,false);
    let p;
    if(hits.length){
      const hit=hits[0], normal=hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
      p=hit.point.clone().addScaledVector(normal,.5);
    } else {
      if(!raycaster.ray.intersectPlane(floorPlane,planeHit))return null;
      p=planeHit.clone();
      p.y=.5;
    }
    p.x=Math.round(p.x); p.z=Math.round(p.z);
    p.y=Math.max(.5,Math.round(p.y-.5)+.5);
    if(moving) p.y=moving.position.y;
    if(Math.abs(p.x)>3.5||Math.abs(p.z)>3.5||p.y>5.5)return null;
    return p;
  }
  function showGhost(pos){
    if(!state.ghost){
      state.ghost=new THREE.Mesh(cubeGeometry,new THREE.MeshBasicMaterial({color:"#ffffff",transparent:true,opacity:.38,depthWrite:false}));
      scene.add(state.ghost);
    }
    state.ghost.visible=!!pos;
    if(pos)state.ghost.position.copy(pos);
    state.ghost.material.color.set(pos&&!occupied(pos.x,pos.y,pos.z,state.dragging?.mesh)? "#fff2a8":"#ff9baf");
  }
  function placeInventoryCube(pos,colorIndex,slotIndex){
    if(state.inventory<=0||!pos||occupied(pos.x,pos.y,pos.z)||!state.availableSlots.includes(slotIndex))return false;
    saveHistory();
    const c=makeCube(pos.x,pos.y,pos.z,colorIndex);
    c.userData.inventorySlot=slotIndex;
    state.cubes.push(c);
    state.availableSlots=state.availableSlots.filter(slot=>slot!==slotIndex);
    state.inventory=state.availableSlots.length;
    syncInventory();setProgress();return true;
  }
  function moveCube(mesh,pos){
    if(!pos||occupied(pos.x,pos.y,pos.z,mesh))return false;
    saveHistory();mesh.position.copy(pos);setProgress();return true;
  }
  function toast(message){
    const el=$("#kubusToast"); if(!el)return;
    el.textContent=message;el.classList.add("show");
    clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),1900);
  }

  // Drag a cube from inventory, then drop it on the 3D platform.
  $$(".inventory-cube").forEach(btn=>{
    btn.addEventListener("pointerdown",e=>{
      const slotIndex=Number(btn.dataset.inventoryIndex);
      if(state.inventory<=0||!state.availableSlots.includes(slotIndex))return;
      e.preventDefault();
      state.dragging={type:"inventory",button:btn,slotIndex,colorIndex:Number(btn.dataset.colorIndex)};
      btn.classList.add("is-dragging");
      controls.enabled=false;
      const pos=placementFrom(e);
      showGhost(pos);
    });
  });
  // Clicking the grid also places a cube for touch/accessibility users.
  canvas.addEventListener("pointermove",e=>{
    if(state.dragging){
      const pos=placementFrom(e,state.dragging.type==="move"?state.dragging.mesh:null);
      showGhost(pos);
    }
  });
  document.addEventListener("pointermove",e=>{
    if(state.dragging?.type==="inventory"){
      const pos=placementFrom(e);showGhost(pos);
    }
  });
  document.addEventListener("pointerup",e=>{
    if(!state.dragging)return;
    const drag=state.dragging; const rect=canvas.getBoundingClientRect(); const overCanvas=e.clientX>=rect.left && e.clientX<=rect.right && e.clientY>=rect.top && e.clientY<=rect.bottom;
    const pos=placementFrom(e,drag.type==="move"?drag.mesh:null);
    if(overCanvas && pos){
      if(drag.type==="inventory"){
        if(placeInventoryCube(pos,drag.colorIndex,drag.slotIndex))toast("Kubus berhasil ditempatkan!");
      }else if(moveCube(drag.mesh,pos))toast("Posisi kubus diperbarui!");
    }
    if(drag.button)drag.button.classList.remove("is-dragging");
    if(state.ghost)state.ghost.visible=false;
    state.dragging=null;controls.enabled=true;
  });

  canvas.addEventListener("pointerdown",e=>{
    if(state.dragging)return;
    setPointer(e);
    const hit=raycaster.intersectObjects([...cubeMeshes],false)[0];
    if(hit){
      state.selected=hit.object;
      state.dragging={type:"move",mesh:hit.object};
      controls.enabled=false;
      showGhost(hit.object.position);
    }
  });
  canvas.addEventListener("dblclick",e=>{
    setPointer(e);const hit=raycaster.intersectObjects([...cubeMeshes],false)[0];
    if(hit){state.selected=hit.object;toast("Kubus dipilih. Gunakan tombol Hapus untuk mengangkatnya.");}
  });

  function reset(){
    state.cubes.forEach(disposeCube);state.cubes=[];state.inventory=MAX_CUBES;
    state.availableSlots=Array.from({length:MAX_CUBES},(_,i)=>i);
    state.history=[];state.future=[];state.selected=null;syncInventory();setProgress();toast("Susunan dikembalikan ke awal.");
  }
  function undo(){
    if(!state.history.length){toast("Belum ada aksi yang bisa dibatalkan.");return;}
    state.future.push(snapshot());restore(state.history.pop());toast("Satu langkah dibatalkan.");
  }
  function redo(){
    if(!state.future.length){toast("Tidak ada aksi untuk diulang.");return;}
    state.history.push(snapshot());restore(state.future.pop());toast("Aksi dipulihkan.");
  }
  function removeSelected(){
    if(!state.selected){toast("Pilih kubus pada area 3D terlebih dahulu.");return;}
    saveHistory();const i=state.cubes.indexOf(state.selected);
    if(i>=0){
      const returnedSlot=state.selected.userData.inventorySlot;
      disposeCube(state.selected);state.cubes.splice(i,1);
      if(Number.isInteger(returnedSlot)&&!state.availableSlots.includes(returnedSlot))state.availableSlots.push(returnedSlot);
      state.availableSlots.sort((a,b)=>a-b);
      state.inventory=state.availableSlots.length;
    }
    state.selected=null;syncInventory();setProgress();toast("Kubus dikembalikan ke persediaan.");
  }
  function finish(){
    const n=state.cubes.length;
    let stars=0, ok=false;
    if(state.mode==="explore"){ok=n>=3;stars=ok?Math.min(3,Math.max(1,Math.floor(n/3))):0;}
    if(state.mode==="challenge"){ok=isTargetComplete();stars=ok?3:0;}
    if(state.mode==="create"){ok=n>=4;stars=ok?Math.min(3,Math.max(1,Math.floor(n/4))):0;}
    if(!ok){toast(state.mode==="challenge"?"Tangga belum sesuai target. Periksa posisi setiap kubus.":"Tambahkan beberapa kubus lagi untuk menyelesaikan misi.");return;}
    const keyMode=state.mode;
    const old=state.earned[keyMode]||0;
    state.earned[keyMode]=Math.max(old,stars);
    state.stars=Object.values(state.earned).reduce((a,b)=>a+b,0);
    try{localStorage.setItem(STORE,JSON.stringify({stars:state.stars,earned:state.earned}));}catch(_){}
    $("#starCount").textContent=state.stars;
    toast(`Misi selesai! Kamu memperoleh ${stars} bintang ⭐`);
    $("#finishButton").textContent=`Selesai · ${stars} ⭐`;
  }
  function hint(){
    state.hintUsed=true;
    if(state.mode==="challenge"){
      toast("Petunjuk: dasar 3 kubus, tingkat kedua 2 kubus, puncak 1 kubus. Ikuti posisi pada gambar target.");
      controls.target.set(1,1,0);controls.update();
    }else if(state.mode==="explore")toast("Petunjuk: susun minimal tiga kubus, lalu putar kamera untuk mengamatinya.");
    else toast("Petunjuk: coba buat bentuk yang memiliki alas dan bagian yang lebih tinggi.");
  }

  $$("[data-tab]").forEach(b=>b.addEventListener("click",()=>setMode(b.dataset.tab)));
  $$("[data-level]").forEach(b=>b.addEventListener("click",()=>{
    const l=b.dataset.level;if(l==="3"&&!(state.earned.challenge||state.earned.explore)){toast("Selesaikan misi sebelumnya terlebih dahulu.");return;}
    setMode(l==="1"?"explore":l==="2"?"challenge":"create");
  }));
  $$("[data-action]").forEach(b=>b.addEventListener("click",()=>{
    const a=b.dataset.action;
    if(a==="reset")reset();if(a==="delete")removeSelected();if(a==="undo")undo();if(a==="redo")redo();
  }));
  $("#finishButton").addEventListener("click",finish);
  $("#hintButton").addEventListener("click",hint);
  $("#targetToggle").addEventListener("click",()=>{
    state.targetVisible=!state.targetVisible;
    $(".target-art").classList.toggle("is-hidden",!state.targetVisible);
    $("#targetToggle").textContent=state.targetVisible?"👁 Sembunyikan target":"👁 Tampilkan target";
    $("#targetToggle").setAttribute("aria-pressed",String(state.targetVisible));
    if(previewGroup)previewGroup.visible=state.targetVisible;
  });
  $$("[data-camera]").forEach(b=>b.addEventListener("click",()=>{
    const action=b.dataset.camera;
    if(action==="rotate"){camera.position.set(8,8,10);controls.target.set(0,1,0);controls.update();}
    if(action==="zoom-in"){camera.position.multiplyScalar(.86);controls.update();}
    if(action==="zoom-out"){camera.position.multiplyScalar(1.16);controls.update();}
    if(action==="move"){controls.target.set(0,1,0);controls.update();}
  }));

  const saved=(()=>{try{return JSON.parse(localStorage.getItem(STORE)||"{}");}catch(_){return {};}})();
  state.stars=Number(saved.stars)||0;state.earned=saved.earned||{};
  $("#starCount").textContent=state.stars;
  syncInventory();setMode(new URLSearchParams(location.search).get("mode")||"challenge");

  const resize=()=>{
    const w=canvas.clientWidth||600,h=canvas.clientHeight||400;
    camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);
  };
  new ResizeObserver(resize).observe(canvas);
  resize();
  const clock = new THREE.Clock();
  function animate(){
    requestAnimationFrame(animate);
    const t=clock.getElapsedTime();
    cloudUnits.forEach((unit,i)=>{
      unit.mesh.position.x=unit.origin+Math.sin(t*.12+i)*.28;
      unit.mesh.position.y=unit.baseY+Math.sin(t*.55+i)*.06;
    });
    waterfallMeshes.forEach((item,i)=>{
      const shimmer=.76+Math.sin(t*2.1+item.phase)*.055;
      item.group.children[0].material.opacity=shimmer;
      item.group.children[1].position.x=Math.sin(t*1.7+item.phase)*.035;
    });
    controls.update();
    renderer.render(scene,camera);
  }
  animate();
  $("#sceneLoading").classList.add("is-hidden");
})();
