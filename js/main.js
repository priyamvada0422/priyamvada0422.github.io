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

/* ---------- Reveal on scroll ---------- */
const reveals = document.querySelectorAll(".fade-in");
if (reveals.length) {
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    reveals.forEach((el, i) => {
      el.style.transitionDelay = `${Math.min(i % 8, 7) * 60}ms`;
      io.observe(el);
    });
  } else {
    reveals.forEach((el) => el.classList.add("in-view"));
  }
}

/* ---------- Project links filter ---------- */
const plFilter = document.getElementById("plFilter");
const plBoard = document.getElementById("plBoard");
const plEmpty = document.getElementById("plEmpty");

if (plFilter && plBoard) {
  const cards = Array.from(plBoard.querySelectorAll(".pl-card"));

  plFilter.addEventListener("click", (e) => {
    const btn = e.target.closest(".pl-chip");
    if (!btn) return;

    const filter = btn.dataset.filter;

    plFilter.querySelectorAll(".pl-chip").forEach((c) => {
      const active = c === btn;
      c.classList.toggle("is-active", active);
      c.setAttribute("aria-selected", active ? "true" : "false");
    });

    let visible = 0;
    cards.forEach((card) => {
      const show = filter === "all" || card.dataset.cat === filter;
      card.classList.toggle("is-hidden", !show);
      if (show) visible++;
    });

    if (plEmpty) plEmpty.hidden = visible !== 0;
  });
}
