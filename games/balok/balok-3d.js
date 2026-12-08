import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";
import { OrbitControls } from "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/controls/OrbitControls.js";

(() => {
  "use strict";
  const $ = (s, r=document) => r.querySelector(s);
  const sceneEl = $("#balokWorkshopScene");
  const canvas = $("#balok3DCanvas");
  if (!sceneEl || !canvas) return;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#8bdcff");
  scene.fog = new THREE.Fog("#c9f2ff", 25, 58);

  const camera = new THREE.PerspectiveCamera(39, 1, .1, 100);
  const homePosition = new THREE.Vector3(11.8, 10.2, 13.8);
  camera.position.copy(homePosition);

  const renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:false});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = .065;
  controls.enablePan = true;
  controls.minDistance = 7;
  controls.maxDistance = 25;
  controls.minPolarAngle = .25;
  controls.maxPolarAngle = Math.PI * .47;
  controls.target.set(0, .75, 0);
  controls.update();

  const mat = (color, roughness=.78, extra={}) =>
    new THREE.MeshStandardMaterial({color, roughness, ...extra});
  scene.add(new THREE.HemisphereLight(0xeafaff, 0x57936a, 2.05));
  const sun = new THREE.DirectionalLight(0xfff3d8, 2.7);
  sun.position.set(-9, 16, 10);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536,1536);
  sun.shadow.camera.left=-16; sun.shadow.camera.right=16;
  sun.shadow.camera.top=16; sun.shadow.camera.bottom=-16;
  sun.shadow.bias=-.00025;
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0xb6eaff,.85);
  fill.position.set(9,8,-9); scene.add(fill);

  // Distant soft clouds and rounded hills.
  const cloudGroup = new THREE.Group(); scene.add(cloudGroup);
  const cloudMat = new THREE.MeshStandardMaterial({color:"#ffffff",roughness:1,transparent:true,opacity:.94});
  const clouds = [];
  function addCloud(x,y,z,s=1) {
    const g = new THREE.Group();
    [[0,0,0,1],[.72,.1,0,.72],[-.72,.05,0,.68],[.15,.38,0,.67]].forEach(([a,b,c,r])=>{
      const puff = new THREE.Mesh(new THREE.SphereGeometry(r,16,12),cloudMat);
      puff.position.set(a,b,c); puff.scale.y=.72; g.add(puff);
    });
    g.position.set(x,y,z); g.scale.setScalar(s); cloudGroup.add(g);
    clouds.push({g,origin:x,speed:.11+Math.random()*.07});
  }
  addCloud(-11,7,-7,1.2); addCloud(10,8,-10,1.35);
  addCloud(-5,9,11,.9); addCloud(12,6,7,.82); addCloud(1,10,-18,1.1);

  const hillMaterials = [mat("#80d6b3"),mat("#70cba9"),mat("#9be2c2")];
  for(let i=0;i<10;i++){
    const a=i/10*Math.PI*2, r=23+(i%3)*2;
    const hill=new THREE.Mesh(new THREE.SphereGeometry(4.2+(i%3)*.5,18,12),hillMaterials[i%3]);
    hill.scale.set(1.7,.5,.8);
    hill.position.set(Math.cos(a)*r,1.2+(i%2),Math.sin(a)*r);
    scene.add(hill);
  }

  // Floating island layers.
  const earth=mat("#a87852"), rock=mat("#929bb0"), rockLight=mat("#b7c1cf");
  const grass=mat("#79d987"), grassBright=mat("#a0e987"), grassDark=mat("#50bd78");
  const base = new THREE.Mesh(new THREE.CylinderGeometry(10.2,7.5,1.55,80),earth);
  base.position.y=-1.05; base.castShadow=true; base.receiveShadow=true; scene.add(base);
  const underside = new THREE.Mesh(new THREE.ConeGeometry(7.65,3.7,56),rock);
  underside.position.y=-3.45; underside.castShadow=true; scene.add(underside);
  const stoneBand = new THREE.Mesh(new THREE.CylinderGeometry(9.95,9.7,.32,80),rockLight);
  stoneBand.position.y=-1.78; stoneBand.castShadow=true; scene.add(stoneBand);
  const rim = new THREE.Mesh(new THREE.CylinderGeometry(10.15,9.95,.35,80),grassDark);
  rim.position.y=-.24; rim.receiveShadow=true; scene.add(rim);
  const lawn = new THREE.Mesh(new THREE.CylinderGeometry(10.05,10.05,.2,80),grass);
  lawn.position.y=-.025; lawn.receiveShadow=true; scene.add(lawn);

  for(let i=0;i<18;i++){
    const a=i/18*Math.PI*2, r=8.05+(i%3)*.42;
    const mound=new THREE.Mesh(new THREE.SphereGeometry(.92+(i%3)*.1,15,11),i%2?grassBright:grass);
    mound.scale.set(1.35,.28,1); mound.position.set(Math.cos(a)*r,.02,Math.sin(a)*r);
    mound.receiveShadow=true; scene.add(mound);
  }

  // Waterfalls around the island edge.
  const waterMat = new THREE.MeshStandardMaterial({color:"#69d9f4",roughness:.22,metalness:.05,transparent:true,opacity:.78,side:THREE.DoubleSide});
  const foamMat = new THREE.MeshStandardMaterial({color:"#edffff",roughness:.3,transparent:true,opacity:.8});
  const waterfalls=[];
  function addWaterfall(angle,w=1,h=3) {
    const radius=9.25, x=Math.cos(angle)*radius,z=Math.sin(angle)*radius;
    const g=new THREE.Group();
    const sheet=new THREE.Mesh(new THREE.PlaneGeometry(w,h,1,8),waterMat);
    sheet.position.y=-h*.5; sheet.rotation.y=-angle+Math.PI/2; g.add(sheet);
    const foam=new THREE.Mesh(new THREE.PlaneGeometry(w*.52,h*.88),foamMat);
    foam.position.set(0,-h*.5,.035); foam.rotation.y=sheet.rotation.y; g.add(foam);
    g.position.set(x,-.42,z); scene.add(g); waterfalls.push(g);
  }
  addWaterfall(-.35,1.2,3.4); addWaterfall(2.1,.95,3); addWaterfall(3.85,1.05,3.2); addWaterfall(5.35,.8,2.7);

  // Circular architect platform: clear working surface and visible grid.
  const platformSide=mat("#6f9bd2",.36,{metalness:.08});
  const platformTrim=mat("#d8efff",.3,{metalness:.1});
  const platformTop=mat("#f3fbff",.3,{metalness:.02});
  const shadowDisc=new THREE.Mesh(new THREE.CylinderGeometry(4.65,4.82,.22,96),mat("#4d9978"));
  shadowDisc.position.y=-.36; shadowDisc.castShadow=true; scene.add(shadowDisc);
  const platform=new THREE.Mesh(new THREE.CylinderGeometry(4.52,4.7,.34,96),platformSide);
  platform.position.y=-.14; platform.castShadow=true; platform.receiveShadow=true; scene.add(platform);
  const top=new THREE.Mesh(new THREE.CylinderGeometry(4.34,4.34,.12,96),platformTop);
  top.position.y=.09; top.receiveShadow=true; scene.add(top);
  const outerRing=new THREE.Mesh(new THREE.TorusGeometry(4.38,.105,10,112),platformTrim);
  outerRing.rotation.x=Math.PI/2; outerRing.position.y=.145; outerRing.castShadow=true; scene.add(outerRing);
  const innerRing=new THREE.Mesh(new THREE.TorusGeometry(4.02,.018,6,112),new THREE.MeshBasicMaterial({color:"#8bdcf2",transparent:true,opacity:.85}));
  innerRing.rotation.x=Math.PI/2; innerRing.position.y=.16; scene.add(innerRing);

  const gridPositions=[], gridRadius=3.88;
  for(let i=-3;i<=3;i++){
    const half=Math.sqrt(Math.max(0,gridRadius*gridRadius-i*i));
    gridPositions.push(-half,.158,i,half,.158,i);
    gridPositions.push(i,.158,-half,i,.158,half);
  }
  const gridGeom=new THREE.BufferGeometry();
  gridGeom.setAttribute("position",new THREE.Float32BufferAttribute(gridPositions,3));
  const platformGrid = new THREE.LineSegments(
    gridGeom,
    new THREE.LineBasicMaterial({color:"#a7d9e9",transparent:true,opacity:.72})
  );
  scene.add(platformGrid);
  const circularPlatformElements=[shadowDisc,platform,top,outerRing,innerRing,platformGrid];

  // Level 2: a real curved river with two separate, raycastable construction banks.
  // The river flows along Z; students build across it along X.
  const bridgeGuide = new THREE.Group();
  const bridgeBankSurfaces=[];
  const bridgeHalfWidth=1.05;
  const bridgeRiverCenterX=z=>.34*Math.sin(z*.62)+.12*Math.sin(z*1.28);
  const bridgeZMin=-4.35, bridgeZMax=4.35, bridgeOuterX=4.48;
  const bridgeBankY=.16;


  function buildBankSurface(side){
    const positions=[],indices=[],steps=52;
    for(let i=0;i<=steps;i++){
      const z=bridgeZMin+(bridgeZMax-bridgeZMin)*i/steps;
      const center=bridgeRiverCenterX(z);
      const inner=center+side*(bridgeHalfWidth+.10);
      const outer=side*bridgeOuterX;
      positions.push(inner,bridgeBankY,z, outer,bridgeBankY,z);
      if(i<steps){
        const a=i*2,b=a+1,c=a+2,d=a+3;
        if(side<0) indices.push(a,b,c,b,d,c);
        else indices.push(a,c,b,b,c,d);
      }
    }
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    const material=mat(side<0?"#9be58d":"#a5eb91",.88,{side:THREE.DoubleSide});
    const mesh=new THREE.Mesh(geometry,material);
    mesh.receiveShadow=true;
    mesh.userData={surface:"bridge-bank",side};
    bridgeGuide.add(mesh);
    bridgeBankSurfaces.push(mesh);

    // Soft inner shoreline follows the curved river edge.
    const shorePoints=[];
    for(let i=0;i<=steps;i++){
      const z=bridgeZMin+(bridgeZMax-bridgeZMin)*i/steps;
      shorePoints.push(new THREE.Vector3(bridgeRiverCenterX(z)+side*(bridgeHalfWidth+.08),bridgeBankY+.018,z));
    }
    const shore=new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(shorePoints),steps,.035,6,false),
      mat(side<0?"#fff0b5":"#fff4c8",.62)
    );
    bridgeGuide.add(shore);
  }
  buildBankSurface(-1);
  buildBankSurface(1);

  // Curved water ribbon with a darker, shallow riverbed underneath.
  // A lightweight repeating canvas texture creates soft current lines and tiny
  // glints. UVs follow the river ribbon, so the movement stays aligned to its curve.
  function makeRiverFlowTexture(){
    const canvas=document.createElement("canvas");
    canvas.width=256; canvas.height=512;
    const ctx=canvas.getContext("2d");
    ctx.clearRect(0,0,canvas.width,canvas.height);

    // Longitudinal current ribbons: the texture's V axis follows the river path.
    // Slightly wandering strokes make the current feel organic without looking busy.
    for(let lane=0;lane<13;lane++){
      const baseX=12+lane*20;
      const phase=lane*.83;
      ctx.beginPath();
      for(let step=0;step<=16;step++){
        const y=-24+step*35;
        const x=baseX+Math.sin(step*.48+phase)*5.5+Math.sin(step*.19+phase*.7)*2.2;
        if(step===0) ctx.moveTo(x,y);
        else ctx.lineTo(x,y);
      }
      const bright=lane%4===1;
      ctx.strokeStyle=bright?"rgba(255,255,255,.62)":"rgba(220,250,255,.38)";
      ctx.lineWidth=bright?2.5:1.45;
      ctx.lineCap="round";
      ctx.lineJoin="round";
      ctx.stroke();
    }

    // Soft crosswise arcs read as small ripples while remaining aligned to the flow.
    for(let ripple=0;ripple<10;ripple++){
      const y=22+ripple*51;
      const center=28+(ripple*67)%200;
      const halfWidth=17+(ripple%3)*5;
      ctx.beginPath();
      ctx.moveTo(center-halfWidth,y+3);
      ctx.bezierCurveTo(center-halfWidth*.45,y-5,center+halfWidth*.45,y-5,center+halfWidth,y+3);
      ctx.strokeStyle=ripple%3===0?"rgba(255,255,255,.48)":"rgba(224,251,255,.28)";
      ctx.lineWidth=ripple%3===0?1.8:1.15;
      ctx.lineCap="round";
      ctx.stroke();
    }

    // Small, soft glints add life without obscuring the pale-blue river surface.
    for(let i=0;i<42;i++){
      const x=(i*73+29)%256;
      const y=(i*137+41)%512;
      ctx.beginPath();
      ctx.ellipse(x,y,2.1+(i%4)*.75,.9+(i%2)*.35,0,0,Math.PI*2);
      ctx.fillStyle=i%5===0?"rgba(255,255,255,.78)":"rgba(235,253,255,.48)";
      ctx.fill();
    }

    const texture=new THREE.CanvasTexture(canvas);
    texture.wrapS=THREE.RepeatWrapping;
    texture.wrapT=THREE.RepeatWrapping;
    texture.repeat.set(1,1.85);
    texture.colorSpace=THREE.SRGBColorSpace;
    texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
    texture.needsUpdate=true;
    return texture;
  }
  const riverFlowTexture=makeRiverFlowTexture();

  function buildRiverRibbon(width,y,material){
    const positions=[],uvs=[],indices=[],steps=64;
    for(let i=0;i<=steps;i++){
      const z=bridgeZMin+(bridgeZMax-bridgeZMin)*i/steps;
      const center=bridgeRiverCenterX(z);
      positions.push(center-width/2,y,z,center+width/2,y,z);
      uvs.push(0,i/steps,1,i/steps);
      if(i<steps){
        const a=i*2,b=a+1,c=a+2,d=a+3;
        indices.push(a,c,b,b,c,d);
      }
    }
    const geometry=new THREE.BufferGeometry();
    geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
    geometry.setAttribute('uv',new THREE.Float32BufferAttribute(uvs,2));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    const mesh=new THREE.Mesh(geometry,material);
    mesh.receiveShadow=true;
    bridgeGuide.add(mesh);
    return mesh;
  }
  buildRiverRibbon(2.22,.105,mat("#42c5ed",.3,{side:THREE.DoubleSide}));
  const riverSurfaceMaterial=new THREE.MeshStandardMaterial({
    color:"#8deaff",roughness:.2,metalness:.04,transparent:true,opacity:.9,
    side:THREE.DoubleSide
  });
  buildRiverRibbon(1.98,.135,riverSurfaceMaterial);
  const riverFlowMaterial=new THREE.MeshBasicMaterial({
    map:riverFlowTexture,transparent:true,opacity:.56,side:THREE.DoubleSide,
    depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1
  });
  const riverFlowSurface=buildRiverRibbon(1.94,.145,riverFlowMaterial);
  riverFlowSurface.renderOrder=2;

  // White-blue grid is drawn only on the two grassy banks, not over the river.
  const bankGridPositions=[];
  for(let z=-4;z<=4.001;z+=.5){
    for(const side of [-1,1]){
      const inner=bridgeRiverCenterX(z)+side*(bridgeHalfWidth+.18);
      const outer=side*(bridgeOuterX-.12);
      bankGridPositions.push(inner,bridgeBankY+.025,z,outer,bridgeBankY+.025,z);
    }
  }
  for(let x=-4.25;x<=4.251;x+=.5){
    for(let z=-4.25;z<4.25;z+=.5){
      const mid=z+.25, center=bridgeRiverCenterX(mid);
      const onLeft=x<center-bridgeHalfWidth-.15 && x>-bridgeOuterX+.1;
      const onRight=x>center+bridgeHalfWidth+.15 && x<bridgeOuterX-.1;
      if(onLeft||onRight) bankGridPositions.push(x,bridgeBankY+.025,z,x,bridgeBankY+.025,z+.5);
    }
  }
  const bankGridGeometry=new THREE.BufferGeometry();
  bankGridGeometry.setAttribute('position',new THREE.Float32BufferAttribute(bankGridPositions,3));
  const bankGrid=new THREE.LineSegments(bankGridGeometry,new THREE.LineBasicMaterial({
    color:"#e9fff0",transparent:true,opacity:.66
  }));
  bridgeGuide.add(bankGrid);

  // Two permanent, color-coded target pads: cyan = left support, pink = right support.
  // They remain visible throughout Challenge Level 2, including after a reset.
  const bridgeTargetPads=[];
  [
    {x:-2.5,color:"#45c9ee",emissive:"#147caa",label:"Pijakan kiri"},
    {x: 2.5,color:"#ff8fba",emissive:"#a93e70",label:"Pijakan kanan"}
  ].forEach(target=>{
    const pad=new THREE.Mesh(
      new THREE.BoxGeometry(2.16,.035,2.16),
      new THREE.MeshStandardMaterial({
        color:target.color,emissive:target.emissive,emissiveIntensity:.18,
        roughness:.58,metalness:.04,transparent:true,opacity:.68,
        depthWrite:false
      })
    );
    pad.position.set(target.x,bridgeBankY+.045,0);
    pad.userData.role="bridge-target-pad";
    bridgeGuide.add(pad);

    const outline=new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(2.20,.045,2.20)),
      new THREE.LineBasicMaterial({color:target.color,transparent:true,opacity:1})
    );
    outline.position.set(target.x,bridgeBankY+.07,0);
    bridgeGuide.add(outline);

    const ring=new THREE.Mesh(
      new THREE.TorusGeometry(.25,.035,8,32),
      new THREE.MeshStandardMaterial({
        color:"#ffffff",emissive:target.color,emissiveIntensity:.55,
        roughness:.35,metalness:.05
      })
    );
    ring.rotation.x=-Math.PI/2;
    ring.position.set(target.x,bridgeBankY+.105,0);
    bridgeGuide.add(ring);

    const beacon=new THREE.Mesh(
      new THREE.CylinderGeometry(.045,.07,.32,12),
      new THREE.MeshStandardMaterial({
        color:target.color,emissive:target.emissive,emissiveIntensity:.32,
        roughness:.4
      })
    );
    beacon.position.set(target.x,bridgeBankY+.24,0);
    bridgeGuide.add(beacon);
    bridgeTargetPads.push({pad,outline,ring,beacon,label:target.label});
  });

  // Small stones and flower accents make the riverbanks feel like part of the lush island.
  const riverStoneMat=mat("#a9b9c6",.9);
  for(let i=0;i<14;i++){
    const z=-3.9+i*.58;
    const side=i%2===0?-1:1;
    const x=bridgeRiverCenterX(z)+side*(1.45+(i%3)*.25);
    const stone=new THREE.Mesh(new THREE.DodecahedronGeometry(.13+(i%3)*.025,0),riverStoneMat);
    stone.position.set(x,bridgeBankY+.08,z);
    stone.scale.set(1.3,.55,.85);
    stone.castShadow=true;
    bridgeGuide.add(stone);
  }
  bridgeGuide.visible=false;
  scene.add(bridgeGuide);

  // Procedural geometry catalog. Dimensions use the agreed classroom grid units.
  const palettes = {
    purple:["#bd83e8","#9f62d2","#e9c8ff"],
    blue:["#55bde8","#338fbf","#c4efff"],
    pink:["#ee8fb7","#d46d98","#ffe0ed"],
    yellow:["#f0ca63","#d7a83e","#fff0b9"],
    green:["#76d49a","#4bb879","#d5f6df"],
    orange:["#f3a36d","#d77d49","#ffe0c9"]
  };
  const dims = {
    small:[1,1,2], medium:[1,2,2], long:[1,1,4], large:[2,2,3]
  };
  const paletteNames=Object.keys(palettes);
  // Tiga jenis objek dikelola terpisah:
  // - observationMeshes: balok contoh untuk diamati, tidak ikut konstruksi.
  // - blockMeshes: hanya balok yang benar-benar dibangun siswa.
  // - ghost preview: objek sementara, tidak masuk ke daftar mana pun.
  const observationMeshes=[];
  const blockMeshes=[];
  function createPrism(width,height,depth,colorName,x,y,z, options={}) {
    const { ghost=false, inventoryId=null, register=true, role=ghost?"ghost":"construction", type=null } = options;
    const [front,side,topColor]=palettes[colorName] || palettes.blue;
    const geometry=new THREE.BoxGeometry(width,height,depth);
    const materials = ghost
      ? Array.from({length:6},()=>new THREE.MeshStandardMaterial({color:"#55d99a",transparent:true,opacity:.38,roughness:.5,depthWrite:false}))
      : [mat(side,.38),mat(side,.38),mat(topColor,.38),mat(front,.38),mat(front,.38),mat(front,.38)];
    const mesh=new THREE.Mesh(geometry,materials);
    mesh.position.set(x,y+height/2,z);
    mesh.castShadow=true; mesh.receiveShadow=true;
    const edges=new THREE.LineSegments(
      new THREE.EdgesGeometry(geometry),
      new THREE.LineBasicMaterial({color:"#fffaff",transparent:true,opacity:.88})
    );
    mesh.add(edges);
    mesh.userData={
      kind:"balok", role, size:[width,height,depth], colorName,
      inventoryId, type, baseY:y
    };
    scene.add(mesh);

    // Only permanent student-built blocks are registered for collision,
    // selection, movement, history, deletion, and reset.
    if(!ghost && register && role==="construction") blockMeshes.push(mesh);
    if(!ghost && role==="observation") observationMeshes.push(mesh);
    return mesh;
  }

  // The observation models are presented in the left "Model Pengamatan"
  // card. Keep the 3D construction platform completely empty at startup.
  // observationMeshes remains available for a future separate display stand,
  // but observation models are deliberately not placed on the work platform.

  // A small architectural landmark outside the platform, built from procedural cuboids.
  const landmark = new THREE.Group(); scene.add(landmark);
  function addLandmarkBox(w,h,d,color,x,y,z) {
    const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(color,.55));
    m.position.set(x,y+h/2,z); m.castShadow=true; m.receiveShadow=true; landmark.add(m);
  }
  addLandmarkBox(1.35,.8,1.2,"#fff0d7",0,0,0);
  addLandmarkBox(.22,1.35,.22,"#6bb8dc",-.43,.8,-.32);
  addLandmarkBox(.22,1.35,.22,"#f2a1bd",.43,.8,-.32);
  addLandmarkBox(1.35,.18,1.2,"#e9a36d",0,2.15,0);
  landmark.position.set(-6.2,.02,-4.6);
  landmark.scale.setScalar(.78);

  // Trees: rounded crowns and stylized trunks, placed outside the build area.
  const trunkMat=mat("#98623e");
  const leafMats=[mat("#4cbd6c"),mat("#75d970"),mat("#a7e879"),mat("#35a979")];
  const blossomMats=[mat("#ff9fd2"),mat("#ffd1e8"),mat("#fff0a5")];
  const trees=new THREE.Group(); scene.add(trees);
  function addTree(x,z,s=1,variant=0) {
    const g=new THREE.Group();
    const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.11*s,.19*s,1.05*s,9),trunkMat);
    trunk.position.y=.48*s; trunk.castShadow=true; g.add(trunk);
    const count=variant===2?4:3;
    for(let j=0;j<count;j++){
      const crown=new THREE.Mesh(
        variant===1?new THREE.ConeGeometry((.62-j*.07)*s,.95*s,9):new THREE.SphereGeometry((.48+(j===0?.08:0))*s,14,11),
        variant===2?blossomMats[j%3]:leafMats[(j+variant)%4]
      );
      crown.position.set((j%2?-.24:.17)*s,(1.12+j*.28)*s,(j===2?.15:0)*s);
      crown.castShadow=true; g.add(crown);
    }
    g.position.set(x,.02,z); trees.add(g);
  }
  [
    [-7.5,-3.8,1.15,0],[-8,1.8,.9,1],[-5.6,6.2,1.05,2],
    [7.2,-4.1,1.1,1],[8,1.7,1,0],[5.8,6.1,1.16,2],
    [-2.6,8,.82,0],[2.8,8,.9,1],[-8.3,-.8,.8,2],[8.2,-.7,.82,0]
  ].forEach(v=>addTree(...v));

  const flowerColors=["#ff8fca","#ffe17d","#a9a0ff","#ffffff"];
  const flowerMats=flowerColors.map(c=>mat(c));
  const stemMat=mat("#4caa62"), centerMat=mat("#fff0a2");
  for(let i=0;i<48;i++){
    const a=i/48*Math.PI*2,r=6.25+(i%4)*.43;
    const x=Math.cos(a)*r,z=Math.sin(a)*r;
    const stem=new THREE.Mesh(new THREE.CylinderGeometry(.018,.024,.23,5),stemMat);
    stem.position.set(x,.12,z); scene.add(stem);
    const petal=new THREE.Mesh(new THREE.SphereGeometry(.115,9,7),flowerMats[i%4]);
    petal.scale.y=.58; petal.position.set(x,.27,z); scene.add(petal);
    const center=new THREE.Mesh(new THREE.SphereGeometry(.04,8,6),centerMat);
    center.position.set(x,.31,z); scene.add(center);
  }
  const stones=[mat("#8d96ad"),mat("#b5bfd0")];
  for(let i=0;i<24;i++){
    const a=i/24*Math.PI*2,r=8.8+(i%2)*.35;
    const stone=new THREE.Mesh(new THREE.DodecahedronGeometry(.27+(i%3)*.06,0),stones[i%2]);
    stone.position.set(Math.cos(a)*r,-.015,Math.sin(a)*r);
    stone.scale.y=.62; stone.rotation.set(.2*i,.3*i,.1*i); stone.castShadow=true; scene.add(stone);
  }

  // Stage 3: real inventory drag/drop and construction interactions.
  const inventoryButtons=[...document.querySelectorAll(".inventory-block")];
  const helper=$("#balokSceneHelper");
  const cameraButtons=[...document.querySelectorAll("[data-camera]")];
  const inventoryCount=$("#balokInventoryCount");
  const progressText=$("#balokProgressText");
  const progressBar=$("#balokProgressBar");
  const finishButton=$("#balokFinishButton");
  const resetButton=$("#balokResetButton");
  const undoButton=$("#balokUndoButton");
  const redoButton=$("#balokRedoButton");
  const rotateObjectButton=$("#balokRotateObject");
  const deleteObjectButton=$("#balokDeleteObject");
  const toast=$("#balokToast");
  const summary=$("#balokExploreSummary");
  const summaryClose=$("#balokSummaryClose");
  const summaryDone=$("#balokSummaryDone");
  const summarySave=$("#balokSummarySave");
  const summaryReplay=$("#balokSummaryReplay");
  const summaryReflection=$("#balokSummaryReflection");

  const sizeDefinitions={
    small:{dims:[1,1,2],label:"kecil"},
    medium:{dims:[1,2,2],label:"sedang"},
    long:{dims:[1,1,4],label:"panjang"},
    large:{dims:[2,2,3],label:"besar"}
  };
  const colorClassMap={purple:"purple",blue:"blue",pink:"pink",yellow:"yellow",green:"green",orange:"orange"};
  const sizeText={small:"kecil (1 × 1 × 2)",medium:"sedang (1 × 2 × 2)",long:"panjang (1 × 1 × 4)",large:"besar (2 × 2 × 3)"};
  const usedInventory=new Set();
  const exploredSizes=new Set();
  const undoStack=[];
  const redoStack=[];
  const STORAGE_KEY="bangunruang-adventure:balok:explore:v1";
  const CHALLENGE_STORAGE_KEY="bangunruang-adventure:balok:challenge:v1";
  const CHALLENGE_LEVEL2_STORAGE_KEY="bangunruang-adventure:balok:challenge:level-2:v1";
  const STAR_STORAGE_KEY="bangunruang-adventure:balok:stars:v1";
  let exploreCompleted=false;
  let challengeCompleted=false;
  let challenge1Completed=false;
  let challenge2Completed=false;
  let lastChallengeRewardAwarded=false;
  let lastExploreRewardAwarded=false;
  let challengeLevel=1;
  let currentMode="explore";
  let selectedMesh=null;
  let activeGhost=null;
  let inventoryDrag=null;
  let objectDrag=null;
  let keyboardInventory=null;
  const raycaster=new THREE.Raycaster();
  const pointerNdc=new THREE.Vector2();
  // Placement is raycast against the actual circular platform mesh, not an
  // infinite horizontal plane. This prevents pointer positions outside the
  // visible work surface from being treated as valid construction locations.
  const workRadius=3.82;
  const gridStep=.5;
  const basePlatformY=.16;
  let toastTimer=null;

  function showMessage(message,state="") {
    if(helper){
      helper.textContent=message;
      helper.dataset.state=state;
    }
    if(toast){
      toast.textContent=message;
      toast.classList.add("show");
      clearTimeout(toastTimer);
      toastTimer=setTimeout(()=>toast.classList.remove("show"),2100);
    }
  }
  function getColorName(button){
    for(const cls of button.classList){
      if(cls.startsWith("color-")) return cls.slice(6);
    }
    return "blue";
  }
  function updateInventoryUI(){
    const remaining=inventoryButtons.filter((button,index)=>!usedInventory.has(index)).length;
    if(inventoryCount) inventoryCount.textContent=`${remaining} balok`;
    inventoryButtons.forEach((button,index)=>{
      const used=usedInventory.has(index);
      const allowedChallengeTypes=challengeLevel===1?["small"]:["small","long"];
      const unavailable=currentMode==="challenge" && !allowedChallengeTypes.includes(button.dataset.block);
      button.classList.toggle("is-used",used);
      button.classList.toggle("is-mode-unavailable",unavailable);
      button.disabled=used || unavailable;
      button.setAttribute("aria-label",`${button.dataset.block} ${used?"sudah digunakan":unavailable?"tidak digunakan pada misi ini":"tersedia"}`);
    });
  }
  function updateHistoryButtons(){
    if(undoButton) undoButton.disabled=undoStack.length===0;
    if(redoButton) redoButton.disabled=redoStack.length===0;
    if(resetButton) resetButton.disabled=blockMeshes.length===0;
  }
  function updateSelectionUI(){
    if(rotateObjectButton) rotateObjectButton.disabled=!selectedMesh;
    if(deleteObjectButton) deleteObjectButton.disabled=!selectedMesh;
    blockMeshes.forEach(mesh=>{
      const edge=mesh.children.find(child=>child.isLineSegments);
      if(edge?.material?.color) edge.material.color.set(mesh===selectedMesh?"#fff06a":"#ffffff");
      if(edge?.material) edge.material.opacity=mesh===selectedMesh?1:.88;
    });
  }
  function refreshExploreUI(){
    const count=exploredSizes.size;
    if(progressText) progressText.textContent=`${count} dari 3 ukuran`;
    if(progressBar) progressBar.style.width=`${Math.min(100,count/3*100)}%`;
    if(finishButton){
      finishButton.disabled=count<3;
      finishButton.innerHTML=exploreCompleted
        ? 'Lihat Ringkasan <span>★</span>'
        : 'Selesai <span>✓</span>';
    }
  }
  function getChallengeStackProgress(){
    const smallBlocks=blockMeshes.filter(mesh=>mesh.userData.type==="small");
    const centralBlocks=smallBlocks.filter(mesh=>
      Math.hypot(mesh.position.x,mesh.position.z)<=1.15
    );
    const heightTolerance=.14;
    const centerTolerance=.42;
    const footprintOverlap=(a,b)=>{
      const fa=footprint(a.userData.size,a.rotation.y);
      const fb=footprint(b.userData.size,b.rotation.y);
      const overlapX=Math.min(a.position.x+fa.w/2,b.position.x+fb.w/2)-
        Math.max(a.position.x-fa.w/2,b.position.x-fb.w/2);
      const overlapZ=Math.min(a.position.z+fa.d/2,b.position.z+fb.d/2)-
        Math.max(a.position.z-fa.d/2,b.position.z-fb.d/2);
      return overlapX>=fa.w*.78 && overlapZ>=fa.d*.78;
    };

    let bestChain=[];
    for(const base of centralBlocks){
      const baseBottom=base.position.y-base.userData.size[1]*base.scale.y/2;
      if(Math.abs(baseBottom-basePlatformY)>.14) continue;
      const chain=[base];
      const colors=new Set([base.userData.colorName]);
      let current=base;

      while(chain.length<3){
        const currentTop=current.position.y+
          current.userData.size[1]*current.scale.y/2;
        const next=centralBlocks.find(candidate=>{
          if(chain.includes(candidate) || colors.has(candidate.userData.colorName)) return false;
          const candidateBottom=candidate.position.y-
            candidate.userData.size[1]*candidate.scale.y/2;
          return Math.abs(candidateBottom-currentTop)<=heightTolerance &&
            Math.abs(candidate.position.x-current.position.x)<=centerTolerance &&
            Math.abs(candidate.position.z-current.position.z)<=centerTolerance &&
            footprintOverlap(candidate,current);
        });
        if(!next) break;
        chain.push(next);
        colors.add(next.userData.colorName);
        current=next;
      }
      if(chain.length>bestChain.length) bestChain=chain;
    }

    const matched=bestChain.length;
    const distinctColors=new Set(smallBlocks.map(mesh=>mesh.userData.colorName)).size;
    const extraBlocks=blockMeshes.length>3||smallBlocks.length>3||smallBlocks.length!==blockMeshes.length;
    const complete=matched===3 && smallBlocks.length===3 &&
      blockMeshes.length===3 && distinctColors===3;
    return {
      matched,complete,
      colors:new Set(bestChain.map(mesh=>mesh.userData.colorName)).size,
      distinctColors,extraBlocks
    };
  }

  function getTowerNextStep(result){
    const smallBlocks=blockMeshes.filter(mesh=>mesh.userData.type==="small");
    if(result.extraBlocks)
      return "Ada balok tambahan. Sisakan tepat tiga balok kecil untuk membangun Menara Pelangi.";
    if(smallBlocks.length===0)
      return "Langkah 1/3: letakkan balok kecil pertama di tengah platform sebagai dasar menara.";
    if(smallBlocks.length>=2&&result.distinctColors<smallBlocks.length)
      return "Gunakan warna berbeda untuk setiap tingkat menara. Pilih balok dengan warna yang belum digunakan.";
    if(result.matched===1)
      return "Dasar menara sudah terpasang. Tumpuk balok kecil kedua tepat di atas permukaan balok pertama.";
    if(result.matched===2)
      return "Dua tingkat sudah tersusun. Tambahkan balok kecil ketiga dengan warna berbeda di bagian paling atas.";
    if(result.complete)
      return "Hebat! Menara Pelangi sudah tersusun dengan tiga balok dan tiga warna berbeda. Tekan Klaim 2 Bintang.";
    if(smallBlocks.length>=2)
      return "Periksa kembali posisi tumpukan. Setiap balok harus tepat berada di atas balok sebelumnya dan tetap seimbang.";
    return "Pilih balok kecil dan susun bertingkat di tengah platform dengan tiga warna berbeda.";
  }

  function getBridgeProgress(){
    const longBlocks=blockMeshes.filter(mesh=>mesh.userData.type==="long");
    const smallBlocks=blockMeshes.filter(mesh=>mesh.userData.type==="small");
    const tolerance=.34;
    const quarterTurn=mesh=>Math.abs(Math.round(mesh.rotation.y/(Math.PI/2)))%2;

    // Each bank must have exactly one small support at its own target pad.
    const leftPlaced=smallBlocks.find(mesh=>
      Math.abs(mesh.position.x+2.5)<=tolerance &&
      Math.abs(mesh.position.z)<=tolerance &&
      Math.abs(mesh.userData.baseY-basePlatformY)<=.08
    );
    const rightPlaced=smallBlocks.find(mesh=>
      mesh!==leftPlaced &&
      Math.abs(mesh.position.x-2.5)<=tolerance &&
      Math.abs(mesh.position.z)<=tolerance &&
      Math.abs(mesh.userData.baseY-basePlatformY)<=.08
    );
    const leftRotated=Boolean(leftPlaced)&&quarterTurn(leftPlaced)===1;
    const rightRotated=Boolean(rightPlaced)&&quarterTurn(rightPlaced)===1;

    // A valid deck must be centered over the river, turned across it, and
    // physically overlap the top face of both rotated supports.
    const beam=longBlocks.find(mesh=>
      Math.abs(mesh.position.x)<=.3 &&
      Math.abs(mesh.position.z)<=.3 &&
      quarterTurn(mesh)===1 &&
      Math.abs(mesh.userData.baseY-(basePlatformY+1))<=.12 &&
      isBridgeBeamSupported(mesh.position.x,mesh.position.z,mesh.userData.baseY,
        mesh.userData.size,mesh.rotation.y)
    );

    const coreParts=[leftPlaced,rightPlaced,beam].filter(Boolean);
    const colors=new Set(coreParts.map(mesh=>mesh.userData.colorName));
    const structureValid=longBlocks.length===1&&smallBlocks.length===2&&blockMeshes.length===3;
    const extraBlocks=blockMeshes.length>3||longBlocks.length>1||smallBlocks.length>2||
      blockMeshes.some(mesh=>mesh.userData.type!=="small"&&mesh.userData.type!=="long");
    const matched=(leftPlaced?1:0)+(rightPlaced?1:0)+(beam?1:0);
    const complete=structureValid&&Boolean(leftRotated)&&Boolean(rightRotated)&&
      Boolean(beam)&&colors.size===3;

    return {
      matched,complete,colors:colors.size,structureValid,extraBlocks,
      beam:Boolean(beam),
      left:Boolean(leftPlaced),right:Boolean(rightPlaced),
      leftRotated,rightRotated,
      needsRotation:(Boolean(leftPlaced)&&!leftRotated)||(Boolean(rightPlaced)&&!rightRotated)
    };
  }
  function getCurrentChallengeProgress(){
    return challengeLevel===1?getChallengeStackProgress():getBridgeProgress();
  }
  function getBridgeColorFeedback(){
    const smallBlocks=blockMeshes.filter(mesh=>mesh.userData.type==="small");
    const left=smallBlocks.find(mesh=>Math.abs(mesh.position.x+2.5)<=.34&&Math.abs(mesh.position.z)<=.34);
    const right=smallBlocks.find(mesh=>mesh!==left&&Math.abs(mesh.position.x-2.5)<=.34&&Math.abs(mesh.position.z)<=.34);
    const beam=blockMeshes.find(mesh=>mesh.userData.type==="long"&&Math.abs(mesh.position.x)<=.3&&Math.abs(mesh.position.z)<=.3);
    const parts=[
      {label:"pijakan kiri",mesh:left},
      {label:"pijakan kanan",mesh:right},
      {label:"balok panjang",mesh:beam}
    ].filter(part=>part.mesh);
    const duplicates=[];
    for(let i=0;i<parts.length;i++){
      for(let j=i+1;j<parts.length;j++){
        if(parts[i].mesh.userData.colorName===parts[j].mesh.userData.colorName){
          duplicates.push(`${parts[i].label} dan ${parts[j].label}`);
        }
      }
    }
    return duplicates.length
      ?`Warna masih sama pada ${duplicates.join(" serta ")}. Ubah salah satunya agar ketiga bagian memiliki warna berbeda.`
      :"";
  }
  function getBridgeNextStep(result){
    if(result.extraBlocks)
      return "Ada balok tambahan. Hapus balok yang tidak diperlukan hingga tersisa dua penyangga kecil dan satu balok panjang.";
    if(!result.left&&!result.right)
      return "Langkah 1/4: letakkan satu balok kecil pada penanda biru di tepi kiri sungai.";
    if(!result.left)
      return "Pijakan kanan sudah terpasang. Sekarang letakkan satu balok kecil pada penanda biru di tepi kiri sungai.";
    if(!result.right)
      return "Pijakan kiri sudah terpasang. Letakkan balok kecil kedua pada penanda merah muda di tepi kanan sungai.";
    if(!result.leftRotated)
      return "Pilih pijakan di tepi kiri sungai, lalu tekan Rotasi 90°. Perhatikan perubahan arah balok.";
    if(!result.rightRotated)
      return "Pijakan kiri sudah siap. Pilih pijakan di tepi kanan sungai, lalu tekan Rotasi 90°.";
    if(!result.beam)
      return "Kedua pijakan siap. Pilih balok panjang berwarna ketiga dan lepaskan di area tengah sungai.";
    if(result.colors<3)
      return getBridgeColorFeedback()||"Gunakan tiga warna berbeda untuk pijakan kiri, pijakan kanan, dan balok panjang.";
    if(!result.structureValid)
      return "Periksa susunan. Misi membutuhkan tepat dua penyangga kecil dan satu balok panjang.";
    return "Hebat! Jembatan sudah tersambung. Tekan Klaim 2 Bintang untuk menyelesaikan misi.";
  }
  function getBridgePlacementFeedback(type,result,valid){
    if(type==="small"){
      if(!result.left&&!result.right)
        return "Balok kecil ini untuk salah satu penanda pijakan. Arahkan ke tanda biru di kiri atau merah muda di kanan sungai.";
      if(!result.left)
        return "Pijakan kanan sudah ada. Arahkan balok kecil berikutnya ke penanda biru di tepi kiri.";
      if(!result.right)
        return "Pijakan kiri sudah ada. Arahkan balok kecil berikutnya ke penanda merah muda di tepi kanan.";
      return valid
        ?"Kedua pijakan sudah ada. Pastikan hanya ada dua balok kecil pada misi ini."
        :"Pijakan harus berada tepat pada salah satu penanda berwarna dan tidak bertabrakan.";
    }
    if(type==="long"){
      if(!result.left||!result.right)
        return "Pasang dua balok kecil terlebih dahulu: satu di penanda biru dan satu di penanda merah muda.";
      if(!result.leftRotated||!result.rightRotated)
        return "Pilih setiap pijakan dan putar 90° terlebih dahulu. Balok panjang baru dapat dipasang setelah keduanya siap.";
      return valid
        ?"Posisi balok panjang sudah tepat. Lepaskan untuk menghubungkan kedua pijakan."
        :"Arahkan balok panjang ke area tengah sungai agar bertumpu pada kedua pijakan.";
    }
    return "Ikuti penanda pada area konstruksi untuk meletakkan balok.";
  }
  function refreshChallengeUI(){
    if(currentMode!=="challenge") return;
    const result=getCurrentChallengeProgress();
    const total=3;
    if(progressText) progressText.textContent=challengeCompleted
      ? "Misi selesai"
      : challengeLevel===1
        ? `${result.matched} dari 3 balok tersusun${result.extraBlocks?" · hapus balok tambahan":""}${result.matched===3&&!result.complete?" · periksa susunan/warna":""}`
        : `${result.matched} dari 3 bagian jembatan${result.matched===3&&result.colors<3?" · warna perlu dibedakan":""}`;
    if(progressBar) progressBar.style.width=`${challengeCompleted?100:Math.min(100,result.matched/total*100)}%`;
    if(!challengeCompleted && hintMessage){
      hintMessage.textContent=challengeLevel===1?getTowerNextStep(result):getBridgeNextStep(result);
      hintMessage.dataset.state=result.complete
        ?"good"
        :(result.extraBlocks||(challengeLevel===1&&result.matched===3&&!result.complete)?"attention":"");
    }
    if(finishButton){
      finishButton.disabled=!result.complete && !challengeCompleted;
      finishButton.innerHTML=challengeCompleted
        ? 'Lihat Ringkasan <span>★</span>'
        : 'Klaim 2 Bintang <span>★</span>';
    }
  }
  function markExplored(type){
    if(currentMode!=="explore") return;
    if(["small","medium","long"].includes(type)) exploredSizes.add(type);
    refreshExploreUI();
    if(exploredSizes.size===3 && !exploreCompleted)
      showMessage("Hebat! Kamu sudah mengamati tiga ukuran balok. Tekan Selesai untuk menyimpan progres Explore.","good");
    persistProgress();
  }
  function refreshModeTabs(){
    const challengeTab=$('[data-mode="challenge"]');
    const createTab=$('[data-mode="create"]');
    if(challengeTab){
      challengeTab.classList.toggle("is-locked",!exploreCompleted);
      challengeTab.setAttribute("aria-disabled",String(!exploreCompleted));
      challengeTab.title=exploreCompleted
        ?"Mulai misi Challenge Pulau Balok"
        :"Selesaikan Explore untuk membuka Challenge";
      const small=challengeTab.querySelector("small");
      if(small) small.textContent=exploreCompleted
        ?(challenge1Completed?"Misi 1–2 tersedia":"Misi 1 tersedia")
        :"Terkunci 🔒";
    }
    if(createTab){
      createTab.setAttribute("aria-disabled","true");
      createTab.classList.add("is-locked");
      createTab.title="Mode Create akan tersedia pada tahap pengembangan berikutnya";
    }
    refreshChallengeLevels();
  }
  function refreshChallengeLevels(){
    const level1Done=challenge1Completed;
    document.querySelectorAll("[data-challenge-level]").forEach(button=>{
      const level=Number(button.dataset.challengeLevel);
      const unlocked=level===1 || (level===2 && level1Done);
      const active=currentMode==="challenge" ? challengeLevel===level : level===1;
      button.disabled=!unlocked || level>2;
      button.classList.toggle("locked",!unlocked);
      button.classList.toggle("current",active);
      button.classList.toggle("completed",level===1 && level1Done);
      button.textContent=unlocked?(level===1?"1":"2"):"🔒";
      button.setAttribute("aria-label",level===1
        ?"Challenge Level 1"
        :unlocked?"Challenge Level 2 terbuka":"Challenge Level 2 terkunci");
      button.title=unlocked
        ?`Buka Challenge Level ${level}`
        : "Selesaikan Menara Pelangi untuk membuka Level 2";
    });
  }

  function challengeStorageKey(level){
    return level===2?CHALLENGE_LEVEL2_STORAGE_KEY:CHALLENGE_STORAGE_KEY;
  }

  function pointerOnCanvas(clientX,clientY){
    const rect=canvas.getBoundingClientRect();
    return clientX>=rect.left && clientX<=rect.right && clientY>=rect.top && clientY<=rect.bottom;
  }
  function setRayFromClient(clientX,clientY){
    const rect=canvas.getBoundingClientRect();
    pointerNdc.x=((clientX-rect.left)/rect.width)*2-1;
    pointerNdc.y=-((clientY-rect.top)/rect.height)*2+1;
    raycaster.setFromCamera(pointerNdc,camera);
  }
  function snapped(value){return Math.round(value/gridStep)*gridStep;}
  function snapBridgeSupport(x,z,type){
    if(currentMode!=="challenge"||challengeLevel!==2||type!=="small") return {x,z};
    // The student may release anywhere near a colored pad; snap to its exact center.
    const nearLeft=Math.hypot(x+2.5,z)<=1.55;
    const nearRight=Math.hypot(x-2.5,z)<=1.55;
    if(nearLeft && (!nearRight || Math.abs(x+2.5)<=Math.abs(x-2.5))) return {x:-2.5,z:0};
    if(nearRight) return {x:2.5,z:0};
    return {x,z};
  }
  function getSurfacePoint(clientX,clientY,excludeBlock=null,allowBridgeDeck=false){
    setRayFromClient(clientX,clientY);

    // Exclude the object being dragged; otherwise the ray can hit its own
    // geometry and incorrectly treat the moving block as its support surface.
    const supportCandidates=excludeBlock
      ? blockMeshes.filter(mesh=>mesh!==excludeBlock)
      : blockMeshes;

    // When both bridge supports are correctly rotated, allow the long deck
    // to be dropped anywhere over the river. It snaps to the exact bridge center.
    if(allowBridgeDeck && currentMode==="challenge" && challengeLevel===2){
      const supports=blockMeshes.filter(mesh=>mesh.userData.type==="small"&&
        Math.abs(mesh.userData.baseY-basePlatformY)<=.06&&
        Math.abs(mesh.position.z)<=.32&&
        Math.abs(Math.round(mesh.rotation.y/(Math.PI/2)))%2===1);
      const hasLeft=supports.some(mesh=>Math.abs(mesh.position.x+2.5)<=.22);
      const hasRight=supports.some(mesh=>Math.abs(mesh.position.x-2.5)<=.22);
      if(hasLeft&&hasRight){
        // Test the cursor against the visible water surface, not the elevated
        // deck height, so the hit area matches what the student sees on screen.
        const bridgePlane=new THREE.Plane(
          new THREE.Vector3(0,1,0),
          -.145
        );
        const hitPoint=new THREE.Vector3();
        if(raycaster.ray.intersectPlane(bridgePlane,hitPoint) &&
           hitPoint.z>=bridgeZMin && hitPoint.z<=bridgeZMax &&
           Math.abs(hitPoint.x-bridgeRiverCenterX(hitPoint.z))<=bridgeHalfWidth+.22){
          return {
            x:0,z:0,baseY:basePlatformY+1,
            support:null,surface:"bridge-target"
          };
        }
      }
    }

    // First detect the top face of a student-built block to support stacking.
    const blockHits=raycaster.intersectObjects(supportCandidates,false);
    for(const hit of blockHits){
      if(!hit.face) continue;
      const normal=hit.face.normal.clone()
        .applyMatrix3(new THREE.Matrix3().getNormalMatrix(hit.object.matrixWorld))
        .normalize();
      if(normal.y>.55){
        return {
          x:hit.point.x,
          z:hit.point.z,
          baseY:hit.object.position.y+hit.object.userData.size[1]/2,
          support:hit.object,
          surface:"block"
        };
      }
    }

    // In Challenge Level 2, construction is restricted to the two actual riverbanks.
    if(currentMode==="challenge" && challengeLevel===2){
      const bankHits=raycaster.intersectObjects(bridgeBankSurfaces,false);
      for(const hit of bankHits){
        if(!hit.face) continue;
        const normal=hit.face.normal.clone()
          .applyMatrix3(new THREE.Matrix3().getNormalMatrix(hit.object.matrixWorld))
          .normalize();
        if(normal.y>.45){
          return {x:hit.point.x,z:hit.point.z,baseY:basePlatformY,support:null,surface:"bridge-bank"};
        }
      }
    }else{
      // Explore and Challenge Level 1 continue using the original circular platform.
      const platformHits=raycaster.intersectObject(top,false);
      for(const hit of platformHits){
        if(!hit.face) continue;
        const normal=hit.face.normal.clone()
          .applyMatrix3(new THREE.Matrix3().getNormalMatrix(top.matrixWorld))
          .normalize();
        if(normal.y>.55){
          return {x:hit.point.x,z:hit.point.z,baseY:basePlatformY,support:null,surface:"platform"};
        }
      }
    }
    return null;
  }
  function footprint(size,rotationY){
    const quarter=Math.round(rotationY/(Math.PI/2));
    const swap=Math.abs(quarter)%2===1;
    return {w:swap?size[2]:size[0],d:swap?size[0]:size[2],h:size[1]};
  }
  function isInsidePlatform(x,z,size,rotationY,baseY=basePlatformY){
    const fp=footprint(size,rotationY);
    if(currentMode==="challenge" && challengeLevel===2){
      // Elevated long cuboid is allowed only in the central bridge corridor,
      // oriented across the river (90 degrees from its inventory orientation).
      const isLongDeck=Math.abs(size[0]-1)<.01&&Math.abs(size[1]-1)<.01&&Math.abs(size[2]-4)<.01;
      if(isLongDeck && baseY>basePlatformY+.03){
        return Math.abs(x)<=.22&&Math.abs(z)<=.22&&
          Math.abs(Math.abs(Math.round(rotationY/(Math.PI/2)))%2)===1;
      }
      // Small support blocks must sit at the center of one of the two colored pads.
      const isSmallSupport=Math.abs(size[0]-1)<.01&&Math.abs(size[1]-1)<.01&&Math.abs(size[2]-2)<.01;
      if(isSmallSupport && baseY<=basePlatformY+.03){
        const nearLeft=Math.abs(x+2.5)<=.30&&Math.abs(z)<=.30;
        const nearRight=Math.abs(x-2.5)<=.30&&Math.abs(z)<=.30;
        if(!nearLeft&&!nearRight) return false;
      }
      // Ground-level blocks must fit wholly on one of the two curved banks.
      const corners=[
        [x-fp.w/2,z-fp.d/2],[x+fp.w/2,z-fp.d/2],
        [x-fp.w/2,z+fp.d/2],[x+fp.w/2,z+fp.d/2]
      ];
      const onSide=(cx,cz,side)=>{
        const riverEdge=bridgeRiverCenterX(cz)+side*(bridgeHalfWidth+.12);
        return side<0
          ? cx<=riverEdge && cx>=-bridgeOuterX+.04
          : cx>=riverEdge && cx<=bridgeOuterX-.04;
      };
      return corners.every(([cx,cz])=>onSide(cx,cz,-1)) ||
        corners.every(([cx,cz])=>onSide(cx,cz,1));
    }
    const corners=[
      [x-fp.w/2,z-fp.d/2],[x+fp.w/2,z-fp.d/2],
      [x-fp.w/2,z+fp.d/2],[x+fp.w/2,z+fp.d/2]
    ];
    return corners.every(([cx,cz])=>Math.hypot(cx,cz)<=workRadius+.001);
  }

  function isBridgeBeamSupported(x,z,baseY,size,rotationY){
    if(currentMode!=="challenge"||challengeLevel!==2) return false;
    const isLong=Math.abs(size[0]-1)<.01&&Math.abs(size[1]-1)<.01&&Math.abs(size[2]-4)<.01;
    const quarter=Math.abs(Math.round(rotationY/(Math.PI/2)))%2;
    if(!isLong||quarter!==1||Math.abs(x)>.22||Math.abs(z)>.22) return false;
    const supports=blockMeshes.filter(mesh=>mesh.userData.type==="small"&&
      Math.abs(mesh.userData.baseY-basePlatformY)<=.06&&
      Math.abs(mesh.position.z)<=.32&&
      Math.abs(Math.abs(Math.round(mesh.rotation.y/(Math.PI/2)))%2)===1);
    const left=supports.find(mesh=>Math.abs(mesh.position.x+2.5)<=.22);
    const right=supports.find(mesh=>Math.abs(mesh.position.x-2.5)<=.22);
    if(!left||!right) return false;

    // The deck must physically overlap the top face of each support, not merely
    // occupy the bridge center at the expected height.
    const deckFoot=footprint(size,rotationY);
    const deckMinX=x-deckFoot.w/2, deckMaxX=x+deckFoot.w/2;
    const deckMinZ=z-deckFoot.d/2, deckMaxZ=z+deckFoot.d/2;
    const overlapsTop=(support)=>{
      const supportFoot=footprint(support.userData.size,support.rotation.y);
      const minX=support.position.x-supportFoot.w/2;
      const maxX=support.position.x+supportFoot.w/2;
      const minZ=support.position.z-supportFoot.d/2;
      const maxZ=support.position.z+supportFoot.d/2;
      const overlapX=Math.min(deckMaxX,maxX)-Math.max(deckMinX,minX);
      const overlapZ=Math.min(deckMaxZ,maxZ)-Math.max(deckMinZ,minZ);
      return overlapX>=.22&&overlapZ>=.22;
    };
    if(!overlapsTop(left)||!overlapsTop(right)) return false;

    const expectedTop=basePlatformY+1;
    return Math.abs(baseY-expectedTop)<=.12 &&
      Math.abs(left.position.y+right.position.y-2*(basePlatformY+.5))<=.12;
  }
  function intersectsPlaced(x,z,baseY,size,rotationY,exclude=null){
    const a=footprint(size,rotationY);
    for(const other of blockMeshes){
      if(other===exclude) continue;
      const b=footprint(other.userData.size,other.rotation.y);
      const vertical=Math.abs((baseY+a.h/2)-other.position.y);
      if(vertical < (a.h+b.h)/2-.025 &&
         Math.abs(x-other.position.x)<(a.w+b.w)/2-.025 &&
         Math.abs(z-other.position.z)<(a.d+b.d)/2-.025) return true;
    }
    return false;
  }
  function isSupportedByBlock(x,z,size,rotationY,support){
    if(baseYIsPlatform(support)) return true;
    const a=footprint(size,rotationY);
    const b=footprint(support.userData.size,support.rotation.y);
    const tolerance=.025;
    return (
      Math.abs(x-support.position.x)+a.w/2 <= b.w/2+tolerance &&
      Math.abs(z-support.position.z)+a.d/2 <= b.d/2+tolerance
    );
  }
  function baseYIsPlatform(support){
    return !support;
  }
  function findSupportingBlock(x,z,baseY,size,rotationY,exclude=null){
    if(baseY<=basePlatformY+.03) return null;
    for(const candidate of blockMeshes){
      if(candidate===exclude) continue;
      const topY=candidate.position.y+candidate.userData.size[1]/2;
      if(Math.abs(topY-baseY)>.04) continue;
      if(isSupportedByBlock(x,z,size,rotationY,candidate)) return candidate;
    }
    return undefined;
  }
  function hasBlocksOnTop(parent){
    const parentTop=parent.position.y+parent.userData.size[1]/2;
    return blockMeshes.some(candidate =>
      candidate!==parent &&
      Math.abs(candidate.userData.baseY-parentTop)<.04 &&
      isSupportedByBlock(candidate.position.x,candidate.position.z,
        candidate.userData.size,candidate.rotation.y,parent)
    );
  }
  function validatePosition(x,z,baseY,size,rotationY,exclude=null,support=null){
    const inside=isInsidePlatform(x,z,size,rotationY,baseY);
    const collision=intersectsPlaced(x,z,baseY,size,rotationY,exclude);
    const bridgeDeck=isBridgeBeamSupported(x,z,baseY,size,rotationY);
    const supportValid=bridgeDeck || baseY<=basePlatformY+.03 ||
      (!!support && isSupportedByBlock(x,z,size,rotationY,support));
    return {valid:inside&&!collision&&supportValid,inside,collision,supportValid};
  }
  function createGhost(type,colorName){
    const size=sizeDefinitions[type].dims;
    const ghost=createPrism(size[0],size[1],size[2],colorName,0,basePlatformY,0,{ghost:true,register:false,role:"ghost"});
    ghost.userData.size=size;
    if(currentMode==="challenge"&&challengeLevel===2&&type==="long") ghost.rotation.y=Math.PI/2;
    ghost.material.forEach(m=>{m.depthWrite=false;});
    return ghost;
  }
  function disposeGhost(mesh){
    if(!mesh) return;
    scene.remove(mesh);
    mesh.geometry?.dispose();
    mesh.children.forEach(child=>{
      child.geometry?.dispose();
      if(child.material){
        if(Array.isArray(child.material)) child.material.forEach(material=>material.dispose());
        else child.material.dispose();
      }
    });
    if(Array.isArray(mesh.material)) mesh.material.forEach(material=>material.dispose());
    else mesh.material?.dispose();
  }
  function updateGhost(clientX,clientY){
    if(!activeGhost) return;
    const type=inventoryDrag.button.dataset.block;
    const surface=getSurfacePoint(clientX,clientY,null,type==="long");
    if(!surface){
      activeGhost.visible=false;
      if(helper){
        const bridgeState=getBridgeProgress();
        helper.textContent=currentMode==="challenge"&&challengeLevel===2
          ?getBridgePlacementFeedback(type,bridgeState,false)
          :"Arahkan balok ke permukaan platform atau bagian atas balok yang sudah disusun.";
        helper.dataset.state="bad";
      }
      return;
    }
    const size=sizeDefinitions[type].dims;
    let x=snapped(surface.x),z=snapped(surface.z),baseY=surface.baseY;
    const supportSnap=snapBridgeSupport(x,z,type);
    x=supportSnap.x;z=supportSnap.z;
    if(currentMode==="challenge"&&challengeLevel===2&&type==="long"){
      x=0;z=0;
      activeGhost.rotation.y=Math.PI/2;
    }
    const valid=validatePosition(x,z,baseY,size,activeGhost.rotation.y,null,surface.support);
    activeGhost.visible=true;
    activeGhost.position.set(x,baseY+size[1]/2,z);
    activeGhost.userData.baseY=baseY;
    activeGhost.userData.support=surface.support;
    activeGhost.material.forEach(m=>m.color.set(valid.valid?"#55d99a":"#f0788f"));
    if(helper){
      let message="Lepaskan untuk meletakkan balok di posisi ini.";
      if(currentMode==="challenge"&&challengeLevel===2){
        message=getBridgePlacementFeedback(type,getBridgeProgress(),valid.valid);
        if(!valid.valid&&valid.collision)
          message="Posisi bertabrakan dengan bagian jembatan lain. Geser sedikit agar tidak saling menimpa.";
        else if(!valid.valid&&!valid.inside)
          message=type==="small"
            ?"Arahkan balok kecil ke penanda pijakan di salah satu tepi sungai."
            :"Arahkan balok panjang ke area air di tengah sungai.";
        else if(!valid.valid&&!valid.supportValid&&type==="long")
          message=getBridgePlacementFeedback(type,getBridgeProgress(),false);
      }else if(!valid.inside) message="Balok melewati batas area. Arahkan kembali ke area konstruksi.";
      else if(valid.collision) message="Posisi bertabrakan dengan balok lain.";
      else if(!valid.supportValid) message="Balok harus bertumpu sepenuhnya pada permukaan balok di bawahnya.";
      helper.textContent=valid.valid?message:message;
      helper.dataset.state=valid.valid?"good":"bad";
    }
  }
  function serializeState(){
    return {
      used:[...usedInventory],
      blocks:blockMeshes.map(mesh=>({
        inventoryId:mesh.userData.inventoryId,
        type:mesh.userData.type,
        colorName:mesh.userData.colorName,
        size:[...mesh.userData.size],
        x:mesh.position.x,z:mesh.position.z,
        baseY:mesh.userData.baseY,
        rotationY:mesh.rotation.y
      }))
    };
  }
  function saveHistory(){
    undoStack.push(serializeState());
    if(undoStack.length>60) undoStack.shift();
    redoStack.length=0;
    updateHistoryButtons();
  }
  function clearPlacedMeshes(){
    blockMeshes.forEach(mesh=>{
      scene.remove(mesh);
      mesh.geometry.dispose();
      mesh.children.forEach(child=>{
        if(child.geometry) child.geometry.dispose();
        if(child.material) child.material.dispose();
      });
      if(Array.isArray(mesh.material)) mesh.material.forEach(m=>m.dispose());
      else mesh.material.dispose();
    });
    blockMeshes.length=0;
    selectedMesh=null;
  }
  function restoreState(state,{quiet=false,persist=true}={}){
    clearPlacedMeshes();
    usedInventory.clear();
    (Array.isArray(state?.used)?state.used:[]).forEach(id=>usedInventory.add(id));
    (Array.isArray(state?.blocks)?state.blocks:[]).forEach(data=>{
      if(!Array.isArray(data.size) || data.size.length!==3) return;
      const mesh=createPrism(data.size[0],data.size[1],data.size[2],data.colorName,data.x,data.baseY,data.z,{inventoryId:data.inventoryId,type:data.type,role:"construction"});
      mesh.rotation.y=Number(data.rotationY)||0;
      mesh.userData.baseY=Number(data.baseY)||basePlatformY;
    });
    updateInventoryUI();
    updateSelectionUI();
    updateHistoryButtons();
    if(!quiet) showMessage("Susunan balok berhasil diperbarui.","good");
    if(persist) persistProgress();
    else if(currentMode==="challenge") refreshChallengeUI();
  }
  function persistProgress(){
    try{
      const starCount=$("#balokStarCount");
      const stars=Math.max(0,Number(starCount?.textContent||0));
      const payload={
        version:1,
        state:serializeState(),
        explored:[...exploredSizes],
        stars,
        exploreCompleted,
        challengeCompleted,
        challenge1RewardClaimed:currentMode==="challenge"&&challengeLevel===1
          ?challenge1Completed
          :undefined,
        challenge2RewardClaimed:currentMode==="challenge"&&challengeLevel===2
          ?challenge2Completed
          :undefined
      };
      localStorage.setItem(currentMode==="challenge"?challengeStorageKey(challengeLevel):STORAGE_KEY,JSON.stringify(payload));
      localStorage.setItem(STAR_STORAGE_KEY,String(stars));
      if(currentMode==="challenge") refreshChallengeUI();
      return true;
    }catch(error){
      console.warn("Progres Pulau Balok tidak dapat disimpan:",error);
      showMessage("Progres belum dapat disimpan di browser ini. Periksa pengaturan penyimpanan browser, lalu coba lagi.","bad");
      return false;
    }
  }
  function readSavedPayload(key){
    try{
      const raw=localStorage.getItem(key);
      if(!raw) return null;
      const saved=JSON.parse(raw);
      return saved?.version===1 && saved.state ? saved : null;
    }catch(error){
      console.warn("Data tersimpan Pulau Balok tidak dapat dibaca:",error);
      return null;
    }
  }
  function applyExplorePayload(saved){
    currentMode="explore";
    clearPlacedMeshes();
    usedInventory.clear();
    exploredSizes.clear();
    exploreCompleted=false;
    if(saved){
      restoreState(saved.state,{quiet:true,persist:false});
      (Array.isArray(saved.explored)?saved.explored:[]).forEach(type=>{
        if(["small","medium","long"].includes(type)) exploredSizes.add(type);
      });
      exploreCompleted=Boolean(saved.exploreCompleted);
    }
    updateInventoryUI();
    refreshExploreUI();
    refreshModeTabs();
  }
  function applyChallengePayload(saved,level=1){
    currentMode="challenge";
    challengeLevel=level;
    clearPlacedMeshes();
    usedInventory.clear();
    challengeCompleted=false;
    if(saved){
      restoreState(saved.state,{quiet:true,persist:false});
      challengeCompleted=Boolean(saved.challengeCompleted);
    }
    updateInventoryUI();
    refreshChallengeUI();
    refreshModeTabs();
    refreshChallengeLevels();
  }
  function loadPersistedProgress(){
    const exploreSaved=readSavedPayload(STORAGE_KEY);
    const challengeSaved=readSavedPayload(CHALLENGE_STORAGE_KEY);
    const challenge2Saved=readSavedPayload(CHALLENGE_LEVEL2_STORAGE_KEY);
    challenge1Completed=Boolean(challengeSaved?.challenge1RewardClaimed||challengeSaved?.challengeCompleted);
    challenge2Completed=Boolean(challenge2Saved?.challenge2RewardClaimed||challenge2Saved?.challengeCompleted);
    applyExplorePayload(exploreSaved);
    const starCount=$("#balokStarCount");
    const savedStars=localStorage.getItem(STAR_STORAGE_KEY);
    const legacyStars=exploreSaved?.stars ?? 0;
    if(starCount) starCount.textContent=String(Math.max(0,Number(savedStars??legacyStars)||0));
    refreshModeTabs();
    refreshChallengeLevels();
    if(exploreSaved) showMessage("Progres Explore dan susunan terakhir berhasil dipulihkan.","good");
  }
  function switchMode(nextMode){
    if(nextMode===currentMode) return;
    if(nextMode==="challenge" && !exploreCompleted){
      showMessage("Selesaikan Explore terlebih dahulu untuk membuka Challenge.","bad");
      return;
    }
    if(nextMode!=="explore" && nextMode!=="challenge") return;
    persistProgress();
    const exploreSaved=readSavedPayload(STORAGE_KEY);
    const challengeSaved=readSavedPayload(CHALLENGE_STORAGE_KEY);
    if(nextMode==="challenge"){
      applyChallengePayload(challengeSaved,1);
      showMessage(challengeSaved
        ?"Progres Challenge Level 1 berhasil dipulihkan."
        :"Misi baru! Bangun Menara Pelangi dari tiga balok kecil dengan warna berbeda.","good");
    }else{
      applyExplorePayload(exploreSaved);
      bridgeGuide.visible=false;
      showMessage("Kembali ke Explore. Hasil pengamatan dan bangunanmu tetap tersimpan.","good");
    }
    document.querySelectorAll("[data-mode]").forEach(tab=>{
      const active=tab.dataset.mode===currentMode;
      tab.classList.toggle("is-active",active);
      tab.setAttribute("aria-pressed",String(active));
    });
    renderModePanel();
    if(currentMode==="explore") refreshExploreUI();
    else refreshChallengeUI();
    refreshChallengeLevels();
  }

  function switchChallengeLevel(level){
    if(currentMode!=="challenge") return;
    if(level===challengeLevel) return;
    if(level===2 && !challenge1Completed){
      showMessage("Selesaikan Menara Pelangi terlebih dahulu untuk membuka Jembatan Warna.","bad");
      return;
    }
    if(level!==1 && level!==2) return;
    persistProgress();
    const saved=readSavedPayload(challengeStorageKey(level));
    applyChallengePayload(saved,level);
    renderModePanel();
    bridgeGuide.visible=level===2;
    document.querySelectorAll("[data-challenge-level]").forEach(button=>{
      const active=Number(button.dataset.challengeLevel)===level;
      button.classList.toggle("current",active);
    });
    showMessage(level===2
      ?"Level 2 terbuka! Bangun jembatan dengan satu balok panjang dan dua penyangga kecil."
      :"Kembali ke Menara Pelangi. Progres Level 1 tetap tersimpan.","good");
  }

  document.querySelectorAll("[data-challenge-level]").forEach(button=>{
    button.addEventListener("click",()=>{
      if(button.disabled) return;
      switchChallengeLevel(Number(button.dataset.challengeLevel));
    });
  });
  document.addEventListener("balok:mode-request",event=>switchMode(event.detail?.mode));
  function getExploreSummary(){
    const count=blockMeshes.length;
    const colors=new Set(blockMeshes.map(mesh=>mesh.userData.colorName));
    const maxTop=blockMeshes.reduce((max,mesh)=>{
      return Math.max(max,mesh.userData.baseY+mesh.userData.size[1]);
    },basePlatformY);
    const remaining=inventoryButtons.length-usedInventory.size;
    return {
      blocks:count,
      colors:colors.size,
      height:Math.max(0,maxTop-basePlatformY),
      remaining,
      sizes:exploredSizes.size
    };
  }
  function openExploreSummary(){
    if(!summary) return;
    const stats=getExploreSummary();
    const eyebrow=summary?.querySelector(".summary-eyebrow");
    const title=summary?.querySelector("#balokSummaryTitle");
    const lead=summary?.querySelector(".summary-lead");
    const award=summary?.querySelector(".summary-star-line");
    summary?.classList.remove("is-challenge-summary","is-bridge-summary");
    if(summaryReflection) summaryReflection.hidden=true;
    if(summaryReplay) summaryReplay.hidden=true;
    const statLabels=summary?.querySelectorAll(".summary-stats span");
    if(statLabels?.length===3){
      statLabels[0].textContent="balok disusun";
      statLabels[1].textContent="warna digunakan";
      statLabels[2].textContent="satuan tinggi";
    }
    if(eyebrow) eyebrow.textContent="MISI EXPLORE SELESAI";
    if(title) title.textContent="Hebat, Arsitek Cilik!";
    if(lead) lead.textContent="Kamu berhasil mengenali tiga ukuran balok dan menyelesaikan petualangan Explore.";
    if(award) award.innerHTML=lastExploreRewardAwarded
      ?"<span>⭐</span><strong>+1</strong><small>bintang diperoleh</small>"
      :"<span>⭐</span><strong>+0</strong><small>bintang sebelumnya tetap tersimpan</small>";
    lastExploreRewardAwarded=false;
    $("#balokSummaryBlocks").textContent=String(stats.blocks);
    $("#balokSummaryColors").textContent=String(stats.colors);
    $("#balokSummaryHeight").textContent=stats.height.toFixed(1).replace(/\\.0$/,"");
    $("#balokSummarySizes").textContent=`${stats.sizes} dari 3`;
    $("#balokSummaryInventory").textContent=`${stats.remaining} balok`;
    $("#balokSummaryEncouragement").textContent=stats.blocks
      ? "Keren! Bangunanmu sudah menjadi karya arsitektur. Kamu bisa menyimpan gambarnya atau kembali mengembangkan susunan."
      : "Kamu sudah mengenali tiga ukuran balok. Sekarang cobalah menyusun balok untuk membuat karya pertamamu!";
    summary.hidden=false;
    summary.setAttribute("aria-hidden","false");
    document.body.classList.add("summary-open");
    summaryClose?.focus();
  }
  function closeExploreSummary(){
    if(!summary) return;
    summary.hidden=true;
    summary.setAttribute("aria-hidden","true");
    document.body.classList.remove("summary-open");
    finishButton?.focus();
  }
  function saveConstructionImage(){
    try{
      renderer.render(scene,camera);
      const dataUrl=renderer.domElement.toDataURL("image/png");
      const link=document.createElement("a");
      link.href=dataUrl;
      link.download=`BangunRuang-Pulau-Balok-${new Date().toISOString().slice(0,10)}.png`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      showMessage("Gambar bangunan berhasil disiapkan untuk disimpan.","good");
    }catch(error){
      console.error("Gagal membuat gambar konstruksi:",error);
      showMessage("Gambar belum dapat disimpan. Coba lagi setelah dunia 3D selesai dimuat.","bad");
    }
  }
  summaryClose?.addEventListener("click",closeExploreSummary);
  summaryDone?.addEventListener("click",closeExploreSummary);
  summary?.querySelector("[data-summary-close]")?.addEventListener("click",closeExploreSummary);
  summarySave?.addEventListener("click",saveConstructionImage);
  summaryReplay?.addEventListener("click",replayChallengeFromSummary);
  document.addEventListener("keydown",event=>{
    if(event.key==="Escape" && summary && !summary.hidden) closeExploreSummary();
  });

  const targetHeading=$("#balokTargetHeading");
  const targetArt=$("#balokTargetArt");
  const targetCaption=$("#balokTargetCaption");
  // Keep this DOM reference local to the 3D module. balok-ui.js has a
  // separate scope, so its `hintMessage` variable cannot be accessed here.
  const hintMessage=$("#balokHintMessage");
  function renderModePanel(){
    const bridgeMode=currentMode==="challenge"&&challengeLevel===2;
    circularPlatformElements.forEach(element=>{element.visible=!bridgeMode;});
    bridgeGuide.visible=bridgeMode;
    const label=$("#balokMissionLabel");
    const title=$("#balokMissionTitle");
    const description=$("#balokMissionDescription");
    const steps=$("#balokMissionSteps");
    if(currentMode==="challenge" && challengeLevel===1){
      bridgeGuide.visible=false;
      if(label) label.textContent="CHALLENGE · LEVEL 1";
      if(title) title.textContent="Bangun Menara Pelangi";
      if(description) description.textContent="Susun tiga balok kecil secara bertingkat di tengah platform. Gunakan tiga warna berbeda untuk menyelesaikan tantangan.";
      if(steps) steps.innerHTML="<b>Target: menara tiga tingkat</b><ol><li>Pilih tiga balok kecil dari persediaan.</li><li>Letakkan balok pertama di tengah platform.</li><li>Tumpuk balok kedua dan ketiga tepat di atasnya.</li><li>Gunakan tiga warna berbeda dan pastikan menara berdiri tegak.</li></ol>";
      if(targetHeading) targetHeading.textContent="MODEL TARGET";
      if(targetArt){
        targetArt.innerHTML='<div class="challenge-tower" aria-label="Contoh menara dari tiga balok kecil"><span class="tower-block tower-pink"></span><span class="tower-block tower-blue"></span><span class="tower-block tower-yellow"></span></div>';
        targetArt.classList.remove("is-hidden");
      }
      if(targetCaption) targetCaption.textContent="Susun tiga balok kecil dengan warna berbeda.";
      if(progressText?.previousElementSibling) progressText.previousElementSibling.textContent="Progres tantangan";
      if(hintMessage) hintMessage.textContent="Mulailah dari balok pertama di tengah platform. Arahkan balok berikutnya ke permukaan atas balok sebelumnya. Setiap balok harus memiliki warna berbeda.";
    }else if(currentMode==="challenge" && challengeLevel===2){
      bridgeGuide.visible=true;
      if(label) label.textContent="CHALLENGE · LEVEL 2";
      if(title) title.textContent="Membangun Jembatan Warna";
      if(description) description.textContent="Hubungkan dua tepi sungai dengan satu balok panjang yang diletakkan di atas dua pijakan kecil.";
      if(steps) steps.innerHTML="<b>Target: jembatan tiga bagian</b><ol><li>Pilih dua balok kecil dengan warna berbeda, misalnya ungu dan hijau.</li><li>Letakkan satu balok kecil pada penanda biru di tepi kiri dan satu lagi pada penanda merah muda di tepi kanan sungai.</li><li>Pilih masing-masing pijakan, lalu tekan Rotasi 90° hingga keduanya siap.</li><li>Pilih balok panjang dengan warna ketiga, lalu lepaskan di area tengah sungai. Balok akan otomatis diarahkan melintang.</li><li>Pastikan balok panjang bertumpu pada kedua penyangga dan ketiga bagian jembatan memiliki warna berbeda.</li></ol>";
      if(targetHeading) targetHeading.textContent="MODEL TARGET";
      if(targetArt){
        targetArt.innerHTML='<div class="challenge-bridge-target" aria-label="Model jembatan dengan satu balok panjang dan dua pijakan kecil"><span class="bridge-bank bridge-bank-left"></span><span class="bridge-deck"></span><span class="bridge-bank bridge-bank-right"></span><i class="bridge-water"></i></div>';
        targetArt.classList.remove("is-hidden");
      }
      if(targetCaption) targetCaption.textContent="Satu balok panjang menghubungkan dua pijakan kecil.";
      if(progressText?.previousElementSibling) progressText.previousElementSibling.textContent="Progres jembatan";
      if(hintMessage) hintMessage.textContent="Mulai dengan memasang dua pijakan pada penanda di tepi sungai. Putar keduanya 90°, lalu arahkan balok panjang ke area tengah sungai.";
    }else{
      bridgeGuide.visible=false;
      if(label) label.textContent="EXPLORE · LEVEL 1";
      if(title) title.textContent="Kenali Berbagai Balok";
      if(description) description.textContent="Jelajahi balok dengan ukuran berbeda. Amati panjang, lebar, dan tinggi melalui berbagai sudut pandang.";
      if(steps) steps.innerHTML="<b>Tujuan: mengenal bentuk dan ukuran balok</b><ol><li>Pilih balok dari persediaan.</li><li>Amati perbedaan ukuran balok.</li><li>Perhatikan sisi depan, samping, dan atas.</li><li>Bandingkan panjang, lebar, dan tinggi.</li></ol>";
      if(targetHeading) targetHeading.textContent="MODEL PENGAMATAN";
      if(targetArt){
        targetArt.innerHTML='<div class="target-prism prism-short"><i></i><b></b><em></em></div><div class="target-prism prism-medium"><i></i><b></b><em></em></div><div class="target-prism prism-long"><i></i><b></b><em></em></div>';
        targetArt.classList.remove("is-hidden");
      }
      if(targetCaption) targetCaption.textContent="Amati perbedaan proporsi setiap balok.";
      if(progressText?.previousElementSibling) progressText.previousElementSibling.textContent="Progres eksplorasi";
      if(hintMessage) hintMessage.textContent="Bandingkan balok yang pendek, sedang, dan panjang. Ukurannya dapat berbeda meskipun semuanya memiliki bentuk balok.";
    }
    const targetToggle=$("#balokTargetToggle");
    if(targetToggle){targetToggle.textContent="👁 Sembunyikan model";targetToggle.setAttribute("aria-pressed","true");}
    refreshModeTabs();
  }
  function openChallengeSummary(){
    if(!summary) return;
    const stats=getExploreSummary();
    const title=$("#balokSummaryTitle");
    const lead=summary.querySelector(".summary-lead");
    const award=summary.querySelector(".summary-star-line");
    const eyebrow=summary.querySelector(".summary-eyebrow");
    const statLabels=summary.querySelectorAll(".summary-stats span");
    if(eyebrow) eyebrow.textContent=`CHALLENGE · LEVEL ${challengeLevel} SELESAI`;
    if(title) title.textContent=challengeLevel===1?"Menara Pelangi Berhasil!":"Jembatan Warna Berhasil!";
    if(lead) lead.textContent=challengeLevel===1
      ?"Kamu berhasil menyusun tiga balok kecil dengan warna berbeda menjadi menara tiga tingkat."
      :"Kamu berhasil menghubungkan dua tepi sungai dengan dua penyangga dan satu balok panjang. Jembatanmu berdiri dengan tiga warna berbeda!";
    const rewardGranted=lastChallengeRewardAwarded;
    if(award) award.innerHTML=rewardGranted
      ?"<span>⭐</span><strong>+2</strong><small>bintang diperoleh</small>"
      :"<span>⭐</span><strong>+0</strong><small>hadiah misi sudah diperoleh</small>";
    lastChallengeRewardAwarded=false;
    $("#balokSummaryBlocks").textContent=String(stats.blocks);
    $("#balokSummaryColors").textContent=String(stats.colors);
    $("#balokSummaryHeight").textContent=stats.height.toFixed(1).replace(/\\.0$/,"");
    if(statLabels.length===3){
      statLabels[0].textContent=challengeLevel===1?"balok tersusun":"bagian tersusun";
      statLabels[1].textContent="warna berbeda";
      statLabels[2].textContent=challengeLevel===1?"tinggi menara":"tinggi jembatan";
    }
    $("#balokSummarySizes").textContent=challengeLevel===1?"3 balok kecil":"1 panjang + 2 kecil";
    $("#balokSummaryInventory").textContent=`${stats.remaining} balok`;
    $("#balokSummaryEncouragement").textContent=rewardGranted
      ?(challengeLevel===1
        ?"Hebat, Arsitek Cilik! Kamu sudah menyelesaikan tantangan pertamamu. Jembatan Warna kini menantimu."
        :"Hebat, Arsitek Cilik! Kamu berhasil menghubungkan dua tepi sungai. Sekarang, ceritakan kembali strategi yang membuat jembatanmu kokoh.")
      :"Misi ini sudah pernah kamu selesaikan. Bintang sebelumnya tetap tersimpan dan tidak ada bintang tambahan saat mengulang.";
    if(summaryReflection) summaryReflection.hidden=challengeLevel!==2;
    if(summaryReplay){
      summaryReplay.hidden=false;
      summaryReplay.textContent=challengeLevel===1?"↻ Ulangi Misi Menara":"↻ Ulangi Misi Jembatan";
    }
    summary.classList.add("is-challenge-summary");
    summary.classList.toggle("is-bridge-summary",challengeLevel===2);
    summary.hidden=false;
    summary.setAttribute("aria-hidden","false");
    document.body.classList.add("summary-open");
    summaryClose?.focus();
  }
  function replayChallengeFromSummary(){
    if(!summaryReplay || summaryReplay.hidden) return;
    closeExploreSummary();
    resetButton?.click();
    showMessage(challengeLevel===1
      ?"Misi Menara Pelangi dimulai kembali. Bintang yang sudah kamu peroleh tetap tersimpan."
      :"Misi Jembatan Warna dimulai kembali. Bintang yang sudah kamu peroleh tetap tersimpan.","good");
  }
    function placeInventoryBlock(button,index,clientX,clientY){
    const type=button.dataset.block;
    const colorName=getColorName(button);
    const surface=getSurfacePoint(clientX,clientY,null,type==="long");
    if(!surface){
      const bridgeHint=currentMode==="challenge"&&challengeLevel===2
        ?getBridgePlacementFeedback(type,getBridgeProgress(),false)
        :"Arahkan balok ke area platform terlebih dahulu.";
      showMessage(bridgeHint,"bad");
      return false;
    }
    const size=sizeDefinitions[type].dims;
    let x=snapped(surface.x),z=snapped(surface.z),baseY=surface.baseY;
    const supportSnap=snapBridgeSupport(x,z,type);
    x=supportSnap.x;z=supportSnap.z;
    let rotationY=0;
    if(currentMode==="challenge"&&challengeLevel===2&&type==="long"){
      x=0;z=0;rotationY=Math.PI/2;
      if(surface.surface!=="bridge-target" && !surface.support){
        showMessage(getBridgePlacementFeedback(type,getBridgeProgress(),false),"bad");
        return false;
      }
    }
    const valid=validatePosition(x,z,baseY,size,rotationY,null,surface.support);
    if(!valid.valid){
      if(currentMode==="challenge"&&challengeLevel===2){
        const state=getBridgeProgress();
        let message=getBridgePlacementFeedback(type,state,false);
        if(valid.collision) message="Balok bertabrakan dengan bagian lain. Geser ke posisi yang tidak menimpa penyangga atau balok jembatan.";
        else if(!valid.inside) message=type==="small"
          ?"Balok kecil harus diarahkan ke penanda pijakan di tepi sungai."
          :"Balok panjang harus diarahkan ke area tengah sungai.";
        showMessage(message,"bad");
      }else if(!valid.inside) showMessage("Sebagian balok melewati batas area grid. Geser sedikit ke tengah platform.","bad");
      else if(valid.collision) showMessage("Balok bertabrakan. Coba area kosong atau permukaan atas balok lain.","bad");
      else showMessage("Balok harus bertumpu sepenuhnya pada permukaan balok di bawahnya.","bad");
      return false;
    }
    saveHistory();
    const mesh=createPrism(size[0],size[1],size[2],colorName,x,baseY,z,{inventoryId:index,type,role:"construction"});
    // Keep the rendered geometry at its logical dimensions. This keeps
    // raycast support height, collision checks, and saved/restored blocks aligned.
    mesh.rotation.y=rotationY;
    mesh.scale.set(1,1,1);
    mesh.userData.popStarted=performance.now();
    usedInventory.add(index);
    selectedMesh=mesh;
    markExplored(type);
    updateInventoryUI();
    updateSelectionUI();
    updateHistoryButtons();
    persistProgress();
    showMessage(`Balok ${sizeText[type]} berhasil diletakkan dan tersimpan otomatis. Kamu bisa memindahkan atau memutarnya.`,`good`);
    return true;
  }
  function selectInventory(button){
    inventoryButtons.forEach(item=>item.classList.toggle("is-selected",item===button));
    markExplored(button.dataset.block);
    if(currentMode==="challenge"&&challengeLevel===2){
      const type=button.dataset.block;
      showMessage(getBridgePlacementFeedback(type,getBridgeProgress(),false));
    }else{
      showMessage(`Balok ${sizeText[button.dataset.block]} dipilih. Seret ke platform untuk menyusun.`);
    }
  }
  inventoryButtons.forEach((button,index)=>{
    button.addEventListener("pointerdown",event=>{
      if(button.disabled || event.button!==0) return;
      event.preventDefault();
      selectInventory(button);
      inventoryDrag={button,index,pointerId:event.pointerId,startX:event.clientX,startY:event.clientY,moved:false};
      controls.enabled=false;
      sceneEl.classList.add("is-dragging-inventory");
    });
    button.addEventListener("keydown",event=>{
      if((event.key==="Enter"||event.key===" ")&&!button.disabled){
        event.preventDefault();
        keyboardInventory={button,index};
        selectInventory(button);
        showMessage(currentMode==="challenge"&&challengeLevel===2
          ?(button.dataset.block==="small"
            ?"Balok kecil dipilih. Klik penanda pijakan biru atau merah muda."
            :"Balok panjang dipilih. Setelah kedua pijakan diputar 90°, klik area tengah sungai.")
          :"Balok dipilih. Klik area platform untuk meletakkannya.");
      }
    });
  });
  document.addEventListener("pointermove",event=>{
    if(inventoryDrag && event.pointerId===inventoryDrag.pointerId){
      if(Math.hypot(event.clientX-inventoryDrag.startX,event.clientY-inventoryDrag.startY)>5) inventoryDrag.moved=true;
      if(inventoryDrag.moved && pointerOnCanvas(event.clientX,event.clientY)){
        if(!activeGhost) activeGhost=createGhost(inventoryDrag.button.dataset.block,getColorName(inventoryDrag.button));
        updateGhost(event.clientX,event.clientY);
      } else if(activeGhost) activeGhost.visible=false;
    }
    if(objectDrag && event.pointerId===objectDrag.pointerId){
      if(Math.hypot(event.clientX-objectDrag.startX,event.clientY-objectDrag.startY)>4) objectDrag.moved=true;
      if(objectDrag.moved && pointerOnCanvas(event.clientX,event.clientY)){
        const p=getSurfacePoint(event.clientX,event.clientY,objectDrag.mesh,objectDrag.mesh.userData.type==="long");
        if(p){
          const mesh=objectDrag.mesh;
          let x=snapped(p.x),z=snapped(p.z),baseY=p.baseY;
          const supportSnap=snapBridgeSupport(x,z,mesh.userData.type);
          x=supportSnap.x;z=supportSnap.z;
          if(currentMode==="challenge"&&challengeLevel===2&&mesh.userData.type==="long"){
            x=0;z=0;
          }
          const result=validatePosition(x,z,baseY,mesh.userData.size,mesh.rotation.y,mesh,p.support);
          objectDrag.candidate={x,z,baseY,support:p.support};
          objectDrag.valid=result.valid;
          if(!objectDrag.preview){
            objectDrag.preview=createGhost(mesh.userData.type,mesh.userData.colorName);
            objectDrag.preview.rotation.y=mesh.rotation.y;
          }
          objectDrag.preview.visible=true;
          objectDrag.preview.position.set(x,baseY+mesh.userData.size[1]/2,z);
          objectDrag.preview.material.forEach(material=>material.color.set(result.valid?"#55d99a":"#f0788f"));
          if(helper){
            let feedback="Lepaskan untuk memindahkan balok ke posisi ini.";
            if(currentMode==="challenge"&&challengeLevel===2){
              if(mesh.userData.type==="small"){
                feedback=result.valid
                  ?(Math.abs(x+2.5)<.25
                    ?"Pijakan biru sudah tepat. Lepaskan untuk mengunci posisinya."
                    :"Pijakan merah muda sudah tepat. Lepaskan untuk mengunci posisinya.")
                  :(!result.inside
                    ?"Pijakan harus tetap berada di grid salah satu tepian sungai."
                    :result.collision
                      ?"Pijakan bertabrakan dengan bagian lain. Geser ke penanda yang kosong."
                      :"Pijakan kecil harus berada tepat di penanda biru atau merah muda.");
              }else if(mesh.userData.type==="long"){
                const bridgeState=getBridgeProgress();
                feedback=result.valid
                  ?"Balok panjang sudah menjangkau kedua pijakan. Lepaskan untuk menyelesaikan jembatan."
                  :(!bridgeState.leftRotated||!bridgeState.rightRotated
                    ?"Putar kedua pijakan 90° terlebih dahulu sebelum memindahkan balok panjang."
                    :!result.supportValid
                      ?"Balok panjang harus bertumpu pada kedua pijakan, bukan hanya satu sisi."
                      :result.collision
                        ?"Balok panjang bertabrakan. Geser agar tidak menimpa bagian lain."
                        :"Arahkan balok panjang melintang di tengah sungai hingga menyentuh kedua pijakan.");
              }
            }else if(!result.inside){
              feedback="Balok melewati batas platform. Geser kembali ke area konstruksi.";
            }else if(result.collision){
              feedback="Posisi bertabrakan dengan balok lain. Coba area yang kosong.";
            }else if(!result.supportValid){
              feedback="Balok harus bertumpu pada permukaan yang sesuai.";
            }
            helper.textContent=feedback;
            helper.dataset.state=result.valid?"good":"bad";
          }
        } else {
          objectDrag.valid=false;
          if(objectDrag.preview) objectDrag.preview.visible=false;
          if(helper){
            helper.textContent="Arahkan balok ke platform atau permukaan atas balok lain.";
            helper.dataset.state="bad";
          }
        }
      }
    }
  });
  document.addEventListener("pointerup",event=>{
    if(inventoryDrag && event.pointerId===inventoryDrag.pointerId){
      const drag=inventoryDrag;
      const dropped=drag.moved&&pointerOnCanvas(event.clientX,event.clientY);
      if(dropped) placeInventoryBlock(drag.button,drag.index,event.clientX,event.clientY);
      else if(!drag.moved) selectInventory(drag.button);
      if(activeGhost){scene.remove(activeGhost);activeGhost.geometry.dispose();activeGhost.material.forEach(m=>m.dispose());activeGhost.children.forEach(c=>{c.geometry?.dispose();c.material?.dispose();});activeGhost=null;}
      inventoryDrag=null;controls.enabled=true;sceneEl.classList.remove("is-dragging-inventory");
    }
    if(objectDrag && event.pointerId===objectDrag.pointerId){
      const drag=objectDrag;
      if(drag.preview) disposeGhost(drag.preview);
      if(drag.moved){
        const mesh=drag.mesh;
        if(pointerOnCanvas(event.clientX,event.clientY) && drag.valid && drag.candidate){
          const {x,z,baseY}=drag.candidate;
          const changed=Math.abs(mesh.position.x-x)>.001 ||
            Math.abs(mesh.position.z-z)>.001 ||
            Math.abs(mesh.userData.baseY-baseY)>.001;
          if(changed){
            undoStack.push(drag.before);redoStack.length=0;
            mesh.position.set(x,baseY+mesh.userData.size[1]/2,z);
            mesh.userData.baseY=baseY;
            persistProgress();
            showMessage("Balok berhasil dipindahkan dan tersimpan otomatis.","good");
          }
        } else {
          if(currentMode==="challenge"&&challengeLevel===2){
            if(mesh.userData.type==="small"){
              showMessage("Pijakan tidak dipindahkan. Letakkan kembali tepat pada penanda biru atau merah muda di tepian sungai.","bad");
            }else if(mesh.userData.type==="long"){
              const bridgeState=getBridgeProgress();
              showMessage(!bridgeState.leftRotated||!bridgeState.rightRotated
                ?"Balok panjang belum dapat dipindahkan. Putar kedua pijakan 90° terlebih dahulu."
                :"Arahkan balok panjang ke area sungai agar otomatis tersnap di tengah dan bertumpu pada kedua pijakan.","bad");
            }else{
              showMessage("Posisi tidak sesuai dengan aturan Jembatan Warna. Balok tetap di tempat semula.","bad");
            }
          }else{
            showMessage("Posisi tidak valid. Balok tetap berada di tempat semula.","bad");
          }
        }
        updateHistoryButtons();
      }
      objectDrag=null;controls.enabled=true;sceneEl.classList.remove("is-dragging-object");
    }
  });
  document.addEventListener("pointercancel",()=>{
    if(inventoryDrag){
      if(activeGhost){scene.remove(activeGhost);activeGhost.geometry.dispose();activeGhost.material.forEach(m=>m.dispose());activeGhost=null;}
      inventoryDrag=null;controls.enabled=true;sceneEl.classList.remove("is-dragging-inventory");
    }
    if(objectDrag){
      if(objectDrag.preview) disposeGhost(objectDrag.preview);
      objectDrag=null;controls.enabled=true;sceneEl.classList.remove("is-dragging-object");
    }
  });

  function selectMesh(mesh){
    selectedMesh=mesh;
    updateSelectionUI();
    if(mesh) showMessage(`Balok ${sizeText[mesh.userData.type]||"pilihanmu"} dipilih. Geser untuk memindahkan, atau gunakan Rotasi 90°.`);
  }
  canvas.addEventListener("pointerdown",event=>{
    if(inventoryDrag) return;
    setRayFromClient(event.clientX,event.clientY);
    const hits=raycaster.intersectObjects(blockMeshes,false);
    if(hits.length){
      const mesh=hits[0].object;
      selectMesh(mesh);
      if(hasBlocksOnTop(mesh)){
        showMessage("Balok ini menopang balok lain. Pindahkan balok di atasnya terlebih dahulu.","bad");
        return;
      }
      objectDrag={
        mesh,pointerId:event.pointerId,startX:event.clientX,startY:event.clientY,
        before:serializeState(),moved:false,valid:false,candidate:null,preview:null
      };
      controls.enabled=false;
      sceneEl.classList.add("is-dragging-object");
      event.preventDefault();
    } else if(keyboardInventory && pointerOnCanvas(event.clientX,event.clientY)){
      placeInventoryBlock(keyboardInventory.button,keyboardInventory.index,event.clientX,event.clientY);
      keyboardInventory=null;
    } else {
      selectMesh(null);
    }
  });
  canvas.addEventListener("click",event=>{
    if(inventoryDrag) return;
    if(keyboardInventory && pointerOnCanvas(event.clientX,event.clientY)) return;
  });

  function rotateSelected(){
    if(!selectedMesh) return;
    if(hasBlocksOnTop(selectedMesh)){
      showMessage("Balok ini menopang balok lain. Pindahkan balok di atasnya sebelum memutar.","bad");
      return;
    }
    const before=serializeState();
    const nextRotation=selectedMesh.rotation.y+Math.PI/2;
    const support=findSupportingBlock(
      selectedMesh.position.x,selectedMesh.position.z,
      selectedMesh.userData.baseY,selectedMesh.userData.size,nextRotation,selectedMesh
    );
    selectedMesh.rotation.y=nextRotation;
    const v=validatePosition(
      selectedMesh.position.x,selectedMesh.position.z,
      selectedMesh.userData.baseY,selectedMesh.userData.size,
      selectedMesh.rotation.y,selectedMesh,support
    );
    if(!v.valid){
      selectedMesh.rotation.y-=Math.PI/2;
      showMessage(currentMode==="challenge"&&challengeLevel===2&&selectedMesh.userData.type==="small"
        ?"Pijakan harus tetap berada di penanda biru atau merah muda dan tidak bertabrakan saat diputar."
        :"Balok tidak dapat diputar di posisi ini karena melewati platform, bertabrakan, atau tidak memiliki penopang.","bad");
      return;
    }
    undoStack.push(before);
    if(undoStack.length>60) undoStack.shift();
    redoStack.length=0;
    updateSelectionUI();
    updateHistoryButtons();
    persistProgress();
    if(currentMode==="challenge"&&challengeLevel===2&&selectedMesh.userData.type==="small"){
      const bridgeState=getBridgeProgress();
      showMessage(bridgeState.leftRotated&&bridgeState.rightRotated
        ?"Kedua pijakan sudah diputar 90° dan siap menopang balok panjang. Sekarang arahkan balok panjang ke tengah sungai."
        :!bridgeState.leftRotated
          ?"Pijakan berhasil diputar. Pilih pijakan di tepi kiri dan tekan Rotasi 90°."
          :"Pijakan berhasil diputar. Pilih pijakan di tepi kanan dan tekan Rotasi 90°.","good");
    }else{
      showMessage("Balok diputar 90 derajat dan perubahan tersimpan.","good");
    }
  }
  function deleteSelected(){
    if(!selectedMesh) return;
    if(hasBlocksOnTop(selectedMesh)){
      showMessage("Balok ini masih menopang balok lain. Hapus atau pindahkan balok di atasnya terlebih dahulu.","bad");
      return;
    }
    saveHistory();
    const id=selectedMesh.userData.inventoryId;
    if(Number.isInteger(id)) usedInventory.delete(id);
    scene.remove(selectedMesh);
    const index=blockMeshes.indexOf(selectedMesh);
    if(index>=0) blockMeshes.splice(index,1);
    selectedMesh.geometry.dispose();
    selectedMesh.children.forEach(c=>{c.geometry?.dispose();c.material?.dispose();});
    if(Array.isArray(selectedMesh.material)) selectedMesh.material.forEach(m=>m.dispose());
    else selectedMesh.material.dispose();
    selectedMesh=null;
    updateInventoryUI();updateSelectionUI();updateHistoryButtons();
    persistProgress();
    showMessage("Balok dihapus, dikembalikan ke persediaan, dan perubahan tersimpan.","good");
  }
  rotateObjectButton?.addEventListener("click",rotateSelected);
  deleteObjectButton?.addEventListener("click",deleteSelected);
  resetButton?.addEventListener("click",()=>{
    if(!blockMeshes.length && !(currentMode==="challenge"&&challengeCompleted)) return;
    saveHistory();
    clearPlacedMeshes();
    usedInventory.clear();
    if(currentMode==="challenge"){
      // Reset only the active Challenge attempt. Earned stars and the other levels stay intact.
      challengeCompleted=false;
      lastChallengeRewardAwarded=false;
      if(challengeLevel===2){
        bridgeGuide.visible=true;
        showMessage("Challenge Level 2 diulang. Kedua penanda pijakan tetap tersedia; progres Explore, Level 1, dan bintangmu tidak berubah.","good");
      }else{
        showMessage("Challenge Level 1 diulang. Progres Explore, Level 2, dan bintang yang sudah diperoleh tetap tersimpan.","good");
      }
    }else{
      showMessage("Area konstruksi Explore berhasil diulang. Hasil pengamatan dan bintangmu tetap tersimpan.","good");
    }
    updateInventoryUI();updateSelectionUI();updateHistoryButtons();
    persistProgress();
    refreshChallengeUI();
  });
  undoButton?.addEventListener("click",()=>{
    if(!undoStack.length)return;
    redoStack.push(serializeState());
    restoreState(undoStack.pop());
    showMessage("Satu langkah konstruksi berhasil dibatalkan.","good");
  });
  redoButton?.addEventListener("click",()=>{
    if(!redoStack.length)return;
    undoStack.push(serializeState());
    restoreState(redoStack.pop());
    showMessage("Langkah konstruksi berhasil dipulihkan.","good");
  });
  finishButton?.addEventListener("click",()=>{
    if(currentMode==="challenge"){
      const result=getCurrentChallengeProgress();
      if(!result.complete && !challengeCompleted)return;
      if(!challengeCompleted){
        const starCount=$("#balokStarCount");
        const current=Number(starCount?.textContent||0);
        const rewardAlreadyClaimed=challengeLevel===1
          ?challenge1Completed
          :challenge2Completed;
        lastChallengeRewardAwarded=!rewardAlreadyClaimed;
        if(starCount&&lastChallengeRewardAwarded) starCount.textContent=String(current+2);
        challengeCompleted=true;
        if(challengeLevel===1) challenge1Completed=true;
        if(challengeLevel===2) challenge2Completed=true;
        persistProgress();
        refreshChallengeLevels();
        showMessage(challengeLevel===1
          ?"Menara Pelangi berhasil! Kamu memperoleh 2 bintang. Level 2 terbuka!"
          :rewardAlreadyClaimed
            ?"Jembatan Warna berhasil lagi! Bintang Level 2 sebelumnya tetap tersimpan."
            :"Jembatan Warna berhasil! Kamu memperoleh 2 bintang.","good");
      }
      openChallengeSummary();
      return;
    }
    if(exploredSizes.size<3)return;
    lastExploreRewardAwarded=false;
    if(!exploreCompleted){
      const starCount=$("#balokStarCount");
      const current=Number(starCount?.textContent||0);
      if(starCount)starCount.textContent=String(current+1);
      exploreCompleted=true;
      lastExploreRewardAwarded=true;
      refreshExploreUI();
      refreshModeTabs();
      persistProgress();
      showMessage("Selamat! Explore selesai. Kamu memperoleh 1 bintang. Ringkasan petualanganmu sudah siap.","good");
    }
    openExploreSummary();
  });
  document.addEventListener("keydown",event=>{
    const tag=(document.activeElement?.tagName||"").toLowerCase();
    if(["input","textarea","button"].includes(tag)) return;
    if((event.key==="r"||event.key==="R")&&selectedMesh){event.preventDefault();rotateSelected();}
    if((event.key==="Delete"||event.key==="Backspace")&&selectedMesh){event.preventDefault();deleteSelected();}
  });
  loadPersistedProgress();
  renderModePanel();
  updateInventoryUI();
  updateHistoryButtons();
  document.querySelectorAll("[data-mode]").forEach(tab=>{
    const active=tab.dataset.mode===currentMode;
    tab.classList.toggle("is-active",active);
    tab.setAttribute("aria-pressed",String(active));
  });

  const homeTarget=new THREE.Vector3(0,.75,0);
  cameraButtons.forEach(button=>{
    button.disabled=false;
    button.addEventListener("click",()=>{
      const action=button.dataset.camera;
      if(action==="home"){
        camera.position.copy(homePosition); controls.target.copy(homeTarget); controls.update();
      } else if(action==="zoom-in"){
        camera.position.sub(controls.target).multiplyScalar(.86).add(controls.target);
      } else if(action==="zoom-out"){
        camera.position.sub(controls.target).multiplyScalar(1.16).add(controls.target);
      } else if(action==="rotate"){
        const offset=camera.position.clone().sub(controls.target);
        const angle=.42;
        const x=offset.x*Math.cos(angle)-offset.z*Math.sin(angle);
        const z=offset.x*Math.sin(angle)+offset.z*Math.cos(angle);
        camera.position.set(controls.target.x+x,camera.position.y,controls.target.z+z);
        controls.update();
      }
    });
  });

  // Resize handling keeps the world fitted to the actual workshop panel.
  function resize() {
    const rect=sceneEl.getBoundingClientRect();
    const w=Math.max(1,rect.width), h=Math.max(1,rect.height);
    camera.aspect=w/h;
    camera.updateProjectionMatrix();
    // Use a slightly lower render density on compact touch screens to keep
    // the 3D interaction responsive without changing the visual proportions.
    const compactScreen=w<700;
    const targetPixelRatio=Math.min(window.devicePixelRatio||1,compactScreen?1.25:1.65);
    if(Math.abs(renderer.getPixelRatio()-targetPixelRatio)>.01)
      renderer.setPixelRatio(targetPixelRatio);
    renderer.setSize(w,h,false);
  }
  const resizeObserver=new ResizeObserver(resize);
  resizeObserver.observe(sceneEl);
  resize();

  const clock=new THREE.Clock();
  function animate() {
    requestAnimationFrame(animate);
    const delta=Math.min(clock.getDelta(),.05);
    const t=clock.elapsedTime;
    controls.update();
    // Current streaks and ripples travel lengthwise along the curved river.
    // Capped delta prevents a visible jump after the browser tab has been inactive.
    if(currentMode==="challenge"&&challengeLevel===2){
      riverFlowTexture.offset.y=(riverFlowTexture.offset.y-delta*.092)%1;
      riverFlowMaterial.opacity=.58+Math.sin(t*1.15)*.045;
    }
    clouds.forEach(c=>{c.g.position.x=c.origin+Math.sin(t*c.speed)*.42;});
    waterfalls.forEach((g,i)=>{g.children[0].material.opacity=.7+Math.sin(t*2+i)*.06;});
    // Newly placed blocks pop in gently; completed blocks remain stable.
    const now=performance.now();
    blockMeshes.forEach(mesh=>{
      if(mesh.userData.popStarted){
        const progress=Math.min(1,(now-mesh.userData.popStarted)/230);
        const eased=1-Math.pow(1-progress,3);
        mesh.scale.setScalar(.84+.16*eased);
        if(progress>=1){mesh.scale.setScalar(1);delete mesh.userData.popStarted;}
      }
    });
    renderer.render(scene,camera);
  }
  animate();
  sceneEl.classList.add("is-ready");
  $("#balokSceneLoading")?.setAttribute("aria-hidden","true");

  // Stop GPU work if this page is hidden for a long time; resume on return.
  document.addEventListener("visibilitychange",()=>{
    if(!document.hidden) resize();
  });
})();
