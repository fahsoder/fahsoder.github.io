// Porta da area de membros: abre o pacote criptografado com o codigo do mes (tudo no navegador).
// Login com Google (so identificacao basica) serve para LEMBRAR que a pessoa ja digitou o codigo do mes.
(function () {
  const root = document.getElementById("membros");
  if (!root) return;
  { const e = document.createElement("style"); e.id = "mb-gate-css"; e.textContent = '.mb-card{background:var(--panel);border:2px solid var(--line);border-radius:var(--radius);padding:18px;margin:0 0 16px}.mb-muted{color:var(--muted);font-size:14px}.mb-gate{max-width:640px;border-color:var(--gold)}.mb-gate input{background:#0b0e14;color:var(--text);border:2px solid var(--line);border-radius:10px;padding:12px 14px;font:700 18px var(--font);letter-spacing:.06em;width:100%;box-sizing:border-box;margin:10px 0}.mb-btn{cursor:pointer;padding:9px 16px;border-radius:999px;border:2px solid var(--line);background:var(--panel);color:var(--text);font:italic 800 14px var(--font);text-transform:uppercase}.mb-btn:hover{border-color:var(--yellow)}.mb-err{color:#f0998b;min-height:1.4em}.mb-aberto{display:flex;justify-content:space-between;align-items:center;margin:0 0 12px}.mb-selo{color:var(--yellow);font:italic 900 14px var(--font);letter-spacing:.14em;text-transform:uppercase}.mb-ferr-t{margin:18px 0 10px;font:italic 900 22px var(--font);text-transform:uppercase}'; document.head.append(e); }
  const BASE = (document.currentScript && document.currentScript.src) ? document.currentScript.src.replace(/[^/]*$/, "") : "/membros/";
  const FERR = (root.dataset.ferramentas || "sim,plan").split(",");
  const NOMES = { sim: "Simulador de equipamento", plan: "Planejador de personagem", raide: "Planejador de raide para guildas" };
  const KEY = "murloc_codigo", SES = "murloc_sessao";
  const WORKER = "https://omurloc-armory.fahsoder.workers.dev/";
  const norm = (s) => s.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const un64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  let pacote = null;

  async function abrir(codigo) {
    if (!pacote) pacote = await (await fetch(BASE + "pacote.json", { cache: "no-cache" })).json();
    const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(norm(codigo)), "PBKDF2", false, ["deriveKey"]);
    const kek = await crypto.subtle.deriveKey({ name: "PBKDF2", salt: un64(pacote.salt), iterations: pacote.it, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
    let dek;
    try { dek = await crypto.subtle.decrypt({ name: "AES-GCM", iv: un64(pacote.wiv) }, kek, un64(pacote.w)); } catch (e) { return null; }
    const key = await crypto.subtle.importKey("raw", dek, "AES-GCM", false, ["decrypt"]);
    const txt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: un64(pacote.iv) }, key, un64(pacote.ct));
    return JSON.parse(new TextDecoder().decode(txt));
  }
  const api = async (rota, corpo) => {
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), 15000);
    try { const r = await fetch(WORKER + rota, corpo ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo), signal: ac.signal } : { signal: ac.signal }); return await r.json(); } catch (e) { return null; } finally { clearTimeout(t); }
  };

  function iniciar(p) {
    root.replaceChildren();
    if (!document.getElementById("mb-estilo")) { const st = document.createElement("style"); st.id = "mb-estilo"; st.textContent = p.css; document.head.append(st); }
    const cab = document.createElement("div"); cab.className = "mb-aberto";
    cab.innerHTML = '<span class="mb-selo">Área de membros</span>';
    const sair = document.createElement("button");
    sair.className = "mb-btn sm"; sair.textContent = "Sair";
    sair.onclick = () => { localStorage.removeItem(KEY); localStorage.removeItem(SES); location.reload(); };
    cab.append(sair); root.append(cab);
    const raizes = {};
    for (const id of FERR) { const d = document.createElement("div"); d.className = "mb-ferr"; const t = document.createElement("h3"); t.className = "mb-ferr-t"; t.textContent = NOMES[id] || id; d.append(t); root.append(d); raizes[id] = d; }
    new Function("dados", "raizes", p.js.replace('"../assets/"', JSON.stringify(BASE.replace(/membros\/$/, "assets/"))))(p.dados, raizes);
    document.documentElement.classList.add("e-membro");
  }

  function portao(msgInicial) {
    root.replaceChildren();
    const sessao = localStorage.getItem(SES);
    const box = document.createElement("div"); box.className = "mb-card mb-gate";
    box.innerHTML = '<h3>🔒 Só para membros do clube</h3><p class="mb-muted mb-ferrs">Aqui ficam: <b>' + FERR.map((f) => NOMES[f] || f).join(", ") + '</b>.</p><p class="mb-muted">Digite o código do mês. Quem é membro do clube do canal encontra ele no post exclusivo para membros no YouTube. No mês de lançamento o código é aberto para todo mundo, veja no canal.</p>';
    const inp = document.createElement("input"); inp.type = "text"; inp.placeholder = "CÓDIGO DO MÊS"; inp.autocomplete = "off"; inp.spellcheck = false;
    const err = document.createElement("p"); err.className = "mb-err"; err.textContent = msgInicial || "";
    const btn = document.createElement("button"); btn.className = "mb-btn"; btn.textContent = "Entrar";
    const go = async () => {
      if (norm(inp.value).length < 6) { err.textContent = "Digite o código completo."; return; }
      btn.disabled = true; err.textContent = "Abrindo…";
      let p = null; try { p = await abrir(inp.value); } catch (e) { err.textContent = "Não consegui carregar a área de membros. Tente de novo."; btn.disabled = false; return; }
      if (!p) { err.textContent = "Código incorreto ou de um mês anterior."; btn.disabled = false; return; }
      localStorage.setItem(KEY, inp.value);
      if (sessao) await api("resgatar", { s: sessao, codigo: inp.value }); // lembra no login: nao precisa digitar de novo
      iniciar(p);
    };
    btn.onclick = go; inp.onkeydown = (e) => { if (e.key === "Enter") go(); };
    const dica = document.createElement("p"); dica.className = "mb-muted";
    if (sessao) dica.textContent = "Você está conectado com o Google. Depois de digitar o código uma vez, ele fica lembrado e você entra direto, em qualquer aparelho, até o código mudar.";
    else dica.textContent = "Dica: entre com o Google antes de digitar o código. Assim ele fica lembrado na sua conta e você não precisa digitar de novo, nem trocando de aparelho. O site só usa um identificador anônimo da conta, sem nome, e-mail ou foto.";
    const g = document.createElement("button"); g.className = "mb-btn"; g.style.margin = "0 8px 8px 0"; g.textContent = "Entrar com Google";
    g.onclick = () => { location.href = WORKER + "login?ret=" + encodeURIComponent(location.origin + location.pathname); };
    const links = document.createElement("p"); links.className = "mb-muted";
    links.innerHTML = 'Ainda não é membro? <a href="https://www.youtube.com/@omurloc/join" target="_blank" rel="noopener">Virar membro no YouTube</a> (a partir de R$ 3,99 por mês).';
    box.append(...(sessao ? [] : [g]), dica, inp, btn, err, links); root.append(box);
  }

  (async function () {
    const m = /#sessao=([^&]*)/.exec(location.hash);
    if (m) { // voltou do login com Google
      const hash0 = location.hash; history.replaceState(null, "", location.pathname + location.search);
      const v = decodeURIComponent(m[1]); const dm = /[&]d=([^&]*)/.exec(hash0);
      if (v === "erro") return portao("Não consegui entrar com o Google agora. Tente de novo ou use só o código." + (dm ? " (detalhe: " + decodeURIComponent(dm[1]) + ")" : ""));
      localStorage.setItem(SES, v);
    }
    const sessao = localStorage.getItem(SES), salvo = localStorage.getItem(KEY);
    if (sessao) { // a conta ja digitou o codigo deste mes?
      const r = await api("acesso", { s: sessao });
      if (r && r.ok) { try { const p = await abrir(r.codigo); if (p) { localStorage.setItem(KEY, r.codigo); return iniciar(p); } } catch (e) {} }
      if (r && r.erro === "sessao") localStorage.removeItem(SES);
    }
    if (salvo) {
      try { const p = await abrir(salvo); if (p) { const s2 = localStorage.getItem(SES); if (s2) api("resgatar", { s: s2, codigo: salvo }); return iniciar(p); } } catch (e) {}
      localStorage.removeItem(KEY); return portao("O código mudou. Digite o código do mês atual.");
    }
    portao();
  })();
})();
