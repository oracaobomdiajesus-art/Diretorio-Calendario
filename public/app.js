(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const estado = { busca: "", pais: "", situacao: "", assuntos: new Set(), passadas: false };
  let datas = [];

  const hoje = new Date();
  const hojeISO = [hoje.getFullYear(), String(hoje.getMonth() + 1).padStart(2, "0"), String(hoje.getDate()).padStart(2, "0")].join("-");

  // Datas "AAAA-MM-DD" lidas como dia local, sem fuso.
  const paraData = (iso) => { const [a, m, d] = iso.split("-").map(Number); return new Date(a, m - 1, d); };
  const fmtCurta = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short" });
  const fmtSemana = new Intl.DateTimeFormat("pt-BR", { weekday: "short" });
  const fmtMes = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" });

  const normalizar = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

  function el(tag, attrs, ...filhos) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k === "class") n.className = v; else n.setAttribute(k, v);
    }
    for (const f of filhos) if (f != null) n.append(f);
    return n;
  }

  function link(href, texto) {
    if (!href || !/^https?:\/\//i.test(href)) return null;
    return el("a", { href, target: "_blank", rel: "noopener noreferrer" }, texto);
  }

  function textoQuando(d) {
    const ini = paraData(d.inicio);
    if (!d.fim || d.fim === d.inicio) return [fmtCurta.format(ini), fmtSemana.format(ini)];
    const fim = paraData(d.fim);
    const ano = ini.getFullYear() !== fim.getFullYear() ? " " + ini.getFullYear() : "";
    return [fmtCurta.format(ini) + ano + " a " + fmtCurta.format(fim), fmtSemana.format(ini) + " a " + fmtSemana.format(fim)];
  }

  function filtrar() {
    const q = normalizar(estado.busca.trim());
    return datas.filter((d) => {
      if (!estado.passadas && (d.fim || d.inicio) < hojeISO) return false;
      if (estado.pais && d.pais !== estado.pais) return false;
      if (estado.situacao && d.situacao !== estado.situacao) return false;
      if (estado.assuntos.size && !d.assuntos.some((a) => estado.assuntos.has(a))) return false;
      if (q && !normalizar(d.evento + " " + (d.resumo || "")).includes(q)) return false;
      return true;
    });
  }

  function desenhar() {
    const lista = $("lista");
    const itens = filtrar();
    lista.replaceChildren();
    $("contagem").textContent = itens.length === 1 ? "1 data" : itens.length + " datas";

    if (!itens.length) {
      lista.append(el("p", { class: "vazio" }, "Nenhuma data encontrada com esses filtros."));
      return;
    }

    let mesAtual = "";
    for (const d of itens) {
      const m = fmtMes.format(paraData(d.inicio)); const mes = m.charAt(0).toUpperCase() + m.slice(1);
      if (mes !== mesAtual) { mesAtual = mes; lista.append(el("h2", { class: "mes" }, mes)); }

      const [quando, semana] = textoQuando(d);
      const meta = el("div", { class: "meta" },
        el("span", { class: "selo " + d.situacao.toLowerCase() }, d.situacao),
        el("span", { class: "tag" }, d.pais),
        ...d.assuntos.map((a) => el("span", { class: "tag" }, a)));
      const links = el("div", { class: "links" }, link(d.nota, "Nota / matéria"), link(d.fonte, "Fonte oficial"));

      lista.append(el("article", { class: "evento" + ((d.fim || d.inicio) < hojeISO ? " passado" : "") },
        el("div", { class: "quando" }, quando, el("span", { class: "dia-semana" }, semana)),
        el("div", {},
          el("h3", {}, d.evento),
          meta,
          d.resumo ? el("p", { class: "resumo" }, d.resumo) : null,
          links.childNodes.length ? links : null)));
    }
  }

  function montarFiltros() {
    const paises = [...new Set(datas.map((d) => d.pais))].sort((a, b) => a.localeCompare(b, "pt-BR"));
    for (const p of paises) $("pais").append(el("option", {}, p));

    const assuntos = [...new Set(datas.flatMap((d) => d.assuntos))].sort((a, b) => a.localeCompare(b, "pt-BR"));
    for (const a of assuntos) {
      const b = el("button", { type: "button", class: "chip", "aria-pressed": "false" }, a);
      b.addEventListener("click", () => {
        if (estado.assuntos.has(a)) estado.assuntos.delete(a); else estado.assuntos.add(a);
        b.setAttribute("aria-pressed", String(estado.assuntos.has(a)));
        desenhar();
      });
      $("assuntos").append(b);
    }

    $("busca").addEventListener("input", (e) => { estado.busca = e.target.value; desenhar(); });
    $("pais").addEventListener("change", (e) => { estado.pais = e.target.value; desenhar(); });
    $("situacao").addEventListener("change", (e) => { estado.situacao = e.target.value; desenhar(); });
    $("passadas").addEventListener("change", (e) => { estado.passadas = e.target.checked; desenhar(); });
  }

  fetch("datas.json", { cache: "no-cache" })
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((json) => {
      datas = json.datas.slice().sort((a, b) => a.inicio.localeCompare(b.inicio) || a.evento.localeCompare(b.evento, "pt-BR"));
      if (json.atualizado_em) $("atualizado").textContent = "Dados atualizados em " + paraData(json.atualizado_em).toLocaleDateString("pt-BR") + ".";
      montarFiltros();
      desenhar();
    })
    .catch(() => { $("lista").replaceChildren(el("p", { class: "vazio" }, "Não foi possível carregar as datas.")); });
})();
