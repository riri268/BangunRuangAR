(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const toast = $("#balokToast");
  let toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2400);
  }

  // The 3D game module owns mode switching and keeps each mode's construction saved separately.
  $$('[data-mode]').forEach((tab) => {
    tab.addEventListener("click", () => {
      if (tab.getAttribute("aria-disabled") === "true") {
        showToast(tab.dataset.mode === "challenge"
          ? "Selesaikan Explore terlebih dahulu untuk membuka Challenge."
          : "Mode Create akan tersedia pada tahap pengembangan berikutnya.");
        return;
      }
      document.dispatchEvent(new CustomEvent("balok:mode-request", {
        detail: { mode: tab.dataset.mode }
      }));
    });
  });

  const targetToggle = $("#balokTargetToggle");
  const targetArt = $(".target-art");
  targetToggle?.addEventListener("click", () => {
    const hidden = targetArt?.classList.toggle("is-hidden") ?? false;
    targetToggle.textContent = hidden ? "👁 Tampilkan model" : "👁 Sembunyikan model";
    targetToggle.setAttribute("aria-pressed", String(!hidden));
  });

  const hintButton = $("#balokHintButton");
  const hintMessage = $("#balokHintMessage");
  hintButton?.addEventListener("click", () => {
    const isHidden = hintMessage?.toggleAttribute("hidden") ?? true;
    hintButton.setAttribute("aria-expanded", String(!isHidden));
  });

  // The 3D module owns the Explore completion, star award, and save workflow.
})();
