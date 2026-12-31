/* Materi Kubus: navigasi Ayo Mengamati dan Amati Bentuknya.
   Model Eksplorasi 3D tidak disentuh oleh script ini. */
(() => {
  const body = document.body;
  const view = document.getElementById("kubusView");
  if (!view || view.dataset.kubusBound === "true") return;
  view.dataset.kubusBound = "true";

  const observeView = view.querySelector(".kubus-observe-layout");
  const shapeView = document.getElementById("kubusShapeView");
  const buildView = document.getElementById("kubusBuildView");
  const formulaView = document.getElementById("kubusFormulaView");
  const model = document.getElementById("kubusInteractiveModel");
  // Model pengamatan kubus tidak berputar otomatis.
  // Kamera tetap dapat diputar manual melalui camera-controls.
  function disableKubusAutoRotate(target = model) {
    if (!target) return;
    target.removeAttribute("auto-rotate");
    target.removeAttribute("auto-rotate-delay");
    target.removeAttribute("rotation-per-second");
  }
  disableKubusAutoRotate();

  const stepButtons = [...view.querySelectorAll("[data-kubus-step]")];
  const dots = [...view.querySelectorAll(".kubus-progress-dots span")];
  // Model utama selalu memakai GLB lavender asli agar bentuk, warna,
  // material, dan pencahayaan tidak berubah saat mode unsur dipilih.
  // Setiap tombol memakai GLB dengan kelompok unsur yang sudah diberi warna.
  // Geometri dan koordinat semua varian identik; hanya warna vertex yang berbeda.
  const modelPaths = {
    face: "assets/models/materi/kubus/kubus_materi_sisi_warna.glb",
    edge: "assets/models/materi/kubus/kubus_materi_rusuk_biru.glb",
    vertex: "assets/models/materi/kubus/kubus_materi_titik_oranye.glb",
  };

  // File jangkar hanya menjadi sumber koordinat. Model yang ditampilkan
  // tetap GLB lavender utama; ketiga file ini tidak pernah mengganti model.
  const anchorPaths = {
    face: "assets/models/materi/kubus/kubus_materi_sisi_anchor.glb",
    edge: "assets/models/materi/kubus/kubus_materi_rusuk_anchor.glb",
    vertex: "assets/models/materi/kubus/kubus_materi_titik_anchor.glb",
  };

  // Koordinat penanda dibaca langsung dari geometri GLB yang benar-benar
  // ditampilkan agar tidak ada selisih origin, skala, atau orientasi.
  const modes = {
    face: {
      label: "Sisi",
      count: 6,
      color: "warna-warni",
      description:
        "Sisi adalah bidang datar yang membatasi bagian luar kubus. Setiap sisi berbentuk persegi dan memiliki ukuran yang sama.",
      prefix: "Sisi_",
    },
    edge: {
      label: "Rusuk",
      count: 12,
      color: "biru",
      description:
        "Rusuk adalah ruas garis tempat dua sisi kubus bertemu. Semua rusuk kubus memiliki panjang yang sama.",
      prefix: "Rusuk_",
    },
    vertex: {
      label: "Titik Sudut",
      count: 8,
      color: "oren",
      description:
        "Titik sudut adalah titik tempat tiga rusuk kubus bertemu. Kubus mempunyai delapan titik sudut.",
      prefix: "Titik_Sudut_",
    },
  };
  let activeMode = "face";
  let selectedName = null;
  let pointerStart = null;
  let zoom = 3.4;

  // Satu hotspot mengikuti unsur yang sedang dipilih pada model 3D.
  let annotationHotspot = null;
  let annotationLabel = null;
  if (model) {
    // Elemen luar hanya menjadi jangkar koordinat model-viewer.
    // Tulisan ditempatkan pada elemen anak agar CSS tidak menimpa transform
    // proyeksi 3D yang dihitung otomatis oleh model-viewer.
    annotationHotspot = document.createElement("span");
    annotationHotspot.className = "kubus-3d-annotation";
    annotationHotspot.slot = "hotspot-annotation";
    annotationHotspot.setAttribute("aria-hidden", "true");
    const annotationDot = document.createElement("span");
    annotationDot.className = "kubus-3d-annotation-dot";
    annotationDot.setAttribute("aria-hidden", "true");

    annotationLabel = document.createElement("span");
    annotationLabel.className = "kubus-3d-annotation-label";
    annotationLabel.textContent = "SISI ATAS";

    const annotationContent = document.createElement("span");
    annotationContent.className = "kubus-3d-annotation-content";

    // Dot, garis, dan label berada dalam satu wrapper di dalam hotspot.
    // Wrapper menjadi acuan posisi anak; elemen hotspot sendiri tetap
    // sepenuhnya dikendalikan oleh proyeksi bawaan model-viewer.
    annotationContent.append(annotationDot, annotationLabel);
    annotationHotspot.appendChild(annotationContent);
    model.appendChild(annotationHotspot);
  }

  const pageClasses = [
    "page-materi",
    "page-explorasi3d",
    "page-video",
    "page-latihan-soal",
    "page-kuis",
    "page-kubus",
  ];
  function toast(message) {
    if (typeof window.showToast === "function") window.showToast(message);
  }
  function openKubus() {
    if (typeof window.openMaterialDetail === "function") {
      window.openMaterialDetail("kubusView", "page-kubus");
    } else {
      view.classList.remove("app-page-hidden");
      view.removeAttribute("aria-hidden");
      view.style.removeProperty("display");
      body.classList.remove(...pageClasses);
      body.classList.add("page-kubus");
    }
    showStage("observe");
  }
  function backToMateri() {
    if (typeof window.navigateToPage === "function") {
      window.navigateToPage("Materi");
    } else {
      view.classList.add("app-page-hidden");
      view.setAttribute("aria-hidden", "true");
      view.style.setProperty("display", "none", "important");
      body.classList.remove("page-kubus");
      body.classList.add("page-materi");
    }
  }
  function showStage(stage) {
    const isShape = stage === "shape";
    const isBuild = stage === "build";
    const isFormula = stage === "formula";
    if (observeView) observeView.hidden = isShape || isBuild || isFormula;
    if (shapeView) shapeView.hidden = !isShape;
    if (buildView) buildView.hidden = !isBuild;
    if (formulaView) formulaView.hidden = !isFormula;
    if (isFormula) {
      requestAnimationFrame(() => {
        updateFormula(sideInput?.value || 4);
      });
    }
    stepButtons.forEach((button) =>
      button.classList.toggle("is-active", button.dataset.kubusStep === stage),
    );
    const activeIndex =
      stage === "observe"
        ? 0
        : stage === "shape"
          ? 1
          : stage === "build"
            ? 2
            : stage === "formula"
              ? 3
              : 0;
    dots.forEach((dot, index) =>
      dot.classList.toggle("active", index === activeIndex),
    );
    const next = document.getElementById("kubusContinue");
    if (next) {
      next.setAttribute("aria-label", "Lanjut ke tahap berikutnya");
      next.textContent = "➜";
    }
    const progress = view.querySelector(".kubus-progress-dots");
    if (progress)
      progress.setAttribute("aria-label", `Tahap ${activeIndex + 1} dari 4`);
    if (isShape && model) {
      requestAnimationFrame(() => {
        disableKubusAutoRotate(model);
        model.setAttribute("camera-controls", "");
        const desiredModelPath = modelPaths[activeMode] || modelPaths.face;
        if (model.getAttribute("src") !== desiredModelPath) {
          model.setAttribute("src", desiredModelPath);
        }
      });
    }
    const main = document.querySelector(".main-content");
    if (main) main.scrollTo({ top: 0, behavior: "smooth" });
  }
  // model-viewer mengembalikan Vector3D (objek x/y/z), bukan Array.
  // Konversi eksplisit ini diperlukan agar hasil sentuhan dapat diproses
  // oleh logika pemilihan unsur dan dipasang kembali sebagai hotspot.
  function vectorToArray(vector) {
    if (Array.isArray(vector) || ArrayBuffer.isView(vector)) {
      return Array.from(vector).slice(0, 3).map(Number);
    }
    if (
      vector &&
      Number.isFinite(Number(vector.x)) &&
      Number.isFinite(Number(vector.y)) &&
      Number.isFinite(Number(vector.z))
    ) {
      return [Number(vector.x), Number(vector.y), Number(vector.z)];
    }
    if (vector && typeof vector.toString === "function") {
      const values = vector.toString().match(/-?\d+(?:\.\d+)?(?:e[-+]?\d+)?/gi);
      if (values && values.length >= 3) return values.slice(0, 3).map(Number);
    }
    return [];
  }

  function formatModelVector(vector) {
    return vector.map((value) => `${Number(value).toFixed(3)}m`).join(" ");
  }

  // Koordinat Anchor_* pada GLB jangkar sudah menggunakan ruang koordinat
  // yang sama dengan geometri GLB model kubus yang ditampilkan. Karena itu
  // posisi dan normal dipakai langsung tanpa pertukaran sumbu tambahan.
  // Konversi sumbu (x, y, z) -> (x, z, -y) justru menggeser hotspot ke
  // unsur lain sehingga label tampak mengambang di atas bidang kubus.
  function convertAnchorToModelViewerSpace(vector) {
    return [vector[0], vector[1], vector[2]];
  }

  // Baca node Anchor_* yang memang disediakan di GLB jangkar.
  // Setelah konversi basis, seluruh koordinat berada pada ruang koordinat
  // yang dipakai model-viewer untuk model lavender dan untuk hasil raycast.
  // Hotspot kemudian diproyeksikan ulang oleh model-viewer saat kamera
  // diputar/di-zoom, sehingga label mengikuti unsur dan tertutup di belakang.
  const glbAnchorCache = new Map();

  function multiplyMat4(a, b) {
    const out = new Array(16).fill(0);
    for (let col = 0; col < 4; col++) {
      for (let row = 0; row < 4; row++) {
        for (let k = 0; k < 4; k++) {
          out[col * 4 + row] += a[k * 4 + row] * b[col * 4 + k];
        }
      }
    }
    return out;
  }

  function nodeLocalMatrix(node) {
    if (Array.isArray(node.matrix) && node.matrix.length === 16) {
      return node.matrix.map(Number);
    }
    const t = node.translation || [0, 0, 0];
    const s = node.scale || [1, 1, 1];
    const q = node.rotation || [0, 0, 0, 1];
    const [x, y, z, w] = q.map(Number);
    const [sx, sy, sz] = s.map(Number);
    const [tx, ty, tz] = t.map(Number);
    return [
      (1 - 2 * (y * y + z * z)) * sx,
      2 * (x * y + z * w) * sx,
      2 * (x * z - y * w) * sx,
      0,
      2 * (x * y - z * w) * sy,
      (1 - 2 * (x * x + z * z)) * sy,
      2 * (y * z + x * w) * sy,
      0,
      2 * (x * z + y * w) * sz,
      2 * (y * z - x * w) * sz,
      (1 - 2 * (x * x + y * y)) * sz,
      0,
      tx,
      ty,
      tz,
      1,
    ];
  }

  function transformPoint(matrix, point) {
    const [x, y, z] = point;
    const w = matrix[3] * x + matrix[7] * y + matrix[11] * z + matrix[15];
    const divisor = w && Math.abs(w) > 1e-12 ? w : 1;
    return [
      (matrix[0] * x + matrix[4] * y + matrix[8] * z + matrix[12]) / divisor,
      (matrix[1] * x + matrix[5] * y + matrix[9] * z + matrix[13]) / divisor,
      (matrix[2] * x + matrix[6] * y + matrix[10] * z + matrix[14]) / divisor,
    ];
  }

  function transformNormal(matrix, normal) {
    const a = matrix[0], b = matrix[4], c = matrix[8];
    const d = matrix[1], e = matrix[5], f = matrix[9];
    const g = matrix[2], h = matrix[6], i = matrix[10];
    const A = e * i - f * h;
    const B = f * g - d * i;
    const C = d * h - e * g;
    const det = a * A + b * B + c * C;
    if (!Number.isFinite(det) || Math.abs(det) < 1e-12) return normal;
    const inv = 1 / det;
    const nx = (A * normal[0] + B * normal[1] + C * normal[2]) * inv;
    const ny =
      ((c * h - b * i) * normal[0] +
        (a * i - c * g) * normal[1] +
        (b * g - a * h) * normal[2]) * inv;
    const nz =
      ((b * f - c * e) * normal[0] +
        (c * d - a * f) * normal[1] +
        (a * e - b * d) * normal[2]) * inv;
    const length = Math.hypot(nx, ny, nz) || 1;
    return [nx / length, ny / length, nz / length];
  }

  async function readGlbAnchors(mode) {
    const url = anchorPaths[mode];
    if (!url) return null;
    if (glbAnchorCache.has(url)) return glbAnchorCache.get(url);

    const pending = (async () => {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Gagal membaca file jangkar Kubus: ${url}`);
      }
      const buffer = await response.arrayBuffer();
      const glbView = new DataView(buffer);
      if (glbView.getUint32(0, true) !== 0x46546c67) {
        throw new Error("Format file jangkar GLB tidak valid.");
      }

      let offset = 12;
      let gltf = null;
      while (offset + 8 <= buffer.byteLength) {
        const chunkLength = glbView.getUint32(offset, true);
        const chunkType = glbView.getUint32(offset + 4, true);
        offset += 8;
        if (offset + chunkLength > buffer.byteLength) break;
        if (chunkType === 0x4e4f534a) {
          const jsonText = new TextDecoder()
            .decode(new Uint8Array(buffer, offset, chunkLength))
            .replace(/\0+$/, "")
            .trim();
          gltf = JSON.parse(jsonText);
          break;
        }
        offset += chunkLength;
      }

      if (!gltf?.nodes?.length) {
        throw new Error("Node Anchor_* tidak ditemukan di file GLB.");
      }

      // Hitung matriks dunia seluruh node, bukan hanya membaca translation
      // mentah. Ini menjaga posisi benar jika kelak ada transformasi parent.
      const worldMatrices = new Array(gltf.nodes.length);
      const visit = (index, parentMatrix) => {
        const node = gltf.nodes[index];
        const worldMatrix = multiplyMat4(parentMatrix, nodeLocalMatrix(node));
        worldMatrices[index] = worldMatrix;
        (node.children || []).forEach((child) => visit(child, worldMatrix));
      };
      const identity = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
      (gltf.scenes?.[gltf.scene || 0]?.nodes || []).forEach((root) => {
        visit(root, identity);
      });

      const anchors = new Map();
      gltf.nodes.forEach((node, index) => {
        const metadata = node.extras?.kubusAnchor;
        if (
          !node.name?.startsWith("Anchor_") ||
          !metadata?.target ||
          metadata.type !== mode
        ) return;

        const matrix = worldMatrices[index] || nodeLocalMatrix(node);
        const anchorPosition = transformPoint(matrix, [0, 0, 0]);
        const localNormal = Array.isArray(metadata.normal)
          ? metadata.normal
          : [0, 0, 1];

        const anchorNormal = transformNormal(matrix, localNormal);
        anchors.set(metadata.target, {
          position: convertAnchorToModelViewerSpace(anchorPosition),
          normal: convertAnchorToModelViewerSpace(anchorNormal),
        });
      });

      const expectedCount = modes[mode].count;
      if (anchors.size !== expectedCount) {
        throw new Error(
          `Jumlah jangkar ${modes[mode].label} tidak sesuai: ditemukan ${anchors.size}, seharusnya ${expectedCount}.`,
        );
      }
      return anchors;
    })();

    glbAnchorCache.set(url, pending);
    try {
      return await pending;
    } catch (error) {
      glbAnchorCache.delete(url);
      console.error("[Kubus] Gagal membaca koordinat Anchor_*:", error);
      return null;
    }
  }

  async function getAnnotationAnchors(mode = activeMode) {
    return readGlbAnchors(mode);
  }

  async function getAnnotationAnchor(name, mode = activeMode) {
    const anchors = await getAnnotationAnchors(mode);
    return anchors?.get(name) || null;
  }

  async function updateAnnotation(name) {
    if (!annotationHotspot) return;

    const requestedMode = activeMode;
    annotationHotspot.hidden = true;

    // Ambil koordinat Anchor_* untuk unsur yang dipilih dari GLB jangkar.
    const anchor = await getAnnotationAnchor(name, requestedMode);
    // Abaikan hasil lama jika siswa sudah memilih unsur atau mode lain.
    if (!anchor || requestedMode !== activeMode || selectedName !== name)
      return;

    const label =
      requestedMode === "face"
        ? `SISI ${name.replace("Sisi_", "").replaceAll("_", " ").toUpperCase()}`
        : requestedMode === "edge"
          ? `RUSUK ${name.split("_").pop()}`
          : `TITIK SUDUT ${name.split("_").pop()}`;

    if (annotationLabel) annotationLabel.textContent = label;
    annotationHotspot.setAttribute(
      "data-position",
      // Gunakan koordinat Anchor_* yang ditetapkan untuk unsur ini.
      // Titik dan label mengikuti proyeksi 3D model-viewer saat model diputar.
      formatModelVector(anchor.position),
    );
    annotationHotspot.setAttribute(
      "data-normal",
      formatModelVector(anchor.normal),
    );
    // Aktifkan pengujian keterlihatan model-viewer agar hotspot yang
    // berada di sisi belakang kubus tidak mengambang di atas sisi depan.
    annotationHotspot.setAttribute("data-visibility-attribute", "visible");
    annotationHotspot.dataset.mode = requestedMode;
    annotationHotspot.hidden = false;
    // Perbarui proyeksi setelah posisi jangkar lokal model berubah.
    const refreshAnnotationHotspot = () => {
      if (
        annotationHotspot &&
        model &&
        typeof model.updateHotspot === "function"
      ) {
        model.updateHotspot("hotspot-annotation");
      }
    };
    refreshAnnotationHotspot();
    requestAnimationFrame(refreshAnnotationHotspot);
  }

  function setSelection(name, hitPosition, hitNormal) {
    selectedName = name;
    updateAnnotation(name);
    const info = modes[activeMode];
    const index = Number(name.match(/(\d+)$/)?.[1] || 1);
    const labels = {
      Sisi_Atas: "Atas",
      Sisi_Bawah: "Bawah",
      Sisi_Depan: "Depan",
      Sisi_Belakang: "Belakang",
      Sisi_Kanan: "Kanan",
      Sisi_Kiri: "Kiri",
    };
    const title = document.getElementById("kubusSelectedTitle");
    const example = document.getElementById("kubusSelectedExample");
    const text = document.getElementById("kubusSelectedText");
    const count = document.getElementById("kubusSelectedCount");
    const kicker = document.getElementById("kubusSelectedKicker");
    const importantList = document.getElementById("kubusImportantList");
    const selectedLabel =
      activeMode === "face"
        ? `Sisi ${labels[name] || index}`
        : activeMode === "edge"
          ? `Rusuk ${index}`
          : `Titik Sudut ${index}`;

    // Judul utama tetap menunjukkan konsep umum; nama bagian yang disentuh
    // ditampilkan terpisah agar siswa tidak mengira kubus hanya memiliki sisi atas.
    if (title) title.textContent = `${info.label} Kubus`;
    if (example)
      example.textContent = `Contoh ${info.label.toLowerCase()} yang dipilih: ${selectedLabel}`;
    if (text) text.textContent = info.description;
    if (count)
      count.textContent = `Jumlah seluruhnya: ${info.count} ${info.label.toLowerCase()}`;
    if (kicker)
      kicker.textContent = `MENGENAL ${info.label.toUpperCase()} KUBUS`;

    // Poin penting berubah mengikuti unsur yang dipilih siswa.
    const importantFacts = {
      face: [
        "Kubus memiliki <mark>6 sisi</mark> berbentuk <mark>persegi</mark>.",
        "Semua sisi kubus <mark>sama besar</mark>.",
      ],
      edge: [
        "Kubus memiliki <mark>12 rusuk</mark>.",
        "Semua rusuk kubus <mark>sama panjang</mark>.",
      ],
      vertex: [
        "Kubus memiliki <mark>8 titik sudut</mark>.",
        "Setiap titik sudut merupakan pertemuan <mark>3 rusuk</mark>.",
      ],
    };
    if (importantList) {
      importantList.innerHTML = (importantFacts[activeMode] || importantFacts.face)
        .map((fact) => `<li><span class="kubus-important-check" aria-hidden="true">✓</span><span>${fact}</span></li>`)
        .join("");
    }
  }
  function chooseMode(mode) {
    if (!modes[mode]) return;
    activeMode = mode;
    view.querySelectorAll("[data-kubus-part]").forEach((button) => {
      const active = button.dataset.kubusPart === mode;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    // Pilih contoh awal yang benar-benar berada pada bagian kubus
    // yang terlihat dari sudut kamera awal (atas-depan-kanan).
    // Rusuk_02 berada pada pertemuan sisi atas dan sisi depan;
    // Titik_Sudut_06 berada pada ujung kanan rusuk tersebut.
    const firstExample = {
      face: "Sisi_Atas",
      edge: "Rusuk_02",
      vertex: "Titik_Sudut_06",
    }[mode];
    if (model) {
      // Ganti hanya varian warna model. Seluruh varian memakai geometri,
      // skala, orientasi, dan koordinat jangkar yang sama.
      disableKubusAutoRotate(model);
      model.setAttribute("camera-controls", "");
      const desiredModelPath = modelPaths[mode] || modelPaths.face;
      if (model.getAttribute("src") !== desiredModelPath) {
        model.setAttribute("src", desiredModelPath);
      }
    }
    setSelection(firstExample);
  }
  function distanceToSegment(p, a, b) {
    const ab = b.map((v, i) => v - a[i]);
    const ap = p.map((v, i) => v - a[i]);
    const denom = ab.reduce((s, v) => s + v * v, 0);
    const t = Math.max(
      0,
      Math.min(1, ap.reduce((s, v, i) => s + v * ab[i], 0) / denom),
    );
    const q = a.map((v, i) => v + t * ab[i]);
    return Math.hypot(...p.map((v, i) => v - q[i]));
  }
  function dot3(a, b) {
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  }

  function subtract3(a, b) {
    return a.map((value, index) => value - b[index]);
  }

  function length3(vector) {
    return Math.hypot(...vector);
  }

  async function chooseByHit(position, normal) {
    const p = vectorToArray(position);
    const n = vectorToArray(normal);
    if (p.length !== 3 || p.some((v) => !Number.isFinite(v))) return false;

    const requestedMode = activeMode;
    const anchors = await getAnnotationAnchors(requestedMode);
    if (!anchors || requestedMode !== activeMode) return false;

    let name = null;
    if (requestedMode === "face") {
      // Pilih bidang berdasarkan jarak titik sentuh ke bidang jangkar,
      // bukan dengan mengasumsikan ukuran kubus selalu tepat +/-1.
      let bestDistance = Infinity;
      for (const [candidate, anchor] of anchors) {
        if (!candidate.startsWith("Sisi_")) continue;
        const distance = Math.abs(
          dot3(subtract3(p, anchor.position), anchor.normal),
        );
        if (distance < bestDistance) {
          bestDistance = distance;
          name = candidate;
        }
      }
    } else if (requestedMode === "vertex") {
      let bestDistance = Infinity;
      for (const [candidate, anchor] of anchors) {
        if (!candidate.startsWith("Titik_Sudut_")) continue;
        const distance = length3(subtract3(p, anchor.position));
        if (distance < bestDistance) {
          bestDistance = distance;
          name = candidate;
        }
      }
      const vertexPositions = [...anchors.entries()]
        .filter(([key]) => key.startsWith("Titik_Sudut_"))
        .map(([, anchor]) => anchor.position);
      const edgeScale =
        vertexPositions.length > 1
          ? Math.min(
              ...vertexPositions.flatMap((a, i) =>
                vertexPositions
                  .slice(i + 1)
                  .map((b) => length3(subtract3(a, b))),
              ),
            )
          : 1;
      if (bestDistance > edgeScale * 0.22) return false;
    } else {
      const vertices = [...anchors.entries()]
        .filter(([key]) => key.startsWith("Titik_Sudut_"))
        .map(([key, anchor]) => ({ key, position: anchor.position }));
      if (vertices.length !== 8) return false;

      // Dua vertex membentuk rusuk jika jaraknya sama dengan panjang rusuk
      // terpendek pada delapan vertex model yang sebenarnya.
      const pairDistances = [];
      for (let i = 0; i < vertices.length; i++) {
        for (let j = i + 1; j < vertices.length; j++) {
          pairDistances.push(
            length3(subtract3(vertices[i].position, vertices[j].position)),
          );
        }
      }
      const edgeLength = Math.min(...pairDistances);
      let bestDistance = Infinity;

      for (let i = 0; i < vertices.length; i++) {
        for (let j = i + 1; j < vertices.length; j++) {
          const a = vertices[i].position;
          const b = vertices[j].position;
          const segmentLength = length3(subtract3(a, b));
          if (Math.abs(segmentLength - edgeLength) > edgeLength * 0.08)
            continue;

          const distance = distanceToSegment(p, a, b);
          if (distance < bestDistance) {
            bestDistance = distance;
            const midpoint = a.map((value, index) => (value + b[index]) / 2);
            let nearestEdge = Infinity;
            for (const [candidate, anchor] of anchors) {
              if (!candidate.startsWith("Rusuk_")) continue;
              const midpointDistance = length3(
                subtract3(midpoint, anchor.position),
              );
              if (midpointDistance < nearestEdge) {
                nearestEdge = midpointDistance;
                name = candidate;
              }
            }
          }
        }
      }
      if (bestDistance > edgeLength * 0.18) return false;
    }

    if (!name || requestedMode !== activeMode) return false;
    setSelection(name, p, n);
    return true;
  }

  document
    .querySelectorAll('[data-materi-topic="Kubus"]')
    .forEach((button) => button.addEventListener("click", openKubus));
  document.querySelectorAll('[data-material="Kubus"]').forEach((button) =>
    button.addEventListener("click", () => {
      openKubus();
      toast("Selamat datang di petualangan belajar Kubus!");
    }),
  );
  // Tombol kembali ke halaman Materi, mengikuti navigasi pada materi Bola.
  // Buat otomatis jika markup Kubus belum memilikinya.
  let backButton = document.getElementById("kubusBack");
  if (!backButton) {
    backButton = document.createElement("button");
    backButton.type = "button";
    backButton.id = "kubusBack";
    backButton.className = "kubus-back-button";
    backButton.textContent = "‹ Kembali ke Materi";
    const bottomNavigation = view.querySelector(".kubus-bottom-navigation");
    if (bottomNavigation) {
      bottomNavigation.appendChild(backButton);
    } else if (observeView) {
      observeView.insertAdjacentElement("afterend", backButton);
    }
  }
  backButton?.addEventListener("click", backToMateri);
  document.getElementById("kubusContinue")?.addEventListener("click", () => {
    const current =
      buildView && !buildView.hidden
        ? "build"
        : formulaView && !formulaView.hidden
          ? "formula"
          : shapeView && !shapeView.hidden
            ? "shape"
            : "observe";
    showStage(
      current === "observe"
        ? "shape"
        : current === "shape"
          ? "build"
          : current === "build"
            ? "formula"
            : "observe",
    );
  });
  document.getElementById("kubusWatchVideo")?.addEventListener("click", () => {
    const link = document.querySelector('[data-page="Video"]');
    if (link) link.click();
    else toast("Halaman video pengantar belum tersedia.");
  });
  stepButtons.forEach((button) =>
    button.addEventListener("click", () => {
      const stage = button.dataset.kubusStep;
      if (
        stage === "observe" ||
        stage === "shape" ||
        stage === "build" ||
        stage === "formula"
      ) {
        showStage(stage);
      }
    }),
  );
  view
    .querySelectorAll("[data-kubus-part]")
    .forEach((button) =>
      button.addEventListener("click", () =>
        chooseMode(button.dataset.kubusPart),
      ),
    );
  view.querySelectorAll("[data-kubus-zoom]").forEach((button) =>
    button.addEventListener("click", () => {
      if (!model) return;
      const action = button.dataset.kubusZoom;
      if (action === "reset") {
        zoom = 3.4;
        model.setAttribute("camera-orbit", "35deg 72deg 3.4m");
        return;
      }
      zoom = Math.max(2.2, Math.min(6, zoom * (action === "in" ? 0.82 : 1.22)));
      model.setAttribute("camera-orbit", `35deg 72deg ${zoom.toFixed(2)}m`);
    }),
  );
  if (model) {
    model.addEventListener("load", () => {
      if (annotationHotspot && selectedName) {
        updateAnnotation(selectedName);
      }
    });

    let lastHandledClick = 0;
    async function selectAtClientPoint(clientX, clientY) {
      if (typeof model.positionAndNormalFromPoint !== "function") return false;
      const rect = model.getBoundingClientRect();
      // API model-viewer meminta koordinat piksel relatif terhadap elemen.
      const localX = clientX - rect.left;
      const localY = clientY - rect.top;
      const hit = model.positionAndNormalFromPoint(localX, localY);
      if (!hit || !hit.position) return false;
      return await chooseByHit(hit.position, hit.normal);
    }
    model.addEventListener("pointerdown", (event) => {
      pointerStart = {
        x: event.clientX,
        y: event.clientY,
        pointerId: event.pointerId,
      };
    });
    model.addEventListener("pointerup", async (event) => {
      if (!pointerStart || pointerStart.pointerId !== event.pointerId) return;
      const moved = Math.hypot(
        event.clientX - pointerStart.x,
        event.clientY - pointerStart.y,
      );
      pointerStart = null;
      // Geseran digunakan untuk memutar kamera; hanya tap/klik yang memilih bagian.
      if (moved > 8) return;
      if (await selectAtClientPoint(event.clientX, event.clientY))
        lastHandledClick = Date.now();
    });
    model.addEventListener("pointercancel", () => {
      pointerStart = null;
    });
    // Fallback untuk browser yang mengirim click tetapi tidak meneruskan pointerup
    // ke elemen model-viewer. Cegah pemilihan ganda setelah pointerup.
    model.addEventListener("click", async (event) => {
      if (Date.now() - lastHandledClick < 350) return;
      await selectAtClientPoint(event.clientX, event.clientY);
    });
    model.addEventListener("load", () => {
      disableKubusAutoRotate(model);
      model.setAttribute("camera-controls", "");
      // Pasang ulang koordinat penanda pada model yang baru selesai dimuat.
      if (selectedName) updateAnnotation(selectedName);
    });
  }
  // Interaksi Bongkar & Bentuk: seluruh model ini dibuat khusus untuk halaman Materi.
  const buildStage = document.getElementById("kubusBuildStage");
  const buildScene = document.getElementById("kubusBuildScene");
  const buildObject = document.getElementById("kubusBuildObject");
  const buildCaption = document.getElementById("kubusBuildCaption");
  const buildCopy = {
    whole: {
      kicker: "BENTUK AWAL",
      title: "Kubus Utuh",
      text: "Kubus tersusun dari enam sisi berbentuk persegi yang saling bertemu pada rusuknya.",
      fact: "6 sisi • 12 rusuk • 8 titik sudut",
      caption: "Kubus utuh — enam sisi membentuk bangun ruang.",
    },
    explode: {
      kicker: "PROSES PEMBONGKARAN",
      title: "Enam Sisi Terpisah",
      text: "Setiap sisi bergerak menjauh dari posisi semula. Perhatikan bahwa keenam sisi tetap berbentuk persegi dan ukurannya sama.",
      fact: "6 sisi persegi yang kongruen",
      caption: "Sisi-sisi kubus terbuka dan bergerak menjauh.",
    },
    net: {
      kicker: "BENTUK JARING-JARING",
      title: "Jaring-jaring Kubus",
      text: "Jika dibuka dengan tepat, keenam sisi dapat tersusun menjadi satu pola datar yang disebut jaring-jaring kubus.",
      fact: "6 persegi tersusun pada bidang datar",
      caption: "Jaring-jaring — enam persegi tersusun pada bidang datar.",
    },
    rebuild: {
      kicker: "MENYUSUN KEMBALI",
      title: "Kubus Terbentuk Kembali",
      text: "Keenam sisi kembali ke posisi semula dan membentuk kubus. Setiap sisi bertemu pada rusuk dan titik sudut.",
      fact: "6 sisi • 12 rusuk • 8 titik sudut",
      caption: "Berhasil! Keenam sisi kembali membentuk kubus.",
    },
  };
  function setBuildState(state) {
    if (!buildStage || !buildObject || !buildCopy[state]) return;
    buildStage.dataset.buildState = state === "rebuild" ? "whole" : state;
    buildStage.dataset.buildAction = state;
    buildStage.querySelectorAll("[data-build-action]").forEach((button) => {
      const active = button.dataset.buildAction === state;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    const info = buildCopy[state];
    const kicker = document.getElementById("kubusBuildKicker");
    const title = document.getElementById("kubusBuildTitle");
    const text = document.getElementById("kubusBuildText");
    const fact = document.getElementById("kubusBuildFact");
    if (kicker) kicker.textContent = info.kicker;
    if (title) title.textContent = info.title;
    if (text) text.textContent = info.text;
    if (fact) fact.textContent = info.fact;
    if (buildCaption) buildCaption.textContent = info.caption;
    buildObject
      .querySelectorAll("[data-build-face]")
      .forEach((face) => face.classList.remove("is-picked"));
  }
  buildView
    ?.querySelectorAll("[data-build-action]")
    .forEach((button) =>
      button.addEventListener("click", () =>
        setBuildState(button.dataset.buildAction),
      ),
    );
  buildView?.querySelectorAll("[data-build-face]").forEach((face) =>
    face.addEventListener("click", () => {
      buildObject
        ?.querySelectorAll("[data-build-face]")
        .forEach((item) => item.classList.toggle("is-picked", item === face));
      const side = face.dataset.buildFace;
      if (buildCaption)
        buildCaption.textContent = `Sisi ${side} dipilih — setiap sisi kubus berbentuk persegi.`;
      const title = document.getElementById("kubusBuildTitle");
      const text = document.getElementById("kubusBuildText");
      const kicker = document.getElementById("kubusBuildKicker");
      if (title) title.textContent = `Sisi ${side}`;
      if (text)
        text.textContent =
          "Sisi kubus berbentuk persegi. Keenam sisinya memiliki bentuk dan ukuran yang sama.";
      if (kicker) kicker.textContent = "BAGIAN KUBUS DIPILIH";
    }),
  );
  if (buildScene && buildObject) {
    let dragging = false,
      startX = 0,
      startY = 0,
      rotateX = -23,
      rotateY = -34;
    buildScene.addEventListener("pointerdown", (event) => {
      if (event.target.closest("button")) return;
      dragging = true;
      startX = event.clientX;
      startY = event.clientY;
      buildScene.classList.add("is-dragging");
      buildScene.setPointerCapture?.(event.pointerId);
    });
    buildScene.addEventListener("pointermove", (event) => {
      if (!dragging) return;
      rotateY += (event.clientX - startX) * 0.55;
      rotateX -= (event.clientY - startY) * 0.45;
      startX = event.clientX;
      startY = event.clientY;
      buildObject.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    });
    const stopBuildDrag = () => {
      dragging = false;
      buildScene.classList.remove("is-dragging");
    };
    buildScene.addEventListener("pointerup", stopBuildDrag);
    buildScene.addEventListener("pointercancel", stopBuildDrag);
  }

  // Interaksi Pahami Rumus: volume, luas permukaan, dan panjang kerangka.
  const sideRange = document.getElementById("kubusSideRange");
  const sideInput = document.getElementById("kubusSideInput");
  const formulaButtons = [...view.querySelectorAll("[data-formula-mode]")];
  let formulaMode = "volume";

  const formulaModel = document.getElementById("kubusFormulaModel");
  const measurementHotspots = formulaModel
    ? [...formulaModel.querySelectorAll("[data-kubus-measurement]")]
    : [];

  function updateFormula(rawValue) {
    const side = Math.min(20, Math.max(1, Number(rawValue) || 1));
    if (sideRange) sideRange.value = String(side);
    if (sideInput) sideInput.value = String(side);
    // Ukuran visual GLB dibuat tetap untuk seluruh rentang slider 1–20 cm.
    // Nilai slider hanya mengubah label dan perhitungan, bukan skala model/kamera.
    // Dengan begitu kubus tetap berada di tengah dan tidak membesar hingga terpotong.
    if (formulaModel) {
      formulaModel.setAttribute("scale", "1 1 1");
      formulaModel.removeAttribute("auto-rotate");
      formulaModel.removeAttribute("auto-rotate-delay");
      formulaModel.removeAttribute("rotation-per-second");
      formulaModel.setAttribute("camera-controls", "");
      requestAnimationFrame(drawKubusEdges);
    }
    measurementHotspots.forEach((hotspot) => {
      hotspot.textContent = `${side} cm`;
      hotspot.setAttribute(
        "aria-label",
        `Panjang sisi ${hotspot.dataset.kubusMeasurement} ${side} cm`,
      );
    });

    const square = side * side;
    const volume = square * side;
    const area = 6 * square;
    const frame = 12 * side;
    const isVolume = formulaMode === "volume";
    const isArea = formulaMode === "area";
    const result = isVolume ? volume : isArea ? area : frame;
    const unit = isVolume ? "cm³" : isArea ? "cm²" : "cm";

    const kicker = document.getElementById("kubusFormulaKicker");
    const equation = document.getElementById("kubusFormulaEquation");
    const explanation = document.getElementById("kubusFormulaExplanation");
    const calculation = document.getElementById("kubusFormulaCalculation");
    const answerLabel = document.getElementById("kubusFormulaAnswerLabel");
    const answer = document.getElementById("kubusFormulaAnswer");
    const exampleSide = document.getElementById("kubusExampleSide");
    const exampleText = document.getElementById("kubusExampleText");

    if (kicker)
      kicker.textContent = isVolume
        ? "RUMUS VOLUME"
        : isArea
          ? "RUMUS LUAS PERMUKAAN"
          : "RUMUS PANJANG KERANGKA";
    if (equation)
      equation.textContent = isVolume
        ? "V = s × s × s = s³"
        : isArea
          ? "L = 6 × s × s = 6s²"
          : "K = 12 × s";
    if (explanation)
      explanation.textContent = isVolume
        ? "Volume menunjukkan banyaknya ruang di dalam kubus. Kalikan panjang sisi sebanyak tiga kali."
        : isArea
          ? "Kubus memiliki 6 sisi berbentuk persegi yang sama luas. Hitung luas satu sisi, lalu kalikan 6."
          : "Kerangka kubus tersusun dari 12 rusuk yang sama panjang. Kalikan panjang satu rusuk dengan 12.";
    if (calculation)
      calculation.textContent = isVolume
        ? `V = ${side} × ${side} × ${side} = ${volume.toLocaleString("id-ID")} cm³`
        : isArea
          ? `L = 6 × (${side} × ${side}) = ${area.toLocaleString("id-ID")} cm²`
          : `K = 12 × ${side} = ${frame.toLocaleString("id-ID")} cm`;
    if (answerLabel)
      answerLabel.textContent = isVolume
        ? "Volume kubus"
        : isArea
          ? "Luas permukaan kubus"
          : "Panjang kerangka kubus";
    if (answer)
      answer.textContent = `${result.toLocaleString("id-ID")} ${unit}`;
    if (exampleSide) exampleSide.textContent = `${side} cm`;
    if (exampleText)
      exampleText.textContent = isVolume
        ? `Jika panjang setiap rusuk kotak ${side} cm, volume atau ruang di dalamnya adalah ${volume.toLocaleString("id-ID")} cm³.`
        : isArea
          ? `Satu sisi kotak memiliki luas ${side} × ${side} = ${square.toLocaleString("id-ID")} cm². Karena ada 6 sisi, luas seluruh permukaannya ${area.toLocaleString("id-ID")} cm².`
          : `Kotak memiliki 12 rusuk yang sama panjang. Total panjang seluruh rusuknya adalah 12 × ${side} = ${frame.toLocaleString("id-ID")} cm.`;
  }

  formulaModel?.addEventListener("load", () => {
    formulaModel.removeAttribute("auto-rotate");
    formulaModel.removeAttribute("auto-rotate-delay");
    formulaModel.removeAttribute("rotation-per-second");
    formulaModel.setAttribute("camera-controls", "");
    requestAnimationFrame(drawKubusEdges);
  });

  // Proyeksikan 12 rusuk dari delapan titik sudut model ke SVG overlay.
  // Hotspot visibility dari model-viewer menyembunyikan rusuk yang tertutup.
  const edgeSvg = document.getElementById("kubusFormulaEdgeLines");
  const edgeDefinitions = [
    ["vmmm", "vpmm", "edge-01", "front"],
    ["vmmp", "vpmp", "edge-02", "front"],
    ["vmpm", "vppm", "edge-03", "front"],
    ["vmpp", "vppp", "edge-04", "front"],
    ["vmmm", "vmpm", "edge-05", "side"],
    ["vmmp", "vmpp", "edge-06", "side"],
    ["vpmm", "vppm", "edge-07", "side"],
    ["vpmp", "vppp", "edge-08", "side"],
    ["vmmm", "vmmp", "edge-09", "vertical"],
    ["vmpm", "vmpp", "edge-10", "vertical"],
    ["vpmm", "vpmp", "edge-11", "vertical"],
    ["vppm", "vppp", "edge-12", "vertical"],
  ];
  function drawKubusEdges() {
    if (!formulaModel || !edgeSvg || !formulaModel.queryHotspot) return;
    const stage = document.getElementById("kubusDimensionStage");
    if (!stage) return;
    const stageRect = stage.getBoundingClientRect();
    const modelRect = formulaModel.getBoundingClientRect();
    if (!stageRect.width || !stageRect.height) return;
    edgeSvg.setAttribute(
      "viewBox",
      `0 0 ${stageRect.width} ${stageRect.height}`,
    );
    edgeSvg.setAttribute("width", String(stageRect.width));
    edgeSvg.setAttribute("height", String(stageRect.height));
    const ns = "http://www.w3.org/2000/svg";
    const lines = [];
    edgeDefinitions.forEach(([from, to, edgeName, axisColor], index) => {
      const visibility = formulaModel.querySelector(
        `[slot="hotspot-${edgeName}"]`,
      );
      if (!visibility || !visibility.hasAttribute("data-visible")) return;
      const a = formulaModel.queryHotspot(`hotspot-vertex-${from}`);
      const b = formulaModel.queryHotspot(`hotspot-vertex-${to}`);
      if (!a?.canvasPosition || !b?.canvasPosition) return;
      const x1 = a.canvasPosition.x + modelRect.left - stageRect.left;
      const y1 = a.canvasPosition.y + modelRect.top - stageRect.top;
      const x2 = b.canvasPosition.x + modelRect.left - stageRect.left;
      const y2 = b.canvasPosition.y + modelRect.top - stageRect.top;
      const line = document.createElementNS(ns, "line");
      line.setAttribute("x1", String(x1));
      line.setAttribute("y1", String(y1));
      line.setAttribute("x2", String(x2));
      line.setAttribute("y2", String(y2));
      line.setAttribute("class", `axis-${axisColor}`);
      lines.push(line);
    });
    edgeSvg.replaceChildren(...lines);
  }
  // Transparansi lembut khusus model Laboratorium Rumus Kubus.
  // Warna asli tiap sisi dipertahankan; hanya nilai alpha yang diturunkan
  // agar bidang belakang sedikit terlihat tanpa mengurangi ketegasan bentuk.
  function applyKubusFormulaTransparency() {
    const materials = formulaModel?.model?.materials;
    if (!materials || !materials.length) return;

    materials.forEach((material) => {
      const pbr = material?.pbrMetallicRoughness;
      if (!pbr || typeof pbr.setBaseColorFactor !== "function") return;

      const baseColor = pbr.baseColorFactor;
      if (!baseColor || baseColor.length < 3) return;

      pbr.setBaseColorFactor([baseColor[0], baseColor[1], baseColor[2], 0.74]);

      if (typeof material.setAlphaMode === "function") {
        material.setAlphaMode("BLEND");
      }
    });
  }

  formulaModel?.addEventListener("load", applyKubusFormulaTransparency);
  if (formulaModel?.loaded) applyKubusFormulaTransparency();

  formulaModel?.addEventListener("camera-change", drawKubusEdges);
  formulaModel?.addEventListener("load", drawKubusEdges);
  window.addEventListener("resize", drawKubusEdges);
  if (window.ResizeObserver && formulaModel) {
    const edgeResizeObserver = new ResizeObserver(drawKubusEdges);
    edgeResizeObserver.observe(formulaModel);
  }
  sideRange?.addEventListener("input", () => updateFormula(sideRange.value));
  sideInput?.addEventListener("input", () => updateFormula(sideInput.value));
  formulaButtons.forEach((button) =>
    button.addEventListener("click", () => {
      formulaMode = button.dataset.formulaMode;
      formulaButtons.forEach((item) => {
        const active = item === button;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-pressed", String(active));
      });
      updateFormula(sideInput?.value || 4);
    }),
  );
  updateFormula(4);

  setBuildState("whole");
  chooseMode("face");

  window.openKubusMaterial = openKubus;
})();
