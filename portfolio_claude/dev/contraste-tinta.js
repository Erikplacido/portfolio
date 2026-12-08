/* Contraste da "tinta" das páginas de segmento (layout tinta).
   Uso: abra segmentos/<id>.html servido por http (npm run dev), cole este
   arquivo no console e rode. Ele refaz num canvas o que o CSS faz com o vídeo
   dentro do título (recorte, filtro, cor do segmento em "color", piso de luz
   em "luminosity", "screen" sobre o fundo noite) em 24 quadros do loop, e
   mede o contraste da pintura contra o fundo #0E1116 em toda a área do título.
   Meta: texto grande ≥ 3:1. Olhe o p5: 95% da área fica acima dele.
   Mede também os números da lista e o nome do próximo segmento (quadros
   parados), com os valores de PORTFOLIO_GROUPS[n].paint. */
(async function(){
  'use strict';
  var BG = [14, 17, 22], GRAY = 'rgb(176,176,176)';
  var lin = function(c){ c /= 255; return c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4) };
  var lum = function(r, g, b){ return .2126 * lin(r) + .7152 * lin(g) + .0722 * lin(b) };
  var LBG = lum(BG[0], BG[1], BG[2]);
  var ratio = function(L){ return (L + .05) / (LBG + .05) };
  var screen = function(c, b){ return 255 - (255 - c) * (255 - b) / 255 };
  var num = function(v, d){ return typeof v === 'number' && isFinite(v) ? v : d };

  function stats(arr){
    arr.sort(function(a, b){ return a - b });
    var q = function(p){ return +arr[Math.min(arr.length - 1, Math.floor(p * arr.length))].toFixed(2) };
    return { p5: q(.05), p10: q(.10), p50: q(.5), abaixo_de_3: +(arr.filter(function(x){ return x < 3 }).length / arr.length).toFixed(3) };
  }

  // Pinta um recorte da fonte (vídeo ou imagem) como o CSS e devolve as razões de contraste.
  function sample(src, sx, sy, sw, sh, gr){
    var p = gr.paint || {};
    var cw = 160, ch = Math.max(1, Math.round(cw * sh / sw));
    var c = document.createElement('canvas'); c.width = cw; c.height = ch;
    var x = c.getContext('2d', { willReadFrequently: true });
    x.filter = 'saturate(1.25) contrast(1.08) brightness(' + num(p.lift, 1.1) + ')';
    x.drawImage(src, sx, sy, sw, sh, 0, 0, cw, ch);
    x.filter = 'none';
    x.globalCompositeOperation = 'color'; x.globalAlpha = num(p.tint, .35); x.fillStyle = gr.color; x.fillRect(0, 0, cw, ch);
    x.globalCompositeOperation = 'luminosity'; x.globalAlpha = num(p.floor, .33); x.fillStyle = GRAY; x.fillRect(0, 0, cw, ch);
    var d = x.getImageData(0, 0, cw, ch).data, out = [];
    for (var i = 0; i < d.length; i += 4) out.push(ratio(lum(screen(d[i], BG[0]), screen(d[i + 1], BG[1]), screen(d[i + 2], BG[2]))));
    return out;
  }

  var groups = window.PORTFOLIO_GROUPS || [];
  var byId = function(id){ return groups.filter(function(x){ return x.id === id })[0] };
  var g = byId(document.body.getAttribute('data-segment'));
  var box = document.querySelector('.segv-paint');
  if (!g || !box) { console.warn('Abra uma página de segmento com o layout tinta.'); return }
  var p = g.paint || {};
  var W = box.clientWidth, H = box.clientHeight;
  var zoom = Math.max(1.4, num(p.zoom, 1.8)), px = num(p.x, .5), py = num(p.y, .5);

  // Título: vídeo inteiro em memória (blob), pra poder pular no tempo em qualquer servidor.
  var src = document.querySelector('.segv-paint video').currentSrc || new URL('../assets/home-video.mp4', location.href).href;
  var blob = await (await fetch(src)).blob();
  var v = document.createElement('video');
  v.muted = true; v.preload = 'auto'; v.src = URL.createObjectURL(blob);
  await new Promise(function(r){ v.addEventListener('loadeddata', r, { once: true }) });
  var mw = zoom * W, mh = mw * 9 / 16, left = px * (W - mw), top = py * (H - mh), k = v.videoWidth / mw;
  var all = [], worst = null;
  for (var i = 0; i < 24; i++) {
    v.currentTime = v.duration * i / 24;
    await new Promise(function(r){ v.addEventListener('seeked', r, { once: true }) });
    var s = sample(v, -left * k, -top * k, W * k, H * k, g);
    var st = stats(s.slice());
    if (!worst || st.p5 < worst.p5) worst = Object.assign({ t: +v.currentTime.toFixed(2) }, st);
    all = all.concat(s);
  }
  URL.revokeObjectURL(v.src);
  var report = { segmento: g.id, titulo: Object.assign(stats(all), { pior_quadro: worst }) };

  // Tinta seca: a terceira camada de fundo é o quadro.
  async function dry(el, gr){
    var cs = getComputedStyle(el);
    var url = cs.backgroundImage.match(/url\("?([^")]+)"?\)/);
    if (!url) return null;
    var img = new Image(); img.src = url[1]; await img.decode();
    // Tamanho e posição saem do CSS como "calc(...)"; refaz a conta com as variáveis.
    var pp = gr.paint || {}, z = Math.max(1.4, num(pp.zoom, 1.8));
    var factor = el.classList.contains('segv-num') ? 1.6 : 1;
    var w = el.clientWidth, h = el.clientHeight;
    var iw = w * z * factor, ih = iw * img.naturalHeight / img.naturalWidth;
    var l = num(pp.x, .5) * (w - iw), t = num(pp.y, .5) * (h - ih), kk = img.naturalWidth / iw;
    return stats(sample(img, -l * kk, -t * kk, w * kk, h * kk, gr));
  }
  report.numeros = [];
  var nums = document.querySelectorAll('.segv-num');
  for (var j = 0; j < nums.length; j++) report.numeros.push(Object.assign({ n: nums[j].textContent }, await dry(nums[j], g)));
  var next = document.querySelector('.segv-next-name');
  if (next) report.proximo = Object.assign({ nome: next.textContent }, await dry(next, byId(next.getAttribute('data-tinta'))));
  console.log(JSON.stringify(report, null, 2));
  return report;
})();
