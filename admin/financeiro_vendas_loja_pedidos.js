/* =========================================================================
   Financeiro: VENDAS DA LOJA (POR PEDIDO).
   É o relatório de vendas do Olist/Tiny gerado com "Agrupar por: Nenhum".
   Ele vem com uma linha por pedido: Nº do pedido, Cliente, Vendedor, Data,
   Valor, Frete e Total. Como cada linha já traz a data, não é preciso dizer o
   período na importação.

   Conferências feitas:
   - pedido já importado antes: não entra de novo (só atualiza os valores);
   - pedido repetido dentro do mesmo arquivo: conta uma vez só;
   - pedidos de dias que já estão num "relatório por produto" (tela Vendas da
     loja): são pulados, para a venda não ser contada duas vezes.

   Assim como o relatório por produto, estes números ficam numa tela própria e
   NÃO entram na DRE nem na Visão geral.
   ========================================================================= */
(function () {
  "use strict";
  const P = window.Painel, h = P.h, F = (P.fin = P.fin || {});
  F.telas = F.telas || {};

  const TABELA = "fin_vendas_loja_pedidos";
  const norm = (s) => P.semAcento(String(s == null ? "" : s)).replace(/[^a-z0-9]+/g, " ").trim();
  const dois = (n) => Math.round((Number(n) || 0) * 100) / 100;
  const soma = (l, f) => l.reduce((s, x) => s + (Number(f(x)) || 0), 0);
  const fmtPeriodo = (a, b) => P.fmtData(a) + " a " + P.fmtData(b);

  const COLUNAS = {
    pedido: ["n do pedido", "no do pedido", "numero do pedido", "n pedido", "pedido", "numero"],
    data: ["data do pedido", "data da venda", "data"],
    cliente: ["cliente", "nome do cliente", "nome"],
    vendedor: ["vendedor"],
    valor: ["valor", "valor dos produtos", "subtotal"],
    frete: ["frete", "valor do frete"],
    total: ["total", "valor total"]
  };
  function mapear(cab) {
    const n = cab.map(norm), usadas = new Set(), idx = {};
    Object.keys(COLUNAS).forEach((k) => {
      let i = -1;
      for (const a of COLUNAS[k]) { i = n.findIndex((c, j) => !usadas.has(j) && c === a); if (i !== -1) break; }
      idx[k] = i; if (i !== -1) usadas.add(i);
    });
    return idx;
  }
  function ehCabecalho(l) {
    const c = l.map(norm);
    if (c.some((x) => /^produto|chave|vencimento/.test(x))) return false;
    const i = mapear(l.map(String));
    return i.pedido !== -1 && i.data !== -1 && (i.total !== -1 || i.valor !== -1);
  }
  /* usado pelo importador automático para reconhecer este tipo de planilha */
  F.pareceVendasLojaPedidos = (linhas) => linhas.slice(0, 15).some(ehCabecalho);

  function numero(v) {
    if (typeof v === "number") return isFinite(v) ? dois(v) : 0;
    let s = String(v == null ? "" : v).trim();
    if (!s) return 0;
    const neg = /^[-−]/.test(s);
    s = s.replace(/[^\d.,]/g, "");
    if (!s) return 0;
    if (s.indexOf(",") !== -1) s = s.replace(/\./g, "").replace(",", ".");
    else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, "");
    const x = parseFloat(s);
    return isFinite(x) ? dois(neg ? -x : x) : 0;
  }
  /* "31/03/2026", "31/03/2026 14:05", "2026-03-31" ou número de data do Excel → "2026-03-31" */
  function data(v) {
    if (typeof v === "number" && isFinite(v) && v > 20000 && v < 80000) {
      const d = new Date(Math.round((v - 25569) * 86400000));
      return d.getUTCFullYear() + "-" + String(d.getUTCMonth() + 1).padStart(2, "0") + "-" + String(d.getUTCDate()).padStart(2, "0");
    }
    if (v instanceof Date && !isNaN(v)) return P.iso(v);
    const s = String(v == null ? "" : v).trim();
    let m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})/);
    if (m) { const a = m[3].length === 2 ? "20" + m[3] : m[3]; return a + "-" + m[2].padStart(2, "0") + "-" + m[1].padStart(2, "0"); }
    m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
    return m ? m[1] + "-" + m[2] + "-" + m[3] : null;
  }
  const texto = (v, max) => { const s = (typeof v === "number" ? String(v) : String(v == null ? "" : v)).trim(); return s ? s.slice(0, max) : null; };
  const pedidoTexto = (v) => { const s = typeof v === "number" ? String(Math.round(v)) : String(v == null ? "" : v).trim(); return s ? s.slice(0, 60) : null; };

  /* ---------- leitura ---------- */
  async function lerPedidos(arquivo) {
    const abas = await F.lerAbas(arquivo);
    for (const a of abas) {
      if (/devolu|totalizador/i.test(a.nome)) continue;
      const linhas = a.linhas.filter((l) => l.some((v) => String(v).trim() !== ""));
      const c = linhas.findIndex((l, i) => i < 15 && ehCabecalho(l));
      if (c === -1) continue;
      const idx = mapear(linhas[c].map(String)), cel = (l, k) => (idx[k] === -1 ? "" : l[idx[k]]);
      const vistos = new Map();
      let semData = 0, repetidos = 0;
      linhas.slice(c + 1).forEach((l) => {
        const pedido = pedidoTexto(cel(l, "pedido"));
        if (!pedido || /^total/.test(norm(pedido))) return;
        const d = data(cel(l, "data"));
        if (!d) { semData++; return; }
        const valor = numero(cel(l, "valor")), frete = numero(cel(l, "frete"));
        const total = idx.total === -1 ? dois(valor + frete) : numero(cel(l, "total"));
        if (vistos.has(pedido)) { repetidos++; return; }
        vistos.set(pedido, { pedido, data: d, cliente: texto(cel(l, "cliente"), 300), vendedor: texto(cel(l, "vendedor"), 120), valor, frete, total });
      });
      return { pedidos: Array.from(vistos.values()), semData, repetidos, aba: a.nome };
    }
    return null;
  }

  /* períodos que já estão num relatório por produto (tela Vendas da loja) */
  function periodosPorProduto(ctx) {
    const m = new Map();
    (ctx.vendasLoja || []).forEach((x) => { const k = x.periodo_ini + "|" + x.periodo_fim; if (!m.has(k)) m.set(k, { ini: x.periodo_ini, fim: x.periodo_fim }); });
    return Array.from(m.values()).sort((a, b) => (a.ini < b.ini ? -1 : 1));
  }
  const cobertoPor = (periodos, d) => periodos.find((p) => d >= p.ini && d <= p.fim) || null;

  /* ---------- importação ---------- */
  F.abrirImportacaoLojaPedidos = function (ctx, arquivoPre) {
    let lido = null, nomeArquivo = "";
    const input = h("input", { type: "file", accept: ".xlsx,.xls,.csv,text/csv", id: "finPlanilhaLojaPed", style: "display:none" });
    const zona = h("label", { class: "fin-zona", for: "finPlanilhaLojaPed", tabindex: "0" },
      h("div", { class: "fin-zona-ic" }, P.ic("subir")),
      h("b", { text: "Escolha o relatório de vendas por pedido ou arraste até aqui" }),
      h("span", { class: "fraco", text: "Excel (.xls ou .xlsx) ou CSV do Olist/Tiny com Nº do pedido, Cliente, Data, Valor, Frete e Total." }));
    const pular = h("input", { type: "checkbox", checked: true, id: "finPularPorProduto" });
    const caixaPular = h("label", { class: "fraco", for: "finPularPorProduto", style: "display:none;gap:8px;align-items:center;margin-top:8px" }, pular,
      h("span", { text: "Pular os pedidos de dias que já foram importados num relatório por produto (recomendado, para não contar duas vezes)" }));
    const progresso = h("p", { class: "fraco", role: "status" }), previa = h("div");
    const corpo = h("div", null,
      h("p", { class: "dica", text: "No Olist/Tiny, gere o relatório de vendas com \"Agrupar por: Nenhum\" e baixe. Cada linha é um pedido com a data dele, então não precisa escolher período. Pedidos que já estão aqui não entram de novo." }),
      input, zona, progresso, caixaPular, previa);

    function calcular() {
      const ja = new Set((ctx.pedidosLoja || []).map((x) => x.pedido));
      const periodos = periodosPorProduto(ctx);
      const pulados = [], entram = [];
      (lido ? lido.pedidos : []).forEach((x) => {
        if (pular.checked && cobertoPor(periodos, x.data)) pulados.push(x); else entram.push(x);
      });
      const novos = entram.filter((x) => !ja.has(x.pedido)), existentes = entram.filter((x) => ja.has(x.pedido));
      const comCobertura = (lido ? lido.pedidos : []).filter((x) => cobertoPor(periodos, x.data));
      const periodosAtingidos = periodos.filter((p) => comCobertura.some((x) => x.data >= p.ini && x.data <= p.fim));
      return { novos, existentes, pulados, entram, comCobertura, periodosAtingidos };
    }
    function desenhar() {
      P.limpar(previa);
      if (!lido) return;
      const c = calcular(), todos = lido.pedidos;
      const datas = todos.map((x) => x.data).sort();
      caixaPular.style.display = c.comCobertura.length ? "flex" : "none";
      F.anexar(previa,
        h("div", { class: "fin-impo-res", style: "margin-top:12px" },
          h("div", null, h("b", { text: String(todos.length) }), h("span", { text: "pedidos no arquivo" })),
          h("div", null, h("b", { text: String(c.novos.length) }), h("span", { text: "novos" })),
          h("div", null, h("b", { text: String(c.existentes.length) }), h("span", { text: "já estavam aqui" })),
          h("div", null, h("b", { text: String(c.pulados.length) }), h("span", { text: "pulados" }))),
        datas.length ? h("p", { class: "dica", text: "Vendas de " + fmtPeriodo(datas[0], datas[datas.length - 1]) + ". Total do arquivo: " + F.dinheiro(soma(todos, (x) => x.total)) + ". Vai entrar: " + F.dinheiro(soma(c.entram, (x) => x.total)) + (lido.aba ? ". Aba lida: \"" + lido.aba + "\"" : "") + "." }) : null,
        c.periodosAtingidos.length ? h("p", { class: pular.checked ? "aviso-pagina ok" : "aviso-pagina erro", text: c.comCobertura.length + " pedido(s), somando " + F.dinheiro(soma(c.comCobertura, (x) => x.total)) + ", são de dias que já estão no relatório por produto de " + c.periodosAtingidos.map((p) => fmtPeriodo(p.ini, p.fim)).join("; ") + "." + (pular.checked ? " Eles serão pulados." : " Se importar assim, essas vendas ficam contadas duas vezes.") }) : null,
        c.existentes.length ? h("p", { class: "dica", text: c.existentes.length + " pedido(s) já tinham sido importados. Eles não entram de novo: só os valores são atualizados." }) : null,
        lido.repetidos ? h("p", { class: "dica", text: lido.repetidos + " linha(s) com o mesmo número de pedido apareceram repetidas no arquivo e foram contadas uma vez só." }) : null,
        lido.semData ? h("p", { class: "aviso-pagina erro", text: lido.semData + " linha(s) estavam sem data e ficaram de fora." }) : null,
        c.novos.length ? F.tabela(["Pedido", "Data", "Cliente", { t: "Total", num: true }],
          c.novos.slice(0, 6).map((x) => h("tr", null, h("td", { class: "nw", text: x.pedido }), h("td", { class: "nw", text: P.fmtData(x.data) }), h("td", { class: "truncar", text: x.cliente || "" }), h("td", { class: "num", text: F.dinheiro(x.total) })))) : null,
        c.novos.length > 6 ? h("p", { class: "dica", text: "Mostrando 6 de " + c.novos.length + " pedidos novos." }) : null);
    }
    async function ler(arquivo) {
      if (!arquivo) return;
      progresso.textContent = "Lendo o relatório..."; lido = null; P.limpar(previa);
      try { lido = await lerPedidos(arquivo); }
      catch (e) { progresso.textContent = ""; P.toast(e && /carregar/.test(e.message || "") ? e.message : "Não consegui ler esse arquivo. Confira se é uma planilha Excel ou CSV.", true); return; }
      if (!lido || !lido.pedidos.length) { lido = null; progresso.textContent = ""; P.toast("Não achei as colunas Nº do pedido, Data e Total nesse arquivo. No Tiny, gere o relatório com \"Agrupar por: Nenhum\".", true); return; }
      nomeArquivo = arquivo.name;
      progresso.textContent = lido.pedidos.length + " pedido(s) lidos de " + arquivo.name + ".";
      desenhar();
    }
    input.addEventListener("change", () => ler(input.files[0]));
    pular.addEventListener("change", desenhar);
    ["dragenter", "dragover"].forEach((ev) => zona.addEventListener(ev, (e) => { e.preventDefault(); zona.classList.add("sobre"); }));
    ["dragleave", "drop"].forEach((ev) => zona.addEventListener(ev, (e) => { e.preventDefault(); zona.classList.remove("sobre"); }));
    zona.addEventListener("drop", (e) => ler(e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]));

    P.modal({ titulo: "Importar vendas da loja (por pedido)", larga: true, corpo, botoes: [
      { texto: "Cancelar" },
      { texto: "Importar", classe: "p", aoClicar: async () => {
        if (!ctx.lojaPedOk) { P.toast("Antes, crie a tabela no Supabase (faixa amarela no topo, \"Copiar o SQL\").", true); return false; }
        if (!lido) { P.toast("Escolha o relatório primeiro.", true); return false; }
        const { entram, novos } = calcular();
        if (!entram.length) { P.toast("Não há pedidos para importar.", true); return false; }
        const linhas = entram.map((x) => Object.assign({}, x, { arquivo: nomeArquivo.slice(0, 200) }));
        let feitas = 0;
        for (let i = 0; i < linhas.length; i += 500) {
          const r = await P.gravar(() => window.sb.from(TABELA).upsert(linhas.slice(i, i + 500), { onConflict: "pedido" }));
          if (!r.ok) { P.toast("Parei no meio: " + feitas + " pedidos salvos. Suba o relatório de novo: os que já entraram não duplicam.", true); ctx.recarregar(); return false; }
          feitas += Math.min(500, linhas.length - i);
        }
        P.toast(novos.length + " pedido(s) novos importados" + (feitas > novos.length ? " e " + (feitas - novos.length) + " atualizados" : "") + "!");
        ctx.recarregar();
      } }
    ] });
    if (arquivoPre) ler(arquivoPre);
  };

  /* ---------- a tela ---------- */
  F.telas.lojaPedidos = function (ctx) {
    const raiz = h("div");
    if (!ctx.lojaPedOk) {
      raiz.append(F.aviso("A tabela das vendas da loja por pedido ainda não existe no Supabase. Use a faixa amarela no topo (\"Copiar o SQL\"), cole no SQL Editor do projeto \"niellypinheiro portfólio\" e clique em Run. Depois atualize esta página.", "erro"));
      return raiz;
    }
    const botaoImportar = h("button", { type: "button", class: "btn p", onclick: () => F.abrirImportacaoLojaPedidos(ctx) }, P.ic("subir"), "Importar relatório por pedido");
    const todos = ctx.pedidosLoja || [];
    if (!todos.length) {
      raiz.append(F.cartao("Nenhuma venda da loja por pedido ainda", h("div", null,
        h("p", { text: "Importe aqui o relatório de vendas do Olist/Tiny gerado com \"Agrupar por: Nenhum\" (uma linha por pedido, com a data). Pode subir o ano inteiro de uma vez: pedidos repetidos não entram duas vezes, e os dias que já estão num relatório por produto são pulados." }),
        botaoImportar)));
      return raiz;
    }
    const f = ctx.faixa, dentro = (x, p) => x.data >= p.ini && x.data <= p.fim;
    const dados = todos.filter((x) => dentro(x, f)), antes = todos.filter((x) => dentro(x, f.ant));
    const total = soma(dados, (x) => x.total), totalAnt = soma(antes, (x) => x.total);

    raiz.append(h("div", { class: "ferramentas" }, h("span", { class: "fraco", text: f.rotulo + ": " + fmtPeriodo(f.ini, f.fim) }), h("span", { class: "espaco" }), botaoImportar));
    raiz.append(h("div", { class: "fin-tiles quatro" },
      F.tile("t-azul", "Total vendido", F.dinheiro(total), dados.length + " pedidos", F.variacao(total, totalAnt), true),
      F.tile("t-ouro", "Ticket médio", F.dinheiro(dados.length ? total / dados.length : 0), "por pedido"),
      F.tile("t-verde", "Produtos", F.dinheiro(soma(dados, (x) => x.valor)), "sem o frete"),
      F.tile("t-vinho", "Frete cobrado", F.dinheiro(soma(dados, (x) => x.frete)), "dentro do total")));

    /* últimos 12 meses */
    const meses = F.mesesAtras(12);
    raiz.append(F.cartao("Vendas da loja nos últimos 12 meses", F.barras(meses.map(F.mesNome), [{ nome: "Vendas", cor: F.CORES ? F.CORES[0] : "#2e6bd6", valores: meses.map((ym) => soma(todos.filter((x) => x.data.slice(0, 7) === ym), (x) => x.total)) }], { rotulo: "Vendas da loja por mês" })));

    /* o que conferir */
    const periodos = periodosPorProduto(ctx), avisos = [];
    periodos.forEach((p) => {
      const l = todos.filter((x) => dentro(x, p));
      if (l.length) avisos.push("O período " + fmtPeriodo(p.ini, p.fim) + " também está no relatório por produto (tela Vendas da loja) e tem " + l.length + " pedido(s) aqui, somando " + F.dinheiro(soma(l, (x) => x.total)) + ". Essas vendas aparecem nas duas telas.");
    });
    if (avisos.length) raiz.append(F.cartao("Para conferir", h("ul", { class: "fin-lista-avisos" }, avisos.map((t) => h("li", { text: t })))));

    /* importações (por arquivo) */
    const porArq = new Map();
    todos.forEach((x) => { const k = x.arquivo || "(sem nome)", r = porArq.get(k) || { arquivo: k, n: 0, total: 0, ini: x.data, fim: x.data }; r.n++; r.total += x.total; if (x.data < r.ini) r.ini = x.data; if (x.data > r.fim) r.fim = x.data; porArq.set(k, r); });
    raiz.append(F.cartao("Importações", F.tabela(["Arquivo", "Vendas de", { t: "Pedidos", num: true }, { t: "Total", num: true }, ""],
      Array.from(porArq.values()).sort((a, b) => (a.fim < b.fim ? 1 : -1)).map((r) => h("tr", null,
        h("td", { class: "truncar", text: r.arquivo }), h("td", { class: "nw", text: fmtPeriodo(r.ini, r.fim) }), h("td", { class: "num", text: String(r.n) }), h("td", { class: "num", text: F.dinheiro(r.total) }),
        h("td", null, h("button", { type: "button", class: "btn", onclick: async () => {
          if (!(await P.confirmar("Apagar os " + r.n + " pedidos que vieram do arquivo " + r.arquivo + "? Você pode importar de novo depois.", { botao: "Apagar", perigo: true }))) return;
          const q = r.arquivo === "(sem nome)" ? window.sb.from(TABELA).delete().is("arquivo", null) : window.sb.from(TABELA).delete().eq("arquivo", r.arquivo);
          const res = await P.gravar(() => q);
          if (res.ok) { P.toast("Pedidos apagados"); ctx.recarregar(); }
        } }, P.ic("lixeira"), "Apagar")))))));

    /* lista de pedidos do período */
    ctx.estadoLojaPed = ctx.estadoLojaPed || { busca: "" };
    const busca = h("input", { type: "search", placeholder: "Buscar por pedido, cliente ou vendedor", value: ctx.estadoLojaPed.busca, "aria-label": "Buscar" });
    const caixa = h("div");
    function tabela() {
      P.limpar(caixa);
      const q = P.semAcento(ctx.estadoLojaPed.busca);
      let l = dados.slice().sort((a, b) => (a.data < b.data ? 1 : a.data > b.data ? -1 : 0));
      if (q) l = l.filter((x) => P.semAcento(x.pedido + " " + (x.cliente || "") + " " + (x.vendedor || "")).includes(q));
      F.anexar(caixa, F.tabela(["Data", "Pedido", "Cliente", "Vendedor", { t: "Valor", num: true }, { t: "Frete", num: true }, { t: "Total", num: true }],
        l.slice(0, 300).map((x) => h("tr", null, h("td", { class: "nw", text: P.fmtData(x.data) }), h("td", { class: "nw", text: x.pedido }), h("td", { class: "truncar", text: x.cliente || "" }), h("td", { class: "truncar", text: x.vendedor || "" }),
          h("td", { class: "num", text: F.dinheiro(x.valor) }), h("td", { class: "num", text: F.dinheiro(x.frete) }), h("td", { class: "num", text: F.dinheiro(x.total) }))),
        "Nenhum pedido neste período."), l.length > 300 ? h("p", { class: "fraco", text: "Mostrando 300 de " + l.length + ". Use a busca." }) : null);
    }
    busca.addEventListener("input", P.debounce(() => { ctx.estadoLojaPed.busca = busca.value; tabela(); }, 150));
    raiz.append(F.cartao("Pedidos do período", h("div", null, h("div", { class: "ferramentas" }, h("div", { class: "busca" }, P.ic("busca"), busca)), caixa)));
    tabela();
    raiz.append(F.aviso("Estes números são só do relatório de vendas da loja por pedido e não entram na Visão geral nem na DRE. O período é o escolhido no seletor \"Período\" no topo."));
    return raiz;
  };
})();
