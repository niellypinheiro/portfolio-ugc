// Indicações do clube: os 12 livros do Entre Páginas, o calendário literário e o aviso de estreia.
// Usado em /clube/ e em /clube/calendario.html. Para pôr uma novidade, basta acrescentar uma linha em EVENTOS.
{
const CAPA = "https://is1-ssl.mzstatic.com/image/thumb/";
// [título, autora, código do link de afiliada no Mercado Livre, capa]
const NOSSOS = [
  ["Orgulho e preconceito", "Jane Austen", "2iPURMU", "Publication116/v4/67/ed/37/67ed371e-b8d7-415a-201c-b31749c07142/Orgulho_e_Preconceito_-_Jane_Austen.jpg"],
  ["Amor em Roma", "Sarah Adams", "1BDL6fi", "Publication211/v4/06/a4/88/06a48874-471f-c9c2-89cf-dc3a7a657e80/9786555606232.jpg"],
  ["Caraval", "Stephanie Garber", "2L9D76w", "Publication122/v4/ff/98/51/ff9851aa-0625-645e-3331-0fc0d38548b6/1037960646.jpg"],
  ["A empregada", "Freida McFadden", "2PiNKbF", "Publication211/v4/bb/25/50/bb255085-feeb-60e5-5148-5d1f7bf84ef7/9786555655070.jpg"],
  ["O segredo da empregada", "Freida McFadden", "1CAsYEc", "Publication116/v4/e5/ca/db/e5cadb24-cb64-7dac-c845-4200377bfb0a/9786555655957.jpg"],
  ["Melhor do que nos filmes", "Lynn Painter", "2nUSiMg", "Publication211/v4/5a/55/10/5a55107f-18c8-b741-bc9c-4444168896a4/9786555607253.jpg"],
  ["Para sempre seu", "Abby Jimenez", "24ZNBJS", "Publication126/v4/88/86/11/88861197-bc05-561e-b6b0-f1453ceda46f/9786555655575.jpg"],
  ["A noiva do capitão", "Tessa Dare", "2hE9oZx", "Publication122/v4/41/7a/15/417a15e0-d141-eede-4005-a6c1e677f22a/1017561448.jpg"],
  ["A rainha vermelha", "Victoria Aveyard", "2UYhXur", "Publication49/v4/b3/7a/8e/b37a8ee4-298f-d6cc-f429-d9b1ef101d55/1013927064.jpg"],
  ["O massacre da família Hope", "Riley Sager", "2XrH5P2", "Publication221/v4/8a/e0/f7/8ae0f7ad-5116-c313-d02b-b6f677167461/9788551009444.jpg"],
  ["Sussurro", "Becca Fitzpatrick", "2tvpZM7", "Publication221/v4/3c/f0/1c/3cf01c02-3a9f-6eaf-6fcc-6a820beb174c/9788580570373.jpg"],
  ["No rastro da mentira", "Amy Tintera", "2WejCNW", "Publication221/v4/bf/cf/32/bfcf32d1-3128-7d98-f3f4-8c156de94a92/9786555658736.jpg"],
];
// quando: "2027-01-06" = dia certo; "2027-05" = só o mês; "2027" = ainda sem data.
// tipo: "tela" (filme ou série) ou "livro" (lançamento). Datas do Brasil, conferidas em 2/1/2027.
const EVENTOS = [
  {quando:"2027-01-05", tipo:"livro", nome:"Vampiros da Alma", onde:"Livro novo", livro:"Vampiros da Alma", autor:"Elena Armas"},
  {quando:"2027-01-06", tipo:"tela", nome:"Até que o Inferno nos Separe", onde:"Filme no Prime Video", livro:"Até que o inferno nos separe", autor:"Sarah Hogle"},
  {quando:"2027-01-12", tipo:"livro", nome:"Corte de Melodias Esquecidas", onde:"Livro novo", livro:"Corte de Melodias Esquecidas", autor:"Sarah J. Maas", nota:"Continua a série Corte de Espinhos e Rosas."},
  {quando:"2027-01-14", tipo:"tela", nome:"Filhos de Sangue e Osso", onde:"Filme nos cinemas", livro:"Filhos de sangue e osso", autor:"Tomi Adeyemi"},
  {quando:"2027-01-14", tipo:"tela", nome:"O Problema dos 3 Corpos, 2ª temporada", onde:"Série na Netflix", livro:"O problema dos três corpos", autor:"Cixin Liu"},
  {quando:"2027-01-20", tipo:"tela", nome:"A Estranha na Cama", onde:"Filme na Netflix", livro:"A estranha na cama", autor:"Raphael Montes"},
  {quando:"2027-01-22", tipo:"tela", nome:"Neuromancer", onde:"Série na Apple TV", livro:"Neuromancer", autor:"William Gibson"},
  {quando:"2027-01", tipo:"livro", nome:"O Livro de Bruxaria para Garotas Rebeldes", onde:"Livro novo", livro:"O livro de bruxaria para garotas rebeldes", autor:"Grady Hendrix"},
  {quando:"2027-02-04", tipo:"tela", nome:"Vestígios", onde:"Filme nos cinemas", livro:"Vestígios", autor:"Nicholas Sparks"},
  {quando:"2027-02-08", tipo:"livro", nome:"Suzume", onde:"Livro novo", livro:"Suzume", autor:"Makoto Shinkai"},
  {quando:"2027-02-11", tipo:"tela", nome:"Nárnia: O Sobrinho do Mago", onde:"Filme nos cinemas", livro:"O sobrinho do mago", autor:"C. S. Lewis"},
  {quando:"2027-03-02", tipo:"livro", nome:"O Problema dos Dois Corpos", onde:"Livro novo", livro:"O problema dos dois corpos", autor:"Ali Hazelwood", nota:"Continua A hipótese do amor."},
  {quando:"2027-03-04", tipo:"tela", nome:"Se Não Eu, Quem Vai Fazer Você Feliz?", onde:"Filme nos cinemas", livro:"Se não eu, quem vai fazer você feliz?", autor:"Graziela Gonçalves"},
  {quando:"2027-03-18", tipo:"tela", nome:"O Rouxinol", onde:"Filme nos cinemas", livro:"O rouxinol", autor:"Kristin Hannah"},
  {quando:"2027-04-28", tipo:"tela", nome:"Amores Improváveis, 2ª temporada", onde:"Série no Prime Video", livro:"Amores improváveis", autor:"Elle Kennedy"},
  {quando:"2027-05", tipo:"tela", nome:"Leitura de Verão", onde:"Filme nos cinemas", livro:"Leitura de verão", autor:"Emily Henry"},
  {quando:"2027-07", tipo:"tela", nome:"Patinando no Amor", onde:"Filme nos cinemas", livro:"Patinando no amor", autor:"Lynn Painter", nota:"Da autora de Melhor do que nos filmes."},
  {quando:"2027-11-11", tipo:"tela", nome:"A Ilha do Tesouro", onde:"Filme nos cinemas", livro:"A ilha do tesouro", autor:"Robert Louis Stevenson"},
  {quando:"2027-11", tipo:"tela", nome:"Amanhã, Amanhã e Ainda Outro Amanhã", onde:"Filme nos cinemas", livro:"Amanhã, amanhã e ainda outro amanhã", autor:"Gabrielle Zevin"},
  {quando:"2027-12", tipo:"tela", nome:"O Senhor dos Anéis: A Caçada por Gollum", onde:"Filme nos cinemas", livro:"O senhor dos anéis", autor:"J. R. R. Tolkien"},
  {quando:"2028-01-06", tipo:"tela", nome:"O Segredo da Empregada", onde:"Filme nos cinemas", livro:"O segredo da empregada", autor:"Freida McFadden"},
  {quando:"2027", tipo:"livro", nome:"O Corredor da Morte", onde:"Livro novo", livro:"O corredor da morte", autor:"Freida McFadden", nota:"Da autora de A empregada."},
  {quando:"2027", tipo:"tela", nome:"Melhor do que nos Filmes", onde:"Vai virar filme", livro:"Melhor do que nos filmes", autor:"Lynn Painter"},
];
// [nome, onde, livro, autora]
const PARA_VER = [
  ["Orgulho e Preconceito", "Série na Netflix", "Orgulho e preconceito", "Jane Austen"],
  ["Orgulho e Preconceito", "Filme de 2005", "Orgulho e preconceito", "Jane Austen"],
  ["A Empregada", "Filme de 2025", "A empregada", "Freida McFadden"],
  ["Vermelho, Branco e Sangue Azul", "Filme no Prime Video", "Vermelho, branco e sangue azul", "Casey McQuiston"],
  ["Para Todos os Garotos que Já Amei", "Filme na Netflix", "Para todos os garotos que já amei", "Jenny Han"],
  ["Bridgerton", "Série na Netflix", "O duque e eu", "Julia Quinn"],
  ["O Verão que Mudou Minha Vida", "Série no Prime Video", "O verão que mudou minha vida", "Jenny Han"],
  ["É Assim que Acaba", "Filme de 2024", "É assim que acaba", "Colleen Hoover"],
];

const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const $ = id => document.getElementById(id);
const nosso = t => NOSSOS.find(n => n[0].toLowerCase() === t.toLowerCase());

/* ---------- onde comprar ---------- */
// A Amazon não permite que parentes e amigos comprem pelo link de afiliada: o aparelho marcado com ?familia usa links sem o código.
let familia = new URLSearchParams(location.search).has("familia");
try { if (familia) localStorage.setItem("livro-da-vez-familia", "1"); else familia = localStorage.getItem("livro-da-vez-familia") === "1"; } catch {}
const TAG = familia ? "" : "niellypinheir-20";
const AVISO = (TAG ? "Como associada da Amazon, ganho com compras qualificadas. " : "") + "Publicidade: também ganho comissão do Mercado Livre.";

function janela() {
  let d = $("ondeComprar"); if (d) return d;
  document.body.insertAdjacentHTML("beforeend", `<dialog id="ondeComprar" aria-labelledby="ondeT"></dialog>`);
  d = $("ondeComprar");
  d.addEventListener("click", e => { if (e.target === d || e.target.closest("[data-fecha]")) d.close(); });
  return d;
}
function comprar(titulo, autor) {
  const n = nosso(titulo), q = encodeURIComponent(titulo + " " + autor), d = janela();
  d.innerHTML = `<h2 id="ondeT">${esc(titulo)}</h2><p>${esc(autor)}</p><h3>Encontre o seu livro em</h3>
  <a class="bt leve" href="https://www.amazon.com.br/s?i=stripbooks&k=${q}${TAG ? "&tag=" + TAG : ""}" target="_blank" rel="noopener${TAG ? " sponsored" : ""}">Amazon</a>
  <a class="bt leve" href="https://meli.la/${n ? n[2] : "2nTaEaW"}" target="_blank" rel="noopener sponsored"${n ? "" : " data-copia"}>Mercado Livre</a>
  ${n ? "" : `<p class="miudo">No Mercado Livre, cole o nome do livro na busca. Ele já vai copiado.</p>`}
  <p class="miudo">${AVISO}</p><button class="bt" type="button" data-fecha>Pronto</button>`;
  d.querySelector("[data-copia]")?.addEventListener("click", () => navigator.clipboard?.writeText(titulo + " " + autor).catch(() => {}));
  d.showModal();
}
const botaoLivro = (t, a, texto = "Ver preços") => `<button class="mini" type="button" data-livro="${esc(t)}" data-autor="${esc(a)}" aria-label="${texto}: ${esc(t)}">${texto}</button>`;

/* ---------- datas ---------- */
const hoje = new Date(); hoje.setHours(0, 0, 0, 0);
const data = q => { const [a, m, d] = q.split("-").map(Number); return new Date(a, m - 1, d); };
const comDia = e => e.quando.length === 10;
const faltam = e => Math.round((data(e.quando) - hoje) / 864e5);
const mes = (q, tam) => new Date(+q.slice(0, 4), +q.slice(5, 7) - 1, 1).toLocaleDateString("pt-BR", {month:tam}).replace(".", "");
const mesDeHoje = hoje.getFullYear() + "-" + String(hoje.getMonth() + 1).padStart(2, "0");
const chega = e => e.tipo === "tela" ? "Estreia" : "Lançamento";
const contagem = (e, n = faltam(e)) => n === 0 ? `${chega(e)} hoje` : n === 1 ? `${chega(e)} amanhã` : n > 0 ? `${chega(e)} em ${n} dias` : e.tipo === "tela" ? "Já estreou" : "Já saiu";

const marcados = EVENTOS.filter(comDia).sort((a, b) => a.quando < b.quando ? -1 : 1);
const proximo = marcados.find(e => e.tipo === "tela" && faltam(e) >= 0) || marcados.find(e => faltam(e) >= 0);

/* ---------- lembrete na agenda ---------- */
const iphone = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
function lembrar(e) {
  const d0 = e.quando.replace(/-/g, ""), d = data(e.quando); d.setDate(d.getDate() + 1);
  const d1 = d.getFullYear() + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0");
  const nome = `${chega(e)}: ${e.nome}`, texto = `${e.onde}. Do livro ${e.livro}, de ${e.autor}.`;
  if (!iphone) return open(`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(nome)}&dates=${d0}/${d1}&details=${encodeURIComponent(texto)}`, "_blank", "noopener");
  const limpa = s => s.replace(/([,;\\])/g, "\\$1");
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Clube do Livro//Calendario//PT", "BEGIN:VEVENT", `UID:${d0}-${e.nome.length}@niellypinheiro.com.br`, `DTSTAMP:${d0}T000000Z`, `DTSTART;VALUE=DATE:${d0}`, `DTEND;VALUE=DATE:${d1}`, `SUMMARY:${limpa(nome)}`, `DESCRIPTION:${limpa(texto)}`, "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Hoje", "TRIGGER:PT9H", "END:VALARM", "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([ics], {type:"text/calendar"})); a.download = "estreia.ics"; a.click();
}

/* ---------- desenho ---------- */
if ($("nossos")) $("nossos").innerHTML = NOSSOS.map(([t, a, , c]) => `<li><div class="capinha"><span>${esc(t)}</span><img src="${CAPA + c}/600x600bb.jpg" alt="Capa de ${esc(t)}" loading="lazy" onerror="this.remove()"></div><b>${esc(t)}</b><small>${esc(a)}</small>${botaoLivro(t, a)}</li>`).join("");

// faixa no alto da página do clube, só na semana da estreia
const perto = marcados.find(e => e.tipo === "tela" && faltam(e) >= 0 && faltam(e) <= 7);
if ($("alerta") && perto) { $("alerta").innerHTML = `<a href="/clube/calendario.html"><b>${contagem(perto)}</b><span>${esc(perto.nome)}</span></a>`; $("alerta").hidden = false; }

if ($("proxima") && proximo) {
  const d = data(proximo.quando), n = faltam(proximo);
  $("proxima").innerHTML = `<p class="olho">Próxima estreia</p><p class="conta">${n > 1 ? `<b>${n}</b> dias` : `<b>${n ? "amanhã" : "hoje"}</b>`}</p><h2>${esc(proximo.nome)}</h2><p>${esc(proximo.onde)}, ${d.toLocaleDateString("pt-BR", {day:"numeric", month:"long"})}</p><button class="bt" type="button" data-lembra="${EVENTOS.indexOf(proximo)}">Me lembrar</button>`;
}

let filtro = "";
function pintarAgenda() {
  const serve = e => !filtro || e.tipo === filtro;
  const item = e => {
    const certo = comDia(e), n = certo ? faltam(e) : null;
    return `<li class="${certo && n >= 0 && n <= 7 ? "logo-mais" : ""}"><div class="folha"><span>${e.quando.length > 4 ? mes(e.quando, "short") : e.quando}</span><b>${certo ? +e.quando.slice(8) : "?"}</b></div>
    <div class="dados"><p class="olho">${esc(e.onde)}${certo && n <= 30 ? ` · <strong>${contagem(e)}</strong>` : ""}</p><h3>${esc(e.nome)}</h3><p>${e.tipo === "tela" ? `Do livro de ${esc(e.autor)}` : esc(e.autor)}${e.nota ? `. ${esc(e.nota)}` : ""}</p>${nosso(e.livro) ? `<p class="lido">Está na lista do meu clube</p>` : ""}</div>
    <div class="acao">${botaoLivro(e.livro, e.autor, "Ver o livro")}${certo && n > 0 ? `<button class="mini" type="button" data-lembra="${EVENTOS.indexOf(e)}" aria-label="Me lembrar: ${esc(e.nome)}">Me lembrar</button>` : ""}</div></li>`;
  };
  const grupo = (t, l) => l.length ? `<section><h2>${t}</h2><ul class="agenda">${l.map(item).join("")}</ul></section>` : "";
  const ordem = (a, b) => (a.quando + (comDia(a) ? "" : "-99")) < (b.quando + (comDia(b) ? "" : "-99")) ? -1 : 1;
  const saiu = EVENTOS.filter(e => serve(e) && comDia(e) && faltam(e) < 0 && faltam(e) >= -30).sort(ordem).reverse();
  const vem = EVENTOS.filter(e => serve(e) && e.quando.length > 4 && (comDia(e) ? faltam(e) >= 0 : e.quando >= mesDeHoje)).sort(ordem);
  const meses = [...new Set(vem.map(e => e.quando.slice(0, 7)))];
  const nomeMes = m => { const t = mes(m, "long"); return t[0].toUpperCase() + t.slice(1) + (m.slice(0, 4) === String(hoje.getFullYear()) ? "" : " de " + m.slice(0, 4)); };
  $("agenda").innerHTML = grupo("Acabou de sair", saiu) + meses.map(m => grupo(nomeMes(m), vem.filter(e => e.quando.startsWith(m)))).join("") + grupo("Ainda sem data", EVENTOS.filter(e => serve(e) && e.quando.length === 4));
}
if ($("agenda")) {
  pintarAgenda();
  $("filtros").addEventListener("click", e => { const b = e.target.closest("button"); if (!b) return; filtro = b.dataset.f; $("filtros").querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); pintarAgenda(); });
}
if ($("paraVer")) $("paraVer").innerHTML = PARA_VER.map(([n, o, l, a]) => `<li><p class="olho">${esc(o)}</p><h3>${esc(n)}</h3><p>${l.toLowerCase() === n.toLowerCase() ? `Do livro de ${esc(a)}` : `Do livro ${esc(l)}, de ${esc(a)}`}</p>${nosso(l) ? `<p class="lido">Está na lista do meu clube</p>` : ""}${botaoLivro(l, a, "Ver o livro")}</li>`).join("");

// opiniões públicas da comunidade do site; sem opinião (ou sem internet), a parte não aparece
if ($("opinioes")) (async () => {
  try {
    const r = await fetch("https://ldaawkfcytdcnzfjcmky.supabase.co/rest/v1/livro_avaliacoes?select=titulo,nota,texto,livro_perfis!livro_avaliacoes_user_id_fkey(nome)&texto=not.is.null&spoiler=is.false&order=criado_em.desc&limit=3", {headers:{apikey:"sb_publishable_xAE3TdGnN-HXUEDguATAxQ_msiDFeLF"}, signal:AbortSignal.timeout(9000)});
    const l = r.ok ? (await r.json()).filter(x => x.texto.trim()) : [];
    if (!l.length) return;
    $("opinioes").innerHTML = l.map(x => `<li><h3>${esc(x.titulo)}</h3>${x.nota ? `<p class="estrelas" role="img" aria-label="${x.nota} de 5 estrelas">${"★".repeat(x.nota)}${"☆".repeat(5 - x.nota)}</p>` : ""}<p>${esc(x.texto.length > 220 ? x.texto.slice(0, 217).trimEnd() + "…" : x.texto)}</p><small>${esc(x.livro_perfis?.nome)}</small></li>`).join("");
    $("leitoras").hidden = false;
  } catch {}
})();

document.addEventListener("click", e => {
  const b = e.target.closest("[data-livro],[data-lembra]"); if (!b) return;
  if (b.dataset.livro) comprar(b.dataset.livro, b.dataset.autor); else lembrar(EVENTOS[b.dataset.lembra]);
});
// o link direto (#livros) precisa achar o lugar certo depois que os livros aparecem
if (location.hash === "#livros") $("livros")?.scrollIntoView();
}
