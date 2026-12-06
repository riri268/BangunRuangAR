/* Games material module: Tabung */
(function (global) {
  "use strict";
  global.BR_GAMES_SHAPES = global.BR_GAMES_SHAPES || {};
  global.BR_GAMES_SHAPES["tabung"] = {
    "name": "Tabung",
    "icon": "tabung.png",
    "model": "assets/assets/models/materi/tabung/tabung_materi_lavender.glb",
    "netModel": "assets/assets/models/materi/tabung/tabung_net_lengkap.glb",
    "architectModel": "assets/assets/models/games/tabung-kaleng-minuman.glb",
    "representativeName": "Kaleng minuman",
    "parts": [
        "Alas lingkaran",
        "Selimut",
        "Tutup lingkaran"
    ],
    "spatialIntro": "Amati dua lingkaran pada ujung kaleng dan satu permukaan lengkung sebagai selimut tabung.",
    "constructorIntro": "Susun alas lingkaran, selimut, dan tutup untuk membentuk tabung.",
    "netIntro": "Amati bagaimana selimut tabung menjadi persegi panjang dan kedua lingkaran menjadi alas serta tutup.",
    "architectIntro": "Atur skala kaleng minuman dan amati pengaruh tinggi serta jari-jari tabung."
};
})(window);
