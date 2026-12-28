(() => {
  const COR = { Druida: "#ff7d0a", Paladino: "#f58cba", Ladino: "#fff569", Mago: "#69ccf0", Sacerdote: "#ffffff", Bruxo: "#9482c9", Guerreiro: "#c79c6e", "Caçador": "#abd473", "Xamã": "#0070de" };
  const EN = !!window.MT, RAIZ = EN ? "../../../" : "../../";   // EN = pagina traduzida (/en/, /de/ ou /es/)
  const PT = { 1: "Guerreiro", 2: "Paladino", 3: "Caçador", 4: "Ladino", 5: "Sacerdote", 7: "Xamã", 8: "Mago", 9: "Bruxo", 11: "Druida" };
  const ICONE = (id) => `https://render.worldofwarcraft.com/forever-eu/icons/56/${id}.jpg`;
  const $ = (s) => document.querySelector(s);
  let D, nomes, cls, pts = {}, nivel = 60;

  const total = () => nivel - 9;
  const usados = () => Object.values(pts).reduce((a, b) => a + b, 0);
  const emArvore = (e) => e.nos.reduce((a, n) => a + (pts[n.id] || 0), 0);
  // regra classica: 5 pontos gastos na arvore por linha acima + talento "pai" completo
  const liberado = (e, n, pa = emArvore(e)) => pa >= (n.l - 1) * 5 && (!n.req || (pts[n.req] || 0) >= e.nos.find((x) => x.id === n.req).max);
  const valido = (e) => { const pa = (n) => e.nos.filter((x) => x.l < n.l).reduce((a, x) => a + (pts[x.id] || 0), 0);
    return e.nos.every((n) => !(pts[n.id] > 0) || ((pa(n) >= (n.l - 1) * 5) && (!n.req || (pts[n.req] || 0) >= e.nos.find((x) => x.id === n.req).max))); };

  function mudar(e, n, d) {
    const atual = pts[n.id] || 0, novo = atual + d;
    if (novo < 0 || novo > n.max) return;
    if (d > 0 && (usados() >= total() || !liberado(e, n))) return aviso(usados() >= total() ? "Sem pontos sobrando." : "Esse talento ainda está bloqueado.");
    pts[n.id] = novo;
    if (d < 0 && !valido(e)) { pts[n.id] = atual; return aviso("Tire antes os pontos dos talentos que dependem deste."); }
    aviso(""); desenhar(); guardar();
  }
  const aviso = (t) => ($("#tc-msg").textContent = t);

  function tip(ev, e, n) {
    const t = $("#tc-tip") || Object.assign(document.body.appendChild(document.createElement("div")), { id: "tc-tip", className: "tc-tip" });
    const p = pts[n.id] || 0, info = n.info || {}, m = [info.custo, info.alcance, info.lancamento, info.recarga].filter(Boolean).join(" · ");
    const pa = emArvore(e), esc = (s) => s.replace(/[<>&]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;" }[c]));
    let h = `<h4>${esc(n.nome)}</h4><div class="m">Nível ${p}/${n.max}${m ? " · " + esc(m) : ""}</div>`;
    h += `<div>${esc(n.desc[Math.max(0, p - 1)] || n.desc[0])}</div>`;
    if (p > 0 && p < n.max) h += `<div class="p"><b>Próximo nível:</b> ${esc(n.desc[p])}</div>`;
    if (pa < (n.l - 1) * 5) h += `<div class="r">Requer ${(n.l - 1) * 5} pontos em ${esc(e.nome)} (você tem ${pa}).</div>`;
    if (n.req && (pts[n.req] || 0) < e.nos.find((x) => x.id === n.req).max) h += `<div class="r">Requer ${esc(e.nos.find((x) => x.id === n.req).nome)} completo.</div>`;
    t.innerHTML = h; t.style.display = "block";
    const x = Math.min(ev.clientX + 18, innerWidth - t.offsetWidth - 10), y = Math.min(ev.clientY + 14, innerHeight - t.offsetHeight - 10);
    t.style.left = Math.max(8, x) + "px"; t.style.top = Math.max(8, y) + "px";
  }
  const some = () => { const t = $("#tc-tip"); if (t) t.style.display = "none"; };

  function desenhar() {
    $("#tc-usados").textContent = usados(); $("#tc-sobram").textContent = total() - usados();
    document.querySelectorAll(".tc-cls").forEach((b) => b.setAttribute("aria-pressed", b.dataset.c === nomes[cls]));
    const box = $("#tc-arvores"); box.innerHTML = "";
    const c = D.classes[nomes[cls]];
    box.style.setProperty("--cc", COR[nomes[cls]] || "#3c6477");
    c.especs.forEach((e) => {
      const arv = document.createElement("div"); arv.className = "tc-arv";
      arv.innerHTML = `<h3>${e.nome}<span>${emArvore(e)} pts</span></h3>`;
      const g = document.createElement("div"); g.className = "tc-grade";
      g.style.gridTemplateRows = `repeat(7,64px)`;
      let svg = '<svg viewBox="0 0 400 448" preserveAspectRatio="none">';
      const pos = (n) => [((n.c - 0.5) / 4) * 400, ((n.l - 0.5) / 7) * 448];
      e.nos.forEach((n) => { if (n.req) { const a = e.nos.find((x) => x.id === n.req), [x1, y1] = pos(a), [x2, y2] = pos(n); svg += `<line class="${(pts[a.id] || 0) >= a.max ? "on" : ""}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`; } });
      g.innerHTML = svg + "</svg>";
      const pa = emArvore(e);
      e.nos.forEach((n) => {
        const b = document.createElement("button"); b.type = "button"; b.style.gridColumn = n.c; b.style.gridRow = n.l;
        const p = pts[n.id] || 0, lib = liberado(e, n, pa);
        b.className = "tc-t" + (p >= n.max ? " cheio" : p > 0 || (lib && usados() < total()) ? " liv" : "");
        b.innerHTML = `<img src="${ICONE(n.icone)}" alt="" loading="lazy"><b>${p}/${n.max}</b>`;
        b.setAttribute("aria-label", `${n.nome}, ${p} de ${n.max}`);
        b.onclick = (ev) => { mudar(e, n, ev.shiftKey ? -1 : 1); tip(ev, e, n); };
        b.oncontextmenu = (ev) => { ev.preventDefault(); mudar(e, n, -1); tip(ev, e, n); };
        b.onmousemove = (ev) => tip(ev, e, n); b.onmouseleave = some;
        g.appendChild(b);
      });
      arv.appendChild(g); box.appendChild(arv);
    });
  }

  const ordem = () => D.classes[nomes[cls]].especs.flatMap((e) => e.nos);
  function guardar() {
    const s = ordem().map((n) => pts[n.id] || 0).join("");
    history.replaceState(null, "", `#c=${cls}&n=${nivel}&p=${s}`);
  }
  function ler() {
    const h = new URLSearchParams(location.hash.slice(1));
    const c = parseInt(h.get("c")); if (c >= 0 && c < nomes.length) cls = c;
    const n = parseInt(h.get("n")); if (n >= 10 && n <= 60) nivel = n;
    pts = {}; const s = h.get("p") || "";
    ordem().forEach((nd, i) => { const v = parseInt(s[i]); if (v > 0) pts[nd.id] = Math.min(v, nd.max); });
    if (usados() > total()) pts = {};
    D.classes[nomes[cls]].especs.forEach((e) => { if (!valido(e)) pts = {}; });
  }

  $("#tc-arvores").innerHTML = '<div class="mloading" role="status"><div class="ml-nad"><img src="' + RAIZ + 'assets/icone.png" alt=""><i></i><i></i><i></i><i></i></div><b>Mrglglgl</b><small>Carregando as árvores de talento</small></div>';
  fetch(RAIZ + (EN ? "data/arvores_" + window.MT.lang + ".json" : "data/arvores.json")).then((r) => { if (!r.ok) throw new Error(); return r.json(); }).then((d) => {
    D = d; nomes = Object.keys(d.classes); cls = 0; nomes.forEach((n) => { COR[n] = COR[PT[d.classes[n].id]] || COR[n]; });
    nomes.forEach((nm, i) => { const b = document.createElement("button"); b.type = "button"; b.className = "tc-cls"; b.dataset.c = nm; b.textContent = nm; b.style.setProperty("--cc", COR[nm]);
      b.onclick = () => { cls = i; pts = {}; guardar(); desenhar(); aviso(""); }; $("#tc-classes").appendChild(b); });
    ler(); $("#tc-nivel").value = nivel; $("#tc-nivel-v").textContent = nivel;
    $("#tc-nivel").oninput = (ev) => { nivel = +ev.target.value; $("#tc-nivel-v").textContent = nivel; if (usados() > total()) pts = {}; guardar(); desenhar(); };
    $("#tc-limpar").onclick = () => { pts = {}; guardar(); desenhar(); aviso(""); };
    $("#tc-link").onclick = () => navigator.clipboard.writeText(location.href).then(() => aviso("Link copiado! Cole em qualquer lugar."), () => aviso("Copie o endereço da barra do navegador."));
    desenhar();
  }).catch(() => { $("#tc-arvores").innerHTML = '<p class="ar-muted">Não consegui carregar as árvores de talento agora. Atualize a página para tentar de novo.</p>'; });
})();
