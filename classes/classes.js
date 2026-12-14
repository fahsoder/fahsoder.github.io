/* Classes: viagem animada ate a classe, tema, abas e particulas */
(() => {
  const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ve = (el) => ({ cc: el.style.getPropertyValue("--cc"), c0: el.style.getPropertyValue("--c0"), c1: el.style.getPropertyValue("--c1"), c2: el.style.getPropertyValue("--c2") });
  const aplica = (alvo, v) => { for (const k in v) alvo.style.setProperty("--" + k, v[k]); };
  function viajar(link, ev) {
    if (reduz || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.button) return;
    ev.preventDefault();
    const v = ve(link), w = document.createElement("div"); w.className = "warp"; aplica(w, v);
    w.style.setProperty("--x", ev.clientX + "px"); w.style.setProperty("--y", ev.clientY + "px");
    const im = link.querySelector("img") || link; const i = document.createElement("img"); i.src = im.src; i.alt = ""; w.append(i);
    document.body.append(w); requestAnimationFrame(() => w.classList.add("go"));
    try { sessionStorage.setItem("murloc_warp", JSON.stringify({ v, src: im.src })); } catch (e) {}
    setTimeout(() => { location.href = link.href; }, 620);
  }
  document.querySelectorAll(".pick, .cls-others a").forEach((a) => a.addEventListener("click", (e) => viajar(a, e)));
  // chegada: a cortina da classe se abre
  try {
    const s = JSON.parse(sessionStorage.getItem("murloc_warp") || "null"); sessionStorage.removeItem("murloc_warp");
    if (s && !reduz && document.body.classList.contains("cls-page")) {
      const w = document.createElement("div"); w.className = "warp back"; aplica(w, s.v);
      const i = document.createElement("img"); i.src = s.src; i.alt = ""; w.append(i); document.body.append(w); setTimeout(() => w.remove(), 1200);
    }
  } catch (e) {}
  // seletor: a cor do fundo acompanha a classe sob o mouse
  const info = document.getElementById("pick-info"), idx = document.querySelector(".cls-index");
  if (info && idx) document.querySelectorAll(".pick").forEach((p) => {
    const f = () => { info.textContent = p.dataset.nome + " · " + p.dataset.info; aplica(idx, ve(p)); info.style.color = p.style.getPropertyValue("--cc"); };
    p.addEventListener("mouseenter", f); p.addEventListener("focus", f);
  });
  // abas
  const tabs = [...document.querySelectorAll(".cls-tab")];
  if (tabs.length) {
    const abre = (k) => {
      if (!document.getElementById("p-" + k)) k = tabs[0].dataset.t;
      tabs.forEach((t) => t.classList.toggle("on", t.dataset.t === k));
      document.querySelectorAll(".cls-panel").forEach((p) => { p.hidden = p.id !== "p-" + k; });
    };
    tabs.forEach((t) => t.addEventListener("click", () => { abre(t.dataset.t); history.replaceState(null, "", "#" + t.dataset.t); }));
    if (location.hash) abre(location.hash.slice(1));
  }
  // particulas do topo
  const hero = document.querySelector(".cls-hero"), cv = document.querySelector(".cls-fx");
  if (hero && cv && !reduz) {
    const ctx = cv.getContext("2d"), modo = hero.dataset.modo, cor = (getComputedStyle(hero).getPropertyValue("--cc") || "#fff").trim();
    let W, H, P = [];
    const mede = () => { W = cv.width = hero.clientWidth; H = cv.height = hero.clientHeight; };
    mede(); addEventListener("resize", mede);
    const nova = () => ({ x: Math.random() * W, y: modo === "cai" ? -10 : Math.random() * H, r: 1.5 + Math.random() * 3, v: 0.3 + Math.random() * 0.9, a: Math.random() * 6 });
    for (let n = 0; n < 55; n++) P.push(nova());
    let vis = true; new IntersectionObserver((e) => { vis = e[0].isIntersecting; }).observe(hero);
    (function tick() {
      if (vis) {
        ctx.clearRect(0, 0, W, H); ctx.fillStyle = cor;
        for (const p of P) {
          p.a += 0.02;
          if (modo === "sobe") p.y -= p.v; else if (modo === "cai") p.y += p.v; else { p.y += Math.sin(p.a) * 0.5; p.x += Math.cos(p.a * 0.7) * 0.5; }
          p.x += Math.sin(p.a) * 0.3;
          if (p.y < -10) p.y = H + 10; if (p.y > H + 10) p.y = -10; if (p.x < -10) p.x = W + 10; if (p.x > W + 10) p.x = -10;
          ctx.globalAlpha = 0.25 + 0.35 * Math.abs(Math.sin(p.a)); ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
        }
      }
      requestAnimationFrame(tick);
    })();
  }
})();
