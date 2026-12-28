// A página do captcha (ADR 0040), que o app abre para pedir o código de entrada: numa WebView no celular e
// num quadro na web. Só ela conhece o provedor, a Cloudflare Turnstile. O app entende três avisos: `token`,
// `interactive` (precisa de um toque da pessoa) e `failed`.
(() => {
  const captcha = document.getElementById('captcha');
  const { chave, appNaWeb } = captcha.dataset;
  const IDIOMAS = { pt: 'pt-BR', en: 'en', es: 'es' };
  const LARGURA_DO_NORMAL = 300;

  function avisar(aviso) {
    const mensagem = JSON.stringify(aviso);
    if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(mensagem);
    else if (window.parent !== window) window.parent.postMessage(mensagem, appNaWeb);
  }

  const falhou = () => avisar({ type: 'failed' });

  function conferir() {
    const idioma = IDIOMAS[new URLSearchParams(location.search).get('lang')] ?? IDIOMAS.en;
    document.documentElement.lang = idioma;
    window.turnstile.render(captcha, {
      sitekey: chave,
      language: idioma,
      theme: 'light',
      size: window.innerWidth < LARGURA_DO_NORMAL ? 'compact' : 'normal',
      appearance: 'interaction-only',
      // Quem tenta de novo é a pessoa, no app: aqui não há laço.
      retry: 'never',
      'refresh-expired': 'never',
      'refresh-timeout': 'never',
      callback: (token) => avisar({ type: 'token', token }),
      'before-interactive-callback': () => avisar({ type: 'interactive' }),
      'timeout-callback': falhou,
      'unsupported-callback': falhou,
      'error-callback': () => {
        falhou();
        return true;
      },
    });
  }

  const script = document.createElement('script');
  script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
  script.onload = conferir;
  script.onerror = falhou;
  document.head.append(script);
})();
