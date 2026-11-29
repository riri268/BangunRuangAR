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
    view.classList.add("app-page-hidden");
    view.setAttribute("aria-hidden","true");
    body.classList.remove("page-limas");
    body.classList.add("page-materi");
    document.querySelectorAll(".nav-link").forEach(a=>a.classList.toggle("active",a.dataset.page==="Materi"));
    window.scrollTo({top:0,behavior:"smooth"});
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
    if(next){next.textContent=shape?"‹":"➜";next.setAttribute("aria-label",shape?"Kembali ke Ayo Mengamati":"Lanjut ke tahap berikutnya");}
    if(shape) setModel(model,modelPaths.face,true);
    if(build) setBuildState("whole");
    if(formula) setModel(formulaModel,modelPaths.base,false);
    window.scrollTo({top:0,behavior:"smooth"});
  }
  let activeMode="face";
  const modeInfo={
    face:{label:"Sisi",count:5,color:"warna-warni pastel",description:"Limas segiempat memiliki satu alas berbentuk persegi dan empat sisi tegak berbentuk segitiga.",src:modelPaths.face},
    edge:{label:"Rusuk",count:8,color:"biru",description:"Rusuk adalah ruas garis tempat dua sisi limas bertemu. Limas segiempat memiliki empat rusuk alas dan empat rusuk tegak.",src:modelPaths.edge},
    vertex:{label:"Titik Sudut",count:5,color:"oranye",description:"Titik sudut adalah titik pertemuan rusuk. Limas segiempat mempunyai empat titik sudut pada alas dan satu titik puncak.",src:modelPaths.vertex}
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
  let formulaMode="volume";
  const sideInput=document.getElementById("limasSideInput"), heightInput=document.getElementById("limasHeightInput");
  function updateFormula(){
    const a=Math.max(1,Number(sideInput?.value)||1),t=Math.max(1,Number(heightInput?.value)||1);
    const s=Math.sqrt(t*t+(a/2)**2),volume=a*a*t/3,area=a*a+2*a*s;
    const isV=formulaMode==="volume";
    const set=(id,val)=>{const el=document.getElementById(id);if(el)el.textContent=val;};
    set("limasFormulaKicker",isV?"RUMUS VOLUME":"RUMUS LUAS PERMUKAAN");
    set("limasFormulaEquation",isV?"V = ⅓ × a² × t":"L = a² + 2 × a × s");
    set("limasFormulaExplanation",isV?"Sepertiga hasil kali luas alas dengan tinggi limas.":"Luas alas persegi ditambah luas empat sisi segitiga.");
    set("limasFormulaCalculation",isV?`V = ⅓ × ${a}² × ${t} = ${volume.toFixed(2)}`:`s = ${s.toFixed(2)} cm; L = ${a}² + 2 × ${a} × ${s.toFixed(2)} = ${area.toFixed(2)}`);
    set("limasFormulaAnswerLabel",isV?"Volume limas":"Luas permukaan limas");
    set("limasFormulaAnswer",`${(isV?volume:area).toLocaleString("id-ID",{maximumFractionDigits:2})} cm${isV?"³":"²"}`);
    set("limasExampleSide",`${a} cm × ${a} cm`);
    set("limasExampleText",`Dengan sisi alas ${a} cm dan tinggi ${t} cm, tinggi sisi tegak ${s.toFixed(2)} cm.`);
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
  [sideInput,heightInput,sideRange,heightRange].forEach(el=>el?.addEventListener("change",updateFormula));
  view.querySelectorAll("[data-formula-mode]").forEach(b=>b.addEventListener("click",()=>{
    formulaMode=b.dataset.formulaMode;
    view.querySelectorAll("[data-formula-mode]").forEach(x=>{const active=x===b;x.classList.toggle("is-active",active);x.setAttribute("aria-pressed",String(active));});
    updateFormula();
  }));
  [model,formulaModel].forEach(mv=>mv?.addEventListener("load",()=>{
    mv.setAttribute("camera-controls","");
    if(mv===model){mv.setAttribute("auto-rotate","");mv.setAttribute("auto-rotate-delay","0");mv.setAttribute("rotation-per-second","16deg");}
  }));
  // Tangkap kartu Limas sebelum handler umum materi agar tidak hanya menampilkan toast.
  document.querySelectorAll('[data-materi-topic="Limas"], [data-material="Limas"]').forEach(card=>{
    card.addEventListener("click",e=>{e.preventDefault();e.stopImmediatePropagation();openLimas();},true);
  });
  window.openLimasMaterial=openLimas;
  chooseMode("face");setBuildState("whole");updateFormula();
})();
