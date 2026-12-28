// Abre a landing no idioma do navegador e lembra o que a pessoa escolher nos botões.
// Fica no topo da página e fora de módulo, para trocar de idioma antes de a página aparecer.
(() => {
  const STORAGE_KEY = 'heemo-language';
  const FALLBACK = 'en';
  const SEARCH_BOT = /bot|crawl|spider/i;

  const { current, languages } = document.currentScript.dataset;
  const published = languages.split(' ');

  function savedLanguage() {
    try {
      return localStorage.getItem(STORAGE_KEY);
    } catch {
      return null; // Navegador que não deixa guardar nada: vale o idioma dele.
    }
  }

  function saveLanguage(language) {
    try {
      localStorage.setItem(STORAGE_KEY, language);
    } catch {
      // Sem poder guardar, a troca vale só para esta visita.
    }
  }

  const preferred = [savedLanguage(), ...navigator.languages.map((tag) => tag.split('-')[0]), FALLBACK]
    .find((language) => published.includes(language));

  // Só a raiz escolhe o idioma, e só para quem chega de fora: quem tocou em PT na página em inglês fica em
  // português mesmo quando o navegador não deixa guardar a escolha.
  // O buscador fica, para a página em português continuar aparecendo na busca.
  const isRoot = current === published[0];
  const cameFromSite = document.referrer.startsWith(`${location.origin}/`);
  if (isRoot && preferred && preferred !== current && !cameFromSite && !SEARCH_BOT.test(navigator.userAgent)) {
    document.documentElement.hidden = true;
    location.replace(`${preferred}/${location.search}${location.hash}`);
  }

  document.addEventListener('click', (event) => {
    const link = event.target.closest?.('.idiomas a');
    if (link) saveLanguage(link.hreflang.split('-')[0]);
  });
})();
