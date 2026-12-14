/* Calculadora da maquininha: tudo em centavos; nada sai do aparelho (as taxas ficam salvas só neste navegador). */
(function () {
  "use strict";
  var doc = document;
  var form = doc.getElementById("calc");
  if (!form) return;
  var valorIn = doc.getElementById("calc-valor");
  var nSel = doc.getElementById("calc-n");
  var mesIn = doc.getElementById("calc-mes");
  var anoRes = doc.getElementById("calc-ano-res");
  var taxasIn = {};
  form.querySelectorAll("[data-taxa-in]").forEach(function (i) { taxasIn[i.getAttribute("data-taxa-in")] = i; });
  var CHAVE = "calc-maquininha";
  var parceladoEditado = false;

  var brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
  function reais(c) { return brl.format(c / 100); }
  // "1.234,56" / "1234.5" / "100" -> centavos
  function centavos(txt) {
    var s = String(txt || "").replace(/[^\d,.]/g, "");
    if (!s) return 0;
    var virg = s.lastIndexOf(","), ponto = s.lastIndexOf(".");
    var dec = virg > ponto ? "," : ponto > -1 && s.length - ponto - 1 <= 2 && s.split(".").length === 2 && virg === -1 ? "." : ",";
    var partes = s.split(dec);
    var inteiro = partes[0].replace(/[.,]/g, "") || "0";
    var frac = (partes[1] || "").replace(/[.,]/g, "").slice(0, 2);
    while (frac.length < 2) frac += "0";
    return Math.min(parseInt(inteiro, 10) * 100 + parseInt(frac, 10), 99999999999);
  }
  function pct(txt) {
    var n = parseFloat(String(txt || "").replace(/[^\d,.]/g, "").replace(",", "."));
    if (!isFinite(n) || n < 0) return 0;
    return Math.min(n, 99);
  }
  function pctTxt(n) { return String(Math.round(n * 100) / 100).replace(".", ","); }
  function parceladoPadrao(n) { return Math.round((3.99 + (n - 1) * 1.0) * 100) / 100; }

  function linha(forma, valorC, taxa) {
    var li = form.querySelector('.calc-row[data-forma="' + forma + '"]');
    if (!li) return;
    var fica = Math.round(valorC * taxa / 100);
    var pill = li.querySelector("[data-taxa]");
    pill.textContent = pctTxt(taxa) + "%";
    pill.setAttribute("aria-label", pill.getAttribute("aria-label").replace(/[\d,]+%$/, pctTxt(taxa) + "%"));
    li.querySelector("[data-recebe]").textContent = reais(valorC - fica);
    var sub = li.querySelector("[data-sub]"), cobre = li.querySelector("[data-cobre]");
    if (taxa > 0) {
      sub.innerHTML = "";
      sub.append(document.createTextNode(form.getAttribute("data-fica") + " "));
      var b = doc.createElement("b"); b.textContent = reais(fica); sub.append(b);
      cobre.hidden = false; cobre.innerHTML = "";
      cobre.append(document.createTextNode(form.getAttribute("data-cobre") + " "));
      var b2 = doc.createElement("b"); b2.textContent = reais(Math.ceil(valorC / (1 - taxa / 100))); cobre.append(b2);
    } else {
      sub.textContent = form.getAttribute("data-sem-taxa");
      cobre.hidden = true;
    }
    return valorC - fica;
  }

  function calcular() {
    var n = parseInt(nSel.value, 10);
    form.querySelectorAll("[data-n]").forEach(function (e) { e.textContent = n + "x"; });
    var v = centavos(valorIn.value);
    var t = {};
    Object.keys(taxasIn).forEach(function (k) { t[k] = pct(taxasIn[k].value); });
    var recebidos = {};
    ["pix", "debito", "credito", "parcelado"].forEach(function (f) { recebidos[f] = linha(f, v, t[f]); });
    // Destaca a forma que deixa mais dinheiro no caixa (quando há diferença).
    var melhor = Object.keys(recebidos).reduce(function (a, b) { return recebidos[b] > recebidos[a] ? b : a; });
    var empate = Object.keys(recebidos).every(function (k) { return recebidos[k] === recebidos[melhor]; });
    form.querySelectorAll(".calc-row").forEach(function (li) {
      li.classList.toggle("calc-melhor", !empate && v > 0 && li.getAttribute("data-forma") === melhor);
    });
    var mes = Math.round(centavos(mesIn.value) * t.credito / 100);
    var modelo = anoRes.getAttribute("data-modelo");
    var partes = modelo.split(/\{mes\}|\{ano\}/);
    anoRes.innerHTML = "";
    anoRes.append(doc.createTextNode(partes[0]));
    var b1 = doc.createElement("b"); b1.textContent = reais(mes); anoRes.append(b1);
    anoRes.append(doc.createTextNode(partes[1] || ""));
    var b2 = doc.createElement("b"); b2.textContent = reais(mes * 12); anoRes.append(b2);
    anoRes.append(doc.createTextNode(partes[2] || ""));
    guardar();
  }

  function guardar() {
    try {
      var d = { parceladoEditado: parceladoEditado, n: nSel.value };
      Object.keys(taxasIn).forEach(function (k) { d[k] = taxasIn[k].value; });
      localStorage.setItem(CHAVE, JSON.stringify(d));
    } catch (e) { /* sem armazenamento: só não lembra */ }
  }
  function lembrar() {
    try {
      var d = JSON.parse(localStorage.getItem(CHAVE) || "null");
      if (!d) return;
      Object.keys(taxasIn).forEach(function (k) { if (typeof d[k] === "string") taxasIn[k].value = d[k]; });
      if (d.n) nSel.value = d.n;
      parceladoEditado = Boolean(d.parceladoEditado);
    } catch (e) { /* ignora */ }
  }

  // Textos que o JS escreve vêm da própria página (sem texto no código).
  var exemplo = form.querySelector('.calc-row[data-forma="debito"]');
  form.setAttribute("data-fica", exemplo.querySelector("[data-sub]").firstChild.textContent.trim());
  form.setAttribute("data-cobre", exemplo.querySelector("[data-cobre]").firstChild.textContent.trim());
  form.setAttribute("data-sem-taxa", form.querySelector('.calc-row[data-forma="pix"] [data-sub]').textContent.trim());

  lembrar();
  form.addEventListener("input", function (e) {
    if (e.target === taxasIn.parcelado) parceladoEditado = true;
    calcular();
  });
  nSel.addEventListener("change", function () {
    if (!parceladoEditado) taxasIn.parcelado.value = pctTxt(parceladoPadrao(parseInt(nSel.value, 10)));
    calcular();
  });
  [valorIn, mesIn].forEach(function (i) {
    i.addEventListener("focus", function () { i.select(); });
    i.addEventListener("blur", function () { var c = centavos(i.value); i.value = (c / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }); calcular(); });
  });

  // Tocar na taxa de uma linha abre as taxas e põe o cursor no campo dela.
  var painelTaxas = form.querySelector(".calc-taxas");
  form.querySelectorAll("[data-editar]").forEach(function (b) {
    b.addEventListener("click", function () {
      painelTaxas.open = true;
      var campo = taxasIn[b.getAttribute("data-editar")];
      campo.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
      setTimeout(function () { campo.focus({ preventScroll: true }); campo.select(); }, 350);
    });
  });

  // Compartilhar: no celular abre o menu do aparelho; senão, WhatsApp.
  var share = doc.getElementById("calc-share");
  if (share && navigator.share) {
    share.addEventListener("click", function (e) {
      e.preventDefault();
      navigator.share({ text: share.getAttribute("data-texto"), url: share.getAttribute("data-url") }).catch(function () {});
    });
  }
  calcular();
})();
