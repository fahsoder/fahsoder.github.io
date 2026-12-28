// Versao em ingles: traduz na hora o que os scripts do site escrevem na tela (o HTML das paginas ja vem pronto do scripts/en/en.py).
// GERADO por scripts/en/en.py a partir de scripts/en/motor.js e js.txt. Nao edite en/i18n.js.
(function () {
  var D = /*DIC*/{};
  var U = { ano: "year", anos: "years", "mês": "month", meses: "months", semana: "week", semanas: "weeks", dia: "day", dias: "days", hora: "hour", horas: "hours", minuto: "minute", minutos: "minutes" };
  function rc(s) { var i = s.lastIndexOf(" "); return i < 0 ? T(s) : (RA[s.slice(0, i)] || T(s.slice(0, i))) + " " + T(s.slice(i + 1)); }   // "raca classe"
  var RA = { Humano: "Human", "Anão": "Dwarf", "Elfo Noturno": "Night Elf", "Morto-vivo": "Undead", Renegado: "Undead", Gnomo: "Gnome", Taurino: "Tauren" };
  function pe(n) { return n + (+n === 1 ? " piece" : " pieces"); }
  function onde(s) { return s.split(" ou ").map(function (x) { return x.split(" · ").map(T).join(" · "); }).join(" or "); }
  var R = [
    [/^há (\d+) ([a-zê]+)$/, function (m, n, u) { return n + " " + (U[u] || u) + " ago"; }],
    [/^Última novidade detectada (.+)\.$/, function (m, a) { return "Latest update found " + T(a) + "."; }],
    [/^Assistir: (.+)$/, "Watch: $1"], [/^Novo: (.+)$/, "New: $1"],
    [/^Nível (\d+)\/(\d+)(.*)$/, "Rank $1/$2$3"],
    [/^Nível (\d+) · (.+?)( · <.+>)?$/, function (m, n, x, g) { return "Level " + n + " · " + rc(x) + (g || ""); }],
    [/^Nível (\d+)$/, "Level $1"],
    [/^Requer (\d+) pontos em (.+) \(você tem (\d+)\)\.$/, "Requires $1 points in $2 (you have $3)."],
    [/^Requer (.+) completo\.$/, "Requires $1 at max rank."],
    [/^(.+), (\d+) de (\d+)$/, "$1, $2 of $3"],
    [/^Anotação de (.+)$/, "Note for $1"], [/^Remover (.+)$/, "Remove $1"], [/^Abrir (.+) no Wowhead$/, "Open $1 on Wowhead"],
    [/^Região (\w+) · dados de quando o personagem deslogou pela última vez \((.*)\) · talentos: (.+)\. Passe o mouse .+$/, function (m, r, d, t) {
      return "Region " + r + " · data from the character's last logout (" + d + ") · talents: " + t.replace(/(\d+) em ([^,]+)/g, function (y, n, a) { return n + " in " + T(a); }) + ". Hover over the items to see the tooltip and click to open on Wowhead."; }],
    [/^([^:·]+): (\d+)\/(\d+)$/, function (m, a, b, c) { return T(a) + ": " + b + "/" + c; }],
    [/^(Tanque|Curador|Dano): (\d+)$/, function (m, a, n) { return T(a) + ": " + n; }],
    [/^(.+?) · nível (\d+)$/, function (m, a, n) { return T(a) + " · level " + n; }], [/^· nível (\d+)$/, "· level $1"],
    [/^(.+) \(nível (\d+)\)$/, "$1 (level $2)"],
    [/^(\d+) de (\d+) \((\d+)%\)$/, "$1 of $2 ($3%)"],
    [/^Conjuntos de masmorra para (.+) \((.+)\), do nível mais baixo ao mais alto\. .+$/, function (m, c, a) { return "Dungeon sets for " + T(c) + " (" + T(a) + "), from lowest to highest level. The bonuses are in the simulator."; }],
    [/^([✔·] )?(\d) peças: ?(.*)$/, function (m, a, n, t) { return (a || "") + pe(n) + ":" + (t ? " " + T(t) : ""); }],
    [/^(.+) · (\d+)\/(\d+) peças$/, "$1 · $2/$3 pieces"], [/^(\d) peça\(s\)$/, function (m, n) { return pe(n); }],
    [/^Conjunto de raide \((.+)\)$/, function (m, p) { return "Raid set (" + T(p) + ")"; }],
    [/^(.+) no 300 \(profissão que fabrica o conjunto\)$/, function (m, p) { return T(p) + " at 300 (the profession that crafts the set)"; }],
    [/^Falta: (.+)$/, function (m, l) { return "Missing: " + l.split("; ").map(function (x) { return x.replace(/ \((.+)\)$/, function (y, o) { return " (" + onde(o) + ")"; }); }).join("; "); }],
    [/^Toda peça fabricada .+ usa (\d) por vez( \(2 com a Vagem Desperta\))?\.$/, function (m, n, v) { return "Every crafted piece is Unique-Equipped (Artisan's Tier): you can only wear " + n + " at a time" + (v ? " (2 with the Rousing Seed Pod)" : "") + "."; }],
    [/^Pegar o equipamento de (.+)$/, "Use $1's gear"], [/^Arma (\d)$/, "Weapon $1"],
    [/^Grupo (\d+)$/, "Group $1"], [/^Grupo (\d+): (.+)$/, function (m, n, l) { return "Group " + n + ": " + l.replace(/\((\S+) ([^)]+)\)/g, function (y, c, s) { return "(" + T(c) + " " + T(s) + ")"; }); }],
    [/^Sem grupo: (.+)$/, "No group: $1"], [/^(\d+)\/(\d+) jogadores$/, "$1/$2 players"],
    [/^Tem (\d+) jogador\(es\) a mais do que cabe na raide\.$/, "$1 more player(s) than the raid can hold."],
    [/^Poucos (tanques|curadores) para (\d+) jogadores \(referência geral: (\d+) a (\d+)\)\.$/, function (m, q, n, a, b) { return "Too few " + (q === "tanques" ? "tanks" : "healers") + " for " + n + " players (general reference: " + a + " to " + b + ")."; }],
    [/^(.+) 300: (\d+)\/(\d+) prontos$/, function (m, p, a, b) { return T(p) + " 300: " + a + "/" + b + " ready"; }],
    [/^(\S+ — )(\S+) (.+)$/, function (m, n, c, s) { return D[c] ? n + T(c) + " " + T(s) : m; }],
    [/^(Couraria|Alfaiataria|Ferraria) \+ (.+)$/, function (m, a, b) { return T(a) + " + " + T(b); }],
    [/^(\S+) faz o conjunto de raide de (\S+)\. (\S+) é o par natural \((.+)\)\. E todo mundo vai precisar de um encantador\.$/, function (m, a, c, b, q) {
      return T(a) + " makes the " + T(c) + " raid set. " + T(b) + " is the natural pair (" + (/desencanta/.test(q) ? "you disenchant what you craft and make the set's Essence" : "it provides the set's materials") + "). And everyone will need an enchanter."; }],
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
    if (n.nodeName === "IMG" && /\/en\/assets\//.test(n.src)) n.src = n.src.replace("/en/assets/", "/assets/");
    for (var c = n.firstChild; c; c = c.nextSibling) no(c);
  }
  new MutationObserver(function (l) {
    l.forEach(function (m) { if (m.type === "childList") [].forEach.call(m.addedNodes, no); else if (m.type === "attributes") attr(m.target, m.attributeName); else texto(m.target); });
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: AT });
  var cf = window.confirm; window.confirm = function (s) { return cf.call(window, T(String(s))); };
  try { var cb = navigator.clipboard, w = cb.writeText.bind(cb); cb.writeText = function (t) { return w(String(t).split("\n").map(T).join("\n")); }; } catch (e) {}
})();
