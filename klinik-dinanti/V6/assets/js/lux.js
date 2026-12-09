/* Dinanti Lux — small shared behaviours for V4/V5 (no libraries) */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* Halo rings + dot texture on inner-page heroes and any [data-orn] block */
  function ornaments() {
    $$(".page-hero, [data-orn]").forEach((el) => {
      if (el.dataset.ornDone) return;
      el.dataset.ornDone = "1";
      el.classList.add("has-orn");
      const kind = el.dataset.orn || "full";
      const add = (html) => el.insertAdjacentHTML("afterbegin", html);
      add('<div class="dots-tex" aria-hidden="true"></div>');
      add('<img class="orn orn-tr" src="assets/img/ornament/halo-gold.svg" alt="" aria-hidden="true">');
      if (kind !== "light") add('<img class="orn orn-tl" src="assets/img/ornament/halo-gold.svg" alt="" aria-hidden="true">');
    });
  }

  /* Question / answer flip cards */
  function flips() {
    document.addEventListener("click", (e) => {
      const card = e.target.closest("[data-flip]");
      if (!card) return;
      card.classList.toggle("flipped");
      const btn = $(".flip-btn", card);
      if (btn) btn.setAttribute("aria-pressed", card.classList.contains("flipped"));
    });
    document.addEventListener("keydown", (e) => {
      const card = e.target.closest && e.target.closest("[data-flip]");
      if (card && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); card.click(); }
    });
  }

  /* Prev / next buttons for scroll-snap carousels: <div data-carousel="id"> + <button data-car-prev="id"> */
  function carousels() {
    document.addEventListener("click", (e) => {
      const b = e.target.closest("[data-car-prev], [data-car-next]");
      if (!b) return;
      const id = b.dataset.carPrev || b.dataset.carNext;
      const track = $(`[data-carousel="${id}"]`);
      if (!track) return;
      const card = track.firstElementChild;
      const step = card ? card.getBoundingClientRect().width + 18 : track.clientWidth * 0.8;
      track.scrollBy({ left: b.dataset.carPrev ? -step : step, behavior: "smooth" });
    });
    // progress dots
    $$("[data-carousel]").forEach((track) => {
      const dots = $(`[data-car-dots="${track.dataset.carousel}"]`);
      if (!dots) return;
      const n = track.children.length;
      dots.innerHTML = Array.from({ length: n }, (_, i) => `<span class="${i ? "" : "on"}"></span>`).join("");
      let raf = 0;
      track.addEventListener("scroll", () => {
        if (raf) return;
        raf = requestAnimationFrame(() => {
          raf = 0;
          const max = track.scrollWidth - track.clientWidth;
          const i = max > 0 ? Math.round((track.scrollLeft / max) * (n - 1)) : 0;
          Array.from(dots.children).forEach((d, k) => d.classList.toggle("on", k === i));
        });
      }, { passive: true });
    });
  }

  /* Promo countdown: <div data-countdown="2026-12-31T23:59:59+07:00"> with [data-cd=d|h|m|s] */
  function countdown() {
    $$("[data-countdown]").forEach((el) => {
      const end = new Date(el.dataset.countdown).getTime();
      const set = (k, v) => { const n = $(`[data-cd="${k}"]`, el); if (n) n.textContent = String(v).padStart(2, "0"); };
      const tick = () => {
        let s = Math.max(0, Math.floor((end - Date.now()) / 1000));
        set("d", Math.floor(s / 86400)); s %= 86400;
        set("h", Math.floor(s / 3600)); s %= 3600;
        set("m", Math.floor(s / 60)); set("s", s % 60);
      };
      tick(); setInterval(tick, 1000);
    });
  }

  document.addEventListener("DOMContentLoaded", () => { ornaments(); flips(); carousels(); countdown(); });
})();
