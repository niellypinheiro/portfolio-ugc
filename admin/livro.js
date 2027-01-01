/* =========================================================================
   Aba CLUBE DO LIVRO: quem criou conta no site do clube do livro, o que estão
   avaliando e comprando, e a moderação das publicações.
   Os dados ficam no Supabase do Clube do Livro (conta separada). As funções
   livro_admin_* só respondem para quem está na tabela livro_donas.
   SQL em supabase/livro-da-vez.sql e livro-clubes.sql.
   ========================================================================= */
(function () {
  "use strict";
  const P = window.Painel, h = P.h;
  let sb = null;
  /* mesma chave de sessão do site: quem já entrou no clube do livro neste navegador não precisa entrar de novo */
  const cliente = () => sb || (sb = window.supabase.createClient("https://ldaawkfcytdcnzfjcmky.supabase.co",
    "sb_publishable_xAE3TdGnN-HXUEDguATAxQ_msiDFeLF", { auth: { storageKey: "livro-da-vez-conta", detectSessionInUrl: false } }));

  const n = (v) => P.numero(v || 0);
  const data = (s) => (s ? new Date(s).toLocaleDateString("pt-BR") : "");
  const metrica = (rotulo, valor, sub) => h("div", { class: "metrica" }, h("div", { class: "rot", text: rotulo }),
    h("div", { class: "num", text: valor }), sub ? h("div", { class: "sub", text: sub }) : null);
  const cartao = (titulo, corpo, extra) => h("section", { class: "cartao-bloco secao" },
    h("div", { class: "bloco-cab" }, h("h2", { text: titulo }), extra || null), h("div", { class: "corpo" }, corpo));
  /* cada célula é um texto ou um elemento pronto */
  function tabela(cab, linhas, nums, vazio) {
    const cl = (i) => (nums.includes(i) ? "num" : null);
    return h("div", { class: "rolagem" }, h("table", { class: "tabela" },
      h("thead", null, h("tr", null, ...cab.map((t, i) => h("th", { class: cl(i), text: t })))),
      h("tbody", null, ...(linhas.length ? linhas.map((l) => h("tr", null, ...l.map((v, i) => (v instanceof Node
        ? h("td", { class: cl(i) }, v) : h("td", { class: cl(i), text: String(v) })))))
        : [h("tr", null, h("td", { colspan: String(cab.length), class: "fraco", text: vazio }))]))));
  }

  function telaLogin(raiz) {
    const email = h("input", { type: "email", autocomplete: "email", required: true });
    const senha = h("input", { type: "password", autocomplete: "current-password", required: true });
    const msg = h("p", { class: "fraco", role: "status" });
    const form = h("form", { class: "corpo", estilo: { "max-width": "380px" } },
      h("p", { text: "Entre uma vez com a sua conta do clube do livro (o mesmo e-mail e senha do site) e o painel lembra de você." }),
      P.campo("E-mail da sua conta do clube do livro", email), P.campo("Senha", senha),
      h("button", { type: "submit", class: "btn p" }, "Entrar"), msg);
    form.addEventListener("submit", async (e) => {
      e.preventDefault(); msg.textContent = "Entrando...";
      const r = await cliente().auth.signInWithPassword({ email: email.value.trim(), password: senha.value });
      if (r.error) { msg.textContent = "E-mail ou senha não conferem."; return; }
      P.ir("livro");
    });
    raiz.append(cartao("Entrar no Clube do Livro", form));
  }
  async function sair() { await cliente().auth.signOut({ scope: "local" }); P.ir("livro"); }
  const botoes = () => h("div", { class: "secao", estilo: { display: "flex", gap: "8px", "flex-wrap": "wrap" } },
    h("button", { type: "button", class: "btn", onclick: () => P.ir("livro") }, "Atualizar"),
    h("a", { class: "btn", href: "../clube-do-livro/", target: "_blank", rel: "noopener" }, "Abrir o site"),
    h("button", { type: "button", class: "btn", onclick: sair }, "Sair desta conta"));

  async function ocultar(p, botao) {
    const esconder = !p.oculto; botao.disabled = true;
    const r = await cliente().rpc("livro_admin_ocultar", { p_tipo: p.tipo, p_id: p.id, p_oculto: esconder });
    if (r.error) { botao.disabled = false; P.toast("Não consegui salvar. Tente de novo.", true); return; }
    P.toast(esconder ? "Escondida. Só quem escreveu ainda vê." : "Voltou a aparecer no site.");
    P.ir("livro");
  }

  function painel(raiz, d, contas, pubs) {
    const denunciadas = pubs.filter((p) => p.denuncias > 0 && !p.oculto).length;
    raiz.append(
      h("div", { class: "faixa-metricas" },
        metrica("Contas criadas", n(d.contas), "+" + n(d.contas_hoje) + " hoje · +" + n(d.contas_7d) + " em 7 dias"),
        metrica("Contas que abriram hoje", n(d.ativas_hoje), n(d.ativas_7d) + " em 7 dias"),
        metrica("Notas dadas", n(d.notas), n(d.opinioes) + " com opinião escrita"),
        metrica("Comentários", n(d.comentarios)),
        metrica("Clubes com código", n(d.clubes), n(d.em_clubes) + (d.em_clubes === 1 ? " pessoa" : " pessoas") + " em clubes"),
        metrica("Listas com sorteio", n(d.sorteios)),
        metrica("Para moderar", n(denunciadas), denunciadas ? "publicações denunciadas" : "nenhuma denúncia")),
      botoes());

    raiz.append(cartao("Opiniões e comentários", tabela(["Data", "Quem", "Livro", "O que escreveu", "Denúncias", ""], pubs.map((p) => {
      const b = h("button", { type: "button", class: "btn" }, p.oculto ? "Mostrar" : "Esconder");
      b.addEventListener("click", () => ocultar(p, b));
      const estrelas = p.nota ? "★".repeat(p.nota) + (p.texto ? " " : "") : "";
      return [data(p.criado_em), p.nome, p.titulo, (p.tipo === "comentario" ? "Comentário: " : "") + estrelas + (p.texto || ""), n(p.denuncias), b];
    }), [4], "Ninguém publicou ainda.")));

    raiz.append(h("div", { class: "secao", estilo: { display: "grid", "grid-template-columns": "repeat(auto-fit,minmax(300px,1fr))", gap: "14px", "align-items": "start" } },
      cartao("Livros mais bem avaliados", tabela(["Livro", "Média", "Notas", "Opiniões"],
        d.livros.map((l) => [l.titulo, l.media == null ? "–" : l.media.toLocaleString("pt-BR"), n(l.notas), n(l.opinioes)]), [1, 2, 3], "Nenhum livro avaliado ainda.")),
      cartao("Marcados como comprados", h("div", null,
        h("p", { class: "fraco", text: "Quem marcou \"Já comprei\" no site. Pode ter comprado em qualquer loja: suas vendas de afiliada aparecem só no painel da Amazon." }),
        tabela(["Livro", "Pessoas"], d.comprados.map((l) => [l.titulo, n(l.n)]), [1], "Ninguém marcou ainda.")))));

    const baixar = h("button", { type: "button", class: "btn", onclick: () => P.baixarCSV("contas-clube-do-livro.csv",
      ["Nome", "E-mail", "Criou a conta", "Última visita", "Avaliações", "Comentários"],
      contas.map((c) => [c.nome, c.email, data(c.criado_em), data(c.visto_em), c.avaliacoes, c.comentarios])) }, P.ic("baixar"), "Planilha");
    raiz.append(cartao("Contas (" + n(contas.length) + ")", tabela(["Nome", "E-mail", "Criou a conta", "Última visita", "Avaliações", "Comentários"],
      contas.map((c) => [c.nome, c.email, data(c.criado_em), data(c.visto_em), n(c.avaliacoes), n(c.comentarios)]), [4, 5], "Nenhuma conta ainda."), baixar),
      h("p", { class: "fraco secao", text: "Quem usa o sorteio sem criar conta não entra nestes números. A sua conta entra." }));
  }

  P.abas.livro = {
    async renderizar(raiz) {
      const aviso = (t) => raiz.append(h("div", { class: "aviso-pagina erro", role: "alert", text: t }), botoes());
      if (!window.supabase || !window.supabase.createClient) { aviso("Não consegui carregar a ligação com o clube do livro. Recarregue a página."); return; }
      const c = cliente(), s = await c.auth.getSession();
      if (!s.data.session) { telaLogin(raiz); return; }
      const [d, contas, pubs] = await Promise.all([c.rpc("livro_admin_numeros"), c.rpc("livro_admin_contas"), c.rpc("livro_admin_publicacoes")]);
      const erro = d.error || contas.error || pubs.error;
      if (erro) { aviso(/permiss/i.test(erro.message || "") ? "Esta conta do clube do livro não tem acesso aos números. Saia e entre com a conta da dona do site." : "Não consegui buscar os dados agora. Confira a internet e toque em Atualizar."); return; }
      painel(raiz, d.data, contas.data, pubs.data);
    }
  };
})();
