# Páginas de segmento: plano

## Conceito em uma frase
A tinta do logo da home vira o material das páginas de segmento: o nome de cada segmento é uma janela para o mesmo vídeo, cada um com outra temperatura (recorte, velocidade, banho de cor e desenho da letra), e o resto da página é uma lista editorial sóbria que deixa as capas falarem.

Base: proposta 1 ("Mesma tinta, cinco temperaturas"). Enxertos da 2 (legenda de museu, fim com o próximo segmento, um gesto de capa por segmento em CSS, coverPos, um decoder só) e da 3 (view transition do botão redondo, foco sólido). Cortes: processos de pixel/hexágono/meio-tom em canvas, partitura desencontrada, duotone em círculo, marcas à mão provisórias, moedas, sublinhado de tinta e continuidade de currentTime.

---

## 1. Topo (hero)
Altura máxima de 72svh, para a primeira capa aparecer na dobra. Alinhado à esquerda, sem nada centralizado.

- **Linha 1:** o círculo do segmento (56 px no desktop, 48 px no mobile, mesma cor e mesmo ícone FA do `.home-seg-ic`, sem sombra) e "← Todos os segmentos" formam **um único link** com alvo de 44 px ou mais. Esse círculo é onde pousa a view transition que sai da home.
- **Linha 2, o nome em tinta:** `<h1>` de texto real em Fraunces 700 com opsz 144, line-height .9 e padding-block .06em .16em (por causa dos descendentes). Rótulos de duas palavras quebram com `<br>` ("Games / Digitais", "Design / Gráfico", "Áudio / Visual"). Tamanho: o contêiner `.segv-paint` recebe `container-type:inline-size` e o h1 usa `font-size:min(15rem, calc(100cqi / (var(--fit) * .62)))`, com `--fit` igual ao número de letras da palavra mais longa, gravado pelo JS. Isso evita JS de medição e rolagem horizontal. O título pode ir até 1320 px e passar do max-width de 1120 do texto.
- **Linha 3, grade de 12 colunas:**
  - colunas 1–2: o número de projetos em Fraunces 400, 64 px, tabular, com "projetos · N conceitos" em Inter 14 px embaixo (contado de cases.js como hoje);
  - colunas 4–8: `g.desc` em Inter 18–20 px a .82, com no máximo 44ch;
  - colunas 9–12: ficha `<dl>` com Currículo (Português · PDF / English · PDF, todos no mesmo corpo e com alvo de 44 px; hoje o PDF tem 12 px), Filmografia/IMDb (só Áudio Visual) e o botão **Pausar vídeo**.
- **Mobile (≤860 px):** tudo empilhado (linha 1, título, número e legenda numa linha, descrição, ficha com filetes de 1 px).

## 2. Lista de cases
É uma lista editorial, sem cards. Cada `<li>` continua sendo um único `<a>` e a lista continua vindo de `shared/cases.js`.

- **Grade da linha (≥1024):** `[numeral 2fr][texto 4fr][capa 6fr]`, com filete de 1 px a .12. A largura das colunas é a mesma em todas as linhas, para manter a varredura em F.
- **Numeral em tinta seca:** "01", "02" em Fraunces 700 em `clamp(56px,7vw,104px)` (menor que o proposto, para não competir com a capa), preenchido por `background-clip:text` com um **still extraído do próprio vídeo** mais o banho da cor do segmento. O still é `(índice + offset do grupo) % 8`. A tinta molhada fica no título e a seca nos números, e não aparece em nenhum outro lugar.
- **Legenda de museu (da proposta 2):** h2 em Fraunces 500 `clamp(28px,3.2vw,44px)`. Embaixo vem a linha de técnica: as tags em **Fraunces itálico** 15 px a .7, separadas por vírgula. "Conceito" sai da pílula com borda e vira uma palavra em Inter 600 12 px caixa-alta com tracking .12em, na cor `--seg-ink`, e só aparece quando a tag existe. Depois o blurb (16/1.6, 46ch) e "Ver case completo →".
- **Primeiro case (abertura):** a capa ocupa as colunas 3–12 em **16:9** (não 21:9) e o texto vai embaixo em duas colunas (título | blurb). Usa o campo opcional novo `coverPos` (object-position) em cases.js para enquadrar sem cortar o que importa. Os outros casos ficam em 16:10. Não há zigue-zague.
- **Hover e foco (iguais):** a tinta do numeral corre por `background-position` 0→40% em 1,2 s (a forma do glifo fica parada), a capa vai a scale 1.025, a seta anda 4 px e o título ganha sublinhado de 1 px em `--seg-ink`. O foco é `outline:2px solid #fff; outline-offset:6px` mais `box-shadow` de 4 px na cor do segmento, com `:focus-visible`.
- **Fim da página, próximo segmento (das propostas 2 e 3):** o círculo com ícone do próximo grupo de `PORTFOLIO_GROUPS` (pula os sem case público e volta ao primeiro depois do último), o nome dele em Fraunces 56 px **preenchido com um still** (tinta seca, sem segundo vídeo) e a contagem de cases. Ao lado, um link de texto "Todos os segmentos".
- **Mobile:** capa primeiro (`coverMobile` via `<picture>`), depois numeral de 56 px e título na mesma linha (`grid-template-areas:'n t'`), tags, blurb e link. `content-visibility:auto` com `contain-intrinsic-size` em cada `<li>`.

## 3. Nav
A nav é da moldura (`frame.js`/`frame.css`), e o redesenho não passa por ela. Só duas mudanças:
1. Na página de segmento, o ícone do segmento atual na nav recebe `aria-current="page"` e um anel de 2 px (hoje nada indica onde a pessoa está). É uma mudança pequena em `frame.js` que vale para as 5 páginas.
2. `@view-transition{navigation:auto}` em `frame.css`, desligado sob reduced-motion.

## 4. Como o vídeo entra
**Técnica: knockout por blend sobre texto real, sem PNG e sem canvas.** Ordem das camadas dentro de `.segv-paint` (`position:relative; isolation:isolate; mix-blend-mode:screen; overflow:hidden`):
1. `<video aria-hidden="true" muted loop playsinline preload="none" poster="still">` com `position:absolute; inset:0; object-fit:cover; object-position:var(--paint-pos); filter:saturate(1.3) contrast(1.1) brightness(var(--paint-lift))`;
2. `<i class="segv-tint">` com `inset:0; background:var(--seg-color); opacity:var(--paint-tint); mix-blend-mode:color` (troca matiz e saturação e **mantém a luminância**, que é o que garante o contraste);
3. `<h1>` com `color:#fff; background:#000; mix-blend-mode:multiply; position:relative`.

O grupo em screen sobre `#0E1116` faz o preto sumir, e sobra só a tinta dentro das letras. `h1::selection` precisa de estilo próprio para a seleção não virar um bloco estranho.

- **Um decoder por página:** só o título usa vídeo. Numerais e o próximo segmento usam stills.
- **Assets:** 8 stills do próprio vídeo, `ffmpeg -i assets/home-video.mp4 -vf "fps=8/12.5,scale=640:-2" -c:v libwebp -quality 72 assets/paint/p%02d.webp` (cerca de 220 KB no total). Mais `assets/home-video-960.mp4` (crf 30, `-an -movflags +faststart`, meta de 1,2 MB ou menos), servido por `<source media="(max-width:900px)">`. Como só a área das letras mostra o vídeo, a perda de resolução não aparece.
- **Carregamento:** o `src` só é atribuído quando (a) o IntersectionObserver vê o hero, (b) não há `prefers-reduced-motion`, (c) não há `saveData`, `prefers-reduced-data` nem `effectiveType` 2g/slow-2g, e (d) o visitante não pausou. Até lá, e para sempre se não passar, o h1 mostra o **still** por `background-clip:text` (a mesma tinta parada). No `canplay`, só o vídeo faz cross-fade de opacity em 600 ms. `play().catch` mantém o still (iOS em Modo de Pouca Energia).
- **Pausa fora da tela:** IntersectionObserver com threshold 0 mais `visibilitychange`.
- **Controle:** botão "Pausar vídeo"/"Tocar vídeo" com `aria-pressed` e 44 px. A escolha fica em `localStorage['pf-paint-paused']`, e a home passa a ler e gravar a mesma chave (hoje a pausa da home não persiste).
- **forced-colors e navegador sem blend:** `@media (forced-colors:active)` e `@supports not (mix-blend-mode:multiply)` esconde vídeo e tinta, e o h1 vira texto comum.
- **Troca de idioma:** o hero é montado uma vez, e o evento `portfolio-lang-change` atualiza só os nós de texto, sem recriar o `<video>`.

## 5. Identidade por segmento
Dados em `PORTFOLIO_GROUPS[n].paint = {pos, t, rate, tint, lift, axes, still}`, e mais um gesto de capa em CSS por `body[data-segment]`.

| Segmento | Recorte (pos) | t / rate | Letra | Gesto de capa |
|---|---|---|---|---|
| UX/UI #0F766E | 88% 45% (ciano/verde-água) | 0 / 1 | SOFT 0 WONK 0, seca | raio 10 px e filete interno de 1 px, como tela de dispositivo |
| Tabletop #D97706 | 58% 42% (bolhas laranja) | 4.5 / .9 | SOFT 100 WONK 1 | raio 14 px, como carta de jogo |
| Games #E3120B | 50% 55% (miolo vermelho) | 7 / 1.3 | SOFT 100 WONK 1, tracking -.04em | canto em degrau de 8 px por clip-path |
| Design Gráfico #B44A17 | 35% 30% (magenta→vermelho) | 2.5 / .8 | **itálico**, SOFT 50 | passe-partout de papel #F2E8D8 com 10 px |
| Áudio Visual #1E2A7A | 12% 50% (cobalto) | 10 / .6, lento | SOFT 0, lift 1.25 | raio 0 (fotograma) |

Os valores de pos, tint e lift são ponto de partida; o ajuste final é no olho e na medição de contraste. O círculo com ícone e a cor continuam como âncoras, iguais aos da home.

## 6. Continuidade com a home
1. **O mesmo gesto:** na home a tinta aparece pelo ERIK, aqui aparece pelo nome do segmento.
2. **O objeto clicado viaja:** `view-transition-name: seg-<id>` no `.home-seg-ic` da home e no círculo do hero. O botão pousa no canto do segmento em 450 ms com `var(--pf-ease)`. Isso funciona no Chrome 126+ e no Safari 18.2+; nos outros navegadores a navegação é normal. É desligado sob reduced-motion e nenhum texto morfa.
3. **Mesma preferência de pausa** nas 6 páginas.
4. **Mesmo arquivo de vídeo** (cache) e a mesma versão de 960 px no celular, se o autor aprovar usá-la também na home.

## 7. Movimento (inventário fechado)
Mexem só: o vídeo dentro do título, o cross-fade still→vídeo, a view transition do círculo e, no hover/foco, a tinta do numeral, o scale da capa e os 4 px da seta. Não há fade-up, parallax, snap nem reveal de texto. Com reduced-motion: vídeo nunca carrega, still no título, sem view transition, hovers sem transição. Tudo continua utilizável.

## 8. Acessibilidade e desempenho
- O h1 é texto real, selecionável e traduzível. O nome por idioma sai de `GROUP_NAMES` da home e vai para `g.names` em cases.js, e home e segmentos leem do mesmo lugar.
- **Contraste da tinta:** é texto grande, então a meta é 3:1 contra `#0E1116`. Isso se mede, não se estima: um script de verificação desenha cada still recortado pelo h1 num canvas e calcula o **percentil 5** de luminância dentro das letras. Se ficar abaixo de 3:1, sobe o `lift` ou muda o `pos`.
- `--seg-ink: color-mix(in oklab, var(--seg-color) 45%, #fff)` para "Conceito", sublinhados e links. Validar 4,5:1 nos 5 segmentos, porque o navy e o teal puros falham sobre o escuro.
- Tags a .7 de branco (≥6:1). Corpo de texto ≥16 px. Alvos ≥44 px. Ordem de tab: voltar → currículos → IMDb → pausa → cases → próximo segmento.
- Desempenho: `preload="none"`, um vídeo por página, 960 px no mobile, `<link rel=preload as=image>` do still do hero (~30 KB), capas lazy a partir da 3ª com width/height, `content-visibility` na lista. Se medir jank em aparelho fraco (`deviceMemory ≤ 2`), o título fica no still.

## 9. Fases (em ordem, com arquivos)
1. **Assets:** `assets/paint/p01–p08.webp` e `assets/home-video-960.mp4` (ffmpeg).
2. **Dados, `shared/cases.js`:** `paint:{…}` e `names:{pt,en,es,fr}` em cada grupo. Documentar o campo opcional `coverPos` no comentário do topo. Nenhuma lista nova.
3. **Protótipo só em UX/UI e Games** (`shared/segment.js` renderIndexLayout e `shared/segment.css`, bloco "Layout índice" trocado por `.segv-*`): hero com tinta, fallback de still e botão de pausa. **Parar e mostrar ao autor antes de seguir.**
4. **Lista:** numerais em tinta seca, legenda de museu, abertura 16:9 com coverPos, foco e hover, mobile e o fim com o próximo segmento.
5. **Os outros três segmentos:** valores de paint, gestos de capa e itálico do Design Gráfico. Medir contraste dos 5.
6. **Continuidade:** `frame.css` (`@view-transition` e reduced-motion), `frame.js` (aria-current no ícone do segmento atual), `index.html` (`view-transition-name`, chave `pf-paint-paused`, `g.names`, `<source>` 960).
7. **Cascas:** `segmentos/*.html` com bump de `?v=` em css/js e preload do still.
8. **README.md:** seção "Tinta por segmento" (o que é `paint`, como escolher pos/t, todo still é recorte do vídeo real, coverPos).
9. **Verificação:** `python3 -m http.server` e a checklist do passo 8.

## 10. Critérios de aceite (verificáveis no navegador)
- Nas 5 páginas, em 1440, 1024, 768 e 375 px: `document.documentElement.scrollWidth === clientWidth`. O título cabe inteiro, sem corte de descendentes (g, p), e a primeira capa aparece na primeira dobra no desktop.
- `document.querySelectorAll('video').length === 1` por página. No painel Network, nenhum mp4 com reduced-motion (emulado em Rendering) nem com Save-Data. No mobile emulado o arquivo baixado é o de 960.
- O vídeo fica `paused === true` quando o hero sai da tela e quando a aba fica oculta, e volta a tocar quando ele reaparece (se não estiver pausado pelo visitante).
- O botão de pausa alterna o `aria-pressed` e o rótulo. Recarregar a página ou ir para a home mantém o estado pausado.
- Com reduced-motion: o still fica visível no título, não há transição entre páginas e nada se anima no hover.
- Com forced-colors (emulado): o título aparece como texto comum e legível.
- O script de contraste dá percentil 5 ≥3:1 em todos os stills nos 5 segmentos. `--seg-ink` ≥4,5:1 nos 5.
- Navegação só por teclado do voltar até o próximo segmento, com foco visível em todos os itens. Alvos ≥44 px (medir bounding box).
- Os 5 segmentos se distinguem lado a lado em captura de tela por recorte, letra e gesto de capa, e não só pela cor.
- Trocar o idioma para pt/en/es/fr atualiza o h1, a ficha e os rótulos sem recriar o vídeo (o `currentTime` continua).
- Chrome e Safari: o círculo viaja da home ao segmento. Firefox: navegação normal, sem erro no console.

## 11. Riscos
1. **Contraste nas zonas cobalto/roxo:** mitigado por lift, recorte e medição. Em último caso, `-webkit-text-stroke` de 1px rgba(255,255,255,.25) só no título.
2. **GPU no Safari e iOS** (vídeo com 3 blends): a caixa isolada é pequena; se houver jank, fica no still em aparelho fraco.
3. **Navy com blend color pode ficar barrento no Áudio Visual:** testar `hue` e subir o lift. A decisão é no olho.
4. **Nome traduzido mais longo** (ex. "Design Graphique") muda o `--fit`: conferir no FR.
5. **coverPos e o 16:9 da abertura** podem cortar capa: sem coverPos que resolva, a abertura usa a proporção nativa.
6. **Cache home→segmento** depende de Range/ETag do servidor: no pior caso baixa de novo, e por isso `preload=none` e o still.
7. **Excesso de tinta:** a regra é tinta em três lugares só (título, numerais e o nome do próximo segmento). Nada de tinta em botões, bordas ou fundos.
8. **Scripts velhos (parallax e snap) em segment.js:** garantir que não rodem no layout índice.

## Decisões do autor
- Fundo das páginas de segmento: manter noite #0E1116 (a tinta satura mais e entrar no segmento parece entrar numa sala) ou passar para papel branco como a home (mais continuidade, mas as zonas claras da tinta perdem contraste no branco e a técnica inverte). O plano assume escuro.
- Numerais dos cases em tinta seca (still do vídeo) ou em cor chapada --seg-ink, deixando a tinta só no título?
- Variação de eixos do Fraunces por segmento (UX seco SOFT 0, Tabletop e Games WONK, Design Gráfico em itálico): aprova ou prefere a mesma letra nas 5?
- Gerar home-video-960.mp4 (~1,2 MB) e usar também na home no celular, ou manter só o arquivo de 3,6 MB?
- Primeiro case em abertura 16:9 maior, com campo opcional coverPos por case em cases.js: aprova? Precisa revisar o enquadramento das capas, principalmente as 9 do Áudio Visual.
- Gestos de capa por segmento (raio de tela no UX, carta no Tabletop, canto em degrau no Games, passe-partout no Design Gráfico, fotograma reto no Áudio Visual): todos, alguns ou nenhum?
- Persistir a pausa do vídeo entre home e segmentos (localStorage 'pf-paint-paused'), mudando também o comportamento da home?
- Fim da página com 'Próximo segmento' (encadeando os 5 na ordem da home): aprova o rótulo e a ordem?
- Deixar a pintura sem legenda (é ornamento do título) ou incluir uma linha discreta tipo 'tinta: o vídeo da abertura', pela regra de honestidade das figuras?
- Marcas à mão no amarelo da assinatura (proposta 3) ficam de fora deste plano; se um dia quiser, só com traços desenhados por você no pincel da assinatura, nunca com paths provisórios.

## Notas do júri
- **Mesma tinta, cinco temperaturas**: Vencedora. Usa o mesmo gesto da home: a tinta só aparece através de uma forma. A forma passa a ser o nome do segmento, em texto real. A técnica de knockout por multiply/screen foi testada ao vivo, funciona sem PNG nem canvas e encaixa no renderIndexLayout atual. A identidade por segmento é barata e verdadeira: recorte do quadro, velocidade e eixos do Fraunces (SOFT/WONK/itálico), e não só a cor. O que cortar: o sublinhado de tinta no hover (terceiro lugar com tinta, vira efeito); a continuidade do currentTime via sessionStorage (ninguém percebe e custa código); a abertura 21:9, que corta capas 4:3. Numerais em tinta em 140 px com 9 cases (Áudio Visual) competem com as capas, então diminuir. Risco real: contraste das zonas cobalto dentro da letra sobre #0E1116. O blend color preserva a luminância do vídeo, então o lift e o recorte resolvem, mas isso precisa de medição, não de olho.
- **A mostra: uma pintura, cinco processos**: A ideia mais autoral no papel, mas é a mais perigosa. Pixel, hexágono, meio-tom e grão aplicados por canvas são, para um diretor de arte, 'filtro do Photoshop' em cinco versões: AI slop disfarçado de conceito. Ainda tem custo alto: getImageData a cada quadro, cerca de 4 mil formas por quadro, cerca de 220 linhas novas de paint.js e um segundo arquivo de vídeo. A partitura assimétrica (pares desencontrados, gabinete, sangria) quebra a varredura em F e fica rala com 2 cases. Cartas giradas no Tabletop são fofura de template. Vale enxertar: a legenda de museu (tags em itálico como linha de técnica, 'Conceito' só quando é verdade), o fim com o próximo segmento para a página não terminar sem saída, um gesto de capa por segmento feito só em CSS (raio de tela no UX, passe-partout de papel no Design Gráfico), o campo opcional coverPos e a regra de um único decoder de vídeo por página.
- **Capítulos com selo**: O vídeo num círculo com duotone apaga justamente a paleta psicodélica que é a assinatura, e o selo grande lê como avatar ou badge de app. As marcas à mão em amarelo dependem de desenhos que o autor ainda não fez; com paths provisórios vira scrapbook. O meio-tom por filter:contrast(16) sobre vídeo pesa na GPU e falha no Safari. As moedas de número são mais um enfeite. Acerta em duas coisas que entram no plano: a view transition do botão redondo da home até o círculo do segmento (o objeto clicado viaja, o texto não) e a pergunta honesta sobre fundo claro x escuro, que hoje é a maior quebra entre a home branca e os segmentos noite. Também traz o 'Próximo capítulo' no fim e o foco com contorno sólido.
