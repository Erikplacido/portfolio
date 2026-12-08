/* ==========================================================================
   Registro de cases — a ÚNICA lista de trabalhos do portfólio.
   Adicionar um objeto aqui atualiza automaticamente:
     - o seletor de cases na navegação de todas as páginas
     - o card "Próximo case" no rodapé (ordem desta lista, em ciclo)
     - os grupos por assunto da página inicial (index.html), pelo campo "group"
   Caminhos são relativos à raiz da pasta portfolio/.

   Esconder um case ou pôr o site em manutenção, sem editar código:
   use o admin (/admin/). O que ele marca vale mais que o draft daqui.

   Publicar um case ainda em produção, sem mostrá-lo:
   Acrescente  draft: true  no objeto do case (qualquer linha, junto dos
   outros campos). Com isso, o case:
     - some do seletor de navegação, do "Próximo case" e da home (grid e
       grupos por assunto) em TODAS as páginas — sem editar mais nada;
     - continua acessível pela URL direta enquanto você trabalha nele
       (em localhost/127.0.0.1, ou abrindo o arquivo direto, ou com
       ?preview=1 na URL em qualquer lugar);
     - se alguém abrir a URL direta no site publicado (sem ?preview=1),
       é redirecionado para a home antes da página desenhar.
   Tire o  draft: true  (ou apague a linha) quando o case estiver pronto.
   ========================================================================== */

/* Segmentos da página inicial (landing em tela cheia) e das páginas de
   segmento (segmentos/*.html). "icon" é uma classe do Font Awesome 6
   (fa-solid). Todo case precisa de um "group" com um destes ids.
     - cv: caminho-base do currículo A4 do segmento, sem extensão. O botão
       da página do segmento abre <cv>.html (PT) e <cv>_en.html (EN) e baixa
       <cv>.pdf e <cv>_en.pdf; os quatro arquivos ficam na raiz.
     - desc / kpi: copy curta usada no topo da página do segmento.
     - i18n: nome e desc nas outras línguas ({ en, es, fr }); em português
       valem label e desc.
     - paint: a "tinta" do segmento. O nome no topo da página é uma janela
       para o vídeo da home (assets/home-video.mp4), e cada segmento olha
       um pedaço diferente dele:
         frame  1–8: quadro de partida (assets/paint/f0N.webp é esse quadro
                parado, usado antes do vídeo tocar e nos números da lista)
         x, y   0–1: onde a janela olha no quadro (0 = esquerda/topo)
         zoom   quantas vezes o quadro é maior que o título (≥ 1.4)
         tint   0–1: quanto da cor do segmento entra na pintura
         floor  0–1: piso de luz; clareia os tons escuros sem tirar a cor,
                pro título passar de 3:1 sobre o fundo (dev/contraste-tinta.js)
         lift   brilho (1 = original)
         rate   velocidade do vídeo (1 = normal)
       Tudo o que aparece é recorte do vídeo real; nada é gerado. */
window.PORTFOLIO_GROUPS = [
  { id: 'uxui',           label: 'UX/UI',            icon: 'fa-mobile-screen-button',
    color: '#0F766E', cv: '../curriculo_uxui_a4',
    desc: 'Fluxos de reserva, vistoria, ativação de cartão e pagamento, design systems e protótipos funcionais para web e mobile.',
    kpi: 'Design systems · Protótipos em React · Web e mobile',
    i18n: {
      en: { name: 'UX/UI', desc: 'Booking, inspection, card activation and payment flows, design systems and working prototypes for web and mobile.' },
      es: { name: 'UX/UI', desc: 'Flujos de reserva, inspección, activación de tarjeta y pago, design systems y prototipos funcionales para web y móvil.' },
      fr: { name: 'UX/UI', desc: 'Parcours de réservation, d’inspection, d’activation de carte et de paiement, design systems et prototypes fonctionnels pour le web et le mobile.' }
    },
    paint: { frame: 1, x: 1, y: .8, zoom: 2.8, tint: .3, floor: .33, lift: 1.12, rate: 1 } },
  { id: 'tabletop',       label: 'Tabletop',         icon: 'fa-meeple',
    color: '#D97706', cv: '../curriculo_tabletop_a4',
    desc: 'Marca, ilustração, cartas, tabuleiros e manuais de jogos de tabuleiro, com ícones que se leem sem texto.',
    kpi: 'Marca · Ilustração · Cartas e tabuleiros',
    i18n: {
      en: { name: 'Tabletop', desc: 'Branding, illustration, cards, boards and rulebooks for board games, with icons that read without text.' },
      es: { name: 'Tabletop', desc: 'Marca, ilustración, cartas, tableros y manuales de juegos de mesa, con iconos que se entienden sin texto.' },
      fr: { name: 'Tabletop', desc: 'Identité, illustration, cartes, plateaux et livrets de règles de jeux de société, avec des icônes lisibles sans texte.' }
    },
    paint: { frame: 4, x: .6, y: .35, zoom: 1.8, tint: .4, floor: .33, lift: 1.1, rate: .9 } },
  { id: 'games',          label: 'Games Digitais',   icon: 'fa-gamepad',
    color: '#E3120B', cv: '../curriculo_games_a4',
    desc: 'Interface e arte de jogos: HUD, inventário e advergames jogáveis no navegador.',
    kpi: 'HUD · Pixel art · Protótipos jogáveis',
    i18n: {
      en: { name: 'Digital Games', desc: 'Game interface and art: HUD, inventory and advergames playable in the browser.' },
      es: { name: 'Juegos Digitales', desc: 'Interfaz y arte de juegos: HUD, inventario y advergames jugables en el navegador.' },
      fr: { name: 'Jeux Vidéo', desc: 'Interface et graphisme de jeux : HUD, inventaire et advergames jouables dans le navigateur.' }
    },
    paint: { frame: 6, x: .5, y: .45, zoom: 1.7, tint: .4, floor: .33, lift: 1.08, rate: 1.3 } },
  { id: 'design-grafico', label: 'Design Gráfico',   icon: 'fa-compass-drafting',
    color: '#B44A17', cv: '../curriculo_design_grafico_a4',
    desc: 'Capas e livros, a restauração dos primeiros livros de Mauricio de Sousa e rótulos de embalagem fechados para a gráfica.',
    kpi: 'Capas · Restauração · Embalagem',
    i18n: {
      en: { name: 'Graphic Design', desc: 'Covers and books, the restoration of Mauricio de Sousa’s first books, and packaging labels finished for print.' },
      es: { name: 'Diseño Gráfico', desc: 'Portadas y libros, la restauración de los primeros libros de Mauricio de Sousa y etiquetas de envase listas para imprenta.' },
      fr: { name: 'Design Graphique', desc: 'Couvertures et livres, la restauration des premiers livres de Mauricio de Sousa et des étiquettes d’emballage prêtes pour l’imprimeur.' }
    },
    paint: { frame: 3, x: .4, y: .25, zoom: 1.8, tint: .35, floor: .33, lift: 1.1, rate: .8 } },
  { id: 'audiovisual',    label: 'Áudio Visual',     icon: 'fa-clapperboard',
    color: '#1E2A7A', cv: '../curriculo_audiovisual_a4',
    imdb: 'https://www.imdb.com/name/nm19036887/',
    desc: 'Design gráfico de cena para cinema, TV e streaming: placas, rótulos de época, cartazes, papéis de parede e baralhos que entram em quadro.',
    kpi: 'Cinema · TV · Streaming',
    i18n: {
      en: { name: 'Audiovisual', desc: 'Graphic design for film, TV and streaming sets: signs, period labels, posters, wallpapers and card decks that appear on screen.' },
      es: { name: 'Audiovisual', desc: 'Diseño gráfico de escena para cine, TV y streaming: carteles, etiquetas de época, afiches, papeles tapiz y barajas que salen en cuadro.' },
      fr: { name: 'Audiovisuel', desc: 'Graphisme de plateau pour le cinéma, la télévision et le streaming : enseignes, étiquettes d’époque, affiches, papiers peints et jeux de cartes qui apparaissent à l’écran.' }
    },
    paint: { frame: 8, x: .12, y: .5, zoom: 1.8, tint: .3, floor: .33, lift: 1.25, rate: .6 } }
];

window.PORTFOLIO_CASES_ALL = [
  {
    slug: 'blue-services',                 // nome da pasta do case
    group: 'uxui',
    title: 'Blue Services',
    color: '#11284B',                      // mesma cor do --accent da página
    cover: 'blue-services/assets/home_cleaning_banner-1024x683.webp',
    coverMobile: 'blue-services/assets/capa_mobile.png',
    tags: ['Product design', 'Web e mobile', 'Design system'],
    blurb: 'Reserva com preço ao vivo, rastreio em tempo real e operações para um marketplace de limpeza.'
  },
  {
    slug: 'cobra-kai',
    group: 'games',
    title: 'Cobra Kai · Estreia da Temporada',
    short: 'Cobra Kai',                    // opcional: nome curto para o seletor
    color: '#E3120B',
    cover: 'cobra-kai/assets/keyart.jpg',
    coverMobile: 'cobra-kai/assets/capa_mobile.png',
    tags: ['Conceito', 'Game UI', 'Pixel art'],
    blurb: 'Um jogo de luta como trailer: arte e UI de um advergame mobile que libera a estreia.'
  },
  {
    slug: 'loony-races',
    group: 'tabletop',
    title: 'Loony Races',
    color: '#17803A',                      // mesma cor do --accent da página
    cover: 'loony-races/assets/card.jpg',
    coverMobile: 'loony-races/assets/capa_mobile.png',
    tags: ['Board game', 'Identidade visual', 'Ilustração'],
    blurb: 'Marca, dez pilotos de dez países, cartas sem texto e uma pista montada durante a corrida.'
  },
  {
    slug: 'saudosa-maloca',
    group: 'audiovisual',
    title: 'Saudosa Maloca',
    color: '#1E2A7A',                      // mesma cor do --accent da página
    cover: 'saudosa-maloca/assets/card.jpg',
    tags: ['Cinema', 'Design gráfico', 'Peças de época'],
    blurb: 'Placa-título, marcas fictícias, rótulos e cartazes das décadas de 1950 e 1980 para longa-metragem sobre Adoniran Barbosa.'
  },
  {
    slug: 'forca-br',
    group: 'tabletop',
    title: 'Projeto Força BR',
    short: 'Força BR',
    color: '#2453B3',                      // mesma cor do --accent da página
    cover: 'forca-br/assets/card.jpg',
    tags: ['Board game', 'Design gráfico'],
    blurb: 'Cartas, tabuleiro, fichas e logos de um jogo cooperativo de heróis que defendem as regiões do Brasil.'
  },
  {
    slug: 'terraforming-mars',
    draft: true,
    group: 'tabletop',
    title: 'Terraforming Mars · Redesenho da mesa',
    short: 'Terraforming Mars',
    color: '#C84B31',
    cover: 'terraforming-mars/assets/cover.jpg',
    tags: ['Conceito', 'Tabletop', 'Redesign'],
    blurb: 'Ergonomia de mesa para o clássico: console dual-layer com travas anti-esbarrão, splay de cartas de 18mm e iconografia de alto contraste.'
  },
  {
    slug: 'editorial',
    group: 'design-grafico',
    title: 'Editorial · Capas e livros',
    short: 'Editorial',
    color: '#B44A17',                      // mesma cor do --accent da página
    cover: 'editorial/assets/card.jpg',
    coverMobile: 'editorial/assets/capa_mobile.png',
    tags: ['Design editorial', 'Capas', 'Restauração'],
    blurb: 'Capas para a WMF Martins Fontes e os três primeiros livros de Mauricio de Sousa, restaurados num só volume.'
  },
  {
    slug: 'magal-e-os-formigas',
    group: 'audiovisual',
    title: 'Magal e os Formigas',
    color: '#B23A1E',                      // mesma cor do --accent da página
    cover: 'magal-e-os-formigas/assets/card.jpg',
    coverMobile: 'magal-e-os-formigas/assets/capa_mobile.jpg',
    tags: ['Cinema', 'Design gráfico de cena', 'Globo Filmes'],
    blurb: 'Pôster, capa de disco e quadros de Sidney Magal para o cenário de um longa da Globo Filmes.'
  },
  {
    slug: 'vistorias-risco',
    group: 'uxui',
    title: 'Vistorias de Risco',
    short: 'Vistorias',
    color: '#0369A1',                      // mesma cor do --accent da página
    cover: 'vistorias-risco/assets/card.jpg',
    coverMobile: 'vistorias-risco/assets/capa_mobile.png',
    tags: ['Product design', 'UI', 'Desenvolvimento'],
    blurb: 'Vistoria de seguros do questionário ao laudo: fotos geolocalizadas, três fases por item e cliente remoto sem conta.'
  },
  {
    slug: 'caju-cartao',
    group: 'uxui',
    title: 'Caju · Ativação do cartão',
    short: 'Caju',
    color: '#D42D28',                      // mesma cor do --accent da página
    cover: 'caju-cartao/assets/card.jpg',
    coverMobile: 'caju-cartao/assets/capa_mobile.png',
    tags: ['Conceito', 'UI mobile', 'Motion'],
    blurb: 'Do envelope à carteira digital: código, NFC ou QR, senha validada em tempo real e cinco casos de erro.'
  },
  {
    slug: 'meliuz-fatura',
    group: 'uxui',
    title: 'Méliuz · Fatura e parcelamento',
    short: 'Méliuz',
    color: '#D10043',                      // mesma cor do --accent da página
    cover: 'meliuz-fatura/assets/card.jpg',
    coverMobile: 'meliuz-fatura/assets/capa_mobile.png',
    tags: ['Conceito', 'UI', 'Mobile e desktop'],
    blurb: 'Simulador de parcelamento com juros, IOF e CET à vista, no celular e no desktop.'
  },
  {
    slug: 'conta-simples-ledger',
    group: 'uxui',
    title: 'Conta Simples · TransactionLedger',
    short: 'Conta Simples',
    color: '#0F766E',                      // mesma cor do --accent da página
    cover: 'conta-simples-ledger/assets/card.jpg',
    tags: ['Conceito', 'Design system', 'Documentação'],
    blurb: 'Uma linha de extrato documentada até o código: anatomia, estados, tokens e handoff.'
  },
  {
    slug: 'itaiquara-untaforma',
    group: 'design-grafico',
    title: 'Itaiquara · Untaforma',
    short: 'Untaforma',
    color: '#012169',                      // mesma cor do --accent da página
    cover: 'itaiquara-untaforma/assets/card.jpg',
    tags: ['Embalagem', 'Direção de arte', 'Arte-final'],
    blurb: 'Rótulo de lata aerossol para um desmoldante novo: a frente num terço da lata, o resto na volta.'
  },
  {
    slug: 'hellfire-overdrive',
    group: 'games',
    title: 'Hellfire Overdrive',
    short: 'Hellfire',
    color: '#8C1D40',                      // mesma cor do --accent da página
    cover: 'hellfire-overdrive/assets/card.jpg',
    tags: ['Game design', 'Web Audio', 'Advergame'],
    blurb: 'Advergame de ritmo de guitarra em pixel art para ativação na CCXP: rank A ou S libera brinde no estande.'
  },
  {
    slug: 'star-marshal',
    group: 'games',
    title: 'Star Marshal',
    short: 'Star Marshal',
    color: '#E63926',
    cover: 'star-marshal/assets/card.jpg',
    tags: ['Conceito', 'Game UI', 'HUD', 'Protótipo jogável'],
    blurb: 'HUD que muda com o contexto, ícones de PS, Xbox ou teclado conforme o controle e um protótipo 3D jogável.'
  },
  {
    slug: 'musanga',
    group: 'games',
    title: 'Musanga · Inventário & Loot',
    short: 'Musanga',
    color: '#905D31',                      // mesma cor do --accent da página
    cover: 'musanga/assets/card.jpg',
    tags: ['Game UI/UX', 'Inventário', 'Tooltip comparativo', 'Acessibilidade'],
    blurb: 'Tela de inventário de um RPG autoral: tooltip comparativo, grade com arrastar e soltar e raridade legível sem cor.'
  },
  {
    slug: 'chronos-weave',
    draft: true,                           // escondido: texto a reescrever com os fatos reais do projeto
    group: 'games',
    title: 'Chronos Weave · Árvore de talentos',
    short: 'Chronos Weave',
    color: '#D4AF37',
    cover: 'chronos-weave/assets/card.jpg',
    coverMobile: 'chronos-weave/assets/capa_mobile.png',
    tags: ['Conceito', 'Game UI', 'Árvore de talentos'],
    blurb: 'Conceito de árvore de talentos em forma de astrolábio, com simulador navegável no navegador.'
  },
  {
    slug: 'super-batalha',
    draft: true,                           // provisório: textos em revisão
    group: 'tabletop',
    title: 'Super Batalha',
    color: '#3B2A8C',                      // mesma cor do --accent da página
    cover: 'super-batalha/assets/card.jpg',
    tags: ['Board game', 'Identidade visual', 'Design gráfico'],
    blurb: 'Logo, caixa, cartas, biombos e standees de uma arena de super-heróis brasileiros com 33 convidados.'
  },
  {
    slug: 'editora-terceiro-nome',
    group: 'uxui',
    title: 'Editora Terceiro Nome',
    short: 'Terceiro Nome',
    color: '#C92219',                      // mesma cor do --accent da página
    cover: 'editora-terceiro-nome/assets/card.jpg',
    tags: ['Direção de arte', 'UI', 'Desenvolvimento'],
    blurb: 'Catálogo de 178 livros tirado do Adobe Muse: direção editorial, busca que ignora acentos e nenhum dado inventado.'
  },
  {
    slug: 'invertidamente',
    group: 'audiovisual',
    title: 'Invertidamente',
    color: '#D7263D',                      // mesma cor do --accent da página
    cover: 'invertidamente/assets/card.jpg',
    coverMobile: 'invertidamente/assets/capa_mobile.jpg',
    tags: ['TV', 'Design gráfico de cena', 'Objetos impressos'],
    blurb: 'Objetos impressos com faca, lousas e pôsteres para um cômodo que gira de cabeça para baixo no Em Família com Eliana.'
  },
  {
    slug: 'que-seja-doce',
    group: 'audiovisual',
    title: 'Que Seja Doce',
    color: '#9B2F55',                      // mesma cor do --accent da página
    cover: 'que-seja-doce/assets/card.jpg',
    coverMobile: 'que-seja-doce/assets/capa_mobile.jpg',
    tags: ['Direção de arte', 'GNT', 'Silhuetas'],
    blurb: 'Abertura em teatro de sombras, painéis vazados e cartas de prova para uma competição de confeitaria.'
  },
  {
    slug: 'credo-que-delicia',
    group: 'audiovisual',
    title: 'Credo, que delícia!',
    short: 'Credo, que delícia',
    color: '#E5197E',                      // mesma cor do --accent da página
    cover: 'credo-que-delicia/assets/card.jpg',
    coverMobile: 'credo-que-delicia/assets/capa_mobile.jpg',
    tags: ['GNT', 'Marca no cenário', 'Grafismos de tela'],
    blurb: 'Uma marca em traço de néon aplicada ao azulejo, aos ícones, ao avental bordado e às provas de um programa de confeitaria.'
  },
  {
    slug: 'se-sobreviver-case',
    group: 'audiovisual',
    title: 'Se Sobreviver, Case',
    short: 'Se Sobreviver',
    color: '#B4562A',                      // mesma cor do --accent da página
    cover: 'se-sobreviver-case/assets/card.jpg',
    coverMobile: 'se-sobreviver-case/assets/capa_mobile.jpg',
    tags: ['Reality', 'Mapa ilustrado', 'Manual de sobrevivência'],
    blurb: 'O mapa da ilha em 21 versões, uma para cada combinação de abrigos, e um manual de sobrevivência no mesmo papel.'
  },
  {
    slug: 'rio-shore',
    group: 'audiovisual',
    title: 'Rio Shore',
    color: '#2F6DB5',                      // mesma cor do --accent da página
    cover: 'rio-shore/assets/card.jpg',
    coverMobile: 'rio-shore/assets/capa_mobile.jpg',
    tags: ['Reality', 'Papel de parede', 'Baralho'],
    blurb: 'Paredes de até 13 metros divididas em folhas de impressão, o piso do calçadão de Copacabana e um baralho de Verdade ou Desafio.'
  },
  {
    slug: 'match-nas-estrelas',
    group: 'audiovisual',
    title: 'Match nas Estrelas',
    color: '#2A3480',                      // mesma cor do --accent da página
    cover: 'match-nas-estrelas/assets/card.jpg',
    coverMobile: 'match-nas-estrelas/assets/capa_mobile.jpg',
    tags: ['Streaming', 'Logo', 'Baralho'],
    blurb: 'Logo e baralho de carinhos para uma produção Amazon Original, desenhados como constelações.'
  },
  {
    slug: 'ram-rotulos',
    group: 'audiovisual',
    title: 'RAM · Rótulos de bar',
    short: 'RAM · Rótulos',
    color: '#9B1B30',                      // mesma cor do --accent da página
    cover: 'ram-rotulos/assets/card.jpg',
    coverMobile: 'ram-rotulos/assets/capa_mobile.jpg',
    tags: ['Publicidade', 'Marcas fictícias', 'Rótulos'],
    blurb: '18 rótulos de bebidas inventadas, de uísque japonês a água francesa, para a prateleira de um bar num filme da RAM.'
  }
];

/* Ajustes do admin (/admin/). A página carrega api/site/config antes
   deste arquivo, e ele define window.PORTFOLIO_SITE:
     { maintenance: true|false, hidden: { <slug>: true|false } }
   - hidden[slug] vale mais que o draft deste arquivo (true esconde, false mostra);
   - maintenance esconde todos os cases e desativa os botões de segmento.
   Sem o config (arquivo aberto direto, API fora), vale só o que está aqui.

   Quem edita vê tudo pela URL direta, como antes, e não pega a manutenção:
   localhost/127.0.0.1, arquivo aberto direto, ?preview=1 na URL, ou o
   navegador marcado no admin ("ver o site como admin"). ?simulate-live=1
   desliga o localhost e a marca do admin, pra testar como um visitante. */
(function(){
  /* /chronos-weave (sem barra) é servido como a pasta, mas aí os caminhos
     relativos (assets/, simulator.html) resolvem a partir da raiz e quebram.
     Põe a barra antes da página carregar o resto.
     Só vale para página que é index.html de pasta: /segmentos/uxui e
     /chronos-weave/simulator (cleanUrls de um .html) ficam sem barra, senão
     os "../" deles apontam um nível acima do certo. A página diz a própria
     profundidade pelos "../" do src deste script; se a URL estiver um nível
     mais rasa que isso, faltou a barra. */
  var path = location.pathname;
  var me = document.currentScript;
  if (me && location.protocol !== 'file:' && !/\/$/.test(path) && !/\.[^\/]*$/.test(path)) {
    var ups = ((me.getAttribute('src') || '').match(/\.\.\//g) || []).length;
    var root = new URL('..', me.src).pathname;              // raiz do site, onde está shared/
    var dir = path.slice(0, path.lastIndexOf('/') + 1);     // pasta da URL atual
    var depth = dir.indexOf(root) === 0 ? dir.slice(root.length).split('/').filter(Boolean).length : ups;
    if (ups > depth) {
      location.replace(path + '/' + location.search + location.hash);
      return;
    }
  }

  var ALL = window.PORTFOLIO_CASES_ALL;
  var site = window.PORTFOLIO_SITE || {};
  var hidden = site.hidden || {};
  ALL.forEach(function(c){
    if (typeof hidden[c.slug] === 'boolean') c.draft = hidden[c.slug];
  });

  var q = location.search;
  var forceLive = /(^|[?&])simulate-live=1(&|$)/.test(q);
  var local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || location.protocol === 'file:';
  var marked = false;
  try { marked = localStorage.getItem('pf_preview') === '1' } catch (e) {}
  var preview = /(^|[?&])preview=1(&|$)/.test(q) || (!forceLive && (local || marked));
  var maintenance = !!site.maintenance && !preview;

  window.PORTFOLIO_PREVIEW = preview;
  window.PORTFOLIO_MAINTENANCE = maintenance;

  /* Lista pública: tudo que não está marcado draft (e nada em manutenção).
     Todas as páginas (nav, "Próximo case", home, segmentos) leem
     PORTFOLIO_CASES, então um case escondido some delas sem editar mais nada. */
  window.PORTFOLIO_CASES = maintenance ? [] : ALL.filter(function(c){ return !c.draft });

  // Case escondido, ou site em manutenção: o visitante vai pra home antes da página desenhar.
  if (preview) return;
  var p = location.pathname;
  var c = ALL.filter(function(x){ return p.indexOf('/' + x.slug + '/') > -1 })[0];
  if (c && (c.draft || maintenance)) {
    location.replace(p.slice(0, p.indexOf('/' + c.slug + '/') + 1) + 'index.html?' + (maintenance ? 'manutencao=1' : 'em-breve=' + c.slug));
  } else if (maintenance && p.indexOf('/segmentos/') > -1) {
    location.replace(p.slice(0, p.indexOf('/segmentos/') + 1) + 'index.html?manutencao=1');
  }
})();
