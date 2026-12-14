// Quem ja entrou como membro (codigo do mes aceito neste aparelho) nao precisa do botao Inscrever-se.
try { if (localStorage.getItem("murloc_codigo")) document.querySelectorAll(".top .btn.sub").forEach(function (b) { b.style.display = "none"; }); } catch (e) {}
