(() => {
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const tagText = t => (t || []).map(x => "#" + x).join(" ");
  const isVimeo = u => /vimeo\.com/.test(u), isMp4 = u => /\.(mp4|webm|mov)(\?|$)/i.test(u);

  /* ---------- render grids from data.js ---------- */
  const cats = [...new Set(VIDEOS.map(v => v.category))];
  document.getElementById("pVideo").innerHTML = cats.map(c => `
    <div class="pcat"><h3>${esc(c)}</h3><div class="pgrid">${
      VIDEOS.map((v, i) => v.category !== c ? "" : `
      <button class="pcard" data-k="v" data-i="${i}" aria-label="Play ${esc(v.title)}">
        <img src="${esc(v.thumb)}" alt="" loading="lazy" decoding="async"><span class="pplay">▶</span>
        <div class="pcap"><b>${esc(v.title)}</b><small>${esc(tagText(v.tags))}</small></div>
      </button>`).join("")}</div></div>`).join("");
  document.getElementById("p3d").innerHTML = `<div class="pgrid">${MODELS.map((m, i) => `
    <button class="pcard sq" data-k="m" data-i="${i}" aria-label="View ${esc(m.title)}">
      <img src="${esc(m.images[0])}" alt="" loading="lazy" decoding="async">
      <div class="pcap"><b>${esc(m.title)}</b><small>${m.images.length} photos</small></div>
    </button>`).join("")}</div>`;

  /* ---------- tabs ---------- */
  document.querySelector(".ptabs").addEventListener("click", e => {
    const b = e.target.closest(".ptab"); if (!b) return;
    document.querySelectorAll(".ptab").forEach(t => t.classList.toggle("active", t === b));
    document.querySelectorAll(".ppane").forEach(p => p.classList.toggle("active", p.id === b.dataset.tab));
  });

  /* ---------- viewer ---------- */
  const pm = document.createElement("div");
  pm.className = "pm"; pm.setAttribute("role", "dialog"); pm.setAttribute("aria-modal", "true");
  document.body.appendChild(pm);
  let kind = "v", idx = 0, img = 0, sx = 0;

  const list = () => kind === "v" ? VIDEOS : MODELS;
  function media(it) {
    if (kind === "m") return `<img id="pmImg" src="${esc(it.images[img])}" alt="${esc(it.title)}">`;
    if (isVimeo(it.src)) return `<iframe src="${esc(it.src)}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
    if (isMp4(it.src)) return `<video src="${esc(it.src)}" autoplay controls playsinline preload="metadata" poster="${esc(it.thumb)}"></video>`;
    return `<img src="${esc(it.src)}" alt="">`;
  }
  function draw() {
    const it = list()[idx], n = list().length;
    pm.innerHTML = `<div class="pm-box">
      <button class="pm-x" aria-label="Close">✕</button>
      <div class="pm-media">${media(it)}</div>
      ${kind === "m" && it.images.length > 1 ? `<div class="pm-thumbs">${it.images.map((s, i) => `<img src="${esc(s)}" data-img="${i}" class="${i === img ? "on" : ""}" alt="" loading="lazy">`).join("")}</div>` : ""}
      <div class="pm-bar"><button data-go="-1" aria-label="Previous">❮</button><span>${idx + 1} / ${n}</span><button data-go="1" aria-label="Next">❯</button></div>
      <div class="pm-info"><h3>${esc(it.title)}</h3>
        ${kind === "m" ? `<p>${it.desc}</p>${it.url ? `<a class="btn" href="${esc(it.url)}" target="_blank" rel="noopener"><i class="fa-solid fa-up-right-from-square"></i> View Model</a>` : ""}`
                       : `<p>${esc(tagText(it.tags))}</p>`}
      </div></div>`;
    const v = pm.querySelector("video"); if (v) v.play().catch(() => { v.muted = true; v.play().catch(() => {}); });
  }
  function open(k, i) { kind = k; idx = i; img = 0; draw(); pm.classList.add("open"); document.body.style.overflow = "hidden"; pm.querySelector(".pm-x").focus(); }
  function close() { pm.classList.remove("open"); pm.innerHTML = ""; document.body.style.overflow = ""; }  // clearing stops video/iframe
  const go = d => { idx = (idx + d + list().length) % list().length; img = 0; draw(); };

  document.querySelector(".portfolio").addEventListener("click", e => {
    const c = e.target.closest(".pcard"); if (c) open(c.dataset.k, +c.dataset.i);
  });
  pm.addEventListener("click", e => {
    if (e.target === pm || e.target.closest(".pm-x")) return close();
    const g = e.target.closest("[data-go]"); if (g) return go(+g.dataset.go);
    const t = e.target.closest("[data-img]"); if (t) { img = +t.dataset.img; draw(); }
  });
  document.addEventListener("keydown", e => {
    if (!pm.classList.contains("open")) return;
    if (e.key === "Escape") close(); else if (e.key === "ArrowRight") go(1); else if (e.key === "ArrowLeft") go(-1);
  });
  pm.addEventListener("touchstart", e => { sx = e.touches[0].clientX; }, { passive: true });
  pm.addEventListener("touchend", e => {   // swipe photos on 3D models only
    if (kind !== "m" || !e.target.closest("#pmImg")) return;
    const d = sx - e.changedTouches[0].clientX, n = list()[idx].images.length;
    if (Math.abs(d) > 50) { img = (img + (d > 0 ? 1 : -1) + n) % n; draw(); }
  }, { passive: true });
})();
