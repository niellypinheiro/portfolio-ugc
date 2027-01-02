// Botão "Colocar na tela do celular". No Android o navegador instala direto; no iPhone só dá para explicar o caminho.
{
  const u = navigator.userAgent, botoes = document.querySelectorAll("[data-atalho]");
  const iphone = /iPhone|iPad|iPod/.test(u) || (/Macintosh/.test(u) && navigator.maxTouchPoints > 1);
  const android = /Android/.test(u), dentroDeApp = /Instagram|FBAN|FBAV|musical_ly|BytedanceWebview|TikTok/i.test(u);
  const jaTem = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const mostra = sim => botoes.forEach(b => b.style.display = sim ? "" : "none");
  let pedido;
  mostra((iphone || android) && !jaTem);
  addEventListener("beforeinstallprompt", e => { e.preventDefault(); pedido = e; });
  addEventListener("appinstalled", () => mostra(false));

  const passos = dentroDeApp
    ? ["Toque nos três pontinhos no alto da tela.", "Escolha abrir no navegador.", "Lá, toque de novo em “Colocar na tela do celular”."]
    : iphone
    ? ["Toque em Compartilhar, o quadradinho com a seta para cima. Se ele não aparecer, toque antes nos três pontinhos.", "Escolha “Adicionar à Tela de Início”.", "Toque em “Adicionar”."]
    : ["Toque nos três pontinhos do navegador.", "Escolha “Adicionar à tela inicial” ou “Instalar app”.", "Toque em “Instalar”. Não escolha “Criar atalho”."];

  function explicar() {
    let d = document.getElementById("atalho");
    if (!d) {
      document.head.insertAdjacentHTML("beforeend", `<style>#atalho{box-sizing:border-box;margin:auto;width:440px;max-width:calc(100% - 24px);max-height:90vh;overflow:auto;border:0;border-radius:18px;padding:24px 22px;background:#fff;color:#3A111B;text-align:left}#atalho::backdrop{background:#3a111bc4}#atalho .ic{display:flex;gap:14px;align-items:center}#atalho h2{min-width:0;overflow-wrap:anywhere}#atalho img{flex:none;width:64px;height:64px;border-radius:15px}#atalho button{font:inherit;font-weight:700;border:0;cursor:pointer}#atalho h2{font-size:22px;line-height:1.15;margin:0}#atalho ol{margin:18px 0 22px;padding-left:24px;display:grid;gap:12px;font-size:17px;line-height:1.4}</style>`);
      document.body.insertAdjacentHTML("beforeend", `<dialog id="atalho" aria-labelledby="atalhoT"><div class="ic"><img src="/clube/marca/app-192.png" alt="" width="64" height="64"><h2 id="atalhoT">Clube do Livro na tela do celular</h2></div><ol>${passos.map(p => `<li>${p}</li>`).join("")}</ol><button class="bt" type="button">Entendi</button></dialog>`);
      d = document.getElementById("atalho");
      d.addEventListener("click", e => { if (e.target === d || e.target.closest("button")) d.close(); });
    }
    d.showModal();
  }
  botoes.forEach(b => b.addEventListener("click", async () => {
    if (!pedido) return explicar();
    const p = pedido; pedido = null; p.prompt(); await p.userChoice;
  }));
}
