/* KONFIGURASI LIMA PULAU LAIN — file ini terpisah dari Kubus dan Balok. */
window.BR_GAMES_SHAPES = window.BR_GAMES_SHAPES || {};
Object.assign(window.BR_GAMES_SHAPES, {
  prisma: {
    name: "Prisma", icon: "prisma.png",
    model: "assets/models/materi/prisma/01_prisma_utuh_pastel.glb",
    netModel: "assets/models/materi/prisma/05_jaring_jaring_prisma_pastel.glb",
    parts: ["Alas", "Tutup", "Sisi tegak 1", "Sisi tegak 2", "Sisi tegak 3"]
  },
  limas: {
    name: "Limas", icon: "limas.png",
    model: "assets/models/materi/limas/01_limas_segiempat_utuh_pastel.glb",
    netModel: "assets/models/materi/limas/05_jaring_jaring_limas_segiempat_pastel.glb",
    parts: ["Alas persegi", "Segitiga 1", "Segitiga 2", "Segitiga 3", "Segitiga 4"]
  },
  tabung: {
    name: "Tabung", icon: "tabung.png",
    model: "assets/models/materi/tabung/tabung_materi_lavender.glb",
    netModel: "assets/models/materi/tabung/tabung_net_lengkap.glb",
    parts: ["Alas", "Selimut", "Tutup"]
  },
  kerucut: {
    name: "Kerucut", icon: "kerucut.png",
    model: "assets/models/materi/kerucut/01_kerucut_utuh_pastel.glb",
    netModel: "assets/models/materi/kerucut/07_jaring_jaring_kerucut_3d.glb",
    parts: ["Alas lingkaran", "Selimut"]
  },
  bola: {
    name: "Bola", icon: "bola.png",
    model: "assets/models/materi/bola/bola_materi.glb",
    netModel: null,
    parts: ["Pusat", "Jari-jari", "Diameter", "Permukaan lengkung"]
  }
});
