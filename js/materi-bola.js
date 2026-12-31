/* Materi Bola — modul mandiri. Tidak mengubah handler materi lain. */
(() => {
  const view = document.getElementById('bolaView');
  if (!view || view.dataset.bolaBound === 'true') return;
  view.dataset.bolaBound = 'true';
  const body = document.body;
  const stages = ['observe','shape','build'];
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
    center: {
      title: 'Titik Pusat',
      description: 'Titik pusat adalah titik di tengah bola yang berjarak sama ke seluruh titik pada permukaan bola.',
      points: ['Terletak tepat <strong>di tengah bola</strong>.', '<strong>Berjarak sama</strong> ke semua titik pada permukaan bola.']
    },
    radius: {
      title: 'Jari-jari',
      description: 'Jari-jari adalah ruas garis dari titik pusat bola menuju satu titik pada permukaan bola.',
      points: ['Menghubungkan <strong>titik pusat</strong> dengan satu titik pada permukaan bola.', 'Semua jari-jari pada bola yang sama memiliki <strong>panjang yang sama</strong>.']
    },
    diameter: {
      title: 'Diameter',
      description: 'Diameter adalah ruas garis yang menghubungkan dua titik pada permukaan bola dan melewati titik pusat.',
      points: ['Diameter selalu <strong>melewati titik pusat</strong> bola.', 'Panjang diameter adalah <strong>dua kali jari-jari</strong>: d = 2 × r.']
    },
    surface: {
      title: 'Permukaan Bola',
      description: 'Permukaan bola adalah satu bidang lengkung yang menyelimuti dan membatasi seluruh bagian luar bola.',
      points: ['Seluruh permukaan bola berbentuk <strong>lengkung</strong>.', 'Bola tidak memiliki <strong>rusuk</strong> dan tidak memiliki <strong>titik sudut</strong>.']
    }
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
    const lab = view.querySelector('#bolaLaboratory');
    if (lab) lab.hidden = true;
    const labButton = view.querySelector('[data-bola-lab-nav]');
    labButton?.classList.remove('is-lab-active');
    labButton?.removeAttribute('aria-current');
    stepButtons.forEach(b => {
      const on = b.dataset.bolaStep === stage;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-current', on ? 'step' : 'false');
    });
    const i = stages.indexOf(stage);
    dots.forEach((d,n) => d.classList.toggle('is-active', n === i));
    view.querySelector('.bola-progress')?.setAttribute('aria-label',`Tahap ${i+1} dari 3`);
    if (stage === 'shape') activatePart(activePart);
    if (stage === 'build') activateBuild(activeBuild);
    scrollTop();
  }

  function showLaboratory() {
    currentStage = 'lab';
    panels.forEach(p => { p.hidden = true; });
    const lab = view.querySelector('#bolaLaboratory');
    if (!lab) return;
    lab.hidden = false;
    const labButton = view.querySelector('[data-bola-lab-nav]');
    labButton?.classList.add('is-lab-active');
    labButton?.setAttribute('aria-current', 'page');
    stepButtons.forEach(b => {
      b.classList.remove('is-active');
      b.setAttribute('aria-current', 'false');
    });
    dots.forEach(d => d.classList.remove('is-active'));
    view.querySelector('.bola-progress')?.setAttribute('aria-label','Laboratorium Rumus Bola');
    scrollTop();
  }
  function openBola() {
    if (typeof window.openMaterialDetail === 'function') {
      window.openMaterialDetail('bolaView', 'page-bola');
    } else {
      view.classList.remove('app-page-hidden');
      view.removeAttribute('aria-hidden');
      view.style.removeProperty('display');
      pageClasses.forEach(c => body.classList.remove(c));
      body.classList.add('page-bola');
    }
    showStage('observe');
  }
  function backToMateri() {
    if (typeof window.navigateToPage === 'function') {
      window.navigateToPage('Materi');
    } else {
      view.classList.add('app-page-hidden');
      view.setAttribute('aria-hidden', 'true');
      view.style.setProperty('display', 'none', 'important');
      body.classList.remove('page-bola');
      body.classList.add('page-materi');
    }
    scrollTop();
  }
  function activatePart(part) {
    if (!info[part]) return; activePart=part;
    view.querySelectorAll('[data-bola-part]').forEach(b=>{const on=b.dataset.bolaPart===part;b.classList.toggle('is-active',on);b.setAttribute('aria-pressed',String(on));});
    const detail = info[part];
    const { title, description } = detail;
    const titleEl=view.querySelector('#bolaInfoTitle'), textEl=view.querySelector('#bolaInfoText'), kicker=view.querySelector('#bolaInfoKicker');
    if(titleEl)titleEl.textContent=title;
    if(textEl)textEl.textContent=description;
    if(kicker)kicker.textContent=`EKSPLORASI ${title.toUpperCase()}`;
    const pointsEl = view.querySelector('#bolaInfoPoints');
    if (pointsEl) pointsEl.innerHTML = detail.points.map(point => `<li><span aria-hidden="true">✓</span><p>${point}</p></li>`).join('');
    const model=view.querySelector('#bolaInteractiveModel');
    const paths={center:'assets/models/materi/bola/bola_materi_pusat.glb',radius:'assets/models/materi/bola/bola_materi_jari_jari.glb',diameter:'assets/models/materi/bola/bola_materi_diameter.glb',surface:'assets/models/materi/bola/bola_materi_permukaan.glb'};
    const stage=view.querySelector('.bola-model-stage');
    const explore=view.querySelector('.bola-explore-card');
    ['center','radius','diameter','surface'].forEach(name=>{
      stage?.classList.toggle(`part-${name}`,name===part);
      explore?.classList.toggle(`part-${name}`,name===part);
    });
    if(model && model.getAttribute('src')!==paths[part]) model.setAttribute('src',paths[part]);
    model?.removeAttribute('auto-rotate');
  }
  function activateBuild(mode) {
    if(!buildInfo[mode])return; activeBuild=mode;
    view.querySelectorAll('[data-bola-build]').forEach(b=>{const on=b.dataset.bolaBuild===mode;b.classList.toggle('is-active',on);b.setAttribute('aria-pressed',String(on));});
    const [title,description,path]=buildInfo[mode];
    const model=view.querySelector('#bolaBuildModel');if(model && model.getAttribute('src')!==path)model.setAttribute('src',path);
    const titleEl=view.querySelector('#bolaBuildTitle'),textEl=view.querySelector('#bolaBuildText'),label=view.querySelector('#bolaBuildLabel');
    if(titleEl)titleEl.textContent=title;if(textEl)textEl.textContent=description;if(label)label.textContent=title;

    // Rincian pengamatan dan kesimpulan mengikuti tahap bongkar/bentuk yang dipilih.
    const observations = view.querySelector('#bolaBuildObservations');
    const conclusion = view.querySelector('#bolaBuildConclusion');
    const buildDetails = {
      whole: {
        rows: [
          'Memiliki satu permukaan lengkung yang menyelimuti seluruh bagian bola.',
          'Tidak memiliki rusuk karena tidak ada pertemuan antara dua sisi datar.',
          'Tidak memiliki titik sudut karena tidak ada pertemuan rusuk.'
        ],
        summary: 'Bola memiliki <b>1 permukaan lengkung</b>, <b>0 rusuk</b>, dan <b>0 titik sudut</b>.'
      },
      section: {
        rows: [
          'Bidang potong melalui titik pusat membentuk penampang berbentuk lingkaran.',
          'Lingkaran penampang menunjukkan bentuk bidang potong pada bola.',
          'Semakin jauh bidang potong dari pusat, ukuran penampang semakin kecil.'
        ],
        summary: 'Penampang bola berbentuk <b>lingkaran</b>. Jika bidang melalui pusat, terbentuk lingkaran terbesar.'
      },
      halves: {
        rows: [
          'Bola terbagi menjadi dua bagian yang sama besar.',
          'Setiap bagian disebut belahan bola.',
          'Bidang potong berbentuk lingkaran menjadi bidang datar pada masing-masing belahan.'
        ],
        summary: 'Satu bola utuh dapat dibagi menjadi <b>dua belahan bola</b> yang sama besar.'
      },
      join: {
        rows: [
          'Dua belahan bola disatukan pada bidang potongnya.',
          'Kedua bagian membentuk kembali permukaan bola yang utuh.',
          'Bentuk akhirnya kembali memiliki satu permukaan lengkung.'
        ],
        summary: 'Dua belahan bola dapat digabungkan kembali menjadi <b>satu bola utuh</b>.'
      }
    };
    const detail = buildDetails[mode];
    if (observations && detail) {
      observations.innerHTML = `<h4>Apa yang perlu kamu perhatikan?</h4>
        ${detail.rows.map((row,index) => `<div class="bola-build-observation observation-${['green','blue','pink'][index]}">
          <b>${index+1}</b><p>${row}</p></div>`).join('')}`;
    }
    if (conclusion && detail) {
      conclusion.innerHTML = `<img src="assets/images/latihansoal/icons/09_video_clapperboard.png"
        alt="" aria-hidden="true"><strong>Kesimpulan:</strong><p>${detail.summary}</p>`;
    }
  }
  function format(n,d=1){return n.toLocaleString('id-ID',{minimumFractionDigits:d,maximumFractionDigits:d});}

  function fractionMarkup(numerator, denominator) {
    return `<span class="bola-stacked-fraction" aria-label="${numerator} per ${denominator}"><span>${numerator}</span><i></i><span>${denominator}</span></span>`;
  }

  // Pilihan rumus bola disusun mengikuti pola visual Laboratorium Rumus Kerucut.
  const formulaContent = {
    volume: {
      title: 'Rumus Volume',
      equation: 'V = ⁴⁄₃ × π × r³',
      explanation: 'Menghitung isi ruang di dalam bola.',
      substitution: r => `V = ⁴⁄₃ × 3,14159 × ${r}³`,
      unit: 'cm³',
      parts: [
        ['Pengali', '⁴⁄₃', 'Empat per tiga'],
        ['Konstanta π', '3,14159', 'Nilai tetap'],
        ['Jari-jari', 'r³', 'r × r × r']
      ],
      hint: 'Gunakan jari-jari (r) dalam cm. Hasil volume dinyatakan dalam cm³.'
    },
    area: {
      title: 'Rumus Luas Permukaan',
      equation: 'L = 4 × π × r²',
      explanation: 'Menghitung luas seluruh permukaan bola.',
      substitution: r => `L = 4 × 3,14159 × ${r}²`,
      unit: 'cm²',
      parts: [
        ['Pengali', '4', 'Faktor rumus'],
        ['Konstanta π', '3,14159', 'Nilai tetap'],
        ['Jari-jari', 'r²', 'r × r']
      ],
      hint: 'Gunakan jari-jari (r) dalam cm. Hasil luas permukaan dinyatakan dalam cm².'
    },
    half: {
      title: 'Rumus Setengah Bola',
      equation: 'V½ = ²⁄₃ × π × r³',
      explanation: 'Menghitung isi satu belahan bola.',
      substitution: r => `V½ = ²⁄₃ × 3,14159 × ${r}³`,
      unit: 'cm³',
      parts: [
        ['Pengali', '²⁄₃', 'Dua per tiga'],
        ['Konstanta π', '3,14159', 'Nilai tetap'],
        ['Jari-jari', 'r³', 'r × r × r']
      ],
      hint: 'Setengah bola memiliki volume setengah dari volume bola utuh. Hasil dinyatakan dalam cm³.'
    },

  };

  // Panel laboratorium dibuat ringkas: satu judul, satu model 3D, dan satu area rumus.
  // Konten pengantar/contoh lama dihapus agar tidak mengulang instruksi yang sama.
  view.querySelector('.bola-formula-intro')?.remove();
  view.querySelector('.bola-example')?.remove();

  const formulaTabs = view.querySelector('.bola-formula-tabs');
  if (formulaTabs) {
    formulaTabs.innerHTML = `
      <button type="button" data-bola-formula="volume" class="is-active" aria-pressed="true">
        <img src="assets/images/materi/bola/04_bola_3d.png" alt="" aria-hidden="true">
        <span><strong>Volume</strong><small>Isi ruang bola</small></span>
      </button>
      <button type="button" data-bola-formula="area" aria-pressed="false">
        <img src="assets/images/materi/bola/10_permukaan_bola.png" alt="" aria-hidden="true">
        <span><strong>Luas Permukaan</strong><small>Bidang lengkung bola</small></span>
      </button>
      <button type="button" data-bola-formula="half" aria-pressed="false">
        <img src="assets/images/materi/bola/09_belah_bola.png" alt="" aria-hidden="true">
        <span><strong>Setengah Bola</strong><small>Separuh volume bola</small></span>
      </button>`;
  }

  const equations = view.querySelector('.bola-equations');
  const formulaModelCard = view.querySelector('.bola-formula-model');
  const calculator = view.querySelector('.bola-calculator');
  const laboratory = view.querySelector('#bolaLaboratory');
  const formulaLeft = view.querySelector('.bola-formula-left');
  const formulaRight = view.querySelector('.bola-formula-right');

  // Judul ditempatkan satu kali pada bagian paling atas laboratorium.
  if (laboratory && !laboratory.querySelector('.bola-lab-heading')) {
    laboratory.insertAdjacentHTML('afterbegin', `
      <header class="bola-lab-heading">
        <div class="bola-lab-title">
          <img src="assets/images/materi/icons/03_jelajahi_unsur.png" alt="" aria-hidden="true">
          <h1>Laboratorium Rumus Bola</h1>
        </div>
        <p>Pilih rumus yang ingin kamu pelajari dan hitung hasilnya.</p>
      </header>`);
  }

  // Model 3D tetap di kolom kiri, terpisah dari panel rumus.
  if (formulaLeft && formulaModelCard && formulaModelCard.parentElement !== formulaLeft) formulaLeft.append(formulaModelCard);
  if (formulaRight && calculator && calculator.parentElement !== formulaRight) formulaRight.append(calculator);
  calculator?.querySelector('.bola-ribbon')?.remove();

  if (formulaModelCard && !formulaModelCard.querySelector('.bola-model-controls')) {
    const controls = document.createElement('div');
    controls.className = 'bola-model-controls';
    controls.setAttribute('aria-label', 'Kontrol model 3D');
    controls.innerHTML = `
      <button type="button" data-bola-formula-camera="zoom-in"><img src="assets/images/latihansoal/icons/05_perbesar.png" alt="" aria-hidden="true"><span>Perbesar</span></button>
      <button type="button" data-bola-formula-camera="zoom-out"><img src="assets/images/latihansoal/icons/06_perkecil.png" alt="" aria-hidden="true"><span>Perkecil</span></button>
      <button type="button" data-bola-formula-camera="reset"><img src="assets/images/latihansoal/icons/07_reset.png" alt="" aria-hidden="true"><span>Reset</span></button>`;
    formulaModelCard.append(controls);
  }
  formulaModelCard?.querySelector('.bola-model-legend')?.remove();
  formulaModelCard?.querySelector('.bola-model-caption-text')?.remove();

  if (equations) {
    equations.innerHTML = `
      <section class="bola-equation-focus">
        <span class="bola-lab-kicker" id="bolaFormulaTitle">Rumus Volume Bola</span>
        <strong id="bolaFormulaEquation">V = ⁴⁄₃ × π × r³</strong>
        <p id="bolaFormulaExplanation">Menghitung isi ruang di dalam bola.</p>
      </section>
      <section class="bola-worked-panel" aria-label="Contoh perhitungan">
        <span class="bola-lab-kicker">Contoh Perhitungan</span>
        <div class="bola-worked-steps"><span class="bola-check-icon" aria-hidden="true">✓</span><div class="bola-formula-substitution" id="bolaFormulaSubstitution">V = ⁴⁄₃ × 3,14159 × 4³</div></div>
        <div class="bola-worked-result-row"><span class="bola-check-icon" aria-hidden="true">✓</span><div class="bola-formula-result"><span id="bolaFormulaResultLabel">Volume bola</span><strong id="bolaFormulaWorkedResult">268,1 cm³</strong></div></div>
      </section>`;
  }

  // Banner pengingat hanya satu dan menjadi baris penuh paling bawah.
  if (calculator && laboratory && !laboratory.querySelector('.bola-remember-banner')) {
    laboratory.insertAdjacentHTML('beforeend', `
      <aside class="bola-remember-banner">
        <img src="assets/images/latihansoal/icons/09_video_clapperboard.png?v=20261230" alt="" aria-hidden="true">
        <strong>Ingat!</strong>
        <p id="bolaFormulaHint">Bola memiliki 1 permukaan lengkung, tidak memiliki rusuk, dan tidak memiliki titik sudut.</p>
      </aside>`);
  }

  // Garis geometri pada model formula mengikuti proyeksi titik jangkar 3D,
  // memakai pola overlay yang sama dengan Laboratorium Rumus Kerucut.
  const formulaModel = view.querySelector('#bolaFormulaModel');
  // Perbesar framing kamera pada model GLB yang sama agar bola lebih jelas terlihat.
  // Geometri, material, hotspot, dan interaksi rotasi tetap dipertahankan.
  if (formulaModel) {
    // Kamera lebih dekat agar bola memenuhi panel seperti gambar acuan.
    // Model GLB, material, hotspot, dan interaksi rotasi tetap sama.
    formulaModel.setAttribute('min-camera-orbit', 'auto 10deg 1.35m');
    formulaModel.setAttribute('camera-orbit', '0deg 75deg 1.85m');
    formulaModel.setAttribute('field-of-view', '30deg');
  }
  const measureOverlay = view.querySelector('#bolaMeasureOverlay');
  const measureLabels = {
    center: view.querySelector('#bolaCenterLabel'),
    radius: view.querySelector('#bolaRadiusMeasureLabel'),
    diameter: view.querySelector('#bolaDiameterMeasureLabel')
  };

  function updateBolaMeasureOverlay() {
    if (!formulaModel?.loaded || !measureOverlay) return;
    const rect = measureOverlay.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    measureOverlay.setAttribute('viewBox', `0 0 ${rect.width} ${rect.height}`);
    const dimensions = formulaModel.getDimensions?.();
    const center = formulaModel.getBoundingBoxCenter?.();
    if (!dimensions || !center) return;
    const radius = Math.min(Number(dimensions.x)||2, Number(dimensions.y)||2, Number(dimensions.z)||2) / 2;
    const cx = Number(center.x)||0, cy = Number(center.y)||0, cz = Number(center.z)||0;
    let theta = 35 * Math.PI / 180;
    try {
      const orbit = formulaModel.getCameraOrbit?.();
      if (orbit && Number.isFinite(orbit.theta)) theta = orbit.theta;
    } catch (_) {}
    const ux = Math.sin(theta), uz = Math.cos(theta);
    const setAnchor = (slot, x, y, z) => {
      const anchor = formulaModel.querySelector(`[slot="${slot}"]`);
      if (anchor) anchor.setAttribute('data-position', `${x}m ${y}m ${z}m`);
    };
    const positive = {x:cx+radius*ux,y:cy,z:cz+radius*uz};
    const negative = {x:cx-radius*ux,y:cy,z:cz-radius*uz};
    setAnchor('hotspot-measure-center',cx,cy,cz);
    setAnchor('hotspot-measure-radius',positive.x,positive.y,positive.z);
    setAnchor('hotspot-measure-diameter-a',negative.x,negative.y,negative.z);
    setAnchor('hotspot-measure-diameter-b',positive.x,positive.y,positive.z);

    const project = slot => {
      const anchor = formulaModel.querySelector(`[slot="${slot}"]`);
      if (!anchor) return null;
      const box = anchor.getBoundingClientRect();
      if (!box.width && !box.height) return null;
      return {x:box.left+box.width/2-rect.left,y:box.top+box.height/2-rect.top};
    };
    requestAnimationFrame(() => {
      const c=project('hotspot-measure-center');
      const r=project('hotspot-measure-radius');
      const a=project('hotspot-measure-diameter-a');
      const b=project('hotspot-measure-diameter-b');
      if (!c||!r||!a||!b) return;
      const line=(id,p1,p2)=>{
        const el=view.querySelector(`#${id}`); if(!el)return;
        el.setAttribute('x1',p1.x);el.setAttribute('y1',p1.y);
        el.setAttribute('x2',p2.x);el.setAttribute('y2',p2.y);
      };
      const dot=(id,p)=>{
        const el=view.querySelector(`#${id}`);if(!el)return;
        el.setAttribute('cx',p.x);el.setAttribute('cy',p.y);
      };
      const mid=(p1,p2)=>({x:(p1.x+p2.x)/2,y:(p1.y+p2.y)/2});
      const along=(p1,p2,t)=>({x:p1.x+(p2.x-p1.x)*t,y:p1.y+(p2.y-p1.y)*t});
      const place=(el,p,dx,dy)=>{
        if(!el)return;el.style.left=`${p.x+dx}px`;el.style.top=`${p.y+dy}px`;
      };
      line('bolaDiameterLine',a,b);
      line('bolaRadiusLine',c,r);
      dot('bolaCenterDot',c);dot('bolaRadiusDot',r);
      dot('bolaDiameterDotA',a);dot('bolaDiameterDotB',b);
      // Titik pusat, jari-jari, dan diameter memakai zona label berbeda.
      place(measureLabels.center,c,0,-42);
      place(measureLabels.radius,mid(c,r),20,22);
      place(measureLabels.diameter,along(a,c,0.58),-24,18);
    });
  }
  let measureFrame = 0;
  const scheduleBolaMeasureUpdate = () => {
    if (measureFrame) cancelAnimationFrame(measureFrame);
    measureFrame = requestAnimationFrame(() => {
      measureFrame = 0;
      updateBolaMeasureOverlay();
    });
  };
  ['camera-change','load','model-visibility','resize'].forEach(eventName =>
    formulaModel?.addEventListener(eventName,scheduleBolaMeasureUpdate)
  );
  if (typeof ResizeObserver !== 'undefined' && measureOverlay) {
    new ResizeObserver(scheduleBolaMeasureUpdate).observe(measureOverlay);
  }
  // Pengaturan ukuran di Laboratorium Rumus: cukup satu slider jari-jari.
  // Pengaturan jari-jari dan ringkasan simbol disusun mengikuti desain acuan.
  const calculatorPanel = view.querySelector('.bola-calculator');
  const formulaSection = view.querySelector('.bola-laboratory-section');
  const radiusLabel = view.querySelector('.bola-range-label');
  const radiusRange = view.querySelector('#bolaRadiusRange');
  const radiusNumber = view.querySelector('.bola-number-wrap');
  if (calculatorPanel && formulaSection && radiusLabel && radiusRange && radiusNumber) {
    const sizeControls = document.createElement('section');
    sizeControls.className = 'bola-size-controls limas-dimension-control';
    sizeControls.setAttribute('aria-label', 'Pengaturan jari-jari bola');
    sizeControls.innerHTML = `
      <div class="formula-control-heading bola-size-heading">
        <img src="assets/images/materi/bola/06_jari_jari.png" alt="" aria-hidden="true">
        <div><h2>Atur Jari-jari Bola</h2><p>Geser pengatur untuk mengubah ukuran bola.</p></div>
      </div>
      <div class="limas-dimension-row balok-dimension-row bola-dimension-row">
        <label class="balok-dimension-name" for="bolaRadiusRange">Jari-jari (r)</label>
        <div class="balok-dimension-slider-row" id="bolaRadiusSliderRow"></div>
      </div>`;
    const radiusInput = radiusNumber.querySelector('input');
    const radiusNumberWrap = document.createElement('label');
    radiusNumberWrap.className = 'formula-number-input';
    radiusNumberWrap.htmlFor = 'bolaRadiusInput';
    radiusNumberWrap.append(radiusInput, Object.assign(document.createElement('span'), {textContent:'cm'}));
    sizeControls.querySelector('#bolaRadiusSliderRow').append(radiusRange, radiusNumberWrap);
    radiusLabel.remove();
    radiusNumber.remove();
    calculatorPanel.querySelector('.bola-radius-help')?.remove();
    calculatorPanel.querySelector('.bola-results')?.remove();
    calculatorPanel.querySelector('#bolaCalculationNote')?.remove();

    formulaSection.insertBefore(sizeControls, formulaSection.querySelector('.bola-remember-banner'));

    const breakdown = document.createElement('section');
    breakdown.className = 'bola-formula-breakdown';
    breakdown.setAttribute('aria-label', 'Kenali simbol rumus bola');
    breakdown.innerHTML = `
      <h3>Kenali Simbol Rumus</h3>
      <div class="bola-breakdown-grid">
        <article class="bola-breakdown-card breakdown-radius">
          <small>Pengali</small><strong id="bolaPartOneFormula">${fractionMarkup(4,3)}</strong><b id="bolaPartOneValue">Empat per tiga</b>
        </article>
        <article class="bola-breakdown-card breakdown-diameter">
          <small>Konstanta π</small><strong id="bolaPartTwoFormula">3,14159</strong><b id="bolaPartTwoValue">Nilai tetap (pi)</b>
        </article>
        <article class="bola-breakdown-card breakdown-pi">
          <small>Jari-jari</small><strong id="bolaPartThreeFormula">r³</strong><b id="bolaPartThreeValue">r × r × r (pangkat tiga)</b>
        </article>
      </div>`;
    formulaSection.insertBefore(breakdown, formulaSection.querySelector('.bola-remember-banner'));

    // Panel Kenali Simbol berada di kolom kanan, setelah kalkulator
    // dan sebelum banner Ingat, mengikuti susunan Laboratorium Kerucut.
    if (formulaRight) formulaRight.append(breakdown);

    // Susun dua kolom independen seperti Laboratorium Rumus Kerucut:
    // kolom kiri berisi model dan pengaturan jari-jari; kolom kanan
    // berisi kalkulator, simbol rumus, lalu banner Ingat.
    if (formulaLeft) formulaLeft.append(sizeControls);
    const rememberBanner = laboratory?.querySelector('.bola-remember-banner');
    if (formulaRight && rememberBanner) formulaRight.append(rememberBanner);
  }

  function updateCalculation(value) {
    const r = Math.max(1, Math.min(15, Number(value) || 1));
    const radiusText = format(r, r % 1 ? 1 : 0);
    const diameter = 2 * r;
    const volume = (4 / 3) * Math.PI * Math.pow(r, 3);
    const area = 4 * Math.PI * Math.pow(r, 2);
    const halfVolume = volume / 2;

    const range = view.querySelector('#bolaRadiusRange');
    const input = view.querySelector('#bolaRadiusInput');
    if (range) range.value = String(r);
    if (input) input.value = String(r);
    const diameterRange = view.querySelector('#bolaDiameterRange');
    const diameterInput = view.querySelector('#bolaDiameterInput');
    const diameterValue = view.querySelector('#bolaDiameterValue');
    if (diameterRange) diameterRange.value = String(diameter);
    if (diameterInput) diameterInput.value = String(diameter);
    if (diameterValue) diameterValue.textContent = `${format(diameter, r % 1 ? 1 : 0)} cm`;

    const radiusValue = view.querySelector('#bolaRadiusValue');
    const radiusTag = view.querySelector('#bolaRadiusTag');
    const volumeResult = view.querySelector('#bolaVolumeResult');
    const areaResult = view.querySelector('#bolaAreaResult');
    if (radiusValue) radiusValue.textContent = `${radiusText} cm`;
    if (radiusTag) radiusTag.textContent = `r = ${radiusText} cm`;
    const radiusMeasureLabel = view.querySelector('#bolaRadiusMeasureLabel');
    const diameterMeasureLabel = view.querySelector('#bolaDiameterMeasureLabel');
    if (radiusMeasureLabel) radiusMeasureLabel.textContent = `r = ${radiusText} cm`;
    if (diameterMeasureLabel) diameterMeasureLabel.textContent = `d = ${format(diameter, r % 1 ? 1 : 0)} cm`;
    if (volumeResult) volumeResult.textContent = `${format(volume, 1)} cm³`;
    if (areaResult) areaResult.textContent = `${format(area, 1)} cm²`;

    const selected = formulaContent[activeFormula] || formulaContent.volume;
    let result = volume;
    let resultLabel = 'Volume bola';
    if (activeFormula === 'area') {
      result = area;
      resultLabel = 'Luas permukaan bola';
    } else if (activeFormula === 'half') {
      result = halfVolume;
      resultLabel = 'Volume setengah bola';
    }

    const title = view.querySelector('#bolaFormulaTitle');
    const equation = view.querySelector('#bolaFormulaEquation');
    const explanation = view.querySelector('#bolaFormulaExplanation');
    const substitution = view.querySelector('#bolaFormulaSubstitution');
    const resultLabelEl = view.querySelector('#bolaFormulaResultLabel');
    const worked = view.querySelector('#bolaFormulaWorkedResult');
    const hint = view.querySelector('#bolaFormulaHint');

    if (title) title.textContent = selected.title.toUpperCase();
    if (equation) {
      const equationMarkup = {
        volume: `V = ${fractionMarkup(4,3)} × π × r<sup>3</sup>`,
        area: `L = 4 × π × r<sup>2</sup>`,
        half: `V½ = ${fractionMarkup(2,3)} × π × r<sup>3</sup>`,
      };
      equation.innerHTML = equationMarkup[activeFormula] || equationMarkup.volume;
    }
    if (explanation) explanation.textContent = selected.explanation;
    if (substitution) {
      const substitutionMarkup = {
        volume: `V = ${fractionMarkup(4,3)} × 3,14159 × ${radiusText}<sup>3</sup>`,
        area: `L = 4 × 3,14159 × ${radiusText}<sup>2</sup>`,
        half: `V½ = ${fractionMarkup(2,3)} × 3,14159 × ${radiusText}<sup>3</sup>`
      };
      substitution.innerHTML = substitutionMarkup[activeFormula] || substitutionMarkup.volume;
    }
    if (resultLabelEl) resultLabelEl.textContent = resultLabel;
    if (worked) worked.textContent = `${format(result, 1)} ${selected.unit}`;
    if (hint) {
      hint.innerHTML = 'Bola memiliki <span class="bola-keypoint bola-keypoint-surface">1 permukaan lengkung</span>, <span class="bola-keypoint bola-keypoint-edge">tidak memiliki rusuk</span>, dan <span class="bola-keypoint bola-keypoint-vertex">tidak memiliki titik sudut</span>.';
    }

    const note = view.querySelector('#bolaCalculationNote');
    if (note) note.textContent = `Diameter bola: ${format(diameter, r % 1 ? 1 : 0)} cm (d = 2 × r).`;
    scheduleBolaMeasureUpdate();
  }

  stepButtons.forEach(b=>b.addEventListener('click',()=>showStage(b.dataset.bolaStep)));
  // Tombol keempat hanya menuju laboratorium; tidak mengganti atau
  // mengubah tiga tahap pembelajaran yang sudah ada.
  const labNavButton = view.querySelector('[data-bola-lab-nav]');
  const labSection = view.querySelector('#bolaLaboratory');
  labNavButton?.addEventListener('click', () => {
    if (!labSection) return;
    showLaboratory();
    window.setTimeout(() => labSection.focus({ preventScroll: true }), 350);
  });
  stepButtons.forEach(b => b.addEventListener('click', () => {
    labNavButton?.classList.remove('is-lab-active');
    labNavButton?.removeAttribute('aria-current');
  }));
  view.querySelectorAll('[data-bola-part]').forEach(b=>b.addEventListener('click',()=>activatePart(b.dataset.bolaPart)));
  view.querySelectorAll('[data-bola-build]').forEach(b=>b.addEventListener('click',()=>activateBuild(b.dataset.bolaBuild)));
  view.querySelectorAll('[data-bola-formula-camera]').forEach(b=>b.addEventListener('click',()=>{
    if (!formulaModel) return;
    const orbit = formulaModel.getCameraOrbit();
    if (b.dataset.bolaFormulaCamera === 'reset') {
      formulaModel.cameraOrbit = '0deg 75deg 1.85m';
      formulaModel.fieldOfView = '30deg';
    } else {
      const factor = b.dataset.bolaFormulaCamera === 'zoom-in' ? 0.82 : 1.22;
      formulaModel.cameraOrbit = `${orbit.theta}rad ${orbit.phi}rad ${Math.max(1.35, Math.min(6, orbit.radius * factor))}m`;
    }
    scheduleBolaMeasureUpdate();
  }));
  view.querySelectorAll('[data-bola-camera]').forEach(b=>b.addEventListener('click',()=>{
    const model=view.querySelector('#bolaInteractiveModel');if(!model)return;
    const orbit=model.getCameraOrbit();
    if(b.dataset.bolaCamera==='reset'){model.cameraOrbit='0deg 75deg 2.8m';model.fieldOfView='30deg';}
    else {const factor=b.dataset.bolaCamera==='zoom-in'?.82:1.22;model.cameraOrbit=`${orbit.theta}rad ${orbit.phi}rad ${Math.max(1.4,Math.min(5,orbit.radius*factor))}m`;}
  }));
  view.querySelector('#bolaRadiusRange')?.addEventListener('input',e=>updateCalculation(e.target.value));
  view.querySelector('#bolaRadiusInput')?.addEventListener('input',e=>{if(e.target.value!=='')updateCalculation(e.target.value);});
  view.querySelector('#bolaDiameterRange')?.addEventListener('input',e=>updateCalculation(Number(e.target.value)/2));
  view.querySelector('#bolaDiameterInput')?.addEventListener('input',e=>{
    if(e.target.value!=='') updateCalculation(Math.max(2,Math.min(30,Number(e.target.value)||2))/2);
  });
  view.querySelectorAll('[data-bola-formula]').forEach(b=>b.addEventListener('click',()=>{
    activeFormula=b.dataset.bolaFormula;
    view.querySelectorAll('[data-bola-formula]').forEach(x=>{
      const selected=x===b;
      x.classList.toggle('is-active',selected);
      x.setAttribute('aria-pressed',String(selected));
    });
    updateCalculation(view.querySelector('#bolaRadiusRange')?.value||4);
  }));
  view.querySelector('#bolaNext')?.addEventListener('click',()=>showStage(stages[(stages.indexOf(currentStage)+1)%stages.length]));
  view.querySelector('#bolaBack')?.addEventListener('click',backToMateri);
  view.querySelector('#bolaVideoButton')?.addEventListener('click',()=>{const videoLink=document.querySelector('[data-page="Video"]');if(videoLink)videoLink.click();else toast('Video pengantar Bola belum ditautkan.');});
  document.querySelectorAll('[data-materi-topic="Bola"],[data-material="Bola"]').forEach(b=>b.addEventListener('click',openBola));
  updateCalculation(4);
  window.openBolaMaterial=openBola;
})();
