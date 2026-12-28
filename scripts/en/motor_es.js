// Versao em espanhol: traduz na hora o que os scripts do site escrevem na tela (o HTML das paginas ja vem pronto do scripts/en/en.py).
// GERADO por scripts/en/en.py a partir de scripts/en/motor.js e js.txt. Nao edite en/i18n.js.
(function () {
  var D = /*DIC*/{};
  var U = { ano: "año", anos: "años", "mês": "mes", meses: "meses", semana: "semana", semanas: "semanas", dia: "día", dias: "días", hora: "hora", horas: "horas", minuto: "minuto", minutos: "minutos" };
  function rc(s) { var i = s.lastIndexOf(" "); return i < 0 ? T(s) : (RA[s.slice(0, i)] || T(s.slice(0, i))) + " " + T(s.slice(i + 1)); }   // "raca classe"
  var RA = { Humano: "Humano", "Anão": "Enano", "Elfo Noturno": "Elfo de la noche", "Morto-vivo": "No-muerto", Renegado: "No-muerto", Gnomo: "Gnomo", Taurino: "Tauren", Troll: "Trol", Orc: "Orco" };
  function pe(n) { return n + (+n === 1 ? " pieza" : " piezas"); }
  function onde(s) { return s.split(" ou ").map(function (x) { return x.split(" · ").map(T).join(" · "); }).join(" o "); }
  var R = [
    [/^há (\d+) ([a-zê]+)$/, function (m, n, u) { return "hace " + n + " " + (U[u] || u); }],
    [/^Última novidade detectada (.+)\.$/, function (m, a) { return "Última novedad detectada " + T(a) + "."; }],
    [/^Assistir: (.+)$/, "Ver: $1"], [/^Novo: (.+)$/, "Nuevo: $1"],
    [/^Nível (\d+)\/(\d+)(.*)$/, "Rango $1/$2$3"],
    [/^Nível (\d+) · (.+?)( · <.+>)?$/, function (m, n, x, g) { return "Nivel " + n + " · " + rc(x) + (g || ""); }],
    [/^Nível (\d+)$/, "Nivel $1"],
    [/^Requer (\d+) pontos em (.+) \(você tem (\d+)\)\.$/, "Requiere $1 puntos en $2 (tienes $3)."],
    [/^Requer (.+) completo\.$/, "Requiere $1 al rango máximo."],
    [/^(.+), (\d+) de (\d+)$/, "$1, $2 de $3"],
    [/^Anotação de (.+)$/, "Nota de $1"], [/^Remover (.+)$/, "Quitar $1"], [/^Abrir (.+) no Wowhead$/, "Abrir $1 en Wowhead"],
    [/^Região (\w+) · dados de quando o personagem deslogou pela última vez \((.*)\) · talentos: (.+)\. Passe o mouse .+$/, function (m, r, d, t) {
      return "Región " + r + " · datos de la última desconexión del personaje (" + d + ") · talentos: " + t.replace(/(\d+) em ([^,]+)/g, function (y, n, a) { return n + " en " + T(a); }) + ". Pasa el ratón por los objetos para ver su descripción y haz clic para abrirlos en Wowhead."; }],
    [/^([^:·]+): (\d+)\/(\d+)$/, function (m, a, b, c) { return T(a) + ": " + b + "/" + c; }],
    [/^(Tanque|Curador|Dano): (\d+)$/, function (m, a, n) { return T(a) + ": " + n; }],
    [/^(.+?) · nível (\d+)$/, function (m, a, n) { return T(a) + " · nivel " + n; }], [/^· nível (\d+)$/, "· nivel $1"],
    [/^(.+) \(nível (\d+)\)$/, "$1 (nivel $2)"],
    [/^(\d+) de (\d+) \((\d+)%\)$/, "$1 de $2 ($3%)"],
    [/^Conjuntos de masmorra para (.+) \((.+)\), do nível mais baixo ao mais alto\. .+$/, function (m, c, a) { return "Conjuntos de mazmorra para " + T(c) + " (" + T(a) + "), del nivel más bajo al más alto. Los bonus están en el simulador."; }],
    [/^([✔·] )?(\d) peças: ?(.*)$/, function (m, a, n, t) { return (a || "") + pe(n) + ":" + (t ? " " + T(t) : ""); }],
    [/^(.+) · (\d+)\/(\d+) peças$/, "$1 · $2/$3 piezas"], [/^(\d) peça\(s\)$/, function (m, n) { return pe(n); }],
    [/^Conjunto de raide \((.+)\)$/, function (m, p) { return "Conjunto de banda (" + T(p) + ")"; }],
    [/^(.+) no 300 \(profissão que fabrica o conjunto\)$/, function (m, p) { return T(p) + " a 300 (la profesión que fabrica el conjunto)"; }],
    [/^Falta: (.+)$/, function (m, l) { return "Falta: " + l.split("; ").map(function (x) { return x.replace(/ \((.+)\)$/, function (y, o) { return " (" + onde(o) + ")"; }); }).join("; "); }],
    [/^Toda peça fabricada .+ usa (\d) por vez( \(2 com a Vagem Desperta\))?\.$/, function (m, n, v) { return "Cada pieza fabricada es Unique-Equipped (Artisan's Tier): solo puedes llevar " + n + " a la vez" + (v ? " (2 con la Rousing Seed Pod)" : "") + "."; }],
    [/^Pegar o equipamento de (.+)$/, "Usar el equipo de $1"], [/^Arma (\d)$/, "Arma $1"],
    [/^Grupo (\d+)$/, "Grupo $1"], [/^Grupo (\d+): (.+)$/, function (m, n, l) { return "Grupo " + n + ": " + l.replace(/\((\S+) ([^)]+)\)/g, function (y, c, s) { return "(" + T(c) + " " + T(s) + ")"; }); }],
    [/^Sem grupo: (.+)$/, "Sin grupo: $1"], [/^(\d+)\/(\d+) jogadores$/, "$1/$2 jugadores"],
    [/^Tem (\d+) jogador\(es\) a mais do que cabe na raide\.$/, "Hay $1 jugador(es) de más para esta banda."],
    [/^Poucos (tanques|curadores) para (\d+) jogadores \(referência geral: (\d+) a (\d+)\)\.$/, function (m, q, n, a, b) { return "Pocos " + (q === "tanques" ? "tanques" : "sanadores") + " para " + n + " jugadores (referencia general: de " + a + " a " + b + ")."; }],
    [/^(.+) 300: (\d+)\/(\d+) prontos$/, function (m, p, a, b) { return T(p) + " 300: " + a + "/" + b + " listos"; }],
    [/^(\S+ — )(\S+) (.+)$/, function (m, n, c, s) { return D[c] ? n + T(c) + " " + T(s) : m; }],
    [/^(Couraria|Alfaiataria|Ferraria) \+ (.+)$/, function (m, a, b) { return T(a) + " + " + T(b); }],
    [/^(\S+) faz o conjunto de raide de (\S+)\. (\S+) é o par natural \((.+)\)\. E todo mundo vai precisar de um encantador\.$/, function (m, a, c, b, q) {
      return T(a) + " fabrica el conjunto de banda de " + T(c) + ". " + T(b) + " es la pareja natural (" + (/desencanta/.test(q) ? "desencantas lo que fabricas y consigues la Essence del conjunto" : "da los materiales del conjunto") + "). Y todo el mundo necesitará un encantador."; }],
    [/^(.+): (.+)$/, function (m, a, b) { return D[a] && D[b] ? D[a] + ": " + D[b] : m; }],
    [/^\((\S+(?: \S+)?)\)$/, function (m, a) { return "(" + T(a) + ")"; }],
    [/^\(([^)]+)\) · (.+)$/, function (m, a, b) { return "(" + T(a) + ") · " + onde(b); }],
    [/^(.+) \((\d+)\)$/, function (m, a, n) { return T(a) + " (" + n + ")"; }]
  ];
  function tr(s) {
    if (Object.prototype.hasOwnProperty.call(D, s)) return D[s];
    for (var i = 0; i < R.length; i++) if (R[i][0].test(s)) { var v = s.replace(R[i][0], R[i][1]); if (v !== s) return v; }
    if (s.indexOf(" · ") > 0) return s.split(" · ").map(T).join(" · ");
    return s;
  }
  function T(s) {
    var m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s); if (!m[2] || !/[A-Za-zÀ-ÿ]/.test(m[2])) return s;
    var a = m[2].replace(/\s+/g, " "), b = tr(a); return b === a ? s : m[1] + b + m[3];
  }
  window.MT = { t: T, dic: function (x) { for (var k in x) if (!D[k]) D[k] = x[k]; } };
  var AT = ["placeholder", "title", "aria-label", "alt"], PULA = { SCRIPT: 1, STYLE: 1, TEXTAREA: 1 };
  function texto(n) { var p = n.parentNode; if (p && PULA[p.nodeName]) return; var v = T(n.data); if (v === n.data) return; if (p && p.nodeName === "OPTION" && !p.hasAttribute("value")) p.setAttribute("value", n.data.trim()); n.data = v; }   // o valor da opcao continua em portugues: os scripts usam
  function attr(e, a) { var v = e.getAttribute(a); if (v) { var w = T(v); if (w !== v) e.setAttribute(a, w); } }
  function no(n) {
    if (n.nodeType === 3) return texto(n);
    if (n.nodeType !== 1 || PULA[n.nodeName]) return;
    AT.forEach(function (a) { attr(n, a); });
    if (n.nodeName === "IMG" && /\/es\/assets\//.test(n.src)) n.src = n.src.replace("/es/assets/", "/assets/");
    for (var c = n.firstChild; c; c = c.nextSibling) no(c);
  }
  new MutationObserver(function (l) {
    l.forEach(function (m) { if (m.type === "childList") [].forEach.call(m.addedNodes, no); else if (m.type === "attributes") attr(m.target, m.attributeName); else texto(m.target); });
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: AT });
  var cf = window.confirm; window.confirm = function (s) { return cf.call(window, T(String(s))); };
  try { var cb = navigator.clipboard, w = cb.writeText.bind(cb); cb.writeText = function (t) { return w(String(t).split("\n").map(T).join("\n")); }; } catch (e) {}
})();
