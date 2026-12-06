/* Games material module: Bola
   Model konseptual dipakai pada Mode 1-3.
   Model benda sehari-hari hanya dipakai pada Mode 4.
*/
(function (global) {
  "use strict";
  global.BR_GAMES_SHAPES = global.BR_GAMES_SHAPES || {};
  const base = "assets/models/materi/bola/";
  global.BR_GAMES_SHAPES["bola"] = {
    name: "Bola",
    icon: "bola.png",

    // Model geometri utama untuk eksplorasi konsep.
    model: base + "bola_materi.glb",
    constructorModel: base + "bola_materi.glb",

    // Mode 1: model detail berganti sesuai unsur yang dipilih.
    spatialModels: {
      "Pusat": base + "bola_materi_pusat.glb",
      "Jari-jari": base + "bola_materi_jari_jari.glb",
      "Diameter": base + "bola_materi_diameter.glb",
      "Permukaan lengkung": base + "bola_materi_permukaan.glb"
    },

    // Mode 2: model detail ditampilkan saat unsur berhasil dicocokkan.
    constructorModels: {
      "Pusat": base + "bola_materi_pusat.glb",
      "Jari-jari": base + "bola_materi_jari_jari.glb",
      "Diameter": base + "bola_materi_diameter.glb",
      "Permukaan lengkung": base + "bola_materi_permukaan.glb"
    },

    // Mode 3: investigasi penampang dan belahan, bukan jaring-jaring datar.
    netModel: base + "bola_materi_penampang.glb",
    netSplitModel: base + "bola_materi_belah.glb",

    // Mode 4: benda nyata sebagai konteks penerapan.
    architectModel: "assets/models/games/bola-olahraga.glb",
    representativeName: "Bola olahraga",

    parts: ["Pusat", "Jari-jari", "Diameter", "Permukaan lengkung"],
    spatialIntro: "Pilih satu unsur untuk menampilkan model penjelasnya.",
    constructorIntro: "Amati satu model detail, lalu pilih nama unsur yang tepat.",
    netIntro: "Bandingkan bola utuh, penampang, dan dua belahan. Bola tidak memiliki jaring-jaring datar sederhana.",
    architectIntro: "Atur ukuran dan warna bola olahraga.",
    gameCopy: {
      spatial: "Pilih satu unsur untuk melihat model penjelasnya.",
      constructor: "Amati model detail, lalu pilih nama unsur yang tepat.",
      net: "Pilih dan bandingkan tiga tampilan bola.",
      architect: "Atur ukuran dan warna bola olahraga."
    }
  };
})(window);
