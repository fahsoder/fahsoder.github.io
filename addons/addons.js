(function () {
  var cards = [].slice.call(document.querySelectorAll('#agrade .addon-card')), chips = [].slice.call(document.querySelectorAll('.chip')), q = document.getElementById('aq'), vazio = document.getElementById('avazio'), cat = '*';
  function filtra() {
    var t = (q.value || '').trim().toLowerCase(), n = 0;
    cards.forEach(function (c) {
      var ok = (cat === '*' || c.dataset.cat === cat) && (!t || c.dataset.n.indexOf(t) > -1 || c.textContent.toLowerCase().indexOf(t) > -1);
      c.hidden = !ok; if (ok) n++;
    });
    vazio.hidden = n > 0;
  }
  chips.forEach(function (b) { b.addEventListener('click', function () { chips.forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); cat = b.dataset.cat; filtra(); }); });
  q.addEventListener('input', filtra);
})();
