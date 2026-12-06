/* Games material module: Kerucut
   Mode 01-03 memakai model pembelajaran dari assets/models/materi/kerucut/.
   Mode 04 memakai benda kontekstual dari assets/models/games/.
*/
(function (global) {
  "use strict";
  global.BR_GAMES_SHAPES = global.BR_GAMES_SHAPES || {};

  const materi = "assets/models/materi/kerucut/";
  const games = "assets/models/games/";

  global.BR_GAMES_SHAPES["kerucut"] = {
    name: "Kerucut",
    icon: "kerucut.png",

    // Model dasar pembelajaran (Mode 01).
    model: materi + "01_kerucut_utuh_pastel.glb",
    spatialModels: {
      "Alas lingkaran": materi + "01_kerucut_utuh_pastel.glb",
      "Selimut lengkung": materi + "02_kerucut_sisi_pastel.glb",
      "Rusuk lengkung": materi + "03_kerucut_rusuk_pastel.glb",
      "Titik puncak": materi + "04_kerucut_titik_puncak_pastel.glb",
    },

    // Mode 02: komponen kerucut dalam keadaan terurai.
    constructorModel: materi + "06_kerucut_terurai_3d.glb",
    explodedModel: materi + "06_kerucut_terurai_3d.glb",

    // Mode 03: jaring-jaring datar, susunan 3D, dan bentuk utuh.
    netFlatModel: materi + "05_jaring_jaring_kerucut_pastel.glb",
    netModel: materi + "07_jaring_jaring_kerucut_3d.glb",

    // Mode 04: contoh kerucut dalam kehidupan sehari-hari.
    architectModel: games + "kerucut-kerucut-lalu-lintas.glb",
    representativeName: "Kerucut lalu lintas",

    parts: [
      "Alas lingkaran",
      "Selimut lengkung",
      "Rusuk lengkung",
      "Titik puncak",
    ],
    spatialIntro:
      "Pilih alas lingkaran, selimut lengkung, rusuk lengkung, dan titik puncak pada model 3D.",
    constructorIntro:
      "Kenali alas lingkaran dan selimut berbentuk juring sebagai dua komponen pembentuk Kerucut.",
    netIntro:
      "Amati jaring-jaring datar, komponen terurai, dan bentuk Kerucut utuh.",
    architectIntro:
      "Atur skala kerucut lalu lintas dan pilih warna rancanganmu.",
  };
})(window);
