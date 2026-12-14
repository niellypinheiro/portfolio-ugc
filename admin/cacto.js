/* =========================================================================
   Aba CACTO: quem criou conta no app Cacto UGC, quem está usando, quem
   instalou no celular, quem assina o Plus e quem comprou o quê.
   Os dados ficam no Supabase do Cacto (outro projeto). A aba entra lá com
   a conta da Nielly no app e chama duas funções que só respondem pra ela:
   cacto_admin_stats (totais) e cacto_admin_clientes (cadastro).
   SQL em site-cacto/supabase-admin.sql.
   ========================================================================= */
(function () {
  "use strict";
  const P = window.Painel, h = P.h;

  const URL_CACTO = "https://qpbqiclywkrxaxpejzxg.supabase.co";
  const CHAVE_CACTO = "sb_publishable_K6QLauTD179fkW-j80lXYg_HlDbQ4Ex"; /* chave pública do app (as funções conferem o e-mail) */
  let cacto = null;
  function cliente() {
    if (!cacto) cacto = window.supabase.createClient(URL_CACTO, CHAVE_CACTO,
      { auth: { storageKey: "cacto-admin-auth", persistSession: true, autoRefreshToken: true, detectSessionInUrl: false } });
    return cacto;
  }

  const PRODUTOS = {
    "2e346280-eb1d-11f1-b9be-77acdc14b65e": "Pacote Vasinhos", "53c081a0-eb1d-11f1-9d6b-bf5e0402ae38": "Pacote Óculos",
    "64795c10-eb1d-11f1-adcf-23a632811098": "Pacote Cabecinha", "75269dc0-eb1d-11f1-9b79-35763e1ad7d2": "Pacote Creator",
    "851d87c0-eb1d-11f1-adcf-23a632811098": "Pacote Chique", "978571c0-eb1d-11f1-b9be-77acdc14b65e": "Closet completo",
    "973a8a70-edac-11f1-aec7-af54f1d2576b": "Pacote Som",
    "a7feab20-eb1d-11f1-adcf-23a632811098": "Portfólio Minimalista", "b868f060-eb1d-11f1-ac7b-abfe8acf6727": "Portfólio Criativo",
    "c905b750-eb1d-11f1-9ff7-2fcc74286a9e": "Portfólio Futurístico", "9a46fa50-ebef-11f1-a4e9-31b51c224603": "Pack 100 ganchos",
    "4ba788d0-edaa-11f1-aec7-af54f1d2576b": "Calculadora Quanto cobrar"
  };
  const nomeProduto = (id) => PRODUTOS[id] || "Produto " + String(id).slice(0, 8);
  const NIVEIS = { ini: "Iniciante", cres: "Em crescimento", avan: "Avançada" };
  const nomePlano = (p) => (p === "ano" ? "anual" : p === "mes" ? "mensal" : "");
  const dataHora = (s) => (s ? P.fmtData(String(s).slice(0, 10)) : "");
  function haQuanto(s) {
    if (!s) return "nunca abriu";
    const dias = Math.floor((Date.now() - new Date(s).getTime()) / 86400000);
    return dias <= 0 ? "hoje" : dias === 1 ? "ontem" : "há " + dias + " dias";
  }

  function metrica(rotulo, valor, sub) {
    return h("div", { class: "metrica" }, h("div", { class: "rot", text: rotulo }),
      h("div", { class: "num", text: valor }), sub ? h("div", { class: "sub", text: sub }) : null);
  }
  const cartao = (titulo, corpo, extra) => h("section", { class: "cartao-bloco secao" },
    h("div", { class: "bloco-cab" }, h("h2", { text: titulo }), extra || null), h("div", { class: "corpo" }, corpo));
  const pct = (a, b) => (b ? Math.round((a / b) * 100) + "%" : "0%");
  /* tabela simples: cabeçalhos, linhas (texto) e quais colunas são números (alinhadas à direita) */
  function tabela(cab, linhas, colsNum, vazio) {
    const ehNum = (i) => (colsNum || []).includes(i);
    return h("div", { class: "rolagem" }, h("table", { class: "tabela" },
      h("thead", null, h("tr", null, ...cab.map((t, i) => h("th", { class: ehNum(i) ? "num" : null, text: t })))),
      h("tbody", null, ...(linhas.length ? linhas.map((l) => h("tr", { class: l[0] === "Total" ? "grupo" : null },
        ...l.map((v, i) => h("td", { class: ehNum(i) ? "num" : null, text: String(v) }))))
        : [h("tr", null, h("td", { colspan: String(cab.length), class: "fraco", text: vazio || "Nada por enquanto." }))]))));
  }

  /* ---------- Missão do dia: prints pra aprovar (as gotas só caem no app depois de aprovado) ---------- */
  let missoes = null;
  const TIPO_MISSAO = { stories: "Stories", reels: "Reels ou TikTok" };
  async function decidirMissao(id, aprovar, botoes) {
    botoes.forEach((b) => { b.disabled = true; });
    const r = await cliente().rpc("cacto_admin_missao_decidir", { p_id: id, p_aprovar: aprovar });
    if (r.error) { botoes.forEach((b) => { b.disabled = false; }); P.toast("Não consegui salvar. Tente de novo.", true); return; }
    P.toast(aprovar ? "Aprovado! As gotas caem quando ela abrir o app." : "Recusado. Ela pode mandar outro print.");
    P.ir("cacto");
  }
  function missoesHTML() {
    if (missoes === null) return cartao("Missões para validar", h("div", { class: "vazio", text: "Não consegui buscar os prints agora. Toque em Atualizar." }));
    const pend = missoes.filter((m) => m.status === "pendente");
    const feitos = missoes.filter((m) => m.status !== "pendente");
    const cartaoPrint = (m) => {
      const bOk = h("button", { type: "button", class: "btn p" }, "✓ Aprovar +" + m.gotas);
      const bNao = h("button", { type: "button", class: "btn" }, "Recusar");
      bOk.addEventListener("click", () => decidirMissao(m.id, true, [bOk, bNao]));
      bNao.addEventListener("click", () => decidirMissao(m.id, false, [bOk, bNao]));
      return h("div", { estilo: { border: "1px solid var(--linha)", "border-radius": "14px", padding: "10px", display: "flex", "flex-direction": "column", gap: "8px", background: "#fff" } },
        h("a", { href: m.url, target: "_blank", rel: "noopener", title: "Abrir o print inteiro" },
          h("img", { src: m.url, alt: "Print enviado", loading: "lazy", estilo: { width: "100%", height: "260px", "object-fit": "contain", background: "#f6f6f6", "border-radius": "10px" } })),
        h("strong", { text: TIPO_MISSAO[m.tipo] || m.tipo }),
        h("span", { class: "fraco", text: m.email + " · " + dataHora(m.dia) }),
        h("div", { estilo: { display: "flex", gap: "8px", "flex-wrap": "wrap" } }, bOk, bNao));
    };
    return h("div", { class: "secao" },
      cartao("Missões para validar (" + pend.length + ")", pend.length
        ? h("div", { estilo: { display: "grid", "grid-template-columns": "repeat(auto-fill,minmax(200px,1fr))", gap: "12px" } }, pend.map(cartaoPrint))
        : h("div", { class: "vazio", text: "Nenhum print esperando. Quando uma criadora enviar o print do Stories ou do Reels, ele aparece aqui." })),
      cartao("Missões já validadas", tabela(["Dia", "Criadora", "Missão", "Gotas", "Situação"],
        feitos.slice(0, 50).map((m) => [dataHora(m.dia), m.email, TIPO_MISSAO[m.tipo] || m.tipo, String(m.gotas), m.status === "aprovado" ? "Aprovado" : "Recusado"]), [3], "Nada validado ainda.")));
  }

  /* ---------- respostas da pesquisa (cactougc.com.br/pesquisa.html) ---------- */
  let respostasPesquisa = null;
  const NICHOS_PESQ = ["Beleza e skincare", "Maquiagem", "Cabelo", "Moda e acessórios", "Casa e decoração", "Limpeza", "Comida e bebida", "Fitness e saúde", "Bem-estar e autocuidado", "Lifestyle", "Pet", "Maternidade e infantil", "Serviços e tecnologia", "Papelaria", "Viagem", "Outro"];
  const PESQ = [
    { k: "tempo", t: "Há quanto tempo cria UGC", o: ["Ainda não comecei", "Menos de 6 meses", "6 meses a 1 ano", "1 a 2 anos", "Mais de 2 anos"] },
    { k: "trabalhos", t: "Que trabalho faz hoje", o: ["UGC pra marcas", "Publi no meu perfil", "Afiliada (TikTok Shop, Shopee…)", "Influencer / creator", "Ainda nenhum"] },
    { k: "nichos", t: "Nichos", o: null },
    { k: "dificuldades", t: "O que mais trava", o: ["Achar marcas pra abordar", "Saber quanto cobrar", "Ter ideias de conteúdo", "Escrever roteiro e gancho", "Constância pra postar", "Montar o portfólio", "Editar os vídeos", "Organizar a rotina", "Fechar o primeiro trabalho", "Confiança na câmera"] },
    { k: "desejos", t: "O que mais ajudaria num app", o: ["Tarefas diárias com lembrete", "Banco de ganchos e roteiros", "Calendário de conteúdo pronto", "Calculadora de quanto cobrar", "Lista de marcas que contratam UGC", "Modelos de portfólio", "Controle de marcas e pagamentos", "Comunidade com outras criadoras", "Aulas curtinhas", "Desafios com prêmios"] },
    { k: "organiza", t: "Como organiza os conteúdos", o: ["Não organizo", "Notion", "Planilha", "Caderno ou agenda", "Outro app", "Na cabeça mesmo"] },
    { k: "frequencia", t: "Com que frequência abriria o app", o: ["Todo dia", "Algumas vezes por semana", "1 vez por semana", "Raramente"] },
    { k: "preco", t: "Quanto pagaria por mês", o: ["Só usaria grátis", "Até R$ 10", "R$ 10 a R$ 20", "R$ 20 a R$ 40", "Mais de R$ 40"] }
  ];
  const comoLista = (v) => (Array.isArray(v) ? v : v == null || v === "" ? [] : [v]);
  function pesquisaHTML() {
    const lista = respostasPesquisa;
    if (lista === null) return cartao("Respostas da pesquisa", h("div", { class: "vazio", text: "Não consegui buscar as respostas agora. Toque em Atualizar." }));
    const total = lista.length;
    /* uma tabela por pergunta, com todas as opções (mesmo as que ninguém marcou) */
    const resumos = PESQ.map((q) => {
      const cont = {};
      lista.forEach((r) => comoLista((r.respostas || {})[q.k]).forEach((v) => { cont[v] = (cont[v] || 0) + 1; }));
      const opcoes = (q.o || NICHOS_PESQ).slice();
      Object.keys(cont).forEach((v) => { if (!opcoes.includes(v)) opcoes.push(v); });
      const linhas = opcoes.map((o) => [o, cont[o] || 0]).sort((a, b) => b[1] - a[1]);
      return cartao(q.t, tabela(["Resposta", "Pessoas", "%"], linhas.map((l) => [l[0], P.numero(l[1]), pct(l[1], total)]), [1, 2]));
    });
    /* cada resposta inteira, da mais nova pra mais antiga */
    const individuais = tabela(["Data", "Origem", "Tempo", "Nichos", "O que trava", "O que ajudaria", "Pagaria", "O sonho dela", "Instagram"],
      lista.map((r) => { const a = r.respostas || {}; return [dataHora(r.criado_em), r.origem || "direto", a.tempo || "", comoLista(a.nichos).join(", "),
        comoLista(a.dificuldades).join(", "), comoLista(a.desejos).join(", "), a.preco || "", a.sonho || "", a.instagram || ""]; }), [], "Ninguém respondeu ainda.");
    const baixar = h("button", { type: "button", class: "btn", onclick: () => P.baixarCSV("respostas-pesquisa-cacto.csv",
      ["Data", "Origem"].concat(PESQ.map((q) => q.t), ["O sonho dela", "Instagram"]),
      lista.map((r) => { const a = r.respostas || {}; return [dataHora(r.criado_em), r.origem || "direto"].concat(PESQ.map((q) => comoLista(a[q.k]).join(", ")), [a.sonho || "", a.instagram || ""]); })) }, P.ic("baixar"), "Planilha");
    return h("div", { class: "secao" },
      cartao("Respostas da pesquisa (" + P.numero(total) + ")", h("div", null,
        h("p", { class: "fraco", text: "O formulário fica em cactougc.com.br/pesquisa.html e também aparece no app. Abaixo, cada resposta inteira e o resumo de cada pergunta." }),
        individuais), baixar),
      h("div", { class: "secao", estilo: { display: "grid", "grid-template-columns": "repeat(auto-fit,minmax(300px,1fr))", gap: "14px", "align-items": "start" } }, resumos));
  }

  /* ---------- entrar com a conta do app ---------- */
  function telaLogin(raiz, erro) {
    const email = h("input", { type: "email", autocomplete: "email", required: true });
    const senha = h("input", { type: "password", autocomplete: "current-password", required: true });
    const msg = h("p", { class: "fraco", role: "status", text: erro || "" });
    const form = h("form", { class: "corpo", estilo: { "max-width": "380px" } },
      h("p", { text: "Os dados do Cacto ficam no banco do app. Entre uma vez com a sua conta do Cacto (o mesmo e-mail e senha do app) e o painel lembra de você." }),
      P.campo("E-mail da sua conta do Cacto", email), P.campo("Senha", senha),
      h("button", { type: "submit", class: "btn p" }, "Entrar no Cacto"), msg);
    form.addEventListener("submit", async (e) => {
      e.preventDefault(); msg.textContent = "Entrando...";
      const r = await cliente().auth.signInWithPassword({ email: email.value.trim(), password: senha.value });
      if (r.error) { msg.textContent = "E-mail ou senha não conferem."; return; }
      P.ir("cacto");
    });
    const trocar = h("button", { type: "button", class: "btn", onclick: () => { P.limpar(raiz); telaCodigo(raiz); } }, "Entrar com código por e-mail");
    form.append(h("p", { class: "fraco", text: "Prefere não usar senha?" }), trocar);
    raiz.append(cartao("Entrar no Cacto", form));
  }

  /* entrar com um código de 6 números que chega no e-mail (só pra conta que já existe no app) */
  function telaCodigo(raiz) {
    const email = h("input", { type: "email", autocomplete: "email", required: true });
    const codigo = h("input", { type: "text", inputmode: "numeric", autocomplete: "one-time-code", maxlength: "10", placeholder: "123456" });
    const msg = h("p", { class: "fraco", role: "status" });
    const passo2 = h("div", { hidden: true }, P.campo("Código que chegou no e-mail", codigo),
      h("button", { type: "button", class: "btn p", onclick: confirmar }, "Entrar"));
    const enviar = h("button", { type: "submit", class: "btn p" }, "Enviar código");
    const form = h("form", { class: "corpo", estilo: { "max-width": "380px" } },
      h("p", { text: "Escreva o e-mail da sua conta do Cacto. Vou mandar um código de 6 números pra você entrar, sem senha." }),
      P.campo("E-mail da sua conta do Cacto", email), enviar, passo2, msg,
      h("button", { type: "button", class: "btn", onclick: () => { P.limpar(raiz); telaLogin(raiz); } }, "Voltar e entrar com senha"));
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!email.value.trim()) { msg.textContent = "Escreva o seu e-mail."; return; }
      enviar.disabled = true; msg.textContent = "Enviando...";
      const r = await cliente().auth.signInWithOtp({ email: email.value.trim(), options: { shouldCreateUser: false } });
      enviar.disabled = false;
      if (r.error) {
        msg.textContent = /rate|seconds|too many/i.test(r.error.message || "")
          ? "Muitos códigos em pouco tempo. Espere uns minutinhos e tente de novo."
          : "Não consegui mandar o código. Confira se é o e-mail da sua conta do Cacto.";
        return;
      }
      enviar.textContent = "Mandar outro código";
      passo2.hidden = false; codigo.focus();
      msg.textContent = "Código enviado! Olhe a sua caixa de entrada (e o spam).";
    });
    async function confirmar() {
      const t = codigo.value.replace(/\D/g, "");
      if (t.length < 6) { msg.textContent = "O código tem 6 números."; return; }
      msg.textContent = "Conferindo...";
      const r = await cliente().auth.verifyOtp({ email: email.value.trim(), token: t, type: "email" });
      if (r.error) { msg.textContent = "Código errado ou vencido. Peça outro."; return; }
      P.ir("cacto");
    }
    codigo.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); confirmar(); } });
    raiz.append(cartao("Entrar com código", form));
  }

  async function sair() { try { await cliente().auth.signOut(); } catch (e) { /* segue */ } P.ir("cacto"); }

  /* ---------- tela com os números e o cadastro ---------- */
  function painel(raiz, d, lista) {
    const clientes = (lista && lista.clientes) || [], semConta = (lista && lista.sem_conta) || [];
    const botoes = h("div", { estilo: { display: "flex", gap: "8px", "flex-wrap": "wrap" } },
      h("button", { type: "button", class: "btn", onclick: () => P.ir("cacto") }, "Atualizar"),
      h("a", { class: "btn", href: "https://cactougc.com.br", target: "_blank", rel: "noopener" }, "Abrir o app"),
      h("button", { type: "button", class: "btn", onclick: sair }, "Sair do Cacto"));

    raiz.append(missoesHTML());
    raiz.append(
      h("div", { class: "faixa-metricas" },
        metrica("Contas criadas", P.numero(d.contas), "+" + P.numero(d.contas_hoje) + " hoje · +" + P.numero(d.contas_7d) + " em 7 dias"),
        metrica("Usaram hoje", P.numero(d.ativas_hoje), pct(d.ativas_hoje, d.contas) + " das contas"),
        metrica("Usaram em 7 dias", P.numero(d.ativas_7d), P.numero(d.ativas_30d) + " em 30 dias"),
        metrica("Instalaram no celular", P.numero(d.instaladas), pct(d.instaladas, d.contas) + " das contas"),
        metrica("Assinantes Plus", P.numero(d.plus), P.numero(d.plus_mes) + " mensal · " + P.numero(d.plus_ano) + " anual"),
        metrica("Compras avulsas", P.numero(d.compras), P.numero(d.pesquisa) + " respostas da pesquisa")),
      h("div", { class: "secao" }, botoes));

    /* visão geral por período e funil: sempre montados, mesmo zerados */
    const n = (v) => P.numero(v || 0);
    raiz.append(
      cartao("Visão geral", tabela(["", "Hoje", "7 dias", "30 dias", "Total"], [
        ["Contas criadas", n(d.contas_hoje), n(d.contas_7d), n(d.contas_30d), n(d.contas)],
        ["Usaram o app", n(d.ativas_hoje), n(d.ativas_7d), n(d.ativas_30d), "–"],
        ["Instalaram no celular", "–", "–", "–", n(d.instaladas)],
        ["Assinantes Plus ativos", "–", "–", "–", n(d.plus)],
        ["Compras avulsas", "–", "–", "–", n(d.compras)],
        ["Respostas da pesquisa", "–", "–", "–", n(d.pesquisa)]
      ], [1, 2, 3, 4])),
      cartao("Do cadastro até a compra", tabela(["Etapa", "Pessoas", "Das contas"], [
        ["1. Criou a conta", n(d.contas), d.contas ? "100%" : "0%"],
        ["2. Usou nos últimos 7 dias", n(d.ativas_7d), pct(d.ativas_7d, d.contas)],
        ["3. Instalou no celular", n(d.instaladas), pct(d.instaladas, d.contas)],
        ["4. Assina o Plus", n(d.plus), pct(d.plus, d.contas)],
        ["5. Comprou algo avulso", n(clientes.filter((c) => (c.compras || []).length).length), pct(clientes.filter((c) => (c.compras || []).length).length, d.contas)]
      ], [1, 2])));

    /* cadastro das clientes, com busca e planilha */
    const busca = h("input", { type: "search", placeholder: "Buscar por e-mail", "aria-label": "Buscar cliente por e-mail" });
    const corpoTabela = h("tbody");
    const linhaCliente = (c) => h("tr", null,
      h("td", { class: "truncar", title: c.email, text: c.email }),
      h("td", { class: "nw", text: dataHora(c.criado_em) }),
      h("td", { class: "nw", text: haQuanto(c.ultimo_uso) }),
      h("td", { text: NIVEIS[c.nivel] || (c.ultimo_uso ? "Respondendo o questionário" : "") }),
      h("td", { class: "num", text: P.numero(c.gotas) }),
      h("td", { text: c.instalado ? "Sim" : "Não" }),
      h("td", { text: c.plus ? "Sim, " + nomePlano(c.plano) : "Não" }),
      h("td", { text: (c.compras || []).map((x) => nomeProduto(x.produto)).join(", ") || "Nenhuma" }));
    function desenhar() {
      const q = busca.value.trim().toLowerCase();
      const vis = clientes.filter((c) => !q || String(c.email).includes(q));
      P.limpar(corpoTabela).append(...(vis.length ? vis.map(linhaCliente)
        : [h("tr", null, h("td", { colspan: "8", class: "fraco", text: clientes.length ? "Nenhuma conta com esse e-mail." : "Ainda não tem nenhuma conta além da sua." }))]));
    }
    busca.addEventListener("input", desenhar);
    const baixar = h("button", { type: "button", class: "btn", onclick: () => P.baixarCSV("clientes-cacto.csv",
      ["E-mail", "Criou a conta", "Último uso", "Nível", "Gotas", "Instalou no celular", "Plus", "Compras"],
      clientes.map((c) => [c.email, dataHora(c.criado_em), dataHora(c.ultimo_uso), NIVEIS[c.nivel] || "", c.gotas,
        c.instalado ? "Sim" : "Não", c.plus ? "Sim, " + nomePlano(c.plano) : "Não",
        (c.compras || []).map((x) => nomeProduto(x.produto)).join(", ")])) }, P.ic("baixar"), "Planilha");
    desenhar();
    raiz.append(cartao("Cadastro das clientes (" + P.numero(clientes.length) + ")",
      h("div", null, h("div", { class: "campo", estilo: { "max-width": "320px" } }, busca),
        h("div", { class: "rolagem" }, h("table", { class: "tabela" },
          h("thead", null, h("tr", null, ...["E-mail", "Criou a conta", "Último uso", "Nível", "Gotas", "No celular", "Plus", "Compras"].map((t, i) => h("th", { class: i === 4 ? "num" : null, text: t })))),
          corpoTabela))), baixar));

    /* pagou na Kiwify mas ainda não criou a conta com esse e-mail (sempre aparece) */
    raiz.append(cartao("Pagou mas ainda não criou a conta (" + semConta.length + ")",
      h("div", null,
        h("p", { class: "fraco", text: "Quem comprou na Kiwify mas não tem conta no app com o mesmo e-mail. Vale mandar uma mensagem explicando que é só criar a conta em cactougc.com.br com esse e-mail." }),
        tabela(["E-mail", "Plus", "Compras"], semConta.map((s) => [s.email, s.plus ? "Sim, " + nomePlano(s.plano) : "Não",
          (s.compras || []).map((x) => nomeProduto(x.produto)).join(", ") || "Nenhuma"]), [], "Ninguém por enquanto."))));

    /* tabelas por produto, plano, nível e dia: todas as linhas aparecem, mesmo com zero */
    const cp = d.compras_produto || {};
    const linhasProdutos = Object.keys(PRODUTOS).map((id) => [PRODUTOS[id], cp[id] || 0])
      .concat(Object.keys(cp).filter((id) => !PRODUTOS[id]).map((id) => [nomeProduto(id), cp[id]]))
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "pt-BR"));
    const totalCompras = linhasProdutos.reduce((s, l) => s + l[1], 0);
    const nv = d.niveis || {};
    const dias = (d.novas_por_dia || []).slice().reverse();
    raiz.append(
      h("div", { class: "secao", estilo: { display: "grid", "grid-template-columns": "repeat(auto-fit,minmax(280px,1fr))", gap: "14px", "align-items": "start" } },
        cartao("Compras por produto", tabela(["Produto", "Vendas"],
          linhasProdutos.map((l) => [l[0], n(l[1])]).concat([["Total", n(totalCompras)]]), [1])),
        h("div", null,
          cartao("Assinantes Plus", tabela(["Plano", "Ativos"], [
            ["Mensal (R$ 19,90)", n(d.plus_mes)], ["Anual (R$ 127)", n(d.plus_ano)], ["Total", n(d.plus)]], [1])),
          cartao("Nível das criadoras", tabela(["Nível", "Contas"], [
            ["Iniciante", n(nv.ini)], ["Em crescimento", n(nv.cres)], ["Avançada", n(nv.avan)], ["Ainda no questionário", n(nv.sem)]], [1]))),
        cartao("Contas novas por dia (14 dias)", tabela(["Dia", "Contas"],
          dias.map((x) => [P.fmtData(x.dia), n(x.n)]), [1]))),
      pesquisaHTML(),
      h("p", { class: "fraco secao", text: "\"Usaram\" conta quem abriu o app e mexeu em alguma coisa (vale o último uso de cada conta). \"Instalaram no celular\" conta quem abriu o Cacto pelo ícone da tela inicial; essa contagem começou em 01/12/2026. A sua própria conta não entra nos números." }));
  }

  P.abas.cacto = {
    async renderizar(raiz) {
      if (!window.supabase || !window.supabase.createClient) {
        raiz.append(h("div", { class: "aviso-pagina erro", text: "Não consegui carregar a ligação com o Cacto. Recarregue a página." }));
        return;
      }
      const sb = cliente();
      const { data } = await sb.auth.getSession();
      if (!data.session) { telaLogin(raiz); return; }
      const [stats, lista, pesq, miss] = await Promise.all([sb.rpc("cacto_admin_stats"), sb.rpc("cacto_admin_clientes"), sb.rpc("cacto_admin_pesquisa"), sb.rpc("cacto_admin_missoes")]);
      respostasPesquisa = pesq.error ? null : (pesq.data || []);
      missoes = miss.error ? null : (miss.data || []);
      const erro = stats.error || lista.error;
      if (erro) {
        if (/permiss/i.test(erro.message || "")) {
          raiz.append(h("div", { class: "aviso-pagina erro", text: "Essa conta do Cacto não é a sua. Saia e entre com o e-mail da dona do app." }),
            h("button", { type: "button", class: "btn", onclick: sair }, "Sair do Cacto"));
        } else {
          raiz.append(h("div", { class: "aviso-pagina erro", text: "Não consegui buscar os dados do Cacto agora. Confira a internet e toque em Atualizar." }),
            h("button", { type: "button", class: "btn", onclick: () => P.ir("cacto") }, "Atualizar"));
        }
        return;
      }
      painel(raiz, stats.data || {}, lista.data || {});
    }
  };
})();
