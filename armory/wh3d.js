// Gera o link do Dressing Room do Wowhead Forever (versao 15 do codigo) com o personagem e os itens do Armory.
// Espelha o codificador do proprio Wowhead (calc.js); validado contra ele (ver testes).
(function (G) {
  const ENC = "0zMcmVokRsaqbdrfwihuGINALpTjnyxtgevElBCDFHJKOPQSUWXYZ123456789", MX = 58, D = "8", D0 = "9", ZI = "7", VERSAO = 15, NOPC = 50;
  const val = (n) => ENC.charAt(n);
  function lng(t) {
    t = Math.max(0, Math.floor(+t || 0));
    if (t <= MX) return val(t);
    const r = [t]; let n;
    while (r[0] > MX) { n = Math.floor(r[0] / MX); r[0] -= n * MX; r.unshift(n); }
    return r.map(val).join("");
  }
  function zeros(s) {
    let i = "", r = 0;
    for (const c of s) {
      if (c === "0") { r++; continue; }
      if (r) { if (r < 2) i += "0"; else if (r > MX) i += D0 + D0 + ENC.charAt(r - MX); else i += D0 + ENC.charAt(r); r = 0; }
      i += c;
    }
    return i;
  }
  function zeroDel(s) {
    const t = s.split(""); let i = "", skip = false, n = 0;
    for (let a = 0; a <= t.length; a++) {
      if (skip) { skip = false; continue; }
      if (t[a] === "0" && t[a + 1] === D) { n++; skip = true; }
      else {
        if (n) { if (n < 2) i += "08"; else if (n > MX) i += ZI + ZI + ENC.charAt(n - MX); else i += ZI + ENC.charAt(n); n = 0; }
        if (a < t.length) i += t[a];
      }
    }
    return i;
  }
  // c = { race, gender, cls, level, equip: {slotId: itemId}, cust: [[opcao, escolha],...] }
  function hash(c) {
    const e = c.equip || {}, cu = c.cust || [];
    let s = val(VERSAO) + lng(c.race) + D + val(c.gender || 0) + val(c.cls) + val(0) + lng(c.level || 1) + D + val(0) + val(0) + lng(0) + D;
    for (let i = 0; i < NOPC; i++) { const p = cu[i] || [0, 0]; s += lng(p[0]) + D + lng(p[1]) + (i < NOPC - 1 ? D : ""); }
    for (let k = 1; k <= 14; k++) { s += D + lng(e[k] || 0) + D + lng(0); if (k === 12 || k === 13) s += D + lng(0); }
    s += D + val(0) + D + val(0) + D + val(0);
    return zeroDel(zeros(s));
  }
  G.WH3D = { hash, url: (c) => "https://www.wowhead.com/forever/dressing-room#" + hash(c) };
})(typeof window !== "undefined" ? window : globalThis);
