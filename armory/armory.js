// Armory do WoW Forever (O MURLOC): busca o personagem no Worker, mostra o render 3D e gera a foto para baixar.
(function () {
  "use strict";
  const ARMORY = "https://omurloc-armory.fahsoder.workers.dev/";
  const COR = { POOR: "#9d9d9d", COMMON: "#ffffff", UNCOMMON: "#1eff00", RARE: "#4a9bff", EPIC: "#c46cff", LEGENDARY: "#ff8000", ARTIFACT: "#e6cc80" };
  const TXT = { b: "#ffffff", g: "#1eff00", y: "#ffd100", c: "#9d9d9d", l: "#ff8000" };
  const ESQ = ["HEAD", "NECK", "SHOULDER", "BACK", "CHEST", "SHIRT", "TABARD", "WRIST", "MAIN_HAND"];
  const DIR = ["HANDS", "WAIST", "LEGS", "FEET", "FINGER_1", "FINGER_2", "TRINKET_1", "TRINKET_2", "OFF_HAND", "RANGED"];
  const $ = (id) => document.getElementById(id);
  const form = $("form"), inpNome = $("nome"), selReg = $("regiao"), info = $("info"), saida = $("saida");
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
  function fundo(ctx, W, H) {
    const g = ctx.createRadialGradient(W / 2, H * 0.42, 40, W / 2, H * 0.5, Math.max(W, H) * 0.7);
    g.addColorStop(0, "#14606f"); g.addColorStop(0.55, "#0a2f3b"); g.addColorStop(1, "#05121a");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "rgba(255,255,255,.05)";
    for (let i = 0; i < 40; i++) { const r = 3 + ((i * 37) % 9), x = (i * 977) % W, y = (i * 613) % H; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
    ctx.strokeStyle = "#c99a2e"; ctx.lineWidth = 6; ctx.strokeRect(3, 3, W - 6, H - 6);
  }
  function titulo(ctx, c, W) {
    ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
    ctx.font = "italic 900 64px 'Exo 2', sans-serif"; ctx.lineJoin = "round"; ctx.lineWidth = 12; ctx.strokeStyle = "#06202c";
    const nome = (c.nome + " " + c.sobrenome).toUpperCase();
    ctx.strokeText(nome, W / 2, 82); ctx.fillStyle = "#fff"; ctx.fillText(nome, W / 2, 82);
    ctx.font = "italic 800 28px 'Exo 2', sans-serif"; ctx.lineWidth = 7;
    const sub = `NÍVEL ${c.nivel} · ${c.raca} ${c.classe}${c.guilda ? " · <" + c.guilda + ">" : ""}`.toUpperCase();
    ctx.strokeText(sub, W / 2, 122); ctx.fillStyle = "#ffd21f"; ctx.fillText(sub, W / 2, 122);
  }
  function marca(ctx, W, H) {
    ctx.textAlign = "center"; ctx.font = "600 18px 'Exo 2', sans-serif"; ctx.fillStyle = "rgba(255,255,255,.55)";
    ctx.fillText("O MURLOC · fahsoder.github.io/armory", W / 2, H - 16);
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
    fundo(ctx, W, H); titulo(ctx, c, W);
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
    fundo(ctx, W, H); titulo(ctx, c, W);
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

  // ---- interface
  async function desenharResultado(c) {
    saida.replaceChildren(h("p", { class: "ar-muted" }, "Carregando imagens…"));
    try { await Promise.all([document.fonts.load("italic 900 64px 'Exo 2'"), document.fonts.load("700 20px 'Exo 2'"), document.fonts.load("500 16px 'Exo 2'")]); } catch (e) {}
    const render = await carregar(c.render);
    const icones = {}; await Promise.all(c.equipamento.map(async (i) => { icones[i.slot] = await carregar(i.icone); }));
    atual = { c, imgs: { render, icones } };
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
    const login = c.ultimoLogin ? new Date(c.ultimoLogin).toLocaleString("pt-BR") : "—";
    const rows = c.equipamento.map((i) => h("tr", {}, h("td", {}, i.slotNome), h("td", {}, h("a", { href: "https://www.wowhead.com/forever/item=" + i.id, target: "_blank", rel: "noopener", style: "color:" + (COR[i.qualidade] || "#fff") }, i.nome)), h("td", {}, i.armadura || "")));
    const profs = (c.profissoes || []).map((p) => h("div", {}, h("div", { class: "ar-muted" }, `${p.nome}: ${p.nivel}/${p.max}`), h("div", { class: "ar-bar" }, h("i", { style: `width:${p.max ? Math.round((p.nivel / p.max) * 100) : 0}%` }))));
    const tal = (c.talentos || []).map((t) => `${t.pontos} em ${t.arvore}`).join(", ") || "—";
    saida.replaceChildren(
      h("div", { class: "ar-card" },
        h("div", { class: "ar-row" }, h("label", { class: "ar-check" }, chk, "Mostrar tooltips dos itens"),
          h("button", { class: "ar-btn", onclick: baixar }, "Baixar foto"), h("button", { class: "ar-btn sec", onclick: copiar }, "Copiar imagem"), h("button", { class: "ar-btn sec", onclick: link }, "Copiar link"), msg),
        preview,
        h("p", { class: "ar-muted" }, `Região ${c.regiao.toUpperCase()} · dados de quando o personagem deslogou pela última vez (${login}) · talentos: ${tal}. O render 3D é o oficial da Battle.net.`)),
      h("div", { class: "ar-grid" },
        h("div", { class: "ar-card", style: "overflow-x:auto" }, h("h3", {}, "Equipamento"), h("table", { class: "ar-table" }, h("tbody", {}, rows))),
        h("div", { class: "ar-card" }, h("h3", {}, "Profissões"), profs.length ? profs : h("p", { class: "ar-muted" }, "Nenhuma profissão."),
          h("p", { class: "ar-muted" }, "Quer simular conjuntos e planejar a raide com esse personagem? ", h("a", { href: "../membros/#char", onclick: () => { try { localStorage.setItem("murloc_m_armory", JSON.stringify({ nome: c.nome + " " + c.sobrenome, regiao: c.regiao, dados: c })); } catch (e) {} } }, "Abrir na área de membros")))));
    pintar();
  }
  async function buscar(nome, regiao) {
    nome = nome.trim(); if (!nome) return;
    info.textContent = "Buscando na Battle.net…"; saida.replaceChildren(); form.querySelector("button").disabled = true;
    try {
      const r = await fetch(`${ARMORY}?nome=${encodeURIComponent(nome)}&regiao=${regiao}`), j = await r.json();
      if (!r.ok) { info.textContent = j.msg || "Não consegui buscar esse personagem."; return; }
      info.textContent = ""; history.replaceState(null, "", "?nome=" + encodeURIComponent(nome) + "&regiao=" + regiao);
      await desenharResultado(j);
    } catch (e) { info.textContent = "Não consegui falar com a Battle.net. Tente de novo em instantes."; }
    finally { form.querySelector("button").disabled = false; }
  }
  form.addEventListener("submit", (e) => { e.preventDefault(); buscar(inpNome.value, selReg.value); });
  const q = new URLSearchParams(location.search);
  if (q.get("nome")) { inpNome.value = q.get("nome"); if (q.get("regiao") === "us") selReg.value = "us"; buscar(inpNome.value, selReg.value); }
})();
