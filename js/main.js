/* ---------- Mobile menu ---------- */
const toggle = document.getElementById("navToggle");
const linksWrap = document.querySelector(".site-nav");

if (toggle && linksWrap) {
  toggle.addEventListener("click", () => {
    toggle.classList.toggle("open");
    linksWrap.classList.toggle("open");
  });

  document.querySelectorAll(".nav-link").forEach((l) =>
    l.addEventListener("click", () => {
      toggle.classList.remove("open");
      linksWrap.classList.remove("open");
    })
  );
}
