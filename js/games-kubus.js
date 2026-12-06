/* Games material module: Kubus */
(function (global) {
  "use strict";
  global.BR_GAMES_SHAPES = global.BR_GAMES_SHAPES || {};
  global.BR_GAMES_SHAPES["kubus"] = {
    "name": "Kubus",
    "icon": "kubus.png",
    "model": "assets/assets/models/materi/kubus/kubus_materi_lavender.glb",
    "netModel": "assets/assets/models/latihansoal/jaring-kubus.glb",
    "architectModel": "assets/assets/models/games/kubus-kotak-hadiah.glb",
    "representativeName": "Kotak hadiah",
    "parts": [
        "Depan",
        "Belakang",
        "Kanan",
        "Kiri",
        "Atas",
        "Bawah"
    ],
    "spatialIntro": "Putar kotak hadiah dan temukan enam sisi yang membentuk kubus.",
    "constructorIntro": "Rakit enam bidang persegi hingga membentuk kotak hadiah berbentuk kubus.",
    "netIntro": "Amati jaring-jaring kubus, lalu lipat keenam bidang menjadi kotak hadiah.",
    "architectIntro": "Atur ukuran dan warna kotak hadiah. Pastikan seluruh rusuk memiliki panjang yang sama."
};
})(window);
