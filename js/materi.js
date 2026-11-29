/* Interaksi khusus halaman Materi Bangun Ruang.
   Kartu Prisma dan Limas membuka modul belajar interaktif masing-masing. */
(() => {
  const searchInput = document.getElementById("searchInput");
  const cards = [...document.querySelectorAll("[data-materi-topic]")];
  const emptyState = document.getElementById("materiEmpty");

  function filterMateri() {
    if (!searchInput || !document.body.classList.contains("page-materi")) return;
    const query = searchInput.value.trim().toLocaleLowerCase("id");
    let shown = 0;
    cards.forEach((card) => {
      const name = (card.dataset.materiTopic || "").toLocaleLowerCase("id");
      const visible = name.includes(query);
      card.hidden = !visible;
      if (visible) shown += 1;
    });
    if (emptyState) emptyState.hidden = shown !== 0;
  }

  searchInput?.addEventListener("input", filterMateri);

  cards.forEach((card) => {
    card.addEventListener("click", (event) => {
      const topic = card.dataset.materiTopic;
      const routes = {
        Prisma: {
          open: "openPrismaMaterial",
          message: "Halaman Prisma belum siap. Muat ulang halaman, ya!",
        },
        Limas: {
          open: "openLimasMaterial",
          message: "Halaman Limas belum siap. Muat ulang halaman, ya!",
        },
      };
      const route = routes[topic];
      if (!route) {
        if (typeof window.showToast === "function") {
          window.showToast(`Materi ${topic} dipilih. Selamat belajar!`);
        }
        return;
      }

      event.preventDefault();
      event.stopPropagation();
      const openMaterial = window[route.open];
      if (typeof openMaterial === "function") openMaterial();
      else if (typeof window.showToast === "function") window.showToast(route.message);
    });
  });

  document.querySelectorAll('[data-page="Materi"]').forEach((control) => {
    control.addEventListener("click", () => window.setTimeout(filterMateri, 0));
  });
})();
