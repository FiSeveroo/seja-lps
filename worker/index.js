// Worker do site da Seja no Cloudflare.
// Leva o www e os endereços antigos das páginas da Wix para os novos
// com redirecionamento permanente (301), põe a barra no fim dos endereços
// de página e entrega o resto direto de dist/.

const DOMINIO = 'sejacreator.com.br';

// Outro nome do domínio → pasta no domínio principal.
// O site não usa subdomínios: só o www, que leva ao endereço sem www.
const SUBDOMINIOS = {
  'www.sejacreator.com.br': '/',
};

// Página antiga → página nova (sem barra no fim, em minúsculas)
const PAGINAS = {
  '/home': '/',
  '/blank': '/servicos/',
  '/sejapesquisa': '/servicos/',
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    const pasta = SUBDOMINIOS[url.hostname];
    if (pasta) {
      const caminho = (pasta + url.pathname.slice(1)).replace(/\/{2,}/g, '/');
      return Response.redirect(`https://${DOMINIO}${caminho}${url.search}`, 301);
    }

    // Endereço antigo dos serviços: /ciencia/... leva a /servicos/...
    if (/^\/ciencia(\/|$)/i.test(url.pathname)) {
      url.pathname = url.pathname.replace(/^\/ciencia/i, '/servicos');
      if (!url.pathname.endsWith('/')) url.pathname += '/';
      return Response.redirect(url.toString(), 301);
    }

    const pagina = PAGINAS[url.pathname.replace(/\/+$/, '').toLowerCase()];
    if (pagina) {
      url.pathname = pagina;
      return Response.redirect(url.toString(), 301);
    }

    // Um endereço só por página: /pasta e /pasta/index.html levam a /pasta/
    // com 301 (o Cloudflare faria 307, que o Google trata como temporário).
    const caminho = url.pathname;
    if (caminho.endsWith('/index.html')) {
      url.pathname = caminho.slice(0, -'index.html'.length);
      return Response.redirect(url.toString(), 301);
    }
    const ultimo = caminho.split('/').pop();
    if (caminho !== '/' && !caminho.endsWith('/') && !ultimo.includes('.')) {
      url.pathname = caminho + '/';
      return Response.redirect(url.toString(), 301);
    }

    const resposta = await env.ASSETS.fetch(request);

    let saida = resposta;

    // Nos posts, links para outros sites abrem em nova aba
    const html = (resposta.headers.get('content-type') || '').includes('text/html');
    if (html && caminho.startsWith('/blog/') && caminho !== '/blog/') {
      saida = new HTMLRewriter()
        .on('article a[href^="http"]', {
          element(a) {
            const href = a.getAttribute('href') || '';
            if (href.startsWith(`https://${DOMINIO}`)) return;
            a.setAttribute('target', '_blank');
            a.setAttribute('rel', 'noopener');
          },
        })
        .transform(resposta);
    }

    // Prévias de PR (*.workers.dev) não entram no Google
    if (url.hostname.endsWith('.workers.dev')) {
      const previa = new Response(saida.body, saida);
      previa.headers.set('X-Robots-Tag', 'noindex');
      return previa;
    }
    return saida;
  },
};
