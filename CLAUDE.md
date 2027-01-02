# Seja Creator · Landing pages

Repositório das páginas estáticas da Seja Creator, empresa especializada em divulgação científica nas plataformas digitais (Filipe Severo e Igor da Silva).

## Estrutura

Tudo fica no domínio principal:

| Arquivo | Endereço |
|---|---|
| `src/pages/index.astro` | https://sejacreator.com.br (home) |
| `src/pages/servicos/index.astro` | https://sejacreator.com.br/servicos/ |
| `src/pages/aula/index.astro` | https://sejacreator.com.br/aula/ |
| `src/pages/autor/filipe-severo/index.astro` | https://sejacreator.com.br/autor/filipe-severo/ (página de autor, ligada aos posts e ao schema Person) |

O site é feito em Astro (gera HTML estático, sem JavaScript extra). As fontes Futuru ficam numa pasta só, `public/fonts/` (WOFF2, pesos 400 a 900, cache de um ano via `public/_headers`); os originais .otf de todos os pesos estão em `marca/fontes/` (fora do site). Logos, símbolos, bg1, fotos e ícones também ficam numa pasta só, `public/assets/`, usada por todas as páginas com caminho absoluto (`/assets/...`). Imagens em WebP no tamanho em que aparecem (logos, símbolos e bg1 sem perda; fotos em qualidade 80), com cache de 30 dias via `public/_headers`; só `og-seja.png`, `favicon-32.png`, `apple-touch-icon.png` e o `Logotipo_SEJA_ROXO.png` dos dados estruturados seguem em PNG. As ilustrações da marca (`ilustra-*.svg`) ficam em SVG, geradas por `marca/ilustracoes/cenas.py`. Os originais em alta ficam em `marca/imagens/` (fora do site). Trocou o conteúdo de uma imagem? Dê um nome novo ao arquivo, para ninguém ficar com a versão antiga guardada. CSS e scripts das páginas usam `<style is:inline>` e `<script is:inline>`, para o Astro não reescrever nada.

Hospedagem e DNS no Cloudflare (plano grátis): um Worker (`wrangler.jsonc`) roda `npm run build` e publica `dist/` a cada push na `main`. O `worker/index.js` faz os redirecionamentos permanentes: www leva ao endereço sem www, as páginas antigas da Wix (/blank, /sejapesquisa) e /home levam para as novas, e /ciencia/ (endereço antigo dos serviços, com as pastas de dentro) leva a /servicos/. Endereço que mudar entra lá. O site não usa subdomínios: toda página nova é uma pasta do domínio principal (os antigos ciencia., aula. e inicio. foram desligados).

Página nova: criar `src/pages/<nome>/index.astro`, usando as imagens de `/assets/` (imagem nova entra lá, em WebP). Ela sai em sejacreator.com.br/<nome>/ sem configuração extra. Só o que sai em `dist/` (páginas de `src/pages/` e arquivos de `public/`) é publicado.

Domínio: sejacreator.com.br registrado no Registro.br (sem provedor), com os servidores DNS do Cloudflare. No Worker seja-creator estão ligados só sejacreator.com.br e www (Production); o endereço workers.dev de produção fica desligado. Cada PR ganha uma prévia em `*-seja-creator.sejacreatordrive.workers.dev`, marcada com noindex para não entrar no Google. Não há e-mail no domínio (nenhum registro MX); o e-mail de contato publicado é filipe.leal.severo@gmail.com (rodapés, Organization e llms.txt). Sede: Porto Alegre, RS.

## SEO

- Toda página tem `<link rel="canonical">` com o endereço oficial (https://sejacreator.com.br/<nome>/), `og:*` e `twitter:card`, com a imagem de compartilhamento `public/assets/og-seja.png` (1200×630).
- Dados estruturados (JSON-LD, `<script type="application/ld+json" is:inline>`): a home tem a Organization (`#organizacao`, com os sócios, endereço em Porto Alegre e sameAs com Instagram, LinkedIn, YouTube e Facebook) e o WebSite (`#site`); as demais páginas têm um WebPage ligado a eles.
- O sitemap (`/sitemap-index.xml`) sai sozinho do `@astrojs/sitemap` (a 404 fica de fora). `public/robots.txt` libera buscadores e assistentes de IA. `public/llms.txt` resume a Seja para IAs: atualizar quando mudar serviço, página ou posicionamento, usando só o texto que já está no site.
- Página nova: título (até 60 caracteres) e descrição (até 155) próprios, canonical, og e um WebPage em JSON-LD, seguindo /servicos/ como modelo. Imagens com `width` e `height` do arquivo (e `height: auto` no CSS).

## Blog

- Cada post é um arquivo Markdown em `src/content/blog/<endereco>.md` e sai em sejacreator.com.br/blog/<endereco>/. Modelo com todos os campos em `src/content/blog/_modelo.md` (arquivos que começam com `_` não são publicados). Imagens do post em `src/content/blog/imagens/` (o Astro converte para WebP e gera tamanhos).
- Campos: `titulo`, `descricao` (70 a 160 caracteres), `data`, `autor` (`filipe-severo` ou `igor-da-silva`, bios em `src/data/autores.ts`), e opcionais `capa` (16:9) + `capaAlt`, `atualizado`, `rascunho`. O build falha se faltar campo obrigatório.
- Lista em /blog/, feed em /blog/rss.xml, sitemap (com `<lastmod>` vindo de `atualizado` ou `data`) e dados estruturados (Blog, BlogPosting, BreadcrumbList) saem sozinhos. O bloco "Do blog" (`src/components/DoBlog.astro`) mostra os três posts mais recentes na home, em /servicos/ e em /aula/. O título da aba usa `tituloBusca` e só leva " · Seja Creator" se couber em 60 caracteres. Layout em `src/layouts/Base.astro` com `Topo` e `Rodape` de `src/components/`.
- Texto do post segue as regras de tom de voz deste arquivo. Todo número precisa de fonte logo abaixo (`<small>Fonte: ...</small>`) e estar registrado em `notas/dados-com-fonte.md`. Citações seguem a ABNT (NBR 10520:2023): no texto, autor-data, como "(Peeters et al., 2025)" ou "Rowe e Ilic (2009)"; na linha de fonte, só a chamada, como "Fonte: Peeters et al. (2025, tabela 1)." ou "Fonte: elaborado pela Seja Creator com base em Bueno (2010, p. 2-5).", com página quando houver; a referência completa fica só na lista de Referências do fim do post, em ABNT (NBR 6023).

## Como trabalhar

- Ilustração nova ou mudança numa existente (site, post ou qualquer peça da Seja): siga `marca/ilustracoes/ILUSTRACOES.md` e use só as peças de `marca/ilustracoes/kit.py`. Gere a prévia e olhe antes de usar.
- Antes de mexer em qualquer página, siga a skill `.claude/skills/seja-lp-design/SKILL.md` (identidade visual, regras de layout, tom de voz e checagem com screenshots). Para revisão técnica, use `.claude/skills/web-design-guidelines/SKILL.md`.
- Prévia: `npm install` uma vez, depois `npm run dev` e abra http://localhost:4321/ (ou /servicos/, /aula/). Antes de enviar, `npm run build` precisa terminar sem erro. Node 22.23.4 ou mais novo (o Cloudflare usa o 24, ver `.nvmrc`). Para testar os redirecionamentos como no Cloudflare: `npm run build` e `npx wrangler dev`.
- No `.astro`, chaves `{ }` fora de `<style>` e `<script>` viram código: num texto que precise delas, escreva `{'{'}` e `{'}'}`.
- Ajustes visuais podem ser explorados no Design do Claude (canvas). Ele é rascunho: o que for aprovado lá é passado para o HTML deste repositório, que é a versão oficial.

## Design do Claude

- Design system da marca: https://claude.ai/artifact/7uVBRdfP9oNts7onCbcpFS ("Seja Creator": cores, Futuru, logos, símbolos, bg1, fotos dos sócios e as seções Botao, Hero, Dado, Servico, Rodape, Titulo, Acordeao, Pessoa, Projeto, Fechamento). Todo canvas novo de página da Seja usa ele.
- Fluxo: (1) rascunhar a página nova num canvas do Design ("LP <nome> · Seja Creator"); (2) aprovar com Filipe/Igor; (3) passar para `src/pages/<nome>/index.astro` seguindo a skill seja-lp-design; (4) push na `main` publica.
- Mudou cor, fonte, logo ou um bloco padrão no repositório? Atualizar também o design system para os dois não divergirem.
- Commits pequenos e descritivos, em português.

## Regras que não podem ser esquecidas

- Cores: roxo #8338EB, rosa #FF006E, azul #3A86FE, laranja #FB5507, amarelo #FFBE0C, texto #1A1A2E. Fonte única Futuru, corpo em 500.
- bg1 só no hero; resto em cores sólidas; nada de degradê em CSS, sombras, glass ou textura repetida do símbolo. Outro degradê (como os do site sejacreator.com.br) só quando o Filipe pedir, e só no elemento que ele indicar.
- Texto: sem travessão (—), sem "não é X, é Y", sem jargão de startup (escalar, clientes, leads, cases de sucesso, mindset, conversão). Usar "caminhar ao lado", "parceiros", "Histórias que ajudamos a contar".
- Nunca inventar números, depoimentos ou parceiros. Todo dado com fonte, na redação exata de `notas/dados-com-fonte.md`; dado novo só entra depois de conferido no documento original e registrado lá.
- WhatsApp: `https://wa.me/5551991006411?text=` + mensagem URL-encoded e contextual.
- Rodapé: CNPJ 24.560.652/0001-49.
- A Classe Creator é projeto pessoal do Filipe, não da Seja. Não apresentar como serviço, formação ou braço da Seja; as formações da Seja são outras.

## Na página da aula

- Não incluir links de influenciadores; só projetos de divulgação científica.
- O texto da Classe Creator deve ser idêntico ao do site classecreator.com.
- O formulário de presença é da organização do evento (VII Semidiscom · PPGCOM/UFRGS).
