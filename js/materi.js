/* Interaksi khusus halaman Materi Bangun Ruang */
(() => {
  const searchInput = document.getElementById("searchInput");
  const cards = [...document.querySelectorAll("[data-materi-topic]")];
  const emptyState = document.getElementById("materiEmpty");

  function filterMateri() {
    if (!searchInput || !document.body.classList.contains("page-materi"))
      return;

    const query = searchInput.value.trim().toLocaleLowerCase("id");
    let shown = 0;

    cards.forEach((card) => {
      const name = card.dataset.materiTopic.toLocaleLowerCase("id");
      const visible = name.includes(query);
      card.hidden = !visible;
      if (visible) shown += 1;
    });

    if (emptyState) emptyState.hidden = shown !== 0;
  }

  searchInput?.addEventListener("input", filterMateri);

  cards.forEach((card) => {
    card.addEventListener("click", () => {
      const topic = card.dataset.materiTopic;

      // Kerucut dibuka melalui halaman belajar interaktif khusus.
      // Fungsi tersedia setelah js/materi-kerucut.js dimuat.
      if (topic === "Kerucut") {
        if (typeof window.openKerucutMaterial === "function") {
          window.openKerucutMaterial();
        } else if (typeof window.showToast === "function") {
          window.showToast("Halaman Kerucut belum siap. Muat ulang halaman, ya!");
        }
        return;
      }

      if (topic === "Prisma") {
        if (typeof window.openPrismaMaterial === "function") {
          window.openPrismaMaterial();
        } else if (typeof window.showToast === "function") {
          window.showToast("Halaman Prisma belum siap. Muat ulang halaman, ya!");
        }
        return;
      }

      if (topic === "Tabung") {
        if (typeof window.openTabungMaterial === "function") {
          window.openTabungMaterial();
        } else if (typeof window.showToast === "function") {
          window.showToast("Halaman Tabung belum siap. Muat ulang halaman, ya!");
        }
        return;
      }

      if (topic === "Bola") {
        if (typeof window.openBolaMaterial === "function") {
          window.openBolaMaterial();
        } else if (typeof window.showToast === "function") {
          window.showToast("Halaman Bola belum siap. Muat ulang halaman, ya!");
        }
        return;
      }

      if (typeof window.showToast === "function") {
        window.showToast(`Materi ${topic} dipilih. Selamat belajar!`);
      }
    });
  });

  document.querySelectorAll('[data-page="Materi"]').forEach((control) => {
    control.addEventListener("click", () => {
      window.setTimeout(filterMateri, 0);
    });
  });
})();
