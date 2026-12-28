// Armory do WoW Forever (O MURLOC): busca o personagem no Worker, mostra o render 3D e gera a foto para baixar.
(function () {
  "use strict";
  const ARMORY = "https://omurloc-armory.fahsoder.workers.dev/";
  const COR = { POOR: "#9d9d9d", COMMON: "#ffffff", UNCOMMON: "#1eff00", RARE: "#4a9bff", EPIC: "#c46cff", LEGENDARY: "#ff8000", ARTIFACT: "#e6cc80" };
  const TXT = { b: "#ffffff", g: "#1eff00", y: "#ffd100", c: "#9d9d9d", l: "#ff8000" };
  const ESQ = ["HEAD", "NECK", "SHOULDER", "BACK", "CHEST", "SHIRT", "TABARD", "WRIST", "MAIN_HAND"];
  const DIR = ["HANDS", "WAIST", "LEGS", "FEET", "FINGER_1", "FINGER_2", "TRINKET_1", "TRINKET_2", "OFF_HAND", "RANGED"];
  const $ = (id) => document.getElementById(id);
  const EN = !!window.MT, RAIZ = EN ? "../../" : "../", tr = (s) => (EN ? window.MT.t(s) : s);   // EN = pagina traduzida (/en/, /de/ ou /es/; tradutor carregado antes)
  const LOC = EN ? { de: "de_DE", es: "es_ES" }[window.MT.lang] || "en_US" : "pt_BR";
  const form = $("form"), inpNome = $("nome"), selReg = $("regiao"), info = $("info"), saida = $("saida");
  const carregando = (msg) => { const d = document.createElement("div"); d.className = "mloading"; d.setAttribute("role", "status"); d.innerHTML = '<div class="ml-nad"><img src="' + RAIZ + 'assets/icone.png" alt=""><i></i><i></i><i></i><i></i></div><b>Mrglglgl</b><small></small>'; d.querySelector("small").textContent = msg; return d; };
  let atual = null; // { c, imgs }

  function h(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k === "class") e.className = v; else if (k.startsWith("on")) e.addEventListener(k.slice(2), v); else if (v === true) e.setAttribute(k, ""); else if (v !== false && v != null) e.setAttribute(k, v);
    }
    for (const k of kids.flat()) if (k != null && k !== false) e.append(k.nodeType ? k : document.createTextNode(String(k)));
    return e;
  }
  const proxy = (u) => ARMORY + "img?u=" + encodeURIComponent(u);
  function carregar(u) {
    return new Promise((res) => {
      if (!u) return res(null);
      const im = new Image(); im.crossOrigin = "anonymous"; im.onload = () => res(im); im.onerror = () => res(null); im.src = proxy(u);
    });
  }
  // recorta o render no tamanho real do personagem (a imagem original tem muita margem)
  function caixa(im) {
    const c = document.createElement("canvas"); c.width = im.width; c.height = im.height;
    const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height).data;
    let transp = false; for (let i = 3; i < d.length; i += 4 * 97) if (d[i] < 250) { transp = true; break; }
    let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0;
    for (let y = 0; y < c.height; y++) for (let xx = 0; xx < c.width; xx++) {
      const i = (y * c.width + xx) * 4;
      const vis = transp ? d[i + 3] > 24 : d[i] + d[i + 1] + d[i + 2] > 70;
      if (vis) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    }
    if (x1 <= x0 || y1 <= y0) return { x: 0, y: 0, w: im.width, h: im.height };
    const pad = 12; x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(c.width, x1 + pad); y1 = Math.min(c.height, y1 + pad);
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }
  function quebrar(ctx, texto, larg) {
    const palavras = String(texto).split(/\s+/), linhas = []; let l = "";
    for (const p of palavras) { const t = l ? l + " " + p : p; if (ctx.measureText(t).width > larg && l) { linhas.push(l); l = p; } else l = t; }
    if (l) linhas.push(l); return linhas;
  }
  // ---- temas por classe: cores do fundo + particulas animadas no palco
  const TEMAS = {
    guerrei: { c: ["#7a1d12", "#2a0d0a", "#0c0504"], borda: "#e0562f", part: "255,140,60", modo: "sobe", n: 70, tam: 3 },
    paladin: { c: ["#b78a2a", "#5a3a64", "#150a1c"], borda: "#f6d77a", part: "255,236,170", modo: "sobe", n: 55, tam: 3, raios: true },
    cacador: { c: ["#1f5a2b", "#10301a", "#06110a"], borda: "#7bc65a", part: "190,255,120", modo: "vaga", n: 45, tam: 3 },
    ladin: { c: ["#5a5a1a", "#1c2a2a", "#070b0b"], borda: "#ffe14a", part: "255,225,90", modo: "fumaca", n: 40, tam: 5 },
    sacerdo: { c: ["#7f93b8", "#2b3a58", "#0a0f1c"], borda: "#ffffff", part: "255,255,255", modo: "sobe", n: 60, tam: 2.5 },
    xama: { c: ["#0b5a8e", "#0a2a52", "#040c1a"], borda: "#3ac8ff", part: "120,220,255", modo: "cai", n: 50, tam: 2, raio: true },
    mag: { c: ["#2b52c9", "#3a1a6b", "#08071a"], borda: "#8fb8ff", part: "170,200,255", modo: "vaga", n: 70, tam: 2.5, estrelas: true },
    brux: { c: ["#4a1a78", "#1b3a12", "#0a0612"], borda: "#9cff4a", part: "150,255,70", modo: "sobe", n: 60, tam: 3 },
    druid: { c: ["#8a4a12", "#1f4a24", "#0a1408"], borda: "#ffa23a", part: "255,190,90", modo: "cai", n: 45, tam: 4 },
  };
  const PADRAO = { c: ["#14606f", "#0a2f3b", "#05121a"], borda: "#c99a2e", part: "255,255,255", modo: "sobe", n: 40, tam: 3 };
  function tema(c) {
    const k = String(c.classe || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    for (const [pre, t] of Object.entries(TEMAS)) if (k.startsWith(pre)) return t;
    return PADRAO;
  }
  function pontosFixos(ctx, W, H, t) { // particulas paradas para a foto baixada
    for (let i = 0; i < 90; i++) {
      const x = (i * 977) % W, y = (i * 613 + i * i * 7) % H, r = 2 + ((i * 37) % 6);
      const g = ctx.createRadialGradient(x, y, 0, x, y, r * 3);
      g.addColorStop(0, `rgba(${t.part},.55)`); g.addColorStop(1, `rgba(${t.part},0)`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 3, 0, 7); ctx.fill();
    }
    if (t.raios) for (let i = 0; i < 4; i++) { ctx.fillStyle = "rgba(255,240,190,.07)"; ctx.beginPath(); const x = W * (0.2 + i * 0.2); ctx.moveTo(x, 0); ctx.lineTo(x + 120, 0); ctx.lineTo(x - 260, H); ctx.lineTo(x - 420, H); ctx.fill(); }
  }
  function fundo(ctx, W, H, t) {
    t = t || PADRAO;
    const g = ctx.createRadialGradient(W / 2, H * 0.42, 40, W / 2, H * 0.5, Math.max(W, H) * 0.7);
    g.addColorStop(0, t.c[0]); g.addColorStop(0.55, t.c[1]); g.addColorStop(1, t.c[2]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    pontosFixos(ctx, W, H, t);
    ctx.strokeStyle = t.borda; ctx.lineWidth = 6; ctx.strokeRect(3, 3, W - 6, H - 6);
  }
  function titulo(ctx, c, W) {
    ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
    ctx.font = "italic 900 64px 'Exo 2', sans-serif"; ctx.lineJoin = "round"; ctx.lineWidth = 12; ctx.strokeStyle = "#06202c";
    const nome = (c.nome + " " + c.sobrenome).toUpperCase();
    ctx.strokeText(nome, W / 2, 82); ctx.fillStyle = "#fff"; ctx.fillText(nome, W / 2, 82);
    ctx.font = "italic 800 28px 'Exo 2', sans-serif"; ctx.lineWidth = 7;
    const sub = tr(`Nível ${c.nivel} · ${c.raca} ${c.classe}${c.guilda ? " · <" + c.guilda + ">" : ""}`).toUpperCase();
    ctx.strokeText(sub, W / 2, 122); ctx.fillStyle = "#ffd21f"; ctx.fillText(sub, W / 2, 122);
  }
  function marca(ctx, W, H) {
    ctx.textAlign = "center"; ctx.font = "600 18px 'Exo 2', sans-serif"; ctx.fillStyle = "rgba(255,255,255,.55)";
    ctx.fillText("O MURLOC · omurloc.com.br/" + (EN ? window.MT.lang + "/" : "") + "armory", W / 2, H - 16);
  }
  function renderCentro(ctx, im, x0, y0, w, hh) {
    if (!im) return;
    const b = caixa(im), s = Math.min(w / b.w, hh / b.h, 2.4);
    const dw = b.w * s, dh = b.h * s, dx = x0 + (w - dw) / 2, dy = y0 + (hh - dh);
    ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.beginPath(); ctx.ellipse(x0 + w / 2, y0 + hh - 6, dw * 0.38, 16, 0, 0, 7); ctx.fill();
    ctx.drawImage(im, b.x, b.y, b.w, b.h, dx, dy, dw, dh);
  }
  function ordenar(eq) {
    const por = Object.fromEntries(eq.map((i) => [i.slot, i]));
    const esq = ESQ.map((k) => por[k]).filter(Boolean), dir = DIR.map((k) => por[k]).filter(Boolean);
    for (const i of eq) if (!ESQ.includes(i.slot) && !DIR.includes(i.slot)) (esq.length <= dir.length ? esq : dir).push(i);
    return [esq, dir];
  }
  function icone(ctx, im, x, y, t, cor) {
    ctx.fillStyle = "#000"; ctx.fillRect(x - 3, y - 3, t + 6, t + 6);
    if (im) ctx.drawImage(im, x, y, t, t); else { ctx.fillStyle = "#222"; ctx.fillRect(x, y, t, t); }
    ctx.strokeStyle = cor; ctx.lineWidth = 3; ctx.strokeRect(x - 1.5, y - 1.5, t + 3, t + 3);
  }

  // ---- foto sem tooltips
  function fotoSimples(c, imgs) {
    const [esq, dir] = ordenar(c.equipamento), n = Math.max(esq.length, dir.length);
    const W = 1600, H = 1000, top = 160, passo = Math.min(86, (H - top - 50) / n), T = 62;
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const ctx = cv.getContext("2d");
    fundo(ctx, W, H, tema(c)); titulo(ctx, c, W);
    renderCentro(ctx, imgs.render, 540, top, W - 1080, H - top - 50);
    const col = (lista, x) => lista.forEach((i, k) => {
      const y = top + k * passo;
      icone(ctx, imgs.icones[i.slot], x, y, T, COR[i.qualidade] || "#fff");
      ctx.textAlign = "left"; ctx.font = "700 21px 'Exo 2', sans-serif"; ctx.lineWidth = 5; ctx.lineJoin = "round"; ctx.strokeStyle = "#04141b";
      const t = i.nome; ctx.strokeText(t, x + T + 14, y + 28); ctx.fillStyle = COR[i.qualidade] || "#fff"; ctx.fillText(t, x + T + 14, y + 28);
      ctx.font = "600 15px 'Exo 2', sans-serif"; ctx.fillStyle = "rgba(255,255,255,.65)"; ctx.fillText(i.slotNome, x + T + 14, y + 50);
    });
    col(esq, 50); col(dir, W - 50 - 440);
    marca(ctx, W, H); return cv;
  }

  // ---- foto com tooltips
  function medir(ctx, i, larg) {
    const itens = [];
    i.linhas.forEach(([t, k], idx) => {
      const nome = idx === 0;
      ctx.font = nome ? "700 20px 'Exo 2', sans-serif" : "500 16px 'Exo 2', sans-serif";
      for (const l of quebrar(ctx, t, larg)) itens.push({ t: l, cor: nome ? (COR[i.qualidade] || "#fff") : (TXT[k] || "#fff"), nome });
    });
    return { itens, h: 24 + itens.reduce((a, x) => a + (x.nome ? 28 : 21), 0) };
  }
  function fotoTooltips(c, imgs) {
    const [esq, dir] = ordenar(c.equipamento), TW = 520, T = 56, COLW = T + 22 + TW, gap = 14, top = 160;
    const cv0 = document.createElement("canvas"), m = cv0.getContext("2d");
    const medidas = (lista) => lista.map((i) => medir(m, i, TW - 28));
    const mE = medidas(esq), mD = medidas(dir);
    const altura = (ms) => ms.reduce((a, x) => a + Math.max(x.h, T + 8) + gap, 0);
    const W = 2640, H = Math.max(1150, top + Math.max(altura(mE), altura(mD)) + 50);
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const ctx = cv.getContext("2d");
    fundo(ctx, W, H, tema(c)); titulo(ctx, c, W);
    renderCentro(ctx, imgs.render, 40 + COLW + 20, top, W - 2 * (40 + COLW + 20), H - top - 60);
    const col = (lista, ms, x) => { let y = top; lista.forEach((i, k) => {
      const t = ms[k], hh = Math.max(t.h, T + 8);
      icone(ctx, imgs.icones[i.slot], x, y + 4, T, COR[i.qualidade] || "#fff");
      const bx = x + T + 22;
      ctx.fillStyle = "rgba(8,10,20,.94)"; ctx.strokeStyle = "#6b6b7d"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(bx, y, TW, hh, 8); ctx.fill(); ctx.stroke();
      ctx.textAlign = "left"; let yy = y + 12;
      for (const l of t.itens) { const alt = l.nome ? 28 : 21; ctx.font = l.nome ? "700 20px 'Exo 2', sans-serif" : "500 16px 'Exo 2', sans-serif"; ctx.fillStyle = l.cor; ctx.fillText(l.t, bx + 14, yy + (l.nome ? 20 : 16)); yy += alt; }
      y += hh + gap;
    }); };
    col(esq, mE, 40); col(dir, mD, W - 40 - COLW);
    marca(ctx, W, H); return cv;
  }


  // ---- palco ao vivo: fundo animado da classe + render + itens clicaveis (Wowhead)
  function animar(cv, t) {
    const ctx = cv.getContext("2d"); let W = 0, H = 0, raf = 0, visivel = true, flash = 0;
    const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ps = Array.from({ length: t.n }, () => ({ x: Math.random(), y: Math.random(), v: 0.0004 + Math.random() * 0.0012, r: 0.5 + Math.random(), f: Math.random() * 6.28, d: Math.random() < 0.5 ? -1 : 1 }));
    const ajustar = () => { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); W = cv.width = Math.max(1, r.width * d | 0); H = cv.height = Math.max(1, r.height * d | 0); };
    const quadro = (ts) => {
      raf = requestAnimationFrame(quadro); if (!visivel) return;
      ctx.clearRect(0, 0, W, H); const u = W / 900;
      if (t.raios) for (let i = 0; i < 4; i++) { const x = W * (0.15 + i * 0.22), a = 0.05 + 0.04 * Math.sin(ts / 1700 + i * 1.7); ctx.fillStyle = `rgba(255,240,190,${a})`; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 90 * u, 0); ctx.lineTo(x - 230 * u, H); ctx.lineTo(x - 350 * u, H); ctx.fill(); }
      for (const p of ps) {
        if (t.modo === "sobe") { p.y -= p.v; p.x += Math.sin(ts / 1500 + p.f) * 0.0004; if (p.y < -0.05) { p.y = 1.05; p.x = Math.random(); } }
        else if (t.modo === "cai") { p.y += p.v * 1.2; p.x += Math.sin(ts / 900 + p.f) * 0.0009 * p.d; if (p.y > 1.05) { p.y = -0.05; p.x = Math.random(); } }
        else if (t.modo === "fumaca") { p.x += p.v * 0.6 * p.d; p.y += Math.sin(ts / 2000 + p.f) * 0.0003; if (p.x > 1.1) p.x = -0.1; if (p.x < -0.1) p.x = 1.1; }
        else { p.x += Math.sin(ts / 1100 + p.f) * 0.0007; p.y += Math.cos(ts / 1300 + p.f) * 0.0007; if (p.x < 0 || p.x > 1) p.x = Math.random(); if (p.y < 0 || p.y > 1) p.y = Math.random(); }
        const al = t.modo === "vaga" || t.estrelas ? 0.3 + 0.5 * Math.abs(Math.sin(ts / 700 + p.f)) : 0.55, r = t.tam * p.r * u * (t.modo === "fumaca" ? 6 : 1.4);
        const g = ctx.createRadialGradient(p.x * W, p.y * H, 0, p.x * W, p.y * H, r * 3);
        g.addColorStop(0, `rgba(${t.part},${al})`); g.addColorStop(1, `rgba(${t.part},0)`);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x * W, p.y * H, r * 3, 0, 7); ctx.fill();
      }
      if (t.raio) { // Xama: relampago de vez em quando
        if (flash <= 0 && Math.random() < 0.004) flash = 1;
        if (flash > 0) { ctx.strokeStyle = `rgba(180,235,255,${flash})`; ctx.lineWidth = 2.5 * u; ctx.beginPath(); let x = W * (0.25 + Math.random() * 0.5), y = 0; ctx.moveTo(x, y); while (y < H * 0.7) { x += (Math.random() - 0.5) * 70 * u; y += 36 * u; ctx.lineTo(x, y); } ctx.stroke(); ctx.fillStyle = `rgba(150,220,255,${flash * 0.12})`; ctx.fillRect(0, 0, W, H); flash -= 0.08; }
      }
    };
    ajustar(); addEventListener("resize", ajustar);
    new IntersectionObserver((e) => { visivel = e[0].isIntersecting; }).observe(cv);
    if (reduz) { ctx.clearRect(0, 0, W, H); pontosFixos(ctx, W, H, t); } else raf = requestAnimationFrame(quadro);
  }
  // botao "Ver em 3D": abre o Dressing Room do Wowhead Forever (modelo que gira) com a raca, a classe e os itens do personagem
  const SLOT3D = { HEAD: 1, SHOULDER: 2, BACK: 3, CHEST: 4, ROBE: 4, SHIRT: 5, TABARD: 6, WRIST: 7, HANDS: 8, WAIST: 9, LEGS: 10, FEET: 11, MAIN_HAND: 12, TWO_HAND: 12, OFF_HAND: 13, RANGED: 14 };
  const RACA3D = { humano: 1, orc: 2, orc_: 2, anao: 3, "anão": 3, "elfo noturno": 4, "morto-vivo": 5, renegado: 5, tauren: 6, gnomo: 7, troll: 8, human: 1, dwarf: 3, "night elf": 4, undead: 5, gnome: 7 };
  const CLASSE3D = { guerreiro: 1, paladino: 2, "caçador": 3, cacador: 3, ladino: 4, sacerdote: 5, "xamã": 7, xama: 7, mago: 8, bruxo: 9, druida: 11 };
  function link3d(c) {
    const norm = (t) => String(t || "").toLowerCase().trim();
    const race = c.racaId || RACA3D[norm(c.raca)], cls = c.classeId || CLASSE3D[norm(c.classe)];
    if (!race || !cls || !window.WH3D) return document.createTextNode("");
    const equip = {}; for (const i of c.equipamento || []) { const k = SLOT3D[i.slot]; if (k && !equip[k]) equip[k] = i.id; }
    const a = h("a", { class: "ar-btn sec", href: window.WH3D.url({ race, gender: c.genero === "FEMALE" ? 1 : 0, cls, level: c.nivel || 1, equip }), target: "_blank", rel: "noopener", title: "Abre o modelo 3D no Wowhead: gira, dá zoom e toca animações" }, "Ver em 3D");
    return a;
  }
  function palco(c, imgs, controles) {
    const t = tema(c), [esq, dir] = ordenar(c.equipamento);
    const slot = (i, lado) => h("a", { class: "ar-slot " + lado, href: "https://www.wowhead.com/forever/item=" + i.id, target: "_blank", rel: "noopener", title: "Abrir " + i.nome + " no Wowhead" },
      h("img", { src: i.icone, alt: "", width: 48, height: 48, loading: "lazy", style: "border-color:" + (COR[i.qualidade] || "#fff") }),
      h("span", { class: "ar-st" }, h("b", { style: "color:" + (COR[i.qualidade] || "#fff") }, i.nome), h("small", {}, i.slotNome)),
      h("div", { class: "ar-tip" }, i.linhas.map(([tx, k], n) => h("div", { style: "color:" + (n === 0 ? (COR[i.qualidade] || "#fff") : (TXT[k] || "#fff")) + (n === 0 ? ";font-weight:800" : "") }, tx)), h("div", { class: "ar-wh" }, "Clique para abrir no Wowhead")));
    const cvChar = document.createElement("canvas");
    if (imgs.render) { const b = caixa(imgs.render); cvChar.width = b.w; cvChar.height = b.h; cvChar.getContext("2d").drawImage(imgs.render, b.x, b.y, b.w, b.h, 0, 0, b.w, b.h); }
    cvChar.className = "ar-pchar";
    const fx = document.createElement("canvas"); fx.className = "ar-fx";
    const el = h("div", { class: "ar-palco", style: `--c0:${t.c[0]};--c1:${t.c[1]};--c2:${t.c[2]};--cb:${t.borda}` },
      fx,
      h("div", { class: "ar-pnome" }, h("h2", {}, c.nome + " " + c.sobrenome), h("p", {}, `Nível ${c.nivel} · ${c.raca} ${c.classe}${c.guilda ? " · <" + c.guilda + ">" : ""}`)),
      h("div", { class: "ar-pcol" }, esq.map((i) => slot(i, "e"))),
      h("div", { class: "ar-pcentro" }, cvChar),
      h("div", { class: "ar-pcol" }, dir.map((i) => slot(i, "d"))),
      controles || "");
    requestAnimationFrame(() => animar(fx, t));
    return el;
  }

  window.MurlocPalco = { tema, animar };
  // ---- ultimos 3 personagens (local; e na conta Google quando a pessoa e membro)
  const RK = "murloc_recentes", SES = () => { try { return localStorage.getItem("murloc_sessao") || ""; } catch (e) { return ""; } };
  const lerRec = () => { try { return JSON.parse(localStorage.getItem(RK) || "[]"); } catch (e) { return []; } };
  const recBox = h("div", { class: "ar-recentes" });
  function desenharRec() {
    const l = lerRec(); recBox.replaceChildren();
    if (!l.length) return;
    recBox.append(h("small", {}, SES() ? "Seus últimos personagens (salvos na sua conta)" : "Últimos personagens"));
    const row = h("div", { class: "ar-row" });
    l.forEach((x) => row.append(h("button", { type: "button", class: "ar-chip", style: "--cc:" + (x.cor || "#9fd6e6"), onclick: () => { inpNome.value = x.nome; selReg.value = x.regiao; buscar(x.nome, x.regiao); } }, x.avatar ? h("img", { src: x.avatar, alt: "", width: 28, height: 28 }) : "", h("span", {}, x.nome))));
    recBox.append(row);
  }
  function guardarRecente(c) {
    const nome = c.nome + " " + c.sobrenome, t = tema(c);
    const l = lerRec().filter((x) => x.nome.toLowerCase() !== nome.toLowerCase());
    l.unshift({ nome, regiao: c.regiao, avatar: c.avatar || "", cor: t.borda }); try { localStorage.setItem(RK, JSON.stringify(l.slice(0, 3))); } catch (e) {}
    desenharRec();
    const s = SES(); if (s) fetch(ARMORY + "recentes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ s, lista: lerRec().map((x) => ({ nome: x.nome, regiao: x.regiao })) }) }).catch(() => {});
  }
  async function trazerRec() {
    const s = SES(); if (!s) return;
    try {
      const j = await (await fetch(ARMORY + "recentes?s=" + encodeURIComponent(s))).json();
      if (!j.ok || !j.lista.length) return;
      const mapa = new Map(lerRec().map((x) => [x.nome.toLowerCase(), x]));
      localStorage.setItem(RK, JSON.stringify(j.lista.slice(0, 3).map((x) => mapa.get(x.nome.toLowerCase()) || x))); desenharRec();
    } catch (e) {}
  }
  form.after(recBox); desenharRec(); trazerRec();
  // ---- interface
  async function desenharResultado(c) {
    saida.replaceChildren(carregando("Montando o personagem em 3D"));
    try { await Promise.all([document.fonts.load("italic 900 64px 'Exo 2'"), document.fonts.load("700 20px 'Exo 2'"), document.fonts.load("500 16px 'Exo 2'")]); } catch (e) {}
    const render = await carregar(c.render);
    const icones = {}; await Promise.all(c.equipamento.map(async (i) => { icones[i.slot] = await carregar(i.icone); }));
    atual = { c, imgs: { render, icones } };
    window.MURLOC_CHAR = c; document.dispatchEvent(new CustomEvent("murloc:char", { detail: c }));
    guardarRecente(c);
    const chk = h("input", { type: "checkbox", id: "tt" }), preview = h("canvas", { class: "ar-preview" });
    const pintar = () => {
      const cv = (chk.checked ? fotoTooltips : fotoSimples)(c, atual.imgs);
      preview.width = cv.width; preview.height = cv.height; preview.getContext("2d").drawImage(cv, 0, 0); atual.cv = cv;
    };
    chk.addEventListener("change", pintar);
    const msg = h("span", { class: "ar-muted" });
    const baixar = () => atual.cv.toBlob((b) => {
      const a = document.createElement("a"); a.href = URL.createObjectURL(b);
      a.download = `${c.nome}-${c.sobrenome}${chk.checked ? "-tooltips" : ""}.png`.toLowerCase(); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    }, "image/png");
    const copiar = () => atual.cv.toBlob(async (b) => {
      try { await navigator.clipboard.write([new ClipboardItem({ "image/png": b })]); msg.textContent = "Imagem copiada, é só colar."; } catch (e) { msg.textContent = "Seu navegador não deixou copiar. Use o botão Baixar."; }
    }, "image/png");
    const link = () => navigator.clipboard.writeText(location.origin + location.pathname + "?nome=" + encodeURIComponent(c.nome + " " + c.sobrenome) + "&regiao=" + c.regiao).then(() => (msg.textContent = "Link copiado."), () => {});
    const login = c.ultimoLogin ? new Date(c.ultimoLogin).toLocaleString(LOC.replace("_", "-")) : "—";
    const rows = c.equipamento.map((i) => h("tr", {}, h("td", {}, i.slotNome), h("td", {}, h("a", { href: "https://www.wowhead.com/forever/item=" + i.id, target: "_blank", rel: "noopener", style: "color:" + (COR[i.qualidade] || "#fff") }, i.nome)), h("td", {}, i.armadura || "")));
    const profs = (c.profissoes || []).map((p) => h("div", {}, h("div", { class: "ar-muted" }, `${p.nome}: ${p.nivel}/${p.max}`), h("div", { class: "ar-bar" }, h("i", { style: `width:${p.max ? Math.round((p.nivel / p.max) * 100) : 0}%` }))));
    const tal = (c.talentos || []).map((t) => `${t.pontos} em ${t.arvore}`).join(", ") || "—";
    saida.replaceChildren(
      palco(c, atual.imgs, h("div", { class: "ar-ctl" }, h("label", { class: "ar-check" }, chk, "Tooltips na foto"),
        h("button", { class: "ar-btn", onclick: baixar }, "Baixar foto"), h("button", { class: "ar-btn sec", onclick: copiar }, "Copiar imagem"), h("button", { class: "ar-btn sec", onclick: link }, "Copiar link"), link3d(c), msg)),
      h("p", { class: "ar-muted" }, `Região ${c.regiao.toUpperCase()} · dados de quando o personagem deslogou pela última vez (${login}) · talentos: ${tal}. Passe o mouse nos itens para ver o tooltip e clique para abrir no Wowhead.`),
      h("div", { class: "ar-grid" },
        h("div", { class: "ar-card", style: "overflow-x:auto" }, h("h3", {}, "Equipamento"), h("table", { class: "ar-table" }, h("tbody", {}, rows))),
        h("div", { class: "ar-card" }, h("h3", {}, "Profissões"), profs.length ? profs : h("p", { class: "ar-muted" }, "Nenhuma profissão."),
          h("p", { class: "ar-muted" }, "Membros do clube: o simulador de equipamento fica logo abaixo e usa esse personagem."))));
    pintar();
  }
  // versao traduzida: nomes e tooltips dos itens vem da propria Blizzard na lingua da pagina (classe e raca continuam em portugues por dentro: as ferramentas de membros usam)
  async function ingles(c, nome, signal) {
    const ds = (x) => x && (x.display_string || (x.display && x.display.display_string) || "");
    let j = null; try { const r = await fetch(`${ARMORY}raw?r=equipment&loc=${LOC}&regiao=${c.regiao}&nome=${encodeURIComponent(nome)}`, { signal }); if (r.ok) j = await r.json(); } catch (e) { if (e.name === "AbortError") throw e; }
    const por = {}; for (const i of (j && j.equipped_items) || []) por[i.slot.type] = i;
    for (const it of c.equipamento || []) {
      it.nome = it.nomeEn || it.nome; const i = por[it.slot]; if (!i || i.item.id !== it.id) { it.linhas = [[it.nome, "n"]]; continue; }
      const L = [[i.name, "n"]], w = i.weapon || {};
      if (i.binding) L.push([i.binding.name, "b"]);
      if (i.unique_equipped) L.push([i.unique_equipped, "b"]);
      L.push([[i.inventory_type && i.inventory_type.name, !i.is_subclass_hidden && i.item_subclass && i.item_subclass.name].filter(Boolean).join(" · "), "b"]);
      for (const x of [w.damage, w.attack_speed, w.dps, i.armor]) L.push([ds(x), "b"]);
      for (const x of i.stats || []) L.push([ds(x), x.is_equip_bonus ? "g" : "b"]);
      for (const x of i.enchantments || []) L.push([x.display_string, "g"]);
      for (const x of i.spells || []) L.push([x.description, "g"]);
      if (i.set) L.push([i.set.display_string, "y"]);
      L.push([ds(i.durability), "b"], [ds(i.requirements && i.requirements.level), "b"], [i.description ? '"' + i.description + '"' : "", "y"]);
      it.linhas = L.filter((x) => x[0]); it.nome = i.name; it.slotNome = i.slot.name; if (i.item_subclass) it.armadura = i.item_subclass.name;
    }
  }
  async function buscar(nome, regiao) {
    nome = nome.trim(); if (!nome) return;
    info.textContent = ""; saida.replaceChildren(carregando("Buscando na Battle.net")); form.querySelector("button").disabled = true;
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), 25000);
    let ok = false;
    try {
      const r = await fetch(`${ARMORY}?nome=${encodeURIComponent(nome)}&regiao=${regiao}`, { signal: ac.signal }), j = await r.json();
      if (!r.ok) { info.textContent = j.msg || "Não consegui buscar esse personagem."; return; }
      if (EN) await ingles(j, nome, ac.signal);
      info.textContent = ""; history.replaceState(null, "", "?nome=" + encodeURIComponent(nome) + "&regiao=" + regiao);
      await desenharResultado(j); ok = true;
    } catch (e) { info.textContent = e.name === "AbortError" ? "A Battle.net demorou demais para responder. Tente de novo." : "Não consegui falar com a Battle.net. Tente de novo em instantes."; }
    finally { clearTimeout(t); if (!ok) saida.replaceChildren(); form.querySelector("button").disabled = false; }
  }
  form.addEventListener("submit", (e) => { e.preventDefault(); buscar(inpNome.value, selReg.value); });
  const q = new URLSearchParams(location.search);
  if (q.get("nome")) { inpNome.value = q.get("nome"); if (q.get("regiao") === "eu") selReg.value = "eu"; buscar(inpNome.value, selReg.value); }
})();
