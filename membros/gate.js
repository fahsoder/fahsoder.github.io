// Porta da area de membros: abre o pacote criptografado com o codigo do mes (tudo no navegador; nada de login).
(function () {
  const root = document.getElementById("membros");
  const KEY = "murloc_codigo";
  const norm = (s) => s.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const WORKER = "https://omurloc-armory.fahsoder.workers.dev/";
  const un64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  let pacote = null;

  async function abrir(codigo) {
    if (!pacote) pacote = await (await fetch("pacote.json", { cache: "no-cache" })).json();
    const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(norm(codigo)), "PBKDF2", false, ["deriveKey"]);
    const kek = await crypto.subtle.deriveKey({ name: "PBKDF2", salt: un64(pacote.salt), iterations: pacote.it, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
    let dek;
    try { dek = await crypto.subtle.decrypt({ name: "AES-GCM", iv: un64(pacote.wiv) }, kek, un64(pacote.w)); } catch (e) { return null; }
    const key = await crypto.subtle.importKey("raw", dek, "AES-GCM", false, ["decrypt"]);
    const txt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: un64(pacote.iv) }, key, un64(pacote.ct));
    return JSON.parse(new TextDecoder().decode(txt));
  }

  function iniciar(p) {
    root.replaceChildren();
    const st = document.createElement("style"); st.textContent = p.css; document.head.append(st);
    const sair = document.createElement("button");
    sair.className = "mb-btn sm mb-sair"; sair.textContent = "Trocar código";
    sair.onclick = () => { localStorage.removeItem(KEY); location.reload(); };
    root.append(sair);
    new Function("dados", "root", p.js)(p.dados, root);
  }

  function portao(msgInicial) {
    root.replaceChildren();
    const box = document.createElement("div"); box.className = "mb-card mb-gate";
    box.innerHTML = '<h3>Entrar na área de membros</h3><p class="mb-muted">Digite o código do mês. Quem é membro do clube do canal encontra ele no post exclusivo para membros no YouTube. No mês de lançamento o código é aberto para todo mundo, veja no canal.</p>';
    const inp = document.createElement("input"); inp.type = "text"; inp.placeholder = "CÓDIGO DO MÊS"; inp.autocomplete = "off"; inp.spellcheck = false;
    const err = document.createElement("p"); err.className = "mb-err"; err.textContent = msgInicial || "";
    const btn = document.createElement("button"); btn.className = "mb-btn"; btn.textContent = "Entrar";
    const go = async () => {
      if (norm(inp.value).length < 6) { err.textContent = "Digite o código completo."; return; }
      btn.disabled = true; err.textContent = "Abrindo…";
      let p = null; try { p = await abrir(inp.value); } catch (e) { err.textContent = "Não consegui carregar a área de membros. Tente de novo."; btn.disabled = false; return; }
      if (!p) { err.textContent = "Código incorreto ou de um mês anterior."; btn.disabled = false; return; }
      localStorage.setItem(KEY, inp.value); iniciar(p);
    };
    btn.onclick = go; inp.onkeydown = (e) => { if (e.key === "Enter") go(); };
    const links = document.createElement("p"); links.className = "mb-muted";
    links.innerHTML = 'Ainda não é membro? <a href="https://www.youtube.com/@omurloc/join" target="_blank" rel="noopener">Virar membro no YouTube</a> (a partir de R$ 3,99 por mês).';
    const yt = document.createElement("button"); yt.className = "mb-btn"; yt.style.margin = "0 8px 0 0"; yt.textContent = "Entrar com YouTube";
    yt.onclick = () => { location.href = WORKER + "login?ret=" + encodeURIComponent(location.origin + location.pathname); };
    const dica = document.createElement("p"); dica.className = "mb-muted";
    dica.textContent = "Se você é membro do clube, o botão confere sua assinatura no YouTube e abre a área sozinho. O site só lê o seu canal naquele instante e não guarda nada.";
    box.append(yt, dica, document.createElement("hr"), inp, btn, err, links); root.append(box);
  }

  (async function () {
    const m = /#acesso=([^&]*)/.exec(location.hash);
    if (m) { // volta do login com YouTube
      const hash0 = location.hash; history.replaceState(null, "", location.pathname + location.search);
      const v = decodeURIComponent(m[1]); const dm = /[&]d=([^&]*)/.exec(hash0); const det = dm ? " (detalhe: " + decodeURIComponent(dm[1]) + ")" : "";
      if (v === "nao-membro") return portao("Esse canal não está na lista de membros. Vire membro no YouTube e tente de novo, ou use o código do mês.");
      if (v === "erro") return portao("Não consegui conferir agora. Tente de novo ou use o código do mês." + det);
      try { const p = await abrir(v); if (p) { localStorage.setItem(KEY, v); return iniciar(p); } } catch (e) {}
      return portao("Você é membro, mas o código do mês ainda não foi atualizado. Avise o canal.");
    }
    const salvo = localStorage.getItem(KEY);
    if (salvo) { try { const p = await abrir(salvo); if (p) return iniciar(p); } catch (e) {} localStorage.removeItem(KEY); return portao("O código mudou. Digite o código do mês atual."); }
    portao();
  })();
})();
