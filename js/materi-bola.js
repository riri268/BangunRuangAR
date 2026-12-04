/* Materi Bola — modul mandiri. Tidak mengubah handler materi lain. */
(() => {
  const view = document.getElementById('bolaView');
  if (!view || view.dataset.bolaBound === 'true') return;
  view.dataset.bolaBound = 'true';
  const body = document.body;
  const stages = ['observe','shape','build','formula'];
  const panels = [...view.querySelectorAll('[data-bola-panel]')];
  const stepButtons = [...view.querySelectorAll('[data-bola-step]')];
  const dots = [...view.querySelectorAll('.bola-progress span')];
  const main = document.querySelector('.main-content');
  const pageClasses = ['page-materi','page-kubus','page-tabung','page-prisma','page-balok','page-kerucut','page-limas','page-explorasi3d','page-video','page-latihan-soal','page-kuis'];
  let currentStage = 'observe';
  let activePart = 'center';
  let activeBuild = 'whole';
  let activeFormula = 'volume';
  const info = {
    center: ['Titik Pusat','Titik pusat adalah titik yang berada di tengah bola dan berjarak sama ke seluruh titik pada permukaan bola.'],
    radius: ['Jari-jari','Jari-jari adalah ruas garis yang menghubungkan titik pusat bola dengan satu titik pada permukaan bola.'],
    diameter: ['Diameter','Diameter adalah ruas garis yang melalui titik pusat dan menghubungkan dua titik pada permukaan bola. Panjang diameter dua kali jari-jari.'],
    surface: ['Permukaan Bola','Permukaan bola merupakan satu bidang lengkung yang membatasi seluruh bagian ruang bola. Bola tidak memiliki rusuk maupun titik sudut.']
  };
  const buildInfo = {
    whole: ['Bola Utuh','Bola merupakan bangun ruang yang seluruh permukaannya melengkung. Model ini menunjukkan bentuk bola sebelum dipotong.','assets/models/materi/bola/bola_materi.glb'],
    section: ['Penampang Bola','Jika bola dipotong oleh bidang yang melalui titik pusatnya, penampang yang terbentuk berupa lingkaran.','assets/models/materi/bola/bola_materi_penampang.glb'],
    halves: ['Dua Belahan Bola','Sebuah bidang yang melalui pusat membagi bola menjadi dua bagian yang sama besar, yaitu dua belahan bola.','assets/models/materi/bola/bola_materi_belah.glb'],
    join: ['Bola Kembali Utuh','Dua belahan bola dapat disatukan kembali sehingga membentuk satu bola utuh.','assets/models/materi/bola/bola_materi.glb']
  };
  function toast(message) { if (typeof window.showToast === 'function') window.showToast(message); }
  function scrollTop() { if (main) main.scrollTo({top:0,behavior:'smooth'}); window.scrollTo({top:0,behavior:'smooth'}); }
  function showStage(stage) {
    if (!stages.includes(stage)) return;
    currentStage = stage;
    panels.forEach(p => { p.hidden = p.dataset.bolaPanel !== stage; });
    stepButtons.forEach(b => { const on=b.dataset.bolaStep===stage; b.classList.toggle('is-active',on); b.setAttribute('aria-current',on?'step':'false'); });
    const i=stages.indexOf(stage); dots.forEach((d,n)=>d.classList.toggle('is-active',n===i));
    view.querySelector('.bola-progress')?.setAttribute('aria-label',`Tahap ${i+1} dari 4`);
    if (stage==='shape') activatePart(activePart);
    if (stage==='build') activateBuild(activeBuild);
    scrollTop();
  }
  function openBola() {
    view.classList.remove('app-page-hidden'); view.removeAttribute('aria-hidden');
    pageClasses.forEach(c=>body.classList.remove(c)); body.classList.add('page-bola');
    document.querySelectorAll('.nav-link').forEach(a=>a.classList.toggle('active',a.dataset.page==='Materi'));
    document.getElementById('sidebar')?.classList.remove('open');
    showStage('observe');
  }
  function backToMateri() {
    view.classList.add('app-page-hidden'); view.setAttribute('aria-hidden','true'); body.classList.remove('page-bola'); body.classList.add('page-materi');
    document.querySelectorAll('.nav-link').forEach(a=>a.classList.toggle('active',a.dataset.page==='Materi'));
    scrollTop();
  }
  function activatePart(part) {
    if (!info[part]) return; activePart=part;
    view.querySelectorAll('[data-bola-part]').forEach(b=>{const on=b.dataset.bolaPart===part;b.classList.toggle('is-active',on);b.setAttribute('aria-pressed',String(on));});
    const [title,description]=info[part];
    const titleEl=view.querySelector('#bolaInfoTitle'), textEl=view.querySelector('#bolaInfoText'), kicker=view.querySelector('#bolaInfoKicker');
    if(titleEl)titleEl.textContent=title;if(textEl)textEl.textContent=description;if(kicker)kicker.textContent=`EKSPLORASI ${title.toUpperCase()}`;
    const model=view.querySelector('#bolaInteractiveModel');
    const paths={center:'assets/models/materi/bola/bola_materi_pusat.glb',radius:'assets/models/materi/bola/bola_materi_jari_jari.glb',diameter:'assets/models/materi/bola/bola_materi_diameter.glb',surface:'assets/models/materi/bola/bola_materi_permukaan.glb'};
    const stage=view.querySelector('.bola-model-stage');
    const explore=view.querySelector('.bola-explore-card');
    ['center','radius','diameter','surface'].forEach(name=>{
      stage?.classList.toggle(`part-${name}`,name===part);
      explore?.classList.toggle(`part-${name}`,name===part);
    });
    if(model && model.getAttribute('src')!==paths[part]) model.setAttribute('src',paths[part]);
    model?.setAttribute('auto-rotate','');
  }
  function activateBuild(mode) {
    if(!buildInfo[mode])return; activeBuild=mode;
    view.querySelectorAll('[data-bola-build]').forEach(b=>{const on=b.dataset.bolaBuild===mode;b.classList.toggle('is-active',on);b.setAttribute('aria-pressed',String(on));});
    const [title,description,path]=buildInfo[mode];
    const model=view.querySelector('#bolaBuildModel');if(model && model.getAttribute('src')!==path)model.setAttribute('src',path);
    const titleEl=view.querySelector('#bolaBuildTitle'),textEl=view.querySelector('#bolaBuildText'),label=view.querySelector('#bolaBuildLabel');
    if(titleEl)titleEl.textContent=title;if(textEl)textEl.textContent=description;if(label)label.textContent=title;
  }
  function format(n,d=1){return n.toLocaleString('id-ID',{minimumFractionDigits:d,maximumFractionDigits:d});}
  function updateCalculation(value) {
    const r=Math.max(1,Math.min(15,Number(value)||1));
    const range=view.querySelector('#bolaRadiusRange'),input=view.querySelector('#bolaRadiusInput');
    if(range)range.value=String(r);if(input)input.value=String(r);
    const v=(4/3)*Math.PI*Math.pow(r,3),a=4*Math.PI*Math.pow(r,2);
    const rv=view.querySelector('#bolaRadiusValue'),tag=view.querySelector('#bolaRadiusTag'),vol=view.querySelector('#bolaVolumeResult'),area=view.querySelector('#bolaAreaResult');
    if(rv)rv.textContent=`${format(r, r%1?1:0)} cm`;if(tag)tag.textContent=`r = ${format(r,r%1?1:0)} cm`;
    if(vol)vol.textContent=`${format(v,1)} cm³`;if(area)area.textContent=`${format(a,1)} cm²`;
    const note=view.querySelector('#bolaCalculationNote');if(note)note.textContent=`Dengan r = ${format(r,r%1?1:0)} cm dan π ≈ 3,14159. ${activeFormula==='volume'?'Nilai volume':'Nilai luas permukaan'} ditampilkan dari jari-jari tersebut.`;
  }
  stepButtons.forEach(b=>b.addEventListener('click',()=>showStage(b.dataset.bolaStep)));
  view.querySelectorAll('[data-bola-part]').forEach(b=>b.addEventListener('click',()=>activatePart(b.dataset.bolaPart)));
  view.querySelectorAll('[data-bola-build]').forEach(b=>b.addEventListener('click',()=>activateBuild(b.dataset.bolaBuild)));
  view.querySelectorAll('[data-bola-camera]').forEach(b=>b.addEventListener('click',()=>{
    const model=view.querySelector('#bolaInteractiveModel');if(!model)return;
    const orbit=model.getCameraOrbit();
    if(b.dataset.bolaCamera==='reset'){model.cameraOrbit='0deg 75deg 2.8m';model.fieldOfView='30deg';}
    else {const factor=b.dataset.bolaCamera==='zoom-in'?.82:1.22;model.cameraOrbit=`${orbit.theta}rad ${orbit.phi}rad ${Math.max(1.4,Math.min(5,orbit.radius*factor))}m`;}
  }));
  view.querySelector('#bolaRadiusRange')?.addEventListener('input',e=>updateCalculation(e.target.value));
  view.querySelector('#bolaRadiusInput')?.addEventListener('input',e=>{if(e.target.value!=='')updateCalculation(e.target.value);});
  view.querySelectorAll('[data-bola-formula]').forEach(b=>b.addEventListener('click',()=>{activeFormula=b.dataset.bolaFormula;view.querySelectorAll('[data-bola-formula]').forEach(x=>x.classList.toggle('is-active',x===b));updateCalculation(view.querySelector('#bolaRadiusRange')?.value||4);}));
  view.querySelector('#bolaNext')?.addEventListener('click',()=>showStage(stages[(stages.indexOf(currentStage)+1)%stages.length]));
  view.querySelector('#bolaBack')?.addEventListener('click',backToMateri);
  view.querySelector('#bolaVideoButton')?.addEventListener('click',()=>{const videoLink=document.querySelector('[data-page="Video"]');if(videoLink)videoLink.click();else toast('Video pengantar Bola belum ditautkan.');});
  document.querySelectorAll('[data-materi-topic="Bola"],[data-material="Bola"]').forEach(b=>b.addEventListener('click',openBola));
  updateCalculation(4);
  window.openBolaMaterial=openBola;
})();
