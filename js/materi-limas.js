/* Materi Limas Segiempat — modul mandiri.
   Menggunakan pola interaksi materi Balok tanpa mengubah materi-balok.js. */
(() => {
  const view = document.getElementById("limasView");
  if (!view || view.dataset.limasBound === "true") return;
  view.dataset.limasBound = "true";
  const body = document.body;
  const model = document.getElementById("limasInteractiveModel");
  const formulaModel = document.getElementById("limasFormulaModel");
  const observeView = view.querySelector(".kubus-observe-layout");
  const shapeView = document.getElementById("limasShapeView");
  const buildView = document.getElementById("limasBuildView");
  const formulaView = document.getElementById("limasFormulaView");
  const stepButtons = [...view.querySelectorAll("[data-kubus-step]")];
  const dots = [...view.querySelectorAll(".balok-progress-dots span")];
  const modelPaths = {
    face: "assets/models/materi/limas/02_limas_segiempat_sisi_pastel.glb",
    edge: "assets/models/materi/limas/03_limas_segiempat_rusuk_pastel.glb",
    vertex: "assets/models/materi/limas/04_limas_segiempat_titik_sudut_pastel.glb",
    base: "assets/models/materi/limas/01_limas_segiempat_utuh_pastel.glb"
  };
  const toast = (msg) => window.showToast?.(msg);
  function openLimas() {
    window.openMaterialDetail?.("limasView", "page-limas");
    showStage("observe");
  }
  function backToMateri() {
    // Sembunyikan subhalaman Limas dan tampilkan kembali daftar materi.
    view.classList.add("app-page-hidden");
    view.setAttribute("aria-hidden", "true");
    view.style.setProperty("display", "none", "important");

    const materiView = document.getElementById("materiView");
    if (materiView) {
      materiView.classList.remove("app-page-hidden");
      materiView.removeAttribute("aria-hidden");
      materiView.style.removeProperty("display");
    }

    body.classList.remove("page-limas");
    body.classList.add("page-materi");
    document.querySelectorAll(".nav-link").forEach(a => {
      const active = a.dataset.page === "Materi";
      a.classList.toggle("active", active);
      if (active) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  function setModel(mv, src, rotate=true) {
    if (!mv) return;
    if (mv.getAttribute("src") !== src) mv.setAttribute("src",src);
    mv.setAttribute("camera-target","auto");
    mv.setAttribute("camera-orbit","35deg 72deg 3.8m");
    mv.setAttribute("field-of-view","30deg");
    mv.setAttribute("camera-controls","");
    if (rotate) {
      mv.setAttribute("auto-rotate","");
      mv.setAttribute("auto-rotate-delay","0");
      mv.setAttribute("rotation-per-second","16deg");
    } else mv.removeAttribute("auto-rotate");
  }
  function showStage(stage) {
    const shape=stage==="shape", build=stage==="build", formula=stage==="formula";
    if (observeView) observeView.hidden=shape||build||formula;
    if (shapeView) shapeView.hidden=!shape;
    if (buildView) buildView.hidden=!build;
    if (formulaView) formulaView.hidden=!formula;
    stepButtons.forEach(b=>b.classList.toggle("is-active",b.dataset.kubusStep===stage));
    const index=stage==="observe"?0:shape?1:build?2:3;
    dots.forEach((d,i)=>d.classList.toggle("active",i===index));
    const next=document.getElementById("limasContinue");
    if (next) {
      // Ikon tetap mengarah ke kanan pada semua tahap; fungsi tombol tetap
      // mengikuti alur sebelumnya (pada tahap Amati Bentuk kembali ke pengamatan).
      next.textContent = "➜";
      next.setAttribute("aria-label", shape ? "Kembali ke Ayo Mengamati" : "Lanjut ke tahap berikutnya");
    }
    if(shape) setModel(model,modelPaths.face,true);
    if(build) setBuildState("whole");
    if(formula) setModel(formulaModel,modelPaths.base,false);
    window.scrollTo({top:0,behavior:"smooth"});
  }
  let activeMode="face";
  const modeInfo={
    face:{label:"Sisi",count:5,color:"warna-warni",description:"Limas segiempat memiliki satu alas berbentuk persegi dan empat sisi tegak berbentuk segitiga.",src:modelPaths.face},
    edge:{label:"Rusuk",count:8,color:"biru",description:"Rusuk adalah ruas garis tempat dua sisi limas bertemu. Limas segiempat memiliki empat rusuk alas dan empat rusuk tegak.",src:modelPaths.edge},
    vertex:{label:"Titik Sudut",count:5,color:"oren",description:"Titik sudut adalah titik pertemuan rusuk. Limas segiempat mempunyai empat titik sudut pada alas dan satu titik puncak.",src:modelPaths.vertex}
  };
  function chooseMode(mode){
    if(!modeInfo[mode])return;
    activeMode=mode;
    view.querySelectorAll("[data-kubus-part]").forEach(b=>{
      const active=b.dataset.kubusPart===mode;
      b.classList.toggle("is-active",active);b.setAttribute("aria-pressed",String(active));
    });
    const info=modeInfo[mode];
    const kicker=document.getElementById("limasSelectedKicker");
    const title=document.getElementById("limasSelectedTitle");
    const text=document.getElementById("limasSelectedText");
    const count=document.getElementById("limasSelectedCount");
    if(kicker)kicker.textContent=`SOROTAN ${info.color.toUpperCase()}`;
    if(title)title.textContent=`${info.label} Limas`;
    if(text)text.textContent=info.description;
    if(count)count.textContent=`Semua ${info.count} ${info.label.toLowerCase()} ditampilkan`;
    setModel(model,info.src,true);
  }
  stepButtons.forEach(b=>b.addEventListener("click",()=>showStage(b.dataset.kubusStep)));
  view.querySelectorAll("[data-kubus-part]").forEach(b=>b.addEventListener("click",()=>chooseMode(b.dataset.kubusPart)));
  document.getElementById("limasContinue")?.addEventListener("click",()=>{
    const current=buildView&&!buildView.hidden?"build":formulaView&&!formulaView.hidden?"formula":shapeView&&!shapeView.hidden?"shape":"observe";
    showStage(current==="observe"?"shape":current==="shape"?"build":current==="build"?"formula":"observe");
  });
  document.getElementById("limasBack")?.addEventListener("click",backToMateri);
  document.getElementById("limasWatchVideo")?.addEventListener("click",()=>document.querySelector('[data-page="Video"]')?.click());
  view.querySelectorAll("[data-kubus-zoom]").forEach(b=>b.addEventListener("click",()=>{
    const mv=model;if(!mv)return;
    let orbit=mv.getAttribute("camera-orbit")||"35deg 72deg 3.4m";
    let radius=Number(orbit.match(/([\d.]+)m/)?.[1]||3.4);
    const action=b.dataset.kubusZoom;
    radius=action==="reset"?3.4:Math.max(2.2,Math.min(6,radius*(action==="in"?.82:1.22)));
    mv.setAttribute("camera-orbit",`35deg 72deg ${radius.toFixed(2)}m`);
  }));
  // Bongkar & Bentuk mengikuti pola Balok: bidang DOM 3D yang sama
  // bergerak dengan transisi CSS, bukan mengganti file GLB pada tiap tombol.
  const buildCopy={
    whole:["BENTUK AWAL","Limas Segiempat Utuh","Satu alas persegi dan empat sisi tegak berbentuk segitiga bertemu pada satu titik puncak.","5 sisi • 8 rusuk • 5 titik sudut","Limas utuh — satu alas persegi dan empat sisi segitiga."],
    explode:["PROSES PEMBONGKARAN","Lima Bidang Terpisah","Alas persegi dan empat sisi segitiga bergerak menjauh agar setiap bidang penyusun dapat diamati.","1 persegi + 4 segitiga","Lima bidang limas bergerak terpisah dari posisi semula."],
    net:["BENTUK JARING-JARING","Jaring-jaring Limas","Empat segitiga terbuka mengelilingi satu persegi. Setiap segitiga terhubung pada salah satu sisi alas persegi.","1 persegi + 4 segitiga","Jaring-jaring limas — satu persegi dengan empat segitiga di sekelilingnya."],
    rebuild:["MENYUSUN KEMBALI","Limas Terbentuk Kembali","Empat sisi segitiga kembali bertemu pada satu titik puncak dan menutup alas persegi.","5 sisi • 8 rusuk • 5 titik sudut","Berhasil! Empat sisi segitiga dan alas persegi membentuk limas kembali."]
  };
  const buildStage=document.getElementById("limasBuildStage");
  const buildScene=document.getElementById("limasBuildScene");
  const buildObject=document.getElementById("limasBuildObject");
  const buildRotator=document.getElementById("limasBuildRotator");
  const buildCaption=document.getElementById("limasBuildCaption");
  function setBuildState(state){
    const data=buildCopy[state];if(!data||!buildStage||!buildObject)return;
    buildStage.dataset.buildState=state==="rebuild"?"whole":state;
    buildStage.dataset.buildAction=state;
    view.querySelectorAll("[data-build-action]").forEach(b=>{
      const active=b.dataset.buildAction===state;
      b.classList.toggle("is-active",active);b.setAttribute("aria-pressed",String(active));
    });
    ["limasBuildKicker","limasBuildTitle","limasBuildText","limasBuildFact","limasBuildCaption"].forEach((id,i)=>{
      const el=document.getElementById(id);if(el)el.textContent=data[i];
    });
    buildObject.querySelectorAll("[data-build-face]").forEach(face=>face.classList.remove("is-picked"));
  }
  view.querySelectorAll("[data-build-action]").forEach(b=>b.addEventListener("click",()=>setBuildState(b.dataset.buildAction)));
  buildObject?.querySelectorAll("[data-build-face]").forEach(face=>face.addEventListener("click",()=>{
    buildObject.querySelectorAll("[data-build-face]").forEach(item=>item.classList.toggle("is-picked",item===face));
    const name=face.dataset.buildFace||"Bidang limas";
    if(buildCaption)buildCaption.textContent=`${name} dipilih — limas segiempat memiliki satu alas persegi dan empat sisi tegak berbentuk segitiga.`;
    const title=document.getElementById("limasBuildTitle"),text=document.getElementById("limasBuildText"),kicker=document.getElementById("limasBuildKicker");
    if(title)title.textContent=name;if(text)text.textContent="Bidang ini merupakan salah satu dari lima sisi limas segiempat. Empat sisi tegaknya berbentuk segitiga dan alasnya berbentuk persegi.";if(kicker)kicker.textContent="BIDANG LIMAS DIPILIH";
  }));
  // Putar manual seperti model Bongkar & Bentuk Balok; rotasi tetap stabil
  // ketika tahap berubah karena transform kamera berada pada pembungkus terpisah.
  if(buildScene&&buildRotator){
    let dragging=false,startX=0,startY=0,rotateX=-22,rotateY=-34;
    const applyRotation=()=>{
      buildRotator.style.setProperty("--limas-rotate-x", `${rotateX}deg`);
      buildRotator.style.setProperty("--limas-rotate-y", `${rotateY}deg`);
    };
    buildScene.addEventListener("pointerdown",event=>{
      if(event.target.closest("button"))return;
      dragging=true;startX=event.clientX;startY=event.clientY;buildScene.classList.add("is-dragging");buildScene.setPointerCapture?.(event.pointerId);
    });
    buildScene.addEventListener("pointermove",event=>{
      if(!dragging)return;
      rotateY+=(event.clientX-startX)*.55;rotateX-=(event.clientY-startY)*.45;
      rotateX=Math.max(-75,Math.min(75,rotateX));startX=event.clientX;startY=event.clientY;applyRotation();
    });
    const stop=()=>{dragging=false;buildScene.classList.remove("is-dragging");};
    buildScene.addEventListener("pointerup",stop);buildScene.addEventListener("pointercancel",stop);

    // Putaran otomatis yang sangat pelan dan konstan.
    // Aktif saat model utuh dan saat dibongkar; berhenti pada jaring-jaring
    // agar bentuk datarnya tetap mudah diamati.
    let lastSpinTime=0;
    const spinSpeed=0.005; // derajat per milidetik = 5 derajat/detik
    const prefersReducedMotion=window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    const autoSpin=(time)=>{
      if(!lastSpinTime) lastSpinTime=time;
      const delta=Math.min(time-lastSpinTime,40);
      lastSpinTime=time;
      const state=buildStage?.dataset.buildState;
      if(!prefersReducedMotion && !dragging && (state==="whole" || state==="explode")){
        rotateY=(rotateY + delta*spinSpeed)%360;
        applyRotation();
      }
      requestAnimationFrame(autoSpin);
    };
    if(!prefersReducedMotion) requestAnimationFrame(autoSpin);
  }
  // Kalkulator rumus limas segiempat beraturan.
  // Tinggi tegak (t) berbeda dari tinggi sisi tegak/apotema (s).
  let formulaMode="volume";
  const sideInput=document.getElementById("limasSideInput"), heightInput=document.getElementById("limasHeightInput");
  // Tinggi sisi tegak (s) disediakan sebagai ukuran yang dapat diketahui langsung.
  // Ini membuat siswa kelas VII dapat menghitung luas tanpa harus lebih dahulu
  // menggunakan Teorema Pythagoras.
  const dimensionControl=view.querySelector(".limas-dimension-control");
  let slantInput=document.getElementById("limasSlantInput");
  let slantRange=document.getElementById("limasSlantRange");
  if(dimensionControl && !slantInput){
    const initialA=Number(sideInput?.value)||6;
    const initialT=Number(heightInput?.value)||8;
    const initialS=Math.sqrt(initialT*initialT+(initialA/2)**2);
    const row=document.createElement("div");
    row.className="limas-dimension-row limas-slant-row balok-dimension-row";
    row.innerHTML=`
      <label class="balok-dimension-name" for="limasSlantRange">Tinggi sisi tegak (s)</label>
      <div class="balok-dimension-slider-row">
        <input id="limasSlantRange" type="range" min="1" max="30" step="0.01" value="${initialS.toFixed(2)}" aria-label="Pengatur tinggi sisi tegak segitiga dalam cm">
        <label class="formula-number-input" for="limasSlantInput">
          <input id="limasSlantInput" type="number" min="1" max="30" step="0.01" value="${initialS.toFixed(2)}" aria-label="Tinggi sisi tegak segitiga dalam cm">
          <span>cm</span>
        </label>
      </div>`;
    dimensionControl.appendChild(row);
    const scale=document.createElement("div");
    scale.className="formula-side-scale limas-dimension-scale";
    scale.innerHTML='<span>Sisi alas &amp; tinggi: 1–20 cm • tinggi sisi tegak: 1–30 cm</span><span>30 cm</span>';
    dimensionControl.appendChild(scale);
    const instruction=dimensionControl.querySelector(".formula-control-heading p");
    if(instruction) instruction.textContent="Geser pengatur atau masukkan ukuran sendiri.";
// Catatan bantuan di bawah kontrol ukuran dihilangkan sesuai revisi tampilan.
    slantInput=row.querySelector("#limasSlantInput");
    slantRange=row.querySelector("#limasSlantRange");
  }
  // Visualisasi dimensi 3D mengikuti standar Prisma: garis SVG diproyeksikan
  // dari hotspot model-viewer sehingga selalu menempel pada geometri saat diputar.
  const formulaModelDimensions=document.getElementById("limasFormulaModel");
  let limasDimensionStage=null,limasDimensionSvg=null,limasDimensionResizeObserver=null;
  // Hanya tiga garis ukuran utama yang ditampilkan agar model tetap bersih:
  // satu rusuk alas (biru), tinggi tegak (oranye), dan tinggi sisi tegak (pink).
  // Garis pengulangan pada sisi lain sengaja tidak dibuat.
  const limasApex=[0,2.2,0];
  const limasCorners=[[-1.2,0,-1.2],[1.2,0,-1.2],[1.2,0,1.2],[-1.2,0,1.2]];
  const limasDimensionDefs=[
    // Simbol ukuran ditempelkan pada garis utama dan mengikuti rotasi model.
    {id:"base-3",key:"base",symbol:"a",color:"blue",depth:"front",from:limasCorners[2],to:limasCorners[3],labelOffset:[0,-0.04,0.34],showLabel:true},
    {id:"height",key:"height",symbol:"t",color:"orange",depth:"main",from:[0,0,0],to:limasApex,labelOffset:[0.48,0,0.10],showLabel:true},
    {id:"slant-3",key:"slant",symbol:"s",color:"pink",depth:"front",from:limasApex,to:limasCorners[2].map((v,k)=>k===1?0:(v+limasCorners[3][k])/2),labelOffset:[-0.34,0,0.30],showLabel:true}
  ];
  const limasDimensionEntries={};
  // Material GLB dibuat semi-transparan tanpa mengubah warna aslinya.
  // Faktor warna RGB disimpan sekali; hanya kanal alpha yang diturunkan.
  const limasOriginalMaterialColors=new WeakMap();
  function applyLimasModelTransparency(){
    const mv=formulaModelDimensions;
    if(!mv?.model?.materials?.length)return;
    mv.model.materials.forEach(material=>{
      const pbr=material.pbrMetallicRoughness;
      if(!pbr)return;
      if(!limasOriginalMaterialColors.has(material)){
        const factor=pbr.baseColorFactor;
        limasOriginalMaterialColors.set(material,Array.isArray(factor)?factor.slice():[1,1,1,1]);
      }
      const original=limasOriginalMaterialColors.get(material);
      material.setAlphaMode?.("BLEND");
      pbr.setBaseColorFactor?.([original[0],original[1],original[2],0.76]);
    });
  }
  function setupLimasDimensionOverlay(){
    const mv=formulaModelDimensions;
    if(!mv||mv.dataset.dimensionOverlayReady==="true")return;
    mv.dataset.dimensionOverlayReady="true";
    mv.removeAttribute("auto-rotate");mv.removeAttribute("auto-rotate-delay");mv.removeAttribute("rotation-per-second");
    mv.setAttribute("camera-controls","");mv.setAttribute("camera-orbit","35deg 72deg 3.8m");
    mv.setAttribute("min-camera-orbit","auto 20deg 2.8m");mv.setAttribute("max-camera-orbit","auto 110deg 6m");
    limasDimensionStage=document.createElement("div");
    limasDimensionStage.className="limas-formula-model-stage";
    mv.parentNode.insertBefore(limasDimensionStage,mv);limasDimensionStage.appendChild(mv);
    const svgNS="http://www.w3.org/2000/svg";
    limasDimensionSvg=document.createElementNS(svgNS,"svg");
    limasDimensionSvg.setAttribute("class","limas-dimension-lines");
    limasDimensionSvg.setAttribute("aria-hidden","true");limasDimensionStage.appendChild(limasDimensionSvg);
    limasDimensionDefs.forEach(item=>{
      const start=document.createElement("div");start.slot=`hotspot-limas-${item.id}-start`;start.className="limas-dimension-anchor";start.dataset.normal="0 0 1";
      const end=document.createElement("div");end.slot=`hotspot-limas-${item.id}-end`;end.className="limas-dimension-anchor";end.dataset.normal="0 0 1";
      let label=null;
      if(item.showLabel){
        label=document.createElement("button");label.type="button";label.slot=`hotspot-limas-${item.id}-label`;
        label.className=`limas-dimension-hotspot limas-dimension-${item.color}`;label.setAttribute("aria-label",item.key);
        label.innerHTML="<span>—</span>";label.title=`Ukuran ${item.symbol}`;mv.append(label);
      }
      mv.append(start,end);
      const line=document.createElementNS(svgNS,"line");
      line.setAttribute("class",`limas-dimension-line ${item.color} ${item.depth||"main"} ${item.id}${item.id==="base-3"||item.id==="slant-3"?" primary":""}`);
      limasDimensionSvg.appendChild(line);
      limasDimensionEntries[item.id]={line,start:start.slot,end:end.slot,label,key:item.key};
    });
    const project=()=>{
      if(!mv.isConnected||typeof mv.queryHotspot!=="function")return;
      const rect=mv.getBoundingClientRect();if(!rect.width||!rect.height)return;
      limasDimensionSvg.setAttribute("viewBox",`0 0 ${rect.width} ${rect.height}`);
      limasDimensionSvg.setAttribute("width",String(rect.width));limasDimensionSvg.setAttribute("height",String(rect.height));
      Object.values(limasDimensionEntries).forEach(entry=>{
        const a=mv.queryHotspot(entry.start)?.canvasPosition,b=mv.queryHotspot(entry.end)?.canvasPosition;
        if(!a||!b||!Number.isFinite(a.x)||!Number.isFinite(b.x)){entry.line.style.opacity="0";return;}
        entry.line.setAttribute("x1",a.x);entry.line.setAttribute("y1",a.y);entry.line.setAttribute("x2",b.x);entry.line.setAttribute("y2",b.y);entry.line.style.opacity="1";
      });
    };
    const schedule=()=>requestAnimationFrame(project);
    ["load","camera-change","resize","slotchange"].forEach(event=>mv.addEventListener(event,schedule));
    if(typeof ResizeObserver!=="undefined"){limasDimensionResizeObserver=new ResizeObserver(schedule);limasDimensionResizeObserver.observe(mv);}
    mv._scheduleLimasDimensionProjection=schedule;schedule();
  }
  // Geometri model 3D sengaja dipertahankan pada ukuran/aset aslinya.
  // Perubahan slider hanya memperbarui angka label dimensi; bentuk limas,
  // proporsi, warna, dan material GLB tidak diskalakan atau dibuat ulang.
  function updateLimasDimensionAnchors(a,t,s){
    const mv=formulaModelDimensions;
    if(!mv)return;
    setupLimasDimensionOverlay();
    limasDimensionDefs.forEach(item=>{
      const from=item.from;
      const to=item.to;
      const mid=from.map((v,i)=>(v+to[i])/2);
      const labelPos=mid.map((v,i)=>v+item.labelOffset[i]);
      const start=mv.querySelector(`[slot="hotspot-limas-${item.id}-start"]`);
      const end=mv.querySelector(`[slot="hotspot-limas-${item.id}-end"]`);
      const label=mv.querySelector(`[slot="hotspot-limas-${item.id}-label"]`);
      if(start)start.dataset.position=from.map(v=>v.toFixed(4)).join(" ");
      if(end)end.dataset.position=to.map(v=>v.toFixed(4)).join(" ");
      if(label){
        label.dataset.position=labelPos.map(v=>v.toFixed(4)).join(" ");
        const span=label.querySelector("span");
        if(span)span.textContent=`${item.symbol} = ${item.key==="base"?a:item.key==="height"?t:s} cm`;
        label.setAttribute("aria-label",`${item.symbol} = ${item.key==="base"?a:item.key==="height"?t:s} sentimeter`);
      }
    });
    mv._scheduleLimasDimensionProjection?.();
  }
  function updateLimasDimensions(a,t,s){
    // Ukuran yang diatur siswa ditampilkan sebagai informasi numerik.
    // Model 3D tetap memakai file GLB asli dan tidak berubah bentuk/skalanya.
    updateLimasDimensionAnchors(a,t,s);
  }

  const formulaButtons=view.querySelector(".formula-choice-buttons[aria-label='Pilih jenis perhitungan']");
  if(formulaButtons && !formulaButtons.querySelector('[data-formula-mode="lateral"]')){
    const lateralButton=document.createElement("button");
    lateralButton.type="button";
    lateralButton.className="formula-choice";
    lateralButton.dataset.formulaMode="lateral";
    lateralButton.setAttribute("aria-pressed","false");
    lateralButton.innerHTML='<span class="formula-choice-icon lateral-icon">▤</span><strong>Luas Selimut</strong><small>Luas empat sisi tegak</small>';
    formulaButtons.appendChild(lateralButton);
  }
  const formulaEquationCard=document.querySelector("#limasFormulaView .formula-equation-card");
  if(formulaEquationCard && !document.getElementById("limasFormulaGuide")){
    const guide=document.createElement("section");
    guide.className="limas-formula-guide";
    guide.id="limasFormulaGuide";
    guide.setAttribute("aria-label","Penjelasan bagian-bagian rumus limas");
    guide.innerHTML=`
      <div class="limas-guide-heading"><span aria-hidden="true">💡</span><strong>Pahami bagian-bagian rumus</strong></div>
      <div class="limas-guide-grid">
        <article class="limas-guide-item">
          <strong>Luas alas persegi</strong>
          <span class="limas-guide-formula">L alas = a × a</span>
          <b id="limasGuideBase">36 cm²</b>
        </article>
        <article class="limas-guide-item">
          <strong>Tinggi sisi tegak (s)</strong>
          <span class="limas-guide-formula">Tinggi pada setiap segitiga</span>
          <b id="limasGuideSlant">8,54 cm</b>
        </article>
        <article class="limas-guide-item">
          <strong>Luas satu segitiga</strong>
          <span class="limas-guide-formula"><span class="limas-frac"><span>1</span><span>2</span></span> × a × s</span>
          <b id="limasGuideTriangle">25,63 cm²</b>
        </article>
      </div>
      <div class="limas-guide-note" id="limasGuideNote">
        Jangan tertukar: t adalah tinggi tegak limas, sedangkan s adalah tinggi sisi segitiga.
      </div>`;
    formulaEquationCard.appendChild(guide);
  }
  function updateFormula(){
    const a=Math.max(1,Number(sideInput?.value)||1),t=Math.max(1,Number(heightInput?.value)||1);
    const s=Math.max(1,Number(slantInput?.value)||Math.sqrt(t*t+(a/2)**2));
    const baseArea=a*a,triangleArea=.5*a*s;
    const lateralArea=4*triangleArea,volume=baseArea*t/3,totalArea=baseArea+lateralArea;
    const format=n=>n.toLocaleString("id-ID",{minimumFractionDigits:2,maximumFractionDigits:2});
    const fraction=(top,bottom)=>`<span class="limas-frac" aria-label="${top} per ${bottom}"><span>${top}</span><span>${bottom}</span></span>`;
    const set=(id,val)=>{const el=document.getElementById(id);if(el)el.textContent=val;};
    const setHTML=(id,val)=>{const el=document.getElementById(id);if(el)el.innerHTML=val;};
    const modes={
      volume:{
        kicker:"RUMUS VOLUME",
        equation:`V = ${fraction("1","3")} × L<sub>alas</sub> × t`,
        explanation:"Volume menunjukkan banyaknya ruang di dalam limas. Kalikan luas alas persegi dengan tinggi tegak limas (t), kemudian ambil sepertiganya. Jangan gunakan tinggi sisi segitiga untuk menghitung volume.",
        calculation:`L<sub>alas</sub> = ${a} × ${a} = ${format(baseArea)} cm²<br>V = ${fraction("1","3")} × ${format(baseArea)} × ${t} = ${format(volume)} cm³`,
        label:"Volume limas",answer:`${format(volume)} cm³`
      },
      lateral:{
        kicker:"RUMUS LUAS SELIMUT",
        equation:`L<sub>s</sub> = 4 × (${fraction("1","2")} × a × s) = 2as`,
        explanation:"Luas selimut adalah jumlah luas empat sisi tegak berbentuk segitiga. Hitung luas satu segitiga dengan alas a dan tinggi sisi tegak s, kemudian kalikan empat. Nilai s dapat dibaca dari soal atau diatur pada bagian ukuran limas.",
        calculation:`s = ${format(s)} cm<br>Luas satu segitiga = ${fraction("1","2")} × ${a} × ${format(s)} = ${format(triangleArea)} cm²<br>L<sub>s</sub> = 4 × ${format(triangleArea)} = ${format(lateralArea)} cm²`,
        label:"Luas selimut limas",answer:`${format(lateralArea)} cm²`
      },
      area:{
        kicker:"RUMUS LUAS PERMUKAAN",
        equation:`LP = L<sub>alas</sub> + L<sub>s</sub> = a² + 2as`,
        explanation:"Luas permukaan adalah jumlah luas semua sisi limas: satu alas persegi ditambah empat sisi tegak berbentuk segitiga. Jadi, jumlahkan luas alas dan luas selimutnya.",
        calculation:`L<sub>alas</sub> = ${format(baseArea)} cm²<br>L<sub>s</sub> = 4 × (${fraction("1","2")} × ${a} × ${format(s)}) = ${format(lateralArea)} cm²<br>LP = ${format(baseArea)} + ${format(lateralArea)} = ${format(totalArea)} cm²`,
        label:"Luas permukaan limas",answer:`${format(totalArea)} cm²`
      }
    };
    const current=modes[formulaMode]||modes.volume;
    set("limasFormulaKicker",current.kicker);
    setHTML("limasFormulaEquation",current.equation);
    set("limasFormulaExplanation",current.explanation);
    setHTML("limasFormulaCalculation",current.calculation);
    set("limasFormulaAnswerLabel",current.label);
    set("limasFormulaAnswer",current.answer);
    set("limasExampleSide",`${a} cm × ${a} cm`);
    set("limasExampleText",`Jika sisi alas ${a} cm, tinggi tegak ${t} cm, dan tinggi sisi tegak ${format(s)} cm, ukuran-ukuran tersebut dapat digunakan untuk menghitung volume dan luas limas.`);
    set("limasGuideBase",`${format(baseArea)} cm²`);
    set("limasGuideSlant",`${format(s)} cm`);
    set("limasGuideTriangle",`${format(triangleArea)} cm²`);
    // Sinkronkan garis dimensi dan label yang menempel pada model 3D.
    updateLimasDimensions(a,t,format(s));
    set("limasGuideNote","Bedakan ketiga penanda: a adalah panjang sisi persegi pada alas (biru), t adalah tinggi tegak dari puncak menuju pusat alas (oranye), dan s adalah tinggi sisi tegak pada bidang segitiga (merah muda). t digunakan untuk volume, sedangkan s digunakan untuk luas selimut.");
  }
  const sideRange=document.getElementById("limasSideRange"), heightRange=document.getElementById("limasHeightRange");
  function syncDimension(source, target) {
    if (!source || !target) return;
    source.addEventListener("input", () => {
      target.value = source.value;
      updateFormula();
    });
  }
  syncDimension(sideRange, sideInput);
  syncDimension(sideInput, sideRange);
  syncDimension(heightRange, heightInput);
  syncDimension(heightInput, heightRange);
  syncDimension(slantRange, slantInput);
  syncDimension(slantInput, slantRange);
  [sideInput,heightInput,sideRange,heightRange,slantInput,slantRange].forEach(el=>el?.addEventListener("change",updateFormula));
  view.querySelectorAll("[data-formula-mode]").forEach(b=>b.addEventListener("click",()=>{
    formulaMode=b.dataset.formulaMode;
    view.querySelectorAll("[data-formula-mode]").forEach(x=>{const active=x===b;x.classList.toggle("is-active",active);x.setAttribute("aria-pressed",String(active));});
    updateFormula();
  }));
  [model,formulaModel].forEach(mv=>mv?.addEventListener("load",()=>{
    mv.setAttribute("camera-controls","");
    if(mv===model){mv.setAttribute("auto-rotate","");mv.setAttribute("auto-rotate-delay","0");mv.setAttribute("rotation-per-second","16deg");}
    else if(mv===formulaModel){mv.removeAttribute("auto-rotate");}
  }));
  // Tangkap kartu Limas sebelum handler umum materi agar tidak hanya menampilkan toast.
  document.querySelectorAll('[data-materi-topic="Limas"], [data-material="Limas"]').forEach(card=>{
    card.addEventListener("click",e=>{e.preventDefault();e.stopImmediatePropagation();openLimas();},true);
  });
  window.openLimasMaterial=openLimas;
  chooseMode("face");setBuildState("whole");updateFormula();
})();
