(() => {
  "use strict";
  const modal = document.getElementById("stageNotice");
  const close = document.getElementById("closeNotice");
  if (close && modal) close.addEventListener("click", () => {
    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
  });
})();
