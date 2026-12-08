# Portfólio — Erik Placido

Portfólio estático, sem build e sem dependências: HTML, CSS e JavaScript puro. Esta pasta é **autossuficiente**: mova-a inteira para onde quiser (repositório próprio, Netlify, Vercel, GitHub Pages) e tudo continua funcionando, porque todos os caminhos são relativos.

Este arquivo é também o **guia para criar novos cases**. Siga a seção [Criar um novo case](#criar-um-novo-case), ou peça ao Claude: _"crie um novo case no portfólio seguindo o README"_ (o `CLAUDE.md` desta pasta aponta para cá).

```
portfolio/
  index.html            # home: landing em tela cheia dividida nos 5 segmentos (PORTFOLIO_GROUPS)
  assets/                # foto de perfil etc.
  README.md             # este guia
  CLAUDE.md             # instruções curtas para o Claude Code
  shared/
    frame.css           # a moldura visual comum a todas as páginas
    frame.js            # monta seletor de cases, "próximo case", grade e injeta o chat do site
    cases.js            # REGISTRO de cases: a única lista de trabalhos e dos 5 segmentos
    segment.css          # páginas de segmento: layout "índice" (topo + lista de cases) e as capas em tela cheia da home
    segment.js           # motor da página de segmento: lê cases.js e monta o topo + a lista de cases
    chat-widget.css / .js  # avatar flutuante com mini-chat; mensagens vão e voltam pelo Telegram do Erik
  segmentos/
    uxui.html, tabletop.html, games.html, design-grafico.html, audiovisual.html
                         # uma página por segmento — ver "Página de segmento" abaixo
  _template/
    index.html          # ponto de partida de um case novo
  api/                  # funções da Vercel do chat (envio, leitura, webhook do Telegram) — ver CHAT-TELEGRAM.md
  dev/                  # servidor local (npm run dev) e scripts do bot do chat
  blue-services/        # Case 01 (inglês) · README próprio
    index.html
    assets/
  cobra-kai/            # Case 02 (português) · README próprio
    index.html
    assets/
```

## Ver localmente

Abrir o `index.html` direto com duplo clique funciona na maioria dos navegadores. Se alguma imagem não carregar (acontece no painel de navegador do app Claude e em alguns navegadores com arquivos do iCloud), sirva a pasta:

```bash
python3 -m http.server 8000
```

Rode o comando **dentro desta pasta** e abra http://localhost:8000.

## Página inicial

A home (`index.html`) é só a landing: um cabeçalho fino (idioma, botão "Ver currículo", contato; sem nome nem cargo, porque o logo já diz quem é), o logo ERIK com o vídeo vazando pela máscara e, abaixo dele, um botão por segmento de `PORTFOLIO_GROUPS`: círculo na cor do segmento com o ícone, o nome e o número de cases. A seta redonda leva à sequência de capas em tela cheia com todos os cases. Tudo é montado a partir de `shared/cases.js` — não edite a lista de segmentos à mão em `index.html`.

O botão "Ver currículo" abre o currículo num modal: uma folha sóbria na tipografia da moldura (títulos em Fraunces, texto em Inter, links sublinhados), sem ícones, chips nem cartões coloridos.

Clicar num segmento abre a página dele em `segmentos/<id>.html`. Não há mais uma galeria geral de cases na home: cada segmento é a porta de entrada para os cases daquele assunto.

## Página de segmento (`segmentos/*.html`)

Cada uma das 5 páginas é só uma casca HTML (nav + `<section data-seg-hero>` + `<div data-seg-track>`, veja `segmentos/uxui.html` como referência); `shared/segment.js` lê `window.PORTFOLIO_GROUPS`/`PORTFOLIO_CASES` pelo `data-segment` do `<body>`. Com `data-seg-layout="tinta"` no `<body>` (as 5 páginas usam), monta o layout "tinta". O plano completo e as decisões estão em `dev/plano-segmentos.md`.

1. **Topo** — o círculo do segmento com "← Todos os segmentos"; o **nome do segmento em tinta** (ver abaixo); e, numa grade, o número de projetos (e quantos são conceito, pela tag `Conceito`), a descrição (`desc`, ou `i18n.<língua>.desc`) e a ficha com o currículo (campo `cv`: caminho-base sem extensão, ex. `../curriculo_uxui_a4`, que resolve para `<cv>.html`, `<cv>_en.html`, `<cv>.pdf` e `<cv>_en.pdf` na raiz), a filmografia (`imdb`) e o botão de pausar o vídeo. Ao mudar o texto de um currículo, gere de novo o PDF (Chrome headless com `--print-to-pdf --no-pdf-header-footer`, servindo a pasta) e confira que saiu com 1 página.
2. **Lista de cases** — lista editorial: número em tinta seca, título, técnica (tags em itálico; "Conceito" só quando a tag existe), descrição e "Ver case completo" ao lado da capa. O primeiro case abre maior. Cada segmento tem um gesto de capa só em CSS (raio de tela no UX/UI, carta no Tabletop, canto em degrau no Games, passe-partout de papel no Design Gráfico, fotograma reto no Áudio Visual). Campo opcional `coverPos` no case (valor de `object-position`) para enquadrar a capa.
3. **Próximo segmento** — no fim, o próximo grupo na ordem da home, com o nome em tinta seca, e o link "Todos os segmentos".

### Tinta por segmento

O nome do segmento é uma janela para o mesmo vídeo do logo da home (`assets/home-video.mp4`; no celular, `assets/home-video-960.mp4`). O `<h1>` é texto de verdade, branco sobre preto em `mix-blend-mode:multiply`, dentro de `.segv-paint` em `screen` sobre o fundo noite: o preto some e a pintura fica só dentro das letras. Cada segmento olha um pedaço diferente do quadro, com os valores de `PORTFOLIO_GROUPS[n].paint` (comentados no topo de `shared/cases.js`): `frame` (quadro de partida, 1–8), `x`/`y` (onde a janela olha), `zoom`, `tint` (quanto da cor do segmento entra), `floor` (piso de luz para o contraste), `lift` (brilho) e `rate` (velocidade). O desenho da letra também muda por segmento (eixos SOFT/WONK do Fraunces, itálico no Design Gráfico), em `[data-tinta]` no `shared/segment.css`.

- Tudo o que aparece é recorte do vídeo real. Os quadros parados `assets/paint/f01–f08.webp` (e `-sm`) foram extraídos dele e servem de "tinta seca": antes de o vídeo tocar, com `prefers-reduced-motion` ou economia de dados, nos números da lista e no nome do próximo segmento. Um vídeo só por página.
- O vídeo só carrega quando o título está na tela e pausa fora dela e com a aba escondida. A pausa do visitante fica em `localStorage['pf-paint-paused']`, a mesma chave da home.
- **Contraste:** ao mexer em `tint`, `floor`, `lift`, `x`, `y` ou `zoom`, abra a página servida por http e rode `dev/contraste-tinta.js` no console. Meta: percentil 5 ≥ 3:1 no título, nos números e no próximo segmento.
- O círculo do segmento tem `view-transition-name: seg-<id>` na home e no topo do segmento; com `@view-transition` em `shared/frame.css`, ele viaja de uma página à outra (Chrome e Safari recentes; desligado em `prefers-reduced-motion`).

Com `data-seg-layout="index"`, `segment.js` ainda monta o layout "índice" anterior (topo curto + lista, sem tinta); sem o atributo, o layout antigo (hero centralizado + capas em tela cheia com scroll-snap e parallax). A sequência de capas em tela cheia continua em uso na home.

Para adicionar um segmento novo: acrescente um objeto em `PORTFOLIO_GROUPS` (`id`, `label`, `icon`, `color`, `cv`, `desc`, `i18n` e `paint`; `kpi` só aparece no layout antigo) e copie um dos arquivos de `segmentos/` trocando só `data-segment` e os textos do `<title>`/nav — o nome do arquivo deve ser `segmentos/<id>.html`, igual ao `id` do grupo.

## Chat do site

`shared/chat-widget.js` (injetado por `frame.js` em toda página, junto com `chat-widget.css`) desenha o avatar flutuante no canto inferior direito, com um balão de saudação animado. Ao clicar, abre um mini-chat no idioma atual do site. Tudo acontece dentro do chat: nenhum pop-up, nova aba ou redirecionamento.

A mensagem do visitante vai para `api/chat/send`, que a posta num grupo "Chat Site" no Telegram do Erik, por um bot oficial. Cada visitante vira um tópico do grupo (ou, sem Tópicos, o Erik desliza a mensagem para responder). A resposta volta por `api/telegram/webhook` e o widget a busca em `api/chat/poll`. Arquitetura, configuração do bot e da Vercel, custos e uso diário: **`CHAT-TELEGRAM.md`**.

Para testar o chat localmente, use `npm run dev` (http://127.0.0.1:8780, com modo de teste sem Telegram) em vez do `python3 -m http.server`, que não roda `/api`.

## Admin (`/admin/`)

Página para o Erik mudar o que o site mostra, sem editar código nem fazer deploy. Entra com a senha `ADMIN_PASSWORD` (variável de ambiente na Vercel) e guarda os ajustes no mesmo Upstash Redis do chat.

- **Site em manutenção:** esconde todos os cases. Na home, os botões de segmento ficam apagados e sem link, com um aviso traduzido no lugar da sequência de cases. Páginas de case e de segmento mandam o visitante para a home. Currículos e contato continuam no ar.
- **Cases visíveis:** liga e desliga cada case. Desligado funciona como `draft: true` e vale mais que ele. Voltar ao estado do código tira a marcação.
- **Ver o site como admin neste navegador:** ligado no login. Ignora a manutenção e abre cases escondidos pelo link direto, só naquele navegador. Durante a manutenção aparece um aviso no canto: "Manutenção ligada · só você vê os cases".

Como chega às páginas: cada página carrega `api/site/config` logo antes de `shared/cases.js`. Ele define `window.PORTFOLIO_SITE`, e `cases.js` aplica os ajustes e redireciona quando precisa. Fica em cache por uns 10 segundos, então uma mudança leva esse tempo para aparecer. Se a API falhar ou a página for aberta como arquivo, vale só o que está em `cases.js`.

Isso esconde, mas não tranca: os arquivos dos cases continuam públicos para quem souber o endereço exato, como já acontecia com o `draft: true`.

Para testar localmente com o admin, use `npm run dev` sem token do Telegram (configuração `portfolio-mock` do `.claude/launch.json`). A senha de teste é `admin`. No `localhost` o site sempre mostra tudo; acrescente `?simulate-live=1` na URL para ver como visitante.

---

## O princípio: moldura × case

O portfólio precisa parecer um único corpo de trabalho, mas cada projeto tem sua própria linguagem. A regra que resolve isso:

| A moldura decide (igual em todas as páginas) | O case decide (dentro de `.pf-stage` ou da faixa assinatura) |
|---|---|
| Navegação: monograma, links das seções, seletor de cases, barra de leitura | Mockups, telas, ilustrações, protótipos |
| Abertura: eyebrow `Case 0X`, título serifado com uma frase em destaque, lede, ficha de 4 itens, capa de largura total (fora do `.wrap`) | Paleta de cores e fundos dos palcos |
| Títulos de seção: eyebrow `0X · Nome`, Fraunces, lede em Inter | Fontes de exibição (ex.: pincel e pixel no Cobra Kai) |
| Texto corrido (Inter), legendas, callouts, cards, pills | **Uma** faixa de largura total por case (Blue: app de campo em marinho; Cobra Kai: a luta em vermelho) |
| Cores neutras, espaçamentos, raio de 28 px dos palcos | Animações e interações dos mockups |
| Rodapé escuro com "Próximo case" e contato | |

Cada case define só **duas variáveis**: `--accent` (cor assinatura) e `--hl` (destaque do sublinhado do título e dos botões principais). Os dois cases atuais usam amarelo no `--hl`, o que amarra o conjunto.

**Nunca** redefina em um case: `h1`, `h2`, `h3`, `p`, `.eyebrow`, `.lede`, `figcaption`, `.callout`, nada com prefixo `.pf-`, nem a cor de fundo da página.

---

## Criar um novo case

### 0. Reunir o material

Antes de escrever, tenha (ou pergunte ao autor) as respostas abaixo. Se o Claude estiver criando o case, ele deve perguntar o que faltar em vez de inventar.

| Pergunta | Vai para |
|---|---|
| Nome do projeto e um slug curto (`minusculas-com-hifen`) | pasta, `data-case`, `cases.js` |
| Cliente/contexto, ano, se é real ou conceito | ficha, lede |
| Seu papel e as disciplinas (ex.: Product design · UI · Branding) | eyebrow, ficha |
| O problema em uma frase | título do hero |
| 3 a 5 decisões importantes e o porquê de cada uma | seções `01…05` |
| Resultados **reais** (números, se houver) | seção de resultado |
| Imagens: capa, telas, artes finais, arquivos de trabalho | `assets/` |
| Cor assinatura e fontes da marca do projeto | `--accent`, palcos |
| O que é confidencial (nomes, dados, marca) | o que borrar ou deixar de fora |
| Idioma do case | `lang`, textos |

### 1. Copiar o modelo

```bash
cp -R _template nome-do-slug
mkdir nome-do-slug/assets
```

### 2. Preparar os assets

Coloque tudo em `nome-do-slug/assets/`.

| Arquivo | Formato e tamanho | Uso |
|---|---|---|
| `cover.jpg` | 2400×1200 (16:8), JPG/WebP, < 400 KB | capa do hero: ocupa a largura toda, recortada com `object-fit:cover` (altura de 420 a 820 px); deixe o essencial no centro |
| capa do card | 1600×1200 (4:3), pode ser o mesmo arquivo recortado | card "Próximo case" |
| telas e artes | PNG/WebP em 2× do tamanho exibido | dentro dos palcos |
| pixel art | PNG sem suavização | use a classe `px` (`image-rendering:pixelated`) |

Nada de arquivos de trabalho pesados (`.ai`, `.psd`, `.fig`), segredos, dados de clientes reais sem permissão ou fotos de pessoas sem autorização.

### 3. Registrar em `shared/cases.js`

Adicione um objeto na posição em que o case deve aparecer:

```js
{
  slug: 'nome-do-slug',                 // igual ao nome da pasta e ao data-case
  group: 'uxui',                        // id de um grupo de PORTFOLIO_GROUPS (uxui, jogos, editorial, embalagem, publicidade, cinema)
  title: 'Nome do Projeto',
  short: 'Nome curto',                  // opcional, para o seletor da navegação
  color: '#1A7F5A',                     // igual ao --accent da página
  cover: 'nome-do-slug/assets/cover.jpg',
  tags: ['Disciplina', 'Disciplina', 'Disciplina'],
  blurb: 'Uma frase sobre o projeto, até ~110 caracteres.'
}
```

Isso basta para o case aparecer **automaticamente** no grupo certo da home, no seletor de cases de todas as páginas e no card "Próximo case" do case anterior. Não edite essas listas à mão.

Para criar um assunto novo, acrescente um objeto em `PORTFOLIO_GROUPS` (no topo do mesmo arquivo) com `id`, `label` (o nome que aparece embaixo do ícone) e `icon` (uma classe `fa-…` do Font Awesome 6). Grupos sem nenhum case não aparecem.

**Publicar o site com um case ainda em produção:** desligue o case no admin (`/admin/`) ou acrescente `draft: true` no objeto do case. Ele some do seletor de navegação, do "Próximo case" e da home em todas as páginas, sem editar mais nada. A página do case continua funcionando normalmente para você (em `localhost`/arquivo local, ou com `?preview=1` na URL em qualquer lugar); se alguém abrir a URL direta no site já publicado, é redirecionado para a home com um aviso. Tire o `draft: true` quando o case estiver pronto para aparecer. Detalhes no comentário no topo de `shared/cases.js`.

### 4. Preencher a página

No `nome-do-slug/index.html`, substitua tudo entre `⟨ ⟩`:

1. `<html lang>`, `<title>`, `description`, `og:image`.
2. `<body data-case="nome-do-slug">`.
3. `:root{ --accent; --hl }` (o `--accent` igual ao `color` do registro).
4. Links da navegação: 3 a 6, cada um apontando para o `id` de uma seção.
5. Hero: eyebrow `Case 0X` (número = posição no `cases.js`), título com **uma** frase em `<em>`, lede de 2–3 linhas, ficha com 4 itens.

**Estrutura narrativa recomendada:**

| Seção | Fundo | Conteúdo |
|---|---|---|
| Hero | padrão | problema + capa |
| Contexto | `.pf-sec.alt` | o que estava em jogo, brief em `.callout` |
| Decisões 01–05 | alterne padrão / `.alt` | título da decisão, por quê, palco com mockup, legenda |
| Faixa assinatura (opcional, 1 só) | cor do case, largura total | a decisão mais forte |
| Sistema visual / processo | `.alt` | paleta, tipografia, componentes em `.pf-card` |
| Resultado e trade-offs | padrão | números reais ou aprendizados; o que faria diferente |

**Regras de texto:**
- Títulos de seção afirmam a decisão ("Um único lugar onde o preço é sempre honesto"), não rotulam ("Tela de reserva").
- Toda imagem tem `figcaption` dizendo se é **real**, **recriação** ou **proposta**.
- Não invente métricas. Sem número real, fale do aprendizado.
- Nomes e dados nos mockups são fictícios ou autorizados; diga isso no README do case.

### 5. Dar identidade ao case (sem quebrar a unidade)

- Fundos próprios ficam em classes de palco: `<div class="pf-stage st-meucase">`.
- Uma faixa assinatura de largura total é permitida: `<section class="pf-sec minha-faixa">` com cores próprias para `.eyebrow`, `h2` e `.lede` só dentro dela.
- Fontes de exibição do projeto entram no mesmo `<link>` do Google Fonts e são usadas **só** dentro dos palcos, nos mockups e na capa.
- Mantenha a abertura, os títulos de seção e o rodapé como no modelo.

### 6. Interação e animação

Os dois cases existentes servem de referência (`blue-services`: demo de reserva, wizard, antes/depois, abas; `cobra-kai`: tela inicial, seleção, luta, desbloqueio). Regras:

- Texto corrido nunca se move; anime formas, mockups e números.
- Autoplay sempre entrega o controle ao visitante no primeiro toque.
- Loops pausam fora da tela (padrão `data-loop` + classe `.offscreen` nos scripts dos cases).
- `prefers-reduced-motion`: sem animação, cada demo no estado final, controles funcionando.
- Interações por teclado (botões reais, `tabindex`, setas onde fizer sentido).
- Tudo em CSS/SVG/JS puro; scripts externos só de CDN com versão fixa, se for mesmo necessário.

### 7. Escrever o README do case

`nome-do-slug/README.md` com: o que tem em cada seção; o que é real, recriação ou proposta; de onde vêm os fatos; o que falta antes de publicar (imagens em alta, permissões, números).

### 8. Conferir antes de publicar

- [ ] Abre por um servidor local sem erros no console e sem imagens quebradas.
- [ ] Case aparece na home, no seletor de todas as páginas e no "Próximo case" do anterior.
- [ ] Em 375 px de largura não há rolagem horizontal.
- [ ] Com "reduzir movimento" ativado, tudo fica legível e utilizável.
- [ ] Cada imagem tem `alt` ou é decorativa (`alt=""`), e cada figura tem legenda.
- [ ] Nada confidencial, nenhum dado pessoal real sem permissão.
- [ ] `--accent` da página igual ao `color` do `cases.js`.
- [ ] Sem `draft: true` sobrando em `cases.js` (a menos que o case ainda não deva aparecer no site publicado), e o case ligado no admin.

---

## Referência rápida de classes da moldura

| Classe | Uso |
|---|---|
| `.wrap` | largura máxima e margens laterais |
| `.pf-nav`, `.pf-id`, `.pf-links`, `.pf-cases[data-auto]`, `.pf-prog` | navegação |
| `.pf-hero`, `.pf-meta`, `.pf-cover`, `.pf-tools` | abertura do case |
| `.pf-sec`, `.pf-sec.alt` | seção (fundo padrão / branco) |
| `.pf-head`, `.eyebrow` (com `<b>` na cor do case), `.lede` | cabeçalho de seção |
| `.pf-stage` | palco arredondado onde vive a linguagem do case |
| `.pf-card` (+ `.tag`), `.pill`, `.pill.y`, `.tag-row`, `.callout` | blocos de conteúdo |
| `figure` + `figcaption` | imagem com legenda |
| `.rv` | marca blocos que o script do case observa ao rolar (adiciona `.in`); a moldura não esconde nem move nada com ela, então texto e imagens já aparecem prontos |
| `.pf-footer`, `.pf-fgrid`, `.pf-next[data-auto]`, `.pf-btn`, `.pf-base`, `[data-year]` | rodapé |
| `.pf-works[data-cases-grid]`, `.pf-work` | grade de cases (fora da home atual; a versão em grade está em `tralha/index_grade.html`) |

## Pendência conhecida

Idiomas misturados: Blue Services está em inglês e Cobra Kai em português (home e modelo em português). Para unificar, traduza os textos narrativos; o texto que aparece dentro das artes (ex.: telas do jogo) faz parte do trabalho e fica como está.
