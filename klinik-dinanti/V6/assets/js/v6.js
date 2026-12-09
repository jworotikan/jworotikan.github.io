/* =========================================================
   Dinanti V6 — palet V4 + animasi V2
   1. Setiap kata "Dinanti" -> logo wordmark (tanpa simbol)
   2. Denah lantai interaktif
   3. Magnet halus pada tombol (desktop)
   4. Kalkulator HPL (halaman tools)
   ========================================================= */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const FINE = matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- 1. Wordmark ---------- */
  const SKIP = "script,style,textarea,input,select,option,title,noscript,svg,.dn,[data-no-dn]";
  const RE = /Dinanti/g;
  const mark = () => {
    const s = document.createElement("span");
    s.className = "dn";
    s.setAttribute("role", "img");
    s.setAttribute("aria-label", "Dinanti");
    s.innerHTML = '<span class="dn-txt">Dinanti</span>';
    return s;
  };
  function wordmark(root) {
    if (!root || (root.nodeType === 1 && root.closest && root.closest(SKIP))) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: (n) => {
        if (!n.nodeValue || n.nodeValue.indexOf("Dinanti") < 0) return NodeFilter.FILTER_REJECT;
        const p = n.parentElement;
        if (!p || p.closest(SKIP)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((n) => {
      const parts = n.nodeValue.split(RE);
      const frag = document.createDocumentFragment();
      parts.forEach((t, i) => {
        if (t) frag.appendChild(document.createTextNode(t));
        if (i < parts.length - 1) frag.appendChild(mark());
      });
      n.replaceWith(frag);
    });
  }
  window.dnWordmark = wordmark;

  /* ---------- 2. Denah lantai ---------- */
  function floors() {
    $$("[data-floors]").forEach((box) => {
      const btns = $$("[data-floor]", box);
      const panels = $$("[data-floor-panel]", box);
      const show = (n) => {
        btns.forEach((b) => { const on = b.dataset.floor === n; b.classList.toggle("on", on); b.setAttribute("aria-selected", on); });
        panels.forEach((p) => { p.hidden = p.dataset.floorPanel !== n; if (!p.hidden) p.classList.remove("in"), void p.offsetWidth, p.classList.add("in"); });
      };
      btns.forEach((b) => {
        b.addEventListener("click", () => show(b.dataset.floor));
        b.addEventListener("mouseenter", () => FINE && show(b.dataset.floor));
      });
      show(btns[0] && btns[0].dataset.floor);
    });
  }

  /* ---------- 3. Magnet ---------- */
  function magnet() {
    if (!FINE || REDUCED) return;
    document.addEventListener("mousemove", (e) => {
      const el = e.target.closest && e.target.closest(".fx-magnet");
      if (!el) return;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) / r.width, y = (e.clientY - r.top - r.height / 2) / r.height;
      el.style.transform = `translate(${x * 8}px, ${y * 6 - 2}px)`;
    });
    document.addEventListener("mouseout", (e) => {
      const el = e.target.closest && e.target.closest(".fx-magnet");
      if (el && !el.contains(e.relatedTarget)) el.style.transform = "";
    });
  }

  /* ---------- 4. Kalkulator HPL (Naegele) ---------- */
  function hpl() {
    const f = $("#hplForm");
    if (!f) return;
    const M = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
    const fmt = (d) => `${d.getDate()} ${M[d.getMonth()]} ${d.getFullYear()}`;
    const today = new Date();
    f.lmp.max = today.toISOString().slice(0, 10);
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!f.lmp.value) { f.lmp.closest(".field").classList.add("has-error"); return; }
      f.lmp.closest(".field").classList.remove("has-error");
      const lmp = new Date(f.lmp.value + "T00:00:00");
      const cycle = +f.cycle.value || 28;
      const due = new Date(lmp); due.setDate(due.getDate() + 280 + (cycle - 28));
      const days = Math.max(0, Math.floor((today - lmp) / 86400000));
      const wk = Math.floor(days / 7), dd = days % 7;
      const tri = wk < 14 ? "Trimester 1" : wk < 28 ? "Trimester 2" : "Trimester 3";
      const pct = Math.min(100, Math.round((days / 280) * 100));
      $("#hplOut").innerHTML = `
        <div class="hpl-res">
          <span class="eyebrow">Perkiraan Hari Lahir</span>
          <b class="hpl-date">${fmt(due)}</b>
          <div class="hpl-bar"><span style="width:${pct}%"></span></div>
          <div class="hpl-meta"><span><b>${wk} minggu ${dd} hari</b>usia kehamilan</span><span><b>${tri}</b>tahap saat ini</span></div>
          <p class="tiny">Perkiraan berdasarkan rumus Naegele. Pastikan usia kehamilan lewat USG bersama dokter kandungan.</p>
          <button class="btn btn-primary btn-sm" data-book data-service="Kontrol Kehamilan (ANC) & USG">Jadwalkan Kontrol Hamil</button>
        </div>`;
      wordmark($("#hplOut"));
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    // main.js & fx.js sudah merender header, footer, kartu, dan memecah judul (urutan script)
    wordmark(document.body);
    floors();
    magnet();
    hpl();
    // buka tab sesuai #hash, mis. paket.html#promil
    const h = location.hash.slice(1);
    const tab = h && document.querySelector(`[data-tabs] .tab[data-tab="${CSS.escape(h)}"]`);
    if (tab) tab.click();
    // konten yang muncul belakangan (modal sukses, filter kartu, dsb.)
    let queued = new Set(), t = 0;
    new MutationObserver((ms) => {
      ms.forEach((m) => m.addedNodes.forEach((n) => { if (n.nodeType === 1 && !n.classList.contains("dn")) queued.add(n); }));
      if (!t) t = requestAnimationFrame(() => { t = 0; queued.forEach(wordmark); queued = new Set(); });
    }).observe(document.body, { childList: true, subtree: true });
  });
})();
