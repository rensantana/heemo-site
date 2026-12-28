// A página do convite (ADR 0036 e 0038): no celular, leva direto à loja. O código vem depois do `#`: o
// navegador não o manda ao servidor, e aqui ele só vai para o link do app ou para a Play Store (Android).
(() => {
  const { app, textos } = JSON.parse(document.getElementById('dados').textContent);
  const [explicacao, baixar, abrir, privacidade] =
    ['explicacao', 'baixar', 'abrir', 'privacidade'].map((id) => document.getElementById(id));

  // A mesma reserva do app para quem usa outro idioma (ADR 0018).
  const idioma = navigator.languages.map((lang) => lang.slice(0, 2).toLowerCase()).find((cod) => cod in textos) ?? 'en';
  const texto = textos[idioma];

  function traduzir() {
    document.documentElement.lang = texto.lang;
    document.title = texto.titulo;
    for (const parte of document.querySelectorAll('[data-texto]')) parte.textContent = texto[parte.dataset.texto];
    privacidade.href = texto.privacidade_url;
  }

  function aparelho() {
    if (/Android/.test(navigator.userAgent)) return 'android';
    // O iPad se apresenta como Mac, mas tem tela de toque.
    const ipad = /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1;
    return ipad || /iPhone|iPad|iPod/.test(navigator.userAgent) ? 'iphone' : 'computador';
  }

  /** O código do link, sem a pontuação que o chat às vezes cola no fim, ou `null` se veio cortado. */
  function codigoDoLink() {
    const codigo = location.hash.slice(1).replace(/[^\w-]+$/, '');
    return /^([\w-]{32}|[A-Za-z0-9]{16,64})$/.test(codigo) ? codigo : null;
  }

  function mostrar(link, visivel) {
    link.parentElement.hidden = !visivel;
  }

  /** O Google entrega o `referrer` ao app instalado. A hora evita reabrir um convite antigo ao reinstalar. */
  function comConvite(loja, codigo) {
    return `${loja}&referrer=${encodeURIComponent(`invite=${codigo}&at=${Date.now()}`)}`;
  }

  /** Vai sozinho uma vez só: a marca fica no histórico da aba, e quem recarrega encontra a página. */
  function irParaALoja() {
    if (baixar.parentElement.hidden || history.state === 'loja') return;
    history.replaceState('loja', '');
    location.assign(baixar.href);
  }

  function atualizar() {
    const codigo = codigoDoLink();
    const onde = aparelho();
    const loja = { iphone: app.loja_iphone, android: app.loja_android }[onde];
    const noCelular = codigo !== null && onde !== 'computador';

    mostrar(baixar, noCelular && Boolean(loja));
    mostrar(abrir, noCelular);
    if (!codigo) explicacao.textContent = texto.incompleto;
    else explicacao.textContent = noCelular && !loja ? texto.sem_loja : texto[onde];
    if (!noCelular) return;

    abrir.href = `${app.scheme}://invite/${codigo}`;
    if (!loja) return;
    const prepararLink = () => {
      baixar.href = onde === 'android' ? comConvite(loja, codigo) : loja;
    };
    prepararLink();
    // Quem toca depois de um tempo leva a hora do toque.
    baixar.onclick = prepararLink;
  }

  traduzir();
  atualizar();
  // Só depois de carregar: antes disso, o navegador troca esta página pela loja no histórico, e quem
  // recarregasse (ou ficasse sem a loja) perderia o botão. O Voltar do Chrome pode pular a página mesmo assim.
  addEventListener('load', () => setTimeout(irParaALoja));
  addEventListener('hashchange', () => {
    atualizar();
    irParaALoja();
  });
})();
