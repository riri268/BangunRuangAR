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
    model?.removeAttribute('auto-rotate');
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

  function fractionMarkup(numerator, denominator) {
    return `<span class="bola-stacked-fraction" aria-label="${numerator} per ${denominator}"><span>${numerator}</span><i></i><span>${denominator}</span></span>`;
  }

  // Pilihan rumus bola disusun mengikuti pola visual Laboratorium Rumus Kerucut.
  const formulaContent = {
    volume: {
      title: 'Rumus Volume Bola',
      equation: 'V = ⁴⁄₃ × π × r³',
      explanation: 'Volume bola adalah ukuran ruang yang dapat diisi di dalam bola.',
      substitution: r => `V = ⁴⁄₃ × 3,14159 × ${r}³`,
      unit: 'cm³',
      parts: [
        ['Faktor pengali', '⁴⁄₃', 'Sepertiga dikali empat'],
        ['Nilai π', '3,14159', 'Konstanta lingkaran'],
        ['Jari-jari pangkat tiga', 'r³', 'r × r × r']
      ],
      hint: 'Gunakan jari-jari (r), bukan diameter. Pangkat tiga berarti r dikalikan dengan r sebanyak tiga faktor.'
    },
    area: {
      title: 'Rumus Luas Permukaan Bola',
      equation: 'L = 4 × π × r²',
      explanation: 'Luas permukaan adalah luas seluruh bidang lengkung yang menyelimuti bola.',
      substitution: r => `L = 4 × 3,14159 × ${r}²`,
      unit: 'cm²',
      parts: [
        ['Faktor pengali', '4', 'Pengali pada rumus bola'],
        ['Nilai π', '3,14159', 'Konstanta lingkaran'],
        ['Jari-jari kuadrat', 'r²', 'r × r']
      ],
      hint: 'Untuk luas permukaan bola, jari-jari dikuadratkan terlebih dahulu, kemudian dikalikan 4π.'
    },
    half: {
      title: 'Rumus Volume Setengah Bola',
      equation: 'V½ = ²⁄₃ × π × r³',
      explanation: 'Setengah bola memiliki volume setengah dari volume bola utuh.',
      substitution: r => `V½ = ²⁄₃ × 3,14159 × ${r}³`,
      unit: 'cm³',
      parts: [
        ['Faktor pengali', '²⁄₃', 'Setengah dari ⁴⁄₃'],
        ['Nilai π', '3,14159', 'Konstanta lingkaran'],
        ['Jari-jari pangkat tiga', 'r³', 'r × r × r']
      ],
      hint: 'Rumus ini digunakan untuk menghitung isi satu belahan bola, bukan bola utuh.'
    },
    diameter: {
      title: 'Hubungan Jari-jari dan Diameter',
      equation: 'd = 2 × r  |  r = d ÷ 2',
      explanation: 'Diameter melewati titik pusat bola dan panjangnya dua kali jari-jari.',
      substitution: r => `d = 2 × ${r}`,
      unit: 'cm',
      parts: [
        ['Jari-jari (r)', r => `${r} cm`, 'Jarak pusat ke permukaan'],
        ['Pengali', '2', 'Diameter terdiri dari dua jari-jari'],
        ['Diameter (d)', r => { const d = 2 * Number(r.replace(',','.')); return `${format(d, Number.isInteger(d) ? 0 : 1)} cm`; }, 'Panjang garis melalui pusat']
      ],
      hint: 'Jika diketahui jari-jari, kalikan dua untuk memperoleh diameter. Jika diketahui diameter, bagi dua untuk memperoleh jari-jari.'
    }
  };

  // Panel pengantar rumus memakai ilustrasi siswi seperti panel instruksi Kerucut.
  const formulaIntro = view.querySelector('.bola-formula-intro');
  if (formulaIntro && !formulaIntro.querySelector('.bola-formula-intro-content')) {
    const introText = formulaIntro.querySelector('p');
    const message = introText?.textContent.trim() ||
      'Amati model 3D, atur jari-jari, lalu perhatikan perubahan hasil perhitungan bola.';
    const content = document.createElement('div');
    content.className = 'bola-formula-intro-content';
    content.innerHTML = `
      <img src="assets/images/siswi.png" alt="Ilustrasi siswi belajar"
        onerror="this.hidden = true">
      <div class="bola-formula-intro-bubble"><p></p></div>`;
    content.querySelector('p').textContent = message;
    if (introText) introText.replaceWith(content);
    else formulaIntro.appendChild(content);
  }

  // Gunakan ikon PNG yang konsisten dan ilustrasi benda berbentuk bola.
  const exampleRibbon = view.querySelector('.bola-example .bola-ribbon');
  const exampleIcon = exampleRibbon?.querySelector('span');
  if (exampleRibbon && exampleIcon) {
    const image = document.createElement('img');
    image.src = 'assets/images/materi/icons/07_clipboard.png';
    image.alt = '';
    image.setAttribute('aria-hidden', 'true');
    exampleIcon.replaceWith(image);
  }

  const exampleCard = view.querySelector('.bola-example');
  if (exampleCard && !exampleCard.querySelector('.bola-example-visual')) {
    const visual = document.createElement('div');
    visual.className = 'bola-example-visual';
    visual.innerHTML = `
      <img src="assets/images/materi/bola/12_objek_pengamatan_bola.png"
        alt="Bola basket, bola tenis, dan kelereng sebagai contoh benda berbentuk bola">
      <div>
        <strong>Benda berbentuk bola</strong>
        <small>Bola basket, bola tenis, dan kelereng</small>
      </div>`;
    const paragraph = exampleCard.querySelector('p');
    if (paragraph) paragraph.insertAdjacentElement('beforebegin', visual);
    else exampleCard.appendChild(visual);
  }

  const formulaTabs = view.querySelector('.bola-formula-tabs');
  if (formulaTabs) {
    formulaTabs.innerHTML = `
      <button type="button" data-bola-formula="volume" class="is-active" aria-pressed="true">
        <span class="bola-formula-icon formula-pink" aria-hidden="true">▦</span>
        <strong>Volume</strong><small>Isi ruang bola</small>
      </button>
      <button type="button" data-bola-formula="area" aria-pressed="false">
        <span class="bola-formula-icon formula-yellow" aria-hidden="true">◯</span>
        <strong>Luas Permukaan</strong><small>Bidang lengkung</small>
      </button>
      <button type="button" data-bola-formula="half" aria-pressed="false">
        <span class="bola-formula-icon formula-blue" aria-hidden="true">◒</span>
        <strong>Setengah Bola</strong><small>Separuh volume</small>
      </button>
      <button type="button" data-bola-formula="diameter" aria-pressed="false">
        <span class="bola-formula-icon formula-green" aria-hidden="true">◩</span>
        <strong>r &amp; Diameter</strong><small>Hubungan ukuran</small>
      </button>`;
  }

  const equations = view.querySelector('.bola-equations');
  if (equations) {
    equations.innerHTML = `
      <div class="bola-equation-focus">
        <small id="bolaFormulaTitle">RUMUS VOLUME</small>
        <strong id="bolaFormulaEquation">V = ⁴⁄₃ × π × r³</strong>
        <p id="bolaFormulaExplanation">Volume bola adalah ukuran ruang yang dapat diisi di dalam bola.</p>
        <div class="bola-formula-substitution" id="bolaFormulaSubstitution">V = ⁴⁄₃ × 3,14159 × 4³</div>
        <div class="bola-formula-result">
          <span id="bolaFormulaResultLabel">Volume bola</span>
          <strong id="bolaFormulaWorkedResult">268,1 cm³</strong>
        </div>
      </div>`;
  }

  const calculator = view.querySelector('.bola-calculator');
  if (calculator && !view.querySelector('.bola-formula-breakdown')) {
    calculator.insertAdjacentHTML('beforeend', `
      <section class="bola-formula-breakdown" aria-label="Bagian-bagian rumus bola">
        <h3><span aria-hidden="true">💡</span> Pahami bagian-bagian rumus</h3>
        <div class="bola-breakdown-grid">
          <article class="bola-breakdown-card breakdown-radius">
            <small id="bolaPartOneTitle">Faktor pengali</small>
            <strong id="bolaPartOneFormula">⁴⁄₃</strong>
            <b id="bolaPartOneValue">Sepertiga dikali empat</b>
          </article>
          <article class="bola-breakdown-card breakdown-diameter">
            <small id="bolaPartTwoTitle">Nilai π</small>
            <strong id="bolaPartTwoFormula">3,14159</strong>
            <b id="bolaPartTwoValue">Konstanta lingkaran</b>
          </article>
          <article class="bola-breakdown-card breakdown-pi">
            <small id="bolaPartThreeTitle">Jari-jari pangkat tiga</small>
            <strong id="bolaPartThreeFormula">r³</strong>
            <b id="bolaPartThreeValue">r × r × r</b>
          </article>
        </div>
        <p class="bola-formula-hint" id="bolaFormulaHint">Gunakan jari-jari (r), bukan diameter. Pangkat tiga berarti r dikalikan dengan r sebanyak tiga faktor.</p>
      </section>`);
  }

  // Garis geometri pada model formula mengikuti proyeksi titik jangkar 3D,
  // memakai pola overlay yang sama dengan Laboratorium Rumus Kerucut.
  const formulaModel = view.querySelector('#bolaFormulaModel');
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
  // Panel ukuran bola mengikuti pola Atur Ukuran Limas:
  // judul, kemudian baris parameter dengan slider dan input cm sejajar.
  // Elemen input asli dipindahkan agar ID dan sinkronisasi perhitungan tetap utuh.
  const formulaModelCard = view.querySelector('.bola-formula-model');
  const radiusLabel = view.querySelector('.bola-range-label');
  const radiusRange = view.querySelector('#bolaRadiusRange');
  const radiusNumber = view.querySelector('.bola-number-wrap');
  if (formulaModelCard && radiusLabel && radiusRange && radiusNumber) {
    let sizeControls = view.querySelector('.bola-size-controls');
    if (!sizeControls) {
      sizeControls = document.createElement('section');
      sizeControls.className = 'bola-size-controls limas-dimension-control';
      sizeControls.setAttribute('aria-label', 'Pengaturan ukuran bola');
      sizeControls.innerHTML = `
        <div class="formula-control-heading bola-size-heading">
          <img src="assets/images/materi/bola/06_jari_jari.png" alt="" aria-hidden="true">
          <div>
            <h2>Atur Ukuran Bola</h2>
            <p>Geser pengatur atau masukkan ukuran sendiri.</p>
          </div>
        </div>
        <div class="limas-dimension-row balok-dimension-row bola-dimension-row">
          <label class="balok-dimension-name" for="bolaRadiusRange">Jari-jari (r)</label>
          <div class="balok-dimension-slider-row" id="bolaRadiusSliderRow"></div>
        </div>
        <div class="limas-dimension-row balok-dimension-row bola-dimension-row">
          <label class="balok-dimension-name" for="bolaDiameterRange">Diameter (d)</label>
          <div class="balok-dimension-slider-row" id="bolaDiameterSliderRow"></div>
        </div>
        <p class="bola-dimension-note">Diameter selalu dua kali jari-jari (d = 2 × r).</p>`;
      formulaModelCard.insertAdjacentElement('afterend', sizeControls);
    }

    const radiusInput = radiusNumber.querySelector('input');
    const radiusNumberWrap = document.createElement('label');
    radiusNumberWrap.className = 'formula-number-input';
    radiusNumberWrap.htmlFor = 'bolaRadiusInput';
    radiusNumberWrap.append(radiusInput, Object.assign(document.createElement('span'), {textContent:'cm'}));
    sizeControls.querySelector('#bolaRadiusSliderRow').append(radiusRange, radiusNumberWrap);

    // Simpan node nilai lama untuk sinkronisasi perhitungan, tetapi sembunyikan
    // seluruh label lama agar tidak muncul sebagai teks tambahan di bawah panel.
    radiusLabel.hidden = true;
    radiusLabel.setAttribute('aria-hidden', 'true');
    sizeControls.appendChild(radiusLabel);

    // Slider dan input diameter dibuat langsung di baris parameter yang sama
    // dengan jari-jari, bukan di dalam kartu bersarang yang mengubah lebarnya.
    const diameterRange = document.createElement('input');
    diameterRange.id = 'bolaDiameterRange';
    diameterRange.type = 'range';
    diameterRange.min = '2';
    diameterRange.max = '30';
    diameterRange.step = '1';
    diameterRange.value = '8';
    diameterRange.setAttribute('aria-label', 'Atur diameter bola');

    const diameterInputWrap = document.createElement('label');
    diameterInputWrap.className = 'formula-number-input';
    diameterInputWrap.htmlFor = 'bolaDiameterInput';
    const diameterInput = document.createElement('input');
    diameterInput.id = 'bolaDiameterInput';
    diameterInput.type = 'number';
    diameterInput.min = '2';
    diameterInput.max = '30';
    diameterInput.step = '1';
    diameterInput.value = '8';
    const diameterUnit = document.createElement('span');
    diameterUnit.textContent = 'cm';
    diameterInputWrap.append(diameterInput, diameterUnit);
    sizeControls.querySelector('#bolaDiameterSliderRow').append(diameterRange, diameterInputWrap);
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
    } else if (activeFormula === 'diameter') {
      result = diameter;
      resultLabel = 'Diameter bola';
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
        diameter: `d = 2 × r <span class="bola-equation-divider">|</span> r = d ÷ 2`
      };
      equation.innerHTML = equationMarkup[activeFormula] || equationMarkup.volume;
    }
    if (explanation) explanation.textContent = selected.explanation;
    if (substitution) {
      const substitutionMarkup = {
        volume: `V = ${fractionMarkup(4,3)} × 3,14159 × ${radiusText}<sup>3</sup>`,
        area: `L = 4 × 3,14159 × ${radiusText}<sup>2</sup>`,
        half: `V½ = ${fractionMarkup(2,3)} × 3,14159 × ${radiusText}<sup>3</sup>`,
        diameter: `d = 2 × ${radiusText}`
      };
      substitution.innerHTML = substitutionMarkup[activeFormula] || substitutionMarkup.volume;
    }
    if (resultLabelEl) resultLabelEl.textContent = resultLabel;
    const resultDigits = activeFormula === 'diameter' && Number.isInteger(result) ? 0 : 1;
    if (worked) worked.textContent = `${format(result, resultDigits)} ${selected.unit}`;
    if (hint) hint.textContent = selected.hint;

    const partTitles = ['#bolaPartOneTitle', '#bolaPartTwoTitle', '#bolaPartThreeTitle'];
    const partFormulas = ['#bolaPartOneFormula', '#bolaPartTwoFormula', '#bolaPartThreeFormula'];
    const partValues = ['#bolaPartOneValue', '#bolaPartTwoValue', '#bolaPartThreeValue'];
    selected.parts.forEach((part, index) => {
      const titleEl = view.querySelector(partTitles[index]);
      const formulaEl = view.querySelector(partFormulas[index]);
      const valueEl = view.querySelector(partValues[index]);
      if (titleEl) titleEl.textContent = part[0];
      if (formulaEl) {
        const formulaValue = typeof part[1] === 'function' ? part[1](radiusText) : part[1];
        formulaEl.innerHTML = formulaValue === '⁴⁄₃' ? fractionMarkup(4,3)
          : formulaValue === '²⁄₃' ? fractionMarkup(2,3)
          : formulaValue;
      }
      if (valueEl) valueEl.textContent = typeof part[2] === 'function' ? part[2](radiusText) : part[2];
    });

    const note = view.querySelector('#bolaCalculationNote');
    if (note) note.textContent = `Dengan jari-jari ${radiusText} cm, diameter bola adalah ${format(diameter, r % 1 ? 1 : 0)} cm. Hasil di atas mengikuti rumus yang dipilih.`;
    scheduleBolaMeasureUpdate();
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
  formulaModel?.addEventListener('load', scheduleBolaMeasureUpdate);
  updateCalculation(4);
  window.openBolaMaterial=openBola;
})();
