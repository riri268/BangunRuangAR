/* Games material module: Balok */
(function (global) {
  "use strict";
  global.BR_GAMES_SHAPES = global.BR_GAMES_SHAPES || {};
  global.BR_GAMES_SHAPES["balok"] = {
    "name": "Balok",
    "icon": "balok.png",
    "model": "assets/assets/models/materi/balok/01_balok_utuh_pastel.glb",
    "sideModel": "assets/assets/models/materi/balok/02_balok_sisi_pastel.glb",
    "edgeModel": "assets/assets/models/materi/balok/03_balok_rusuk_pastel.glb",
    "vertexModel": "assets/assets/models/materi/balok/04_balok_titik_sudut_pastel.glb",
    "netModel": "assets/assets/models/materi/balok/05_jaring_jaring_balok_pastel.glb",
    "architectModel": "assets/assets/models/games/balok-kotak-sepatu.glb",
    "representativeName": "Kotak sepatu",
    "parts": [
        "Depan",
        "Belakang",
        "Kanan",
        "Kiri",
        "Atas",
        "Bawah"
    ],
    "spatialIntro": "Amati kotak sepatu untuk mengenali sisi, rusuk, dan titik sudut balok.",
    "constructorIntro": "Susun enam bidang persegi panjang dengan ukuran yang sesuai hingga membentuk balok.",
    "netIntro": "Amati susunan sisi pada jaring-jaring balok dan bandingkan dengan kotak sepatu utuh.",
    "architectIntro": "Atur skala kotak sepatu dan amati perbedaan panjang, lebar, serta tingginya."
};
})(window);
