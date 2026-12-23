/* Materi Prisma Segitiga — navigasi dan eksplorasi 3D terisolasi. */
(() => {
 const body=document.body, view=document.getElementById('prismaView');
 if(!view || view.dataset.prismaBound==='true') return; view.dataset.prismaBound='true';
 const model=view.querySelector('#prismaInteractiveModel');
 const paths={base:'assets/models/materi/prisma/01_prisma_utuh_pastel.glb',face:'assets/models/materi/prisma/02_prisma_sisi_pastel.glb',edge:'assets/models/materi/prisma/03_prisma_rusuk_pastel.glb',vertex:'assets/models/materi/prisma/04_prisma_titik_sudut_pastel.glb',net:'assets/models/materi/prisma/05_jaring_jaring_prisma_pastel.glb'};
 const modes={
  face:{label:'Sisi',count:5,kicker:'SOROTAN WARNA-WARNI • SISI',description:'Prisma segitiga memiliki 5 sisi yang terdiri atas 2 sisi berbentuk segitiga (alas dan tutup) serta 3 sisi tegak berbentuk persegi panjang.' ,countText:'5 sisi: 2 segitiga + 3 persegi panjang'},
  edge:{label:'Rusuk',count:9,kicker:'SOROTAN BIRU • RUSUK',description:'Prisma segitiga memiliki 9 rusuk: 3 rusuk pada sisi alas, 3 rusuk pada sisi tutup, dan 3 rusuk tegak yang menghubungkan kedua segitiga.' ,countText:'9 rusuk: 6 rusuk segitiga + 3 rusuk penghubung'},
  vertex:{label:'Titik Sudut',count:6,kicker:'SOROTAN ORANYE • TITIK SUDUT',description:'Prisma segitiga memiliki 6 titik sudut: 3 titik sudut pada segitiga alas dan 3 titik sudut pada segitiga tutup.' ,countText:'6 titik sudut: 3 di alas + 3 di tutup'}
 };
 let activeMode='face', zoom=3.4;
 const observe=view.querySelector('.prisma-observe-layout'), shape=view.querySelector('#prismaShapeView'), build=view.querySelector('#prismaBuildView'), formula=view.querySelector('#prismaFormulaView');
 const buttons=[...view.querySelectorAll('[data-prisma-step]')], dots=[...view.querySelectorAll('.prisma-progress-dots span')];
 function stage(s){const map={observe,shape,build,formula}; Object.entries(map).forEach(([k,e])=>{if(e)e.hidden=k!==s}); buttons.forEach(b=>b.classList.toggle('is-active',b.dataset.prismaStep===s)); dots.forEach((d,i)=>d.classList.toggle('active',i===({observe:0,shape:1,build:2,formula:3}[s]))); const p=view.querySelector('.prisma-progress-dots'); if(p)p.setAttribute('aria-label',`Tahap ${{observe:1,shape:2,build:3,formula:4}[s]} dari 4`); if(s==='shape'&&model){model.src=paths[activeMode]||paths.base; model.setAttribute('camera-controls',''); model.setAttribute('auto-rotate','');} view.scrollIntoView({behavior:'smooth',block:'start'}); }
 function selection(mode){
  if(!modes[mode])return;
  activeMode=mode;
  view.querySelectorAll('[data-prisma-part]').forEach(b=>{
   const on=b.dataset.prismaPart===mode;
   b.classList.toggle('is-active',on);
   b.setAttribute('aria-pressed',String(on));
  });
  if(model){model.src=paths[mode];model.setAttribute('camera-controls','');}
  const m=modes[mode];
  const info=view.querySelector('.prisma-selected-info');
  const title=view.querySelector('#prismaSelectedTitle');
  const text=view.querySelector('#prismaSelectedText');
  const count=view.querySelector('#prismaSelectedCount');
  const kick=view.querySelector('#prismaSelectedKicker');
  if(info){info.dataset.mode=mode;info.setAttribute('aria-label',`Informasi ${m.label} Prisma`);}
  if(title)title.textContent=`${m.label} Prisma`;
  if(text)text.textContent=m.description;
  if(count)count.textContent=m.countText;
  if(kick)kick.textContent=m.kicker;
 }
 buttons.forEach(b=>b.addEventListener('click',()=>stage(b.dataset.prismaStep)));
 view.querySelectorAll('[data-prisma-part]').forEach(b=>b.addEventListener('click',()=>selection(b.dataset.prismaPart)));
 view.querySelectorAll('[data-prisma-zoom]').forEach(b=>b.addEventListener('click',()=>{if(!model)return;const a=b.dataset.prismaZoom;if(a==='reset')zoom=3.4;else zoom=Math.max(2.2,Math.min(6,zoom*(a==='in'?.82:1.22)));model.setAttribute('camera-orbit',`35deg 72deg ${zoom.toFixed(2)}m`)}));
 const back=view.querySelector('#prismaBack'); if(back)back.addEventListener('click',()=>{if(typeof window.navigateToPage==='function')window.navigateToPage('Materi');else{body.classList.remove('page-prisma');body.classList.add('page-materi');view.classList.add('app-page-hidden');document.getElementById('materiView')?.classList.remove('app-page-hidden');}});
 const next=view.querySelector('#prismaContinue');if(next)next.addEventListener('click',()=>{let current=build&&!build.hidden?'build':formula&&!formula.hidden?'formula':shape&&!shape.hidden?'shape':'observe';stage(({observe:'shape',shape:'build',build:'formula',formula:'observe'})[current]);});
 const video=view.querySelector('#prismaWatchVideo');if(video)video.addEventListener('click',()=>document.querySelector('[data-page="Video"]')?.click());
 // Bongkar & Bentuk: lima bidang geometri yang sama dianimasikan dalam ruang 3D.
 const buildInfo={
   whole:['Prisma Segitiga Utuh','Prisma tersusun atas dua sisi segitiga yang kongruen dan tiga sisi tegak berbentuk persegi panjang.','5 sisi • 9 rusuk • 6 titik sudut'],
   explode:['Lima Sisi Terurai','Dua sisi segitiga dan tiga sisi persegi panjang bergerak menjauh dari prisma agar dapat diamati.','2 segitiga + 3 persegi panjang'],
   net:['Jaring-jaring Prisma','Kelima bidang terbuka menjadi satu jaring-jaring yang saling terhubung.','5 bidang datar: 3 persegi panjang + 2 segitiga'],
   rebuild:['Prisma Terbentuk Kembali','Kelima bidang bergerak kembali dan menyatu membentuk prisma segitiga.','5 sisi • 9 rusuk • 6 titik sudut']
 };
 const buildStageEl=view.querySelector('#prismaBuildStage');
 const buildScene=view.querySelector('#prismaBuildScene');
 const buildSvg=view.querySelector('#prismaBuildSvg');
 const faceEls=buildSvg?[...buildSvg.querySelectorAll('.prisma-svg-face')]:[];
 const faceIds=['rect-1','rect-2','rect-3','tri-front','tri-back'];
 // Alas segitiga sama sisi; panjang prisma = 1.4 satuan.
 const A=[-1,-.577,-.7], B=[1,-.577,-.7], C=[0,1.155,-.7];
 const A2=[-1,-.577,.7], B2=[1,-.577,.7], C2=[0,1.155,.7];
 const clone=v=>v.map(p=>p.slice());
 const wholeFaces=[ [A,B,B2,A2], [B,C,C2,B2], [C,A,A2,C2], [A,B,C], [A2,C2,B2] ];
 // Jaring-jaring valid: tiga persegi panjang berjajar dan dua segitiga pada sisi panjang bidang tengah.
 const netFaces=[
   [[-1,-.7,0],[1,-.7,0],[1,.7,0],[-1,.7,0]],
   [[1,-.7,0],[3,-.7,0],[3,.7,0],[1,.7,0]],
   [[-3,-.7,0],[-1,-.7,0],[-1,.7,0],[-3,.7,0]],
   [[-1,-.7,0],[1,-.7,0],[0,-2.432,0]],
   [[-1,.7,0],[0,2.432,0],[1,.7,0]]
 ];
 const centroid=face=>face.reduce((a,p)=>a.map((v,i)=>v+p[i]/face.length),[0,0,0]);
 const norm=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)};
 const sub=(a,b)=>a.map((v,i)=>v-b[i]);
 const explodeFaces=wholeFaces.map((face,i)=>{const c=centroid(face);let n;
   if(i===0)n=[0,-1,0]; else if(i===1)n=[.87,.5,0]; else if(i===2)n=[-.87,.5,0]; else n=i===3?[0,0,-1]:[0,0,1];
   const d=i<3?.95:1.05; return face.map(p=>p.map((v,k)=>v+n[k]*d));
 });
 let currentFaces=clone(wholeFaces), yaw=-.55, pitch=-.28, animFrame=0, rotateFrame=0, activeBuild='whole', dragging=false,lastX=0,lastY=0,lastRotateTime=0;
 const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
 function rotatePoint(p){const cy=Math.cos(yaw),sy=Math.sin(yaw),cx=Math.cos(pitch),sx=Math.sin(pitch);const x=p[0]*cy-p[2]*sy,z=p[0]*sy+p[2]*cy;return [x,p[1]*cx-z*sx,p[1]*sx+z*cx]}
 function project(p){const r=rotatePoint(p);return {x:320+r[0]*74,y:195-r[1]*74,z:r[2]}}
 function renderFaces(faces){if(!buildSvg)return;const rendered=faces.map((face,i)=>({i,pts:face.map(project)})).sort((a,b)=>a.pts.reduce((s,p)=>s+p.z,0)/a.pts.length-b.pts.reduce((s,p)=>s+p.z,0)/b.pts.length);
   rendered.forEach(item=>{const el=faceEls[item.i];if(!el)return;el.setAttribute('points',item.pts.map(p=>`${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' '));buildSvg.appendChild(el)});
 }
 // Interpolasi kaku per bidang: bentuk dan panjang rusuk tidak berubah selama animasi.
 // Tiap bidang bergerak sebagai satu panel 3D dengan orientasi quaternion, bukan morph titik.
 const dot=(a,b)=>a.reduce((sum,v,i)=>sum+v*b[i],0);
 const scale=(v,k)=>v.map(x=>x*k);
 const add=(a,b)=>a.map((v,i)=>v+b[i]);
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 function quatFromBasis(e1,e2,e3){
   const m00=e1[0],m01=e2[0],m02=e3[0],m10=e1[1],m11=e2[1],m12=e3[1],m20=e1[2],m21=e2[2],m22=e3[2];
   const tr=m00+m11+m22;let w,x,y,z;
   if(tr>0){const q=Math.sqrt(tr+1)*2;w=.25*q;x=(m21-m12)/q;y=(m02-m20)/q;z=(m10-m01)/q;}
   else if(m00>m11&&m00>m22){const q=Math.sqrt(1+m00-m11-m22)*2;w=(m21-m12)/q;x=.25*q;y=(m01+m10)/q;z=(m02+m20)/q;}
   else if(m11>m22){const q=Math.sqrt(1+m11-m00-m22)*2;w=(m02-m20)/q;x=(m01+m10)/q;y=.25*q;z=(m12+m21)/q;}
   else{const q=Math.sqrt(1+m22-m00-m11)*2;w=(m10-m01)/q;x=(m02+m20)/q;y=(m12+m21)/q;z=.25*q;}
   return [w,x,y,z];
 }
 function slerpQuat(a,b,t){
   let cos=a.reduce((sum,v,i)=>sum+v*b[i],0),end=b;
   if(cos<0){cos=-cos;end=b.map(v=>-v);}
   if(cos>.9995){const q=a.map((v,i)=>v+(end[i]-v)*t),l=Math.hypot(...q);return q.map(v=>v/l);}
   const theta=Math.acos(Math.max(-1,Math.min(1,cos))),sin=Math.sin(theta);
   const wa=Math.sin((1-t)*theta)/sin,wb=Math.sin(t*theta)/sin;
   return a.map((v,i)=>v*wa+end[i]*wb);
 }
 function rotateByQuat(q,v){
   const [w,x,y,z]=q, u=[x,y,z], uv=cross(u,v), uuv=cross(u,uv);
   return add(v,add(scale(uv,2*w),scale(uuv,2)));
 }
 function faceFrame(face){
   const origin=face[0],second=face.length===4?face[3]:face[2];
   const e1=norm(sub(face[1],origin));let raw=sub(second,origin);raw=sub(raw,scale(e1,dot(raw,e1)));
   const e2=norm(raw),e3=norm(cross(e1,e2));
   const center=face.reduce((a,p)=>add(a,scale(p,1/face.length)),[0,0,0]);
   return {center,quaternion:quatFromBasis(e1,e2,e3),coords:face.map(p=>{const d=sub(p,center);return [dot(d,e1),dot(d,e2),dot(d,e3)]})};
 }
 function rigidFaceAt(fromFace,toFace,t){
   const a=faceFrame(fromFace),b=faceFrame(toFace),q=slerpQuat(a.quaternion,b.quaternion,t);
   const center=a.center.map((v,i)=>v+(b.center[i]-v)*t);
   return a.coords.map(c=>add(center,rotateByQuat(q,c)));
 }
 function animateTo(target,state){
   cancelAnimationFrame(animFrame);
   const from=clone(currentFaces),to=clone(target),start=performance.now();
   const duration=1120,stagger=115,total=duration+stagger*(from.length-1);
   const reverse=state==='rebuild';
   function tick(now){
     const elapsed=now-start;
     const frame=from.map((face,i)=>{
       const order=reverse?(from.length-1-i):i;
       const local=Math.max(0,Math.min(1,(elapsed-order*stagger)/duration));
       return rigidFaceAt(face,to[i],ease(local));
     });
     currentFaces=clone(frame);renderFaces(frame);
     if(elapsed<total)animFrame=requestAnimationFrame(tick);
     else{currentFaces=clone(to);renderFaces(currentFaces);activeBuild=state;}
   }
   animFrame=requestAnimationFrame(tick);
 }
 const captions={whole:'Prisma utuh — 2 sisi segitiga dan 3 sisi persegi panjang.',explode:'Bongkar prisma — lima bidang bergerak terpisah secara bertahap.',net:'Jaring-jaring prisma — tiga persegi panjang dan dua segitiga terbentang.',rebuild:'Susun kembali — kelima bidang menyatu menjadi prisma utuh.'};
 function buildState(s){
   if(!buildStageEl)return;
   const d=buildInfo[s];if(!d)return;
   const labels={whole:'BENTUK AWAL',explode:'PROSES PEMBONGKARAN',net:'BENTUK JARING-JARING',rebuild:'MENYUSUN KEMBALI'};
   buildStageEl.dataset.buildState=s;
   [['#prismaBuildKicker',labels[s]],['#prismaBuildTitle',d[0]],['#prismaBuildText',d[1]],['#prismaBuildFact',d[2]],['#prismaBuildCaption',captions[s]]]
     .forEach(([q,v])=>{const e=view.querySelector(q);if(e)e.textContent=v;});
   view.querySelectorAll('[data-build-action]').forEach(btn=>{
     const on=btn.dataset.buildAction===s;
     btn.classList.toggle('is-active',on);
     btn.setAttribute('aria-pressed',String(on));
   });
   buildScene?.setAttribute('aria-label',d[0]);

   // Bongkar & Bentuk kembali menggunakan satu sistem geometri SVG 3D.
   // Ini menghindari pergantian GLB yang gagal dimuat dan ukuran kamera berbeda.
   const target=s==='explode'?explodeFaces:s==='net'?netFaces:wholeFaces;
   animateTo(target,s);
   lastRotateTime=0;
 }
 view.querySelectorAll('[data-build-action]').forEach(btn=>btn.addEventListener('click',()=>buildState(btn.dataset.buildAction)));
 if(buildScene&&buildSvg){
   buildScene.addEventListener('pointerdown',e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;buildScene.classList.add('is-dragging');buildScene.setPointerCapture?.(e.pointerId)});
   buildScene.addEventListener('pointermove',e=>{if(!dragging)return;yaw+=(e.clientX-lastX)*.009;pitch=Math.max(-.9,Math.min(.9,pitch+(e.clientY-lastY)*.006));lastX=e.clientX;lastY=e.clientY;renderFaces(currentFaces)});
   const stop=()=>{dragging=false;lastRotateTime=0;buildScene.classList.remove('is-dragging')};buildScene.addEventListener('pointerup',stop);buildScene.addEventListener('pointercancel',stop);buildScene.addEventListener('lostpointercapture',stop);
 }
 renderFaces(currentFaces);

 // Putaran otomatis lambat dan stabil seperti materi Balok.
 // Berhenti ketika siswa menyeret model atau melihat jaring-jaring.
 function autoRotate(now){
   if(!lastRotateTime) lastRotateTime=now;
   const dt=Math.min(40,now-lastRotateTime);
   lastRotateTime=now;
   if(!dragging && (activeBuild==='whole' || activeBuild==='explode' || activeBuild==='net')){
     yaw += dt * 0.00022;
     renderFaces(currentFaces);
   }
   rotateFrame=requestAnimationFrame(autoRotate);
 }
 rotateFrame=requestAnimationFrame(autoRotate);

 // Rumus interaktif: alas segitiga sama sisi (sisi a) dan panjang prisma (t).
 const range=view.querySelector('#prismaSideRange'), input=view.querySelector('#prismaSideInput');
 const lengthRange=view.querySelector('#prismaLengthRange'), lengthInput=view.querySelector('#prismaLengthInput');
 const formulaModel=view.querySelector('#prismaFormulaModel');
 const clampDimension=value=>Math.max(1,Math.min(20,Math.round(Number(value)||1)));
 // Indikator ukuran ditempelkan pada geometri GLB asli.
 // Bentuk, proporsi, dan skala model TIDAK diubah saat nilai kontrol berubah.
 // Koordinat rusuk mengikuti model asli: alas segitiga pada Y=-1.2,
 // tutup segitiga pada Y=+1.2, dengan panjang prisma tetap 2.4 unit.
 const prismPoints={
   A0:[-1,-1.2,-0.866], B0:[1,-1.2,-0.866], C0:[0,-1.2,0.866],
   A1:[-1,1.2,-0.866],  B1:[1,1.2,-0.866],  C1:[0,1.2,0.866]
 };
 const edgeDefinitions=[
   // Enam rusuk alas/tutup segitiga sama sisi (a) dan tiga rusuk tegak (t); label cukup satu per jenis.
   // Titik label berada sedikit di luar rusuk agar tidak menutupi bidang prisma.
   {id:'base-ab',key:'side',symbol:'a',showLabel:false,color:'blue',from:'A0',to:'B0',label:[0,-1.34,-0.88]},
   {id:'base-bc',key:'side',symbol:'a',showLabel:false,color:'blue',from:'B0',to:'C0',label:[0.62,-1.22,0.12]},
   {id:'base-ca',key:'side',symbol:'a',showLabel:false,color:'blue',from:'C0',to:'A0',label:[-0.62,-1.22,0.12]},
   {id:'top-ab',key:'side',symbol:'a',showLabel:true,color:'blue',from:'A1',to:'B1',label:[0,1.34,-0.88]},
   {id:'top-bc',key:'side',symbol:'a',showLabel:false,color:'blue',from:'B1',to:'C1',label:[0.62,1.22,0.12]},
   {id:'top-ca',key:'side',symbol:'a',showLabel:false,color:'blue',from:'C1',to:'A1',label:[-0.62,1.22,0.12]},
   {id:'length-a',key:'length',symbol:'t',showLabel:true,color:'orange',from:'A0',to:'A1',label:[-1.16,0,-0.98]},
   {id:'length-b',key:'length',symbol:'t',showLabel:false,color:'orange',from:'B0',to:'B1',label:[1.16,0,-0.98]},
   {id:'length-c',key:'length',symbol:'t',showLabel:false,color:'orange',from:'C0',to:'C1',label:[0,0,1.10]}
 ];
 const dimensionLines={};
 let dimensionStage=null, dimensionSvg=null, dimensionResizeObserver=null;
 function setupPrismaDimensionOverlay(){
   if(!formulaModel||formulaModel.dataset.dimensionOverlayReady==='true')return;
   formulaModel.dataset.dimensionOverlayReady='true';
   // Hentikan rotasi otomatis; siswa tetap dapat memutar model dengan mouse.
   formulaModel.removeAttribute('auto-rotate');
   formulaModel.removeAttribute('auto-rotate-delay');
   formulaModel.removeAttribute('rotation-per-second');
   formulaModel.setAttribute('camera-controls','');
   formulaModel.setAttribute('camera-orbit','35deg 72deg 4.2m');
   formulaModel.setAttribute('min-camera-orbit','auto 20deg 3.2m');
   formulaModel.setAttribute('max-camera-orbit','auto 110deg 6.5m');
   dimensionStage=document.createElement('div');
   dimensionStage.className='prisma-formula-model-stage';
   formulaModel.parentNode.insertBefore(dimensionStage,formulaModel);
   dimensionStage.appendChild(formulaModel);
   const svgNS='http://www.w3.org/2000/svg';
   dimensionSvg=document.createElementNS(svgNS,'svg');
   dimensionSvg.setAttribute('class','prisma-dimension-lines');
   dimensionSvg.setAttribute('aria-hidden','true');
   dimensionSvg.setAttribute('preserveAspectRatio','none');
   dimensionStage.appendChild(dimensionSvg);
   edgeDefinitions.forEach(item=>{
     const start=document.createElement('div');
     start.slot=`hotspot-prisma-${item.id}-start`;
     start.className='prisma-dimension-anchor';
     start.dataset.position=prismPoints[item.from].join(' ');
     start.setAttribute('data-visibility-attribute','visible');
     const end=document.createElement('div');
     end.slot=`hotspot-prisma-${item.id}-end`;
     end.className='prisma-dimension-anchor';
     end.dataset.position=prismPoints[item.to].join(' ');
     end.setAttribute('data-visibility-attribute','visible');
     const label=document.createElement('div');
     label.slot=`hotspot-prisma-${item.id}-label`;
     label.className=`prisma-dimension-hotspot prisma-dimension-${item.key==='side'?'side':'length'}`;
      // Satu label per jenis ukuran; semua garis rusuk tetap ditampilkan.
      label.style.display=item.showLabel?'':'none';
     label.dataset.position=item.label.join(' ');
     // Label tetap terbaca pada rusuk belakang; opasitasnya diatur dari visibilitas anchor.
     label.innerHTML='<span>—</span>'; label.title=`Ukuran ${item.symbol}`;
     formulaModel.append(start,end,label);
     const line=document.createElementNS(svgNS,'line');
     line.setAttribute('class',`prisma-dimension-line ${item.color}`);
     dimensionSvg.appendChild(line);
     dimensionLines[item.id]={line,start:start.slot,end:end.slot,label,key:item.key};
   });
   const project=()=>{
     if(!formulaModel.isConnected||typeof formulaModel.queryHotspot!=='function')return;
     const rect=formulaModel.getBoundingClientRect();
     if(!rect.width||!rect.height)return;
     dimensionSvg.setAttribute('viewBox',`0 0 ${rect.width} ${rect.height}`);
     dimensionSvg.setAttribute('width',String(rect.width));
     dimensionSvg.setAttribute('height',String(rect.height));
     Object.values(dimensionLines).forEach(entry=>{
       const startHotspot=formulaModel.querySelector(`[slot="${entry.start}"]`);
       const endHotspot=formulaModel.querySelector(`[slot="${entry.end}"]`);
       const endpointsVisible=startHotspot?.hasAttribute('visible')&&endHotspot?.hasAttribute('visible');
       const a=formulaModel.queryHotspot(entry.start)?.canvasPosition;
       const b=formulaModel.queryHotspot(entry.end)?.canvasPosition;
       // Proyeksikan semua sembilan rusuk, termasuk rusuk di sisi belakang.
       // Rusuk belakang dibuat lebih lembut, bukan dihilangkan, agar struktur utuh terbaca.
       if(!a||!b||!Number.isFinite(a.x)||!Number.isFinite(a.y)||!Number.isFinite(b.x)||!Number.isFinite(b.y)){
         entry.line.style.opacity='0';
         entry.label.style.setProperty('--prisma-label-opacity','0');
         return;
       }
       entry.line.setAttribute('x1',a.x);entry.line.setAttribute('y1',a.y);
       entry.line.setAttribute('x2',b.x);entry.line.setAttribute('y2',b.y);
       // Semua rusuk memakai intensitas garis yang seragam; rusuk belakang
       // tetap sedikit lebih lembut agar kedalaman prisma mudah dibaca.
       const strength=endpointsVisible?'.98':'.88';
       entry.line.style.opacity=strength;
       entry.label.style.setProperty('--prisma-label-opacity',endpointsVisible?'1':'.88');
     });
   };
   const schedule=()=>requestAnimationFrame(project);
   formulaModel.addEventListener('load',schedule);
   formulaModel.addEventListener('camera-change',schedule);
   formulaModel.addEventListener('resize',schedule);
   formulaModel.addEventListener('slotchange',schedule);
   if(typeof ResizeObserver!=='undefined'){
     dimensionResizeObserver=new ResizeObserver(schedule);
     dimensionResizeObserver.observe(formulaModel);
   }
   formulaModel._schedulePrismaDimensionProjection=schedule;
   schedule();
 }
 function updatePrismaDimensions(a,t){
   setupPrismaDimensionOverlay();
   // Nilai label mengikuti kontrol; koordinat dan geometri GLB tetap.
   edgeDefinitions.forEach(item=>{
     const label=formulaModel.querySelector(`[slot="hotspot-prisma-${item.id}-label"]`);
     const span=label?.querySelector('span');
     if(span)span.textContent=`${item.symbol} = ${item.key==='side'?a:t} cm`;
      label.setAttribute('aria-label',`${item.symbol} = ${item.key==='side'?a:t} sentimeter`);
   });
   formulaModel?._schedulePrismaDimensionProjection?.();
 }
 let formulaMode='volume';
 const choiceGroup=view.querySelector('.formula-choice-buttons');
 // Tambahkan pilihan Luas Selimut tanpa perlu mengubah struktur HTML utama.
 if(choiceGroup && !choiceGroup.querySelector('[data-formula-mode="lateral"]')){
   const lateral=document.createElement('button');
   lateral.type='button'; lateral.className='formula-choice';
   lateral.dataset.formulaMode='lateral'; lateral.setAttribute('aria-pressed','false');
   lateral.innerHTML='<span class="formula-choice-icon lateral-icon">▤</span><strong>Luas Selimut</strong><small>Luas sisi tegak</small>';
   choiceGroup.appendChild(lateral);
 }
 // Keterangan arti simbol dan urutan berpikir ditampilkan tepat di bawah substitusi.
 const equationCard=view.querySelector('.formula-equation-card');
 let guide=view.querySelector('#prismaFormulaGuide');
 if(!guide && equationCard){
   guide=document.createElement('div'); guide.id='prismaFormulaGuide'; guide.className='prisma-formula-guide';
   equationCard.appendChild(guide);
 }
 // Samakan contoh kontekstual dengan ilustrasi prisma segitiga.
 const exampleIcon=view.querySelector('.formula-gift-icon');
 if(exampleIcon) exampleIcon.textContent='⛺';
 const exampleTitle=view.querySelector('.formula-example-visual strong');
 if(exampleTitle) exampleTitle.textContent='Tenda prisma segitiga';
 function calc(v){
   const a=Math.max(1,Math.min(20,Number(v)||4));
   const t=clampDimension(lengthInput?.value||8);
   if(range)range.value=a;if(input)input.value=a;if(lengthRange)lengthRange.value=t;if(lengthInput)lengthInput.value=t;
   updatePrismaDimensions(a,t);
   const area=Math.sqrt(3)/4*a*a, per=3*a, vol=area*t, lateral=per*t, lp=2*area+lateral;
   const put=(id,val)=>{const e=view.querySelector(id);if(e)e.textContent=val;};
   const isV=formulaMode==='volume', isLateral=formulaMode==='lateral';
   const result=isV?vol:isLateral?lateral:lp;
   const unit=isV?'³':'²';
   put('#prismaFormulaKicker',isV?'RUMUS VOLUME':isLateral?'RUMUS LUAS SELIMUT':'RUMUS LUAS PERMUKAAN');
   put('#prismaFormulaEquation',isV?'V = L alas × t':isLateral?'LS = K alas × t':'LP = 2 × L alas + K alas × t');
   put('#prismaFormulaExplanation',isV
     ?'Kalikan luas satu alas segitiga dengan panjang prisma untuk mengetahui isi ruangnya.'
     :isLateral
       ?'Luas selimut adalah jumlah luas tiga sisi tegak berbentuk persegi panjang.'
       :'Luas permukaan adalah luas dua alas segitiga ditambah seluruh luas sisi tegak.');
   put('#prismaFormulaCalculation',isV
     ?`V = (${area.toFixed(2)}) × ${t}`
     :isLateral
       ?`LS = (${per.toFixed(2)}) × ${t}`
       :`LP = 2 × (${area.toFixed(2)}) + (${per.toFixed(2)} × ${t})`);
   put('#prismaFormulaAnswerLabel',isV?'Volume prisma':isLateral?'Luas selimut prisma':'Luas permukaan prisma');
   put('#prismaFormulaAnswer',`${result.toFixed(2)} cm${unit}`);
   if(guide) guide.innerHTML=`
      <div class="prisma-guide-heading"><span class="prisma-guide-bulb" aria-hidden="true">💡</span><span>Pahami bagian-bagian rumus</span></div>
      <div class="prisma-guide-grid">
        <div class="prisma-guide-item">
          <b>Luas alas segitiga</b>
          <span class="prisma-guide-symbol">L alas = √3/4 × a²</span>
          <small>${area.toFixed(2)} cm²</small>
        </div>
        <div class="prisma-guide-item">
          <b>Keliling alas segitiga</b>
          <span class="prisma-guide-symbol">K alas = 3 × a</span>
          <small>${per.toFixed(2)} cm</small>
        </div>
        <div class="prisma-guide-item">
          <b>Panjang prisma</b>
          <span class="prisma-guide-symbol">t = panjang prisma</span>
          <small>${t} cm</small>
        </div>
      </div>
      <p class="prisma-guide-note">Cara membaca rumus: hitung luas alas dan keliling alas terlebih dahulu. Gunakan luas alas untuk menghitung volume, sedangkan keliling alas digunakan untuk menghitung luas selimut.</p>`;
   put('#prismaExampleSide',`${a} cm`);
   put('#prismaExampleText',`Jika sisi alas ${a} cm dan panjang prisma ${t} cm, ${isV?'volume':isLateral?'luas selimut':'luas permukaan'} prisma adalah ${result.toFixed(2)} cm${unit}.`);
 }
 range?.addEventListener('input',()=>calc(range.value));
 input?.addEventListener('input',()=>calc(input.value));
 lengthRange?.addEventListener('input',()=>{if(lengthInput)lengthInput.value=lengthRange.value;calc(input?.value||4);});
 lengthInput?.addEventListener('input',()=>{const value=clampDimension(lengthInput.value);if(lengthRange)lengthRange.value=value;calc(input?.value||4);});
 view.querySelectorAll('[data-formula-mode]').forEach(b=>b.addEventListener('click',()=>{
   formulaMode=b.dataset.formulaMode;
   view.querySelectorAll('[data-formula-mode]').forEach(x=>{
     const active=x.dataset.formulaMode===formulaMode;
     x.classList.toggle('is-active',active);x.setAttribute('aria-pressed',String(active));
   });
   calc(input?.value||4);
 }));
 selection('face');buildState('whole');calc(4);
 window.openPrismaMaterial=()=>{if(typeof window.openMaterialDetail==='function')window.openMaterialDetail('prismaView','page-prisma');else{body.classList.remove('page-materi');body.classList.add('page-prisma');view.classList.remove('app-page-hidden');view.setAttribute('aria-hidden','false');}stage('observe')};
})();