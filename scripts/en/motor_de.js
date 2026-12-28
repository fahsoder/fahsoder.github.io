// Versao em alemao: traduz na hora o que os scripts do site escrevem na tela (o HTML das paginas ja vem pronto do scripts/en/en.py).
// GERADO por scripts/en/en.py a partir de scripts/en/motor.js e js.txt. Nao edite en/i18n.js.
(function () {
  var D = /*DIC*/{};
  var U = { ano: "Jahr", anos: "Jahren", "mês": "Monat", meses: "Monaten", semana: "Woche", semanas: "Wochen", dia: "Tag", dias: "Tagen", hora: "Stunde", horas: "Stunden", minuto: "Minute", minutos: "Minuten" };
  function rc(s) { var i = s.lastIndexOf(" "); return i < 0 ? T(s) : (RA[s.slice(0, i)] || T(s.slice(0, i))) + " " + T(s.slice(i + 1)); }   // "raca classe"
  var RA = { Humano: "Mensch", "Anão": "Zwerg", "Elfo Noturno": "Nachtelf", "Morto-vivo": "Untoter", Renegado: "Untoter", Gnomo: "Gnom", Taurino: "Tauren" };
  function pe(n) { return n + (+n === 1 ? " Teil" : " Teile"); }
  function onde(s) { return s.split(" ou ").map(function (x) { return x.split(" · ").map(T).join(" · "); }).join(" oder "); }
  var R = [
    [/^há (\d+) ([a-zê]+)$/, function (m, n, u) { return "vor " + n + " " + (U[u] || u); }],
    [/^Última novidade detectada (.+)\.$/, function (m, a) { return "Letzte Neuerung gefunden: " + T(a) + "."; }],
    [/^Assistir: (.+)$/, "Ansehen: $1"], [/^Novo: (.+)$/, "Neu: $1"],
    [/^Nível (\d+)\/(\d+)(.*)$/, "Rang $1/$2$3"],
    [/^Nível (\d+) · (.+?)( · <.+>)?$/, function (m, n, x, g) { return "Stufe " + n + " · " + rc(x) + (g || ""); }],
    [/^Nível (\d+)$/, "Stufe $1"],
    [/^Requer (\d+) pontos em (.+) \(você tem (\d+)\)\.$/, "Benötigt $1 Punkte in $2 (du hast $3)."],
    [/^Requer (.+) completo\.$/, "Benötigt $1 auf dem höchsten Rang."],
    [/^(.+), (\d+) de (\d+)$/, "$1, $2 von $3"],
    [/^Anotação de (.+)$/, "Notiz zu $1"], [/^Remover (.+)$/, "$1 entfernen"], [/^Abrir (.+) no Wowhead$/, "$1 auf Wowhead öffnen"],
    [/^Região (\w+) · dados de quando o personagem deslogou pela última vez \((.*)\) · talentos: (.+)\. Passe o mouse .+$/, function (m, r, d, t) {
      return "Region " + r + " · Daten vom letzten Ausloggen des Charakters (" + d + ") · Talente: " + t.replace(/(\d+) em ([^,]+)/g, function (y, n, a) { return n + " in " + T(a); }) + ". Fahr mit der Maus über die Gegenstände, um den Tooltip zu sehen, und klick, um sie auf Wowhead zu öffnen."; }],
    [/^([^:·]+): (\d+)\/(\d+)$/, function (m, a, b, c) { return T(a) + ": " + b + "/" + c; }],
    [/^(Tanque|Curador|Dano): (\d+)$/, function (m, a, n) { return T(a) + ": " + n; }],
    [/^(.+?) · nível (\d+)$/, function (m, a, n) { return T(a) + " · Stufe " + n; }], [/^· nível (\d+)$/, "· Stufe $1"],
    [/^(.+) \(nível (\d+)\)$/, "$1 (Stufe $2)"],
    [/^(\d+) de (\d+) \((\d+)%\)$/, "$1 von $2 ($3%)"],
    [/^Conjuntos de masmorra para (.+) \((.+)\), do nível mais baixo ao mais alto\. .+$/, function (m, c, a) { return "Dungeonsets für " + T(c) + " (" + T(a) + "), von der niedrigsten zur höchsten Stufe. Die Boni findest du im Simulator."; }],
    [/^([✔·] )?(\d) peças: ?(.*)$/, function (m, a, n, t) { return (a || "") + pe(n) + ":" + (t ? " " + T(t) : ""); }],
    [/^(.+) · (\d+)\/(\d+) peças$/, "$1 · $2/$3 Teile"], [/^(\d) peça\(s\)$/, function (m, n) { return pe(n); }],
    [/^Conjunto de raide \((.+)\)$/, function (m, p) { return "Raidset (" + T(p) + ")"; }],
    [/^(.+) no 300 \(profissão que fabrica o conjunto\)$/, function (m, p) { return T(p) + " auf 300 (der Beruf, der das Set herstellt)"; }],
    [/^Falta: (.+)$/, function (m, l) { return "Es fehlt: " + l.split("; ").map(function (x) { return x.replace(/ \((.+)\)$/, function (y, o) { return " (" + onde(o) + ")"; }); }).join("; "); }],
    [/^Toda peça fabricada .+ usa (\d) por vez( \(2 com a Vagem Desperta\))?\.$/, function (m, n, v) { return "Jedes hergestellte Teil ist einzigartig anlegbar (Artisan's Tier): Du kannst nur " + n + " gleichzeitig tragen" + (v ? " (2 mit der Erwachenden Samenkapsel)" : "") + "."; }],
    [/^Pegar o equipamento de (.+)$/, "Ausrüstung von $1 übernehmen"], [/^Arma (\d)$/, "Waffe $1"],
    [/^Grupo (\d+)$/, "Gruppe $1"], [/^Grupo (\d+): (.+)$/, function (m, n, l) { return "Gruppe " + n + ": " + l.replace(/\((\S+) ([^)]+)\)/g, function (y, c, s) { return "(" + T(c) + " " + T(s) + ")"; }); }],
    [/^Sem grupo: (.+)$/, "Ohne Gruppe: $1"], [/^(\d+)\/(\d+) jogadores$/, "$1/$2 Spieler"],
    [/^Tem (\d+) jogador\(es\) a mais do que cabe na raide\.$/, "$1 Spieler mehr, als in den Raid passen."],
    [/^Poucos (tanques|curadores) para (\d+) jogadores \(referência geral: (\d+) a (\d+)\)\.$/, function (m, q, n, a, b) { return "Zu wenige " + (q === "tanques" ? "Tanks" : "Heiler") + " für " + n + " Spieler (allgemeiner Richtwert: " + a + " bis " + b + ")."; }],
    [/^(.+) 300: (\d+)\/(\d+) prontos$/, function (m, p, a, b) { return T(p) + " 300: " + a + "/" + b + " bereit"; }],
    [/^(\S+ — )(\S+) (.+)$/, function (m, n, c, s) { return D[c] ? n + T(c) + " " + T(s) : m; }],
    [/^(Couraria|Alfaiataria|Ferraria) \+ (.+)$/, function (m, a, b) { return T(a) + " + " + T(b); }],
    [/^(\S+) faz o conjunto de raide de (\S+)\. (\S+) é o par natural \((.+)\)\. E todo mundo vai precisar de um encantador\.$/, function (m, a, c, b, q) {
      return T(a) + " stellt das Raidset her (" + T(c) + "). " + T(b) + " passt am besten dazu (" + (/desencanta/.test(q) ? "du entzauberst, was du herstellst, und gewinnst so die Essenz für das Set" : "liefert die Materialien für das Set") + "). Und alle werden einen Verzauberer brauchen."; }],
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
    if (n.nodeName === "IMG" && /\/de\/assets\//.test(n.src)) n.src = n.src.replace("/de/assets/", "/assets/");
    for (var c = n.firstChild; c; c = c.nextSibling) no(c);
  }
  new MutationObserver(function (l) {
    l.forEach(function (m) { if (m.type === "childList") [].forEach.call(m.addedNodes, no); else if (m.type === "attributes") attr(m.target, m.attributeName); else texto(m.target); });
  }).observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: AT });
  var cf = window.confirm; window.confirm = function (s) { return cf.call(window, T(String(s))); };
  try { var cb = navigator.clipboard, w = cb.writeText.bind(cb); cb.writeText = function (t) { return w(String(t).split("\n").map(T).join("\n")); }; } catch (e) {}
})();
