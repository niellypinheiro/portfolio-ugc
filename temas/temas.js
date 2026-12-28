/* ENFEITES DE CADA DATA. O tema é escolhido pela faixa do topo (CALENDARIO no index.html).
   Para conferir um tema fora da época, abra o site com ?tema=natal, ?tema=pascoa, ?tema=maes ou ?tema=carnaval no fim do endereço. */
(function () {
  "use strict";
  var tema = document.documentElement.getAttribute("data-tema");
  if (!tema) return;

  /* orelhas de coelho que aparecem atrás de cada bolinha na Páscoa */
  var ORELHAS = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 56 44'%3E%3Cg fill='%23d9b398' stroke='%23b98c6e' stroke-width='1.2'%3E%3Cellipse cx='17' cy='23' rx='8.5' ry='21' transform='rotate(-17 17 23)'/%3E%3Cellipse cx='39' cy='23' rx='8.5' ry='21' transform='rotate(17 39 23)'/%3E%3C/g%3E%3Cg fill='%23f4a6b4'%3E%3Cellipse cx='17' cy='23' rx='4' ry='15' transform='rotate(-17 17 23)'/%3E%3Cellipse cx='39' cy='23' rx='4' ry='15' transform='rotate(17 39 23)'/%3E%3C/g%3E%3C/svg%3E\")";

  var css =
    ".enfeite{position:absolute;z-index:3;height:auto;max-width:none;pointer-events:none;user-select:none;-webkit-user-select:none}" +
    ".tem-enfeite{position:relative}" +
    ".presepio{padding:clamp(6px,1.5vw,16px) var(--gutter)}" +
    ".presepio img{display:block;width:min(100%,600px);height:auto;margin:0 auto}" +
    ".queda{position:fixed;inset:0;width:100%;height:100%;z-index:60;pointer-events:none}" +
    /* Natal: cada logo vira uma bolinha de árvore, com o pino dourado e a argolinha */
    "[data-tema=natal] .bolinha{padding-top:17px}" +
    "[data-tema=natal] .bolinha::before{content:'';position:absolute;z-index:1;left:50%;top:10px;width:22px;height:10px;margin-left:-11px;border-radius:3px 3px 2px 2px;background:repeating-linear-gradient(90deg,rgba(120,84,10,0) 0 3px,rgba(120,84,10,.28) 3px 4px),linear-gradient(180deg,#fbe7a1,#d9ac3c 60%,#b4861f);box-shadow:0 1px 2px rgba(60,40,0,.3)}" +
    "[data-tema=natal] .bolinha::after{content:'';position:absolute;left:50%;top:1px;width:11px;height:11px;margin-left:-5.5px;border:2px solid #c79a2e;border-radius:50%}" +
    /* Páscoa: orelhas de coelho */
    "[data-tema=pascoa] .bolinha{padding-top:clamp(22px,3vw,28px)}" +
    "[data-tema=pascoa] .bolinha::before{content:'';position:absolute;left:50%;top:0;width:clamp(44px,6vw,56px);height:clamp(35px,4.8vw,44px);transform:translateX(-50%);background:" + ORELHAS + " center/contain no-repeat}" +
    "[data-tema=pascoa] .bolinha img,[data-tema=natal] .bolinha img{position:relative}";
  var estilo = document.createElement("style");
  estilo.textContent = css;
  document.head.appendChild(estilo);

  /* onde cada desenho fica: [lugar, desenho, posição] */
  var DESENHOS = {
    natal: [
      [".capa-foto", "quebra-nozes-vermelho", "left:-4%;bottom:0;width:23%"],
      ["#sobre .wrap", "quebra-nozes-verde", "right:18px;bottom:-6px;width:clamp(44px,6.5vw,80px)"],
      ["#destaques .wrap", "quebra-nozes-vermelho", "right:6px;top:-18px;width:clamp(32px,4.5vw,52px)"],
      ["#servicos .wrap", "quebra-nozes-verde", "right:4px;top:-34px;width:clamp(32px,4.5vw,54px)"],
      ["#servicos .wrap", "quebra-nozes-vermelho", "right:clamp(42px,5.5vw,66px);top:-34px;width:clamp(32px,4.5vw,54px)"],
      ["#numeros .wrap", "quebra-nozes-verde", "right:-6px;top:-44px;width:clamp(36px,6vw,70px)"],
      ["#contato .wrap", "quebra-nozes-vermelho", "right:-8px;top:-50px;width:clamp(36px,6vw,70px)"]
    ],
    pascoa: [
      [".capa-foto", "coelho-ovo", "left:-6%;bottom:-6px;width:34%"],
      ["#sobre .wrap", "coelho", "right:14px;bottom:-6px;width:clamp(58px,9vw,112px)"],
      ["#destaques .wrap", "ovos", "right:0;top:-6px;width:clamp(96px,15vw,180px)"],
      ["#trabalhos .wrap", "ovo", "right:-8px;top:-24px;width:clamp(50px,7vw,86px);transform:rotate(9deg)"],
      ["#servicos .wrap", "coelho-ovo", "right:4px;top:-30px;width:clamp(62px,9vw,110px)"],
      ["#numeros .wrap", "ovos", "right:-6px;top:-30px;width:clamp(96px,14vw,170px)"],
      ["#contato .wrap", "coelho", "right:-10px;top:-40px;width:clamp(56px,8vw,100px);transform:rotate(6deg)"]
    ],
    maes: [
      [".capa-foto", "laco-claro", "right:-2%;top:2%;width:30%;transform:rotate(16deg)"],
      ["#sobre .wrap", "laco-rosa", "right:-14px;top:-30px;width:clamp(68px,10vw,118px);transform:rotate(18deg)"],
      ["#destaques .wrap", "laco-claro", "right:0;top:-4px;width:clamp(80px,11vw,135px)"],
      ["#trabalhos .wrap", "laco-rosa", "right:-14px;top:-32px;width:clamp(68px,10vw,122px);transform:rotate(22deg)"],
      ["#servicos .wrap", "laco-rosa", "right:4px;top:-8px;width:clamp(80px,11vw,130px)"],
      ["#numeros .wrap", "laco-claro", "right:-16px;top:-28px;width:clamp(80px,12vw,150px);transform:rotate(20deg)"],
      ["#contato .wrap", "laco-rosa", "right:-14px;top:-32px;width:clamp(68px,10vw,122px);transform:rotate(16deg)"]
    ],
    carnaval: [
      [".capa-foto", "mascara-roxa", "left:-8%;bottom:4%;width:42%;transform:rotate(-14deg)"],
      ["#sobre .wrap", "mascara-rosa", "right:-12px;top:-30px;width:clamp(80px,11vw,130px);transform:rotate(12deg)"],
      ["#destaques .wrap", "mascara-roxa", "right:0;top:-4px;width:clamp(96px,14vw,170px);transform:rotate(8deg)"],
      ["#servicos .wrap", "mascara-rosa", "right:4px;top:-6px;width:clamp(92px,13vw,160px);transform:rotate(-8deg)"],
      ["#numeros .wrap", "mascara-roxa", "right:-12px;top:-30px;width:clamp(92px,13vw,165px);transform:rotate(14deg)"],
      ["#contato .wrap", "mascara-rosa", "right:-12px;top:-30px;width:clamp(80px,11vw,130px);transform:rotate(12deg)"]
    ]
  };
  (DESENHOS[tema] || []).forEach(function (d) {
    var lugar = document.querySelector(d[0]);
    if (!lugar) return;
    var img = document.createElement("img");
    img.className = "enfeite";
    img.src = "temas/" + d[1] + ".webp";
    img.alt = "";
    img.setAttribute("aria-hidden", "true");
    img.loading = "lazy";
    img.decoding = "async";
    img.style.cssText = d[2];
    lugar.classList.add("tem-enfeite");
    lugar.appendChild(img);
  });

  /* ---------- presépio do Natal, logo depois dos vídeos ---------- */
  var videos = document.querySelector("#trabalhos");
  if (tema === "natal" && videos) {
    var caixa = document.createElement("div");
    caixa.className = "presepio";
    caixa.setAttribute("aria-hidden", "true");
    var cena = document.createElement("img");
    cena.src = "temas/presepio.webp";
    cena.alt = "";
    cena.loading = "lazy";
    cena.decoding = "async";
    cena.width = 900;
    cena.height = 803;
    caixa.appendChild(cena);
    videos.parentNode.insertBefore(caixa, videos.nextSibling);
  }

  /* ---------- o que cai na tela: neve no Natal, confete no Carnaval ---------- */
  if (tema !== "natal" && tema !== "carnaval") return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var tela = document.createElement("canvas");
  tela.className = "queda";
  tela.setAttribute("aria-hidden", "true");
  var ctx = tela.getContext("2d");
  if (!ctx) return;
  document.body.appendChild(tela);

  var neve = tema === "natal";
  var CORES = ["#ec488f", "#23acb0", "#f7be32", "#8250c8", "#2f7de1", "#f26a3d"];
  var L = 0, A = 0, pecas = [], antes = 0;
  function entre(a, b) { return a + Math.random() * (b - a); }
  function nova(noAlto) {
    var p = { y: noAlto ? entre(-40, -10) : 0, fase: entre(0, 6.28), vel: entre(0.4, 1), giro: entre(0, 6.28) };
    p.x = entre(0, L);
    if (!noAlto) p.y = entre(0, A);
    if (neve) {
      p.estrela = Math.random() < 0.35;
      p.r = p.estrela ? entre(4, 8) : entre(1.2, 3.4);
      p.queda = entre(18, 34) + p.r * 3; p.balanco = entre(8, 26); p.gira = entre(-0.5, 0.5); p.forca = entre(0.35, 0.7);
    } else {
      p.tipo = Math.random() < 0.55 ? "papel" : Math.random() < 0.7 ? "bola" : "fita";
      p.r = entre(3, 5.5);
      p.cor = CORES[Math.floor(Math.random() * CORES.length)];
      p.queda = entre(30, 62); p.balanco = entre(10, 34); p.gira = entre(-2.2, 2.2); p.forca = entre(0.55, 0.85);
    }
    return p;
  }
  function ajustar() {
    var escala = Math.min(window.devicePixelRatio || 1, 2);
    L = document.documentElement.clientWidth; A = window.innerHeight;
    tela.width = L * escala; tela.height = A * escala;
    ctx.setTransform(escala, 0, 0, escala, 0, 0);
    var quantos = Math.round(neve ? Math.max(28, Math.min(90, L / 15)) : Math.max(18, Math.min(55, L / 24)));
    while (pecas.length < quantos) pecas.push(nova(false));
    pecas.length = quantos;
  }
  function floco(p) {
    if (p.estrela) {   /* azul bem claro, para aparecer também no fundo branco */
      ctx.rotate(p.giro); ctx.strokeStyle = "#9cc4ee"; ctx.lineWidth = 1.1; ctx.lineCap = "round";
      ctx.beginPath();
      for (var i = 0; i < 6; i++) {
        ctx.rotate(Math.PI / 3);
        ctx.moveTo(0, 0); ctx.lineTo(0, -p.r);
        ctx.moveTo(0, -p.r * 0.55); ctx.lineTo(p.r * 0.28, -p.r * 0.82);
        ctx.moveTo(0, -p.r * 0.55); ctx.lineTo(-p.r * 0.28, -p.r * 0.82);
      }
      ctx.stroke();
    } else {
      ctx.fillStyle = "#e6f2ff"; ctx.shadowColor = "rgba(90,140,200,.65)"; ctx.shadowBlur = 4;
      ctx.beginPath(); ctx.arc(0, 0, p.r, 0, 6.2832); ctx.fill();
    }
  }
  function confete(p) {
    ctx.rotate(p.giro);
    ctx.fillStyle = ctx.strokeStyle = p.cor;
    if (p.tipo === "bola") { ctx.beginPath(); ctx.arc(0, 0, p.r * 0.7, 0, 6.2832); ctx.fill(); }
    else if (p.tipo === "papel") { ctx.scale(1, Math.abs(Math.cos(p.fase * 3)) * 0.8 + 0.2); ctx.fillRect(-p.r, -p.r * 0.6, p.r * 2, p.r * 1.2); }
    else {
      ctx.lineWidth = 2; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-p.r * 2, 0);
      ctx.quadraticCurveTo(-p.r, -p.r * 1.4, 0, 0); ctx.quadraticCurveTo(p.r, p.r * 1.4, p.r * 2, 0); ctx.stroke();
    }
  }
  function desenhar(agora) {
    var dt = Math.min((agora - antes) / 1000 || 0, 0.05);
    antes = agora;
    ctx.clearRect(0, 0, L, A);
    for (var i = 0; i < pecas.length; i++) {
      var p = pecas[i];
      p.y += p.queda * dt; p.fase += p.vel * dt; p.giro += p.gira * dt;
      if (p.y > A + 12) p = pecas[i] = nova(true);
      ctx.save();
      ctx.translate(p.x + Math.sin(p.fase) * p.balanco, p.y);
      ctx.globalAlpha = p.forca;
      if (neve) floco(p); else confete(p);
      ctx.restore();
    }
    window.requestAnimationFrame(desenhar);
  }
  ajustar();
  window.addEventListener("resize", ajustar);
  window.requestAnimationFrame(desenhar);
})();
