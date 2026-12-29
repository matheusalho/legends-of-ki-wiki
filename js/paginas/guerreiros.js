/* Guerreiros: escolha, comparação e a ficha com as transformações (guerreiros.html#goku) */
(function () {
  'use strict';
  var W = window.W, D = W.d, $ = W.$, esc = W.esc, NOMES = Object.keys(D.guerreiros), porSlug = {};
  NOMES.forEach(function (g) { porSlug[W.slug(g)] = g; });
  var retrato = function (g) { return 'img/arte/retrato_' + W.slug(g) + '.png'; };
  var vezes = function (v) { return '×' + W.dec(v); };
  /* tudo o que dá para comparar: [campo, título, "a maior ...", como escrever o número] */
  var MEDIDAS = [
    ['vida', 'Vida por nível', 'a maior vida por nível', function (v) { return '+' + W.n(v); }],
    ['ki', 'Ki por nível', 'o maior ki por nível', function (v) { return '+' + W.n(v); }],
    ['golpe', 'Golpe da arma', 'o golpe de arma mais forte', vezes],
    ['tecnica', 'Técnica', 'a técnica mais forte', vezes],
    ['cura', 'Cura', 'a cura mais forte', vezes]
  ];
  var lista = function (l) { return l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1]; };

  /* ---------- escolha ---------- */
  var sel = W.guerreiro() || NOMES[0];
  function fila() {
    var meu = W.guerreiro();
    $('#fila').innerHTML = NOMES.map(function (g) { return '<button type="button" data-g="' + g + '" style="--cor:' + D.guerreiros[g].cor + '" aria-pressed="' + (g === sel) + '"' + (g === meu ? ' class="meu"' : '') + '><img src="' + retrato(g) + '" alt=""><b>' + g + '</b></button>'; }).join('');
  }
  function vitrine() {
    var g = sel, x = D.guerreiros[g], fs = D.formas[g] || [], meu = W.guerreiro() === g;
    $('#vitrine').innerHTML = '<section class="vitrine" style="--cor:' + x.cor + '" aria-label="' + g + '"><div class="txt"><h2 class="h1">' + g + '</h2><p class="papel">' + esc(x.papel) + '. ' + esc(x.arma) + '</p><p class="resumo">' + esc(x.texto) + '</p>' +
      '<dl class="pontos-g"><div><dt>Onde ganha</dt><dd>' + esc(x.forte) + '</dd></div><div><dt>Onde perde</dt><dd>' + esc(x.fraco) + '</dd></div><div><dt>Vida por nível</dt><dd class="num">+' + W.n(x.vida) + '</dd></div><div><dt>Ki por nível</dt><dd class="num">+' + W.n(x.ki) + '</dd></div></dl>' +
      '<div class="amostra" aria-hidden="true">' + fs.map(function (f) { return '<img class="pix" src="img/looks/' + f.look + '.png" alt="">'; }).join('') + '</div>' +
      '<div class="bts"><a class="btn ouro" href="#' + W.slug(g) + '">Ver as ' + W.n(fs.length) + ' transformações</a>' + (meu ? '' : '<button type="button" class="btn" data-meu>Este é o meu guerreiro</button>') + '</div></div>' +
      '<div class="fig-g"><img src="' + retrato(g) + '" alt=""></div></section>';
  }
  $('#fila').onclick = function (e) {
    var b = e.target.closest('[data-g]'); if (!b) return;
    sel = b.dataset.g; W.$$('button', this).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); vitrine();
  };
  $('#vitrine').onclick = function (e) { if (e.target.closest('[data-meu]')) { W.setGuerreiro(sel); W.aviso('Pronto. A Wiki agora mostra o que vale para o ' + sel + '.'); } };

  /* ---------- comparação ---------- */
  var medida = 0;
  $('#medidas').innerHTML = MEDIDAS.map(function (m, i) { return '<button type="button" class="chip" data-m="' + i + '" aria-pressed="' + (i === 0) + '">' + m[1] + '</button>'; }).join('');
  function comparador() {
    var c = MEDIDAS[medida][0], ordem = NOMES.slice().sort(function (a, b) { return D.guerreiros[b][c] - D.guerreiros[a][c] || NOMES.indexOf(a) - NOMES.indexOf(b); });
    var tetos = MEDIDAS.map(function (m) { return Math.max.apply(null, NOMES.map(function (g) { return D.guerreiros[g][m[0]]; })); });
    var topo = ordem.filter(function (g) { return D.guerreiros[g][c] === tetos[medida]; }), meu = W.guerreiro();
    $('#lider').textContent = lista(topo) + (topo.length > 1 ? ' têm ' : ' tem ') + MEDIDAS[medida][2] + ': ' + MEDIDAS[medida][3](tetos[medida]) + '.';
    $('#comparador').innerHTML = '<table class="tabela simples comp"><thead><tr><th scope="col">Guerreiro</th>' + MEDIDAS.map(function (m, i) { return '<th scope="col" class="v' + (i === medida ? ' on" aria-sort="descending' : '') + '">' + m[1] + '</th>'; }).join('') + '</tr></thead><tbody>' +
      ordem.map(function (g) {
        var x = D.guerreiros[g];
        return '<tr' + (g === meu ? ' class="meu"' : '') + '><td class="nome"><a class="elo" href="#' + W.slug(g) + '"><span class="fig" style="--px:46px"><img src="' + retrato(g) + '" alt=""></span><span>' + g + '<small>' + esc(x.papel) + '</small></span></a></td>' +
          MEDIDAS.map(function (m, i) { return '<td class="v' + (i === medida ? ' on' : '') + '"><b>' + m[3](x[m[0]]) + '</b><div class="barra"><i style="width:' + (x[m[0]] / tetos[i] * 100).toFixed(1) + '%"></i></div></td>'; }).join('') + '</tr>';
      }).join('') + '</tbody></table>';
  }
  $('#medidas').onclick = function (e) { var b = e.target.closest('[data-m]'); if (!b) return; medida = +b.dataset.m; W.$$('.chip', this).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); comparador(); };
  $('#selos-comp').innerHTML = $('#selos-grupo').innerHTML = W.selo('tela');
  fila(); vitrine(); comparador();

  /* ---------- ficha: as transformações ---------- */
  var T = null, relogio = null;                                  // T = { g, fs: formas, i: forma no palco, campo: de onde sai o golpe, tetos }
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)');
  var nivelDe = function (f) { return f.nv || 1; };              // sem nível = a forma que vem ao renascer
  function formaNoNivel(fs, fase, n) { var i = -1; fs.forEach(function (f, k) { if (f.fase === fase && nivelDe(f) <= n) i = k; }); return i; }
  /* os que atacam de longe têm o golpe parado em 1 nos dados: o número deles é "dist", quando ele existir */
  function campoGolpe(fs) { return fs.some(function (f) { return f.golpe !== 1; }) ? 'golpe' : fs.some(function (f) { return f.dist > 0; }) ? 'dist' : null; }
  function fases(fs) { var l = []; fs.forEach(function (f, i) { var u = l[l.length - 1]; if (!u || u.n !== f.fase) l.push(u = { n: f.fase, l: [] }); u.l.push(i); }); return l; }
  function notaFase(x, fs) { var a = fs[x.l[0]], b = fs[x.l[x.l.length - 1]]; return a.nv === null ? 'depois de renascer' : a === b ? 'nível ' + a.nv : 'nível ' + a.nv + ' ao ' + b.nv; }

  function mudou(f, ant, campo) {                                // quanto a forma rende a mais que a anterior da mesma fase
    if (!ant || ant.fase !== f.fase || !ant[campo]) return '';
    var p = (f[campo] / ant[campo] - 1) * 100;
    return p > .05 ? '+' + W.dec(p, p < 100 ? 1 : 0) + '% sobre a forma ' + ant.forma : 'Igual à forma ' + ant.forma;
  }
  function quando(f) {
    if (f.fase === 'Reborn') {
      var ps = D.reborn.passos.filter(function (p) { return !p.ug; }), meus = T.fs.filter(function (x) { return x.fase === 'Reborn'; }), p = ps[f.forma - 1];
      var certo = meus.length === ps.length && p && (f.nv === null || p.nv === f.nv);              // só liga ao passo quando as listas batem
      if (f.nv === null) return 'Vem ao renascer. O nível volta a 1 e você ganha +' + W.n(D.reborn.vida_ki) + ' de vida e de ki para sempre. <a href="reborn.html' + (certo ? '#' + p.n : '') + '">O que juntar para renascer</a>';
      return 'A partir do nível ' + f.nv + ', depois de renascer. Pede itens e ouro. <a href="reborn.html' + (certo ? '#' + p.n : '') + '">O que juntar para esta forma</a>';
    }
    if (f.fase === 'Ultra God') return 'A partir do nível ' + f.nv + ', no botão Reborn, depois do último passo. Você mantém o nível. <a href="reborn.html#10">O que juntar para o Ultra God</a>';
    return 'A partir do nível ' + f.nv + '. Evolua de graça no botão Perfil, em “Evoluir agora”.';
  }
  function mostra(i, efeito) {                                   // põe a forma i no palco
    var f = T.fs[i], ant = T.fs[i - 1], fig = $('#f-fig'); T.i = i;
    $('#f-palco').classList.toggle('renascido', f.fase !== 'Fase 1');
    var img = $('#f-img'); img.onload = function () { img.classList.toggle('gigante', img.naturalHeight > 220); };
    img.src = 'img/looks/' + f.look + '.png'; img.alt = T.g + ', ' + f.fase + ', forma ' + f.forma;
    $('#f-nome').textContent = f.fase + ', forma ' + f.forma; $('#f-quando').innerHTML = quando(f);
    [['golpe', T.campo], ['ki', 'ki']].forEach(function (m) {
      if (!m[1]) return;
      $('#m-' + m[0]).textContent = vezes(f[m[1]]); $('#b-' + m[0]).style.width = (f[m[1]] / T.tetos[m[0]] * 100).toFixed(1) + '%'; $('#d-' + m[0]).textContent = mudou(f, ant, m[1]);
    });
    W.$$('.forma-bt', $('#ficha')).forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.f === i); });
    $('#f-ant').disabled = i === 0; $('#f-prox').disabled = i === T.fs.length - 1;
    if (efeito) { fig.classList.remove('muda'); void fig.offsetWidth; fig.classList.add('muda'); }
  }
  function para() { clearTimeout(relogio); relogio = null; var b = $('[data-seq]'); if (b) b.textContent = 'Ver a sequência'; }
  function sequencia() {
    var espera = calmo.matches ? 1600 : 950;
    var passo = function () { if (T.i >= T.fs.length - 1) { para(); return; } mostra(T.i + 1, true); relogio = setTimeout(passo, espera); };
    $('[data-seq]').textContent = 'Parar'; mostra(0, true); relogio = setTimeout(passo, espera);
  }
  function fraseNivel() {
    var n = W.nivel(), fs = T.fs, el = $('#f-nivel'); if (!el) return;
    W.$$('.forma-bt', $('#ficha')).forEach(function (b) { b.classList.remove('eu'); });
    if (!n) { el.innerHTML = '<button type="button" class="btn fino" data-nivel>Dizer o meu nível</button> e a Wiki marca a forma que você já pode usar.'; return; }
    var a = formaNoNivel(fs, 'Fase 1', n), velho = n > D.reborn.nivel_max, r = formaNoNivel(fs, 'Reborn', n), u = formaNoNivel(fs, 'Ultra God', n), t = 'No nível ' + n + ', ';
    if (velho) a = -1;                                           // passou do nível em que ainda dá para renascer pela primeira vez
    [a, r, u].forEach(function (i) { var b = i >= 0 && $('.forma-bt[data-f="' + i + '"]'); if (b) b.classList.add('eu'); });
    var seg = !velho && fs[a + 1] && fs[a + 1].fase === 'Fase 1' ? fs[a + 1] : null;
    t += velho ? '' : a < 0 ? 'você ainda está na forma inicial.' : 'quem ainda não renasceu já pode usar a <b>forma ' + fs[a].forma + ' da Fase 1</b>.';
    if (seg) t += ' A próxima vem no nível ' + seg.nv + '.';
    if (r >= 0) t += (velho ? 'quem' : ' Quem') + ' já renasceu vai até a <b>forma ' + fs[r].forma + ' do Reborn</b>.';
    if (u >= 0) t += ' E o <b>Ultra God</b> já está aberto.';
    el.innerHTML = t;
  }
  function armas(linha) {
    var pede = function (x) { var m = /nível (\d+)\+/i.exec(x.d); return m ? +m[1] : W.chefes[x.ch].entra; };      // o nível da arma de chefe vem na descrição dela
    var tier = {}; D.tiers.forEach(function (t) { tier[t.T] = t; });
    var l = D.itens.filter(function (x) { return x.ln === linha && x.c === 'Armas'; });
    return {
      nivel: l.filter(function (x) { return tier[x.t]; }).sort(function (a, b) { return a.t - b.t; }).map(function (x) { return '<li>' + W.liga.item(x.id, 'Nível ' + tier[x.t].nv) + '</li>'; }),
      chefe: l.filter(function (x) { return x.ch && W.chefes[x.ch]; }).sort(function (a, b) { return pede(a) - pede(b); }).map(function (x) { return '<li>' + W.liga.item(x.id, 'Nível ' + pede(x) + ', chefe ' + esc(W.chefes[x.ch].n)) + '</li>'; }),
      pecas: D.itens.filter(function (x) { return x.ln === linha; }).length
    };
  }
  function ficha(id) {
    var g = porSlug[id]; if (!g) return null;
    var x = D.guerreiros[g], fs = D.formas[g] || [], n = W.nivel(), k = NOMES.indexOf(g), ant = NOMES[k - 1], prox = NOMES[k + 1], campo = campoGolpe(fs);
    var teto = function (c) { return c ? Math.max.apply(null, fs.map(function (f) { return f[c] || 0; })) : 1; };
    var i = !n ? formaNoNivel(fs, 'Fase 1', 1e9) : formaNoNivel(fs, 'Ultra God', n) >= 0 ? formaNoNivel(fs, 'Ultra God', n) : formaNoNivel(fs, n > D.reborn.passos[0].nv ? 'Reborn' : 'Fase 1', n);
    para(); T = { g: g, fs: fs, i: Math.max(0, i), campo: campo, tetos: { golpe: teto(campo), ki: teto('ki') } };
    var mesma = NOMES.filter(function (o) { return o !== g && D.guerreiros[o].linha === x.linha; }), ar = armas(x.linha), ms = D.magias[g];
    var medidor = function (c, nome) { return '<div><span>' + nome + '<b id="m-' + c + '"></b></span><div class="barra"><i id="b-' + c + '"></i></div><small id="d-' + c + '"></small></div>'; };
    return W.volta('Todos os guerreiros') +
      '<div style="--cor:' + x.cor + '"><div class="palco-g" id="f-palco"><div class="ret"><img src="' + retrato(g) + '" alt=""></div><div class="cab"><h1>' + g + '</h1><p>' + esc(x.papel) + '. ' + esc(x.arma) + '</p></div>' +
      '<div class="fig-f" id="f-fig"><img class="pix" id="f-img" src="" alt=""></div>' +
      '<div class="inf"><div aria-live="polite"><p class="forma" id="f-nome"></p><p class="quando" id="f-quando"></p></div><div class="medidas-g">' + (campo ? medidor('golpe', campo === 'dist' ? 'Golpe de longe' : 'Golpe') : '') + medidor('ki', 'Poder de ki') + '</div>' +
      '<div class="bts"><button type="button" class="btn ouro" data-seq>Ver a sequência</button><button type="button" class="btn" id="f-ant">Anterior</button><button type="button" class="btn" id="f-prox">Próxima</button></div></div></div>' +
      '<div class="linha-f">' + fases(fs).map(function (p) {
        return '<div style="flex:' + p.l.length + ' 1 ' + (p.l.length === 1 ? '92px' : '0') + '"><h3>' + esc(p.n) + (p.l.length > 1 ? ' <small>' + notaFase(p, fs) + '</small>' : '') + '</h3><div>' + p.l.map(function (j) {
          var f = fs[j]; return '<button type="button" class="forma-bt" data-f="' + j + '" aria-pressed="false" aria-label="' + esc(f.fase) + ', forma ' + f.forma + ', ' + (f.nv ? 'nível ' + f.nv : 'ao renascer') + '"><img class="pix" src="img/looks/' + f.look + '.png" alt="">' + (f.nv || 'Renasce') + '</button>';
        }).join('') + '</div></div>';
      }).join('') + '</div></div><p class="frase-nivel" id="f-nivel"></p>' +

      '<h2>Como o ' + g + ' joga</h2><div class="texto"><p>' + esc(x.texto) + '</p></div><dl class="dois"><dt>Onde ganha</dt><dd>' + esc(x.forte) + '</dd><dt>Onde perde</dt><dd>' + esc(x.fraco) + '</dd><dt>O que treina</dt><dd>' + esc(x.treino) + '</dd></dl>' +
      '<dl class="fatos">' + MEDIDAS.map(function (m) { return '<div><dt>' + m[1] + '</dt><dd>' + m[3](x[m[0]]) + '</dd></div>'; }).join('') + '</dl><p class="nota">Golpe, técnica e cura usam o Goku como medida: ele é o ×1. <a href="#comparar">Comparar com os outros</a></p><div class="selos">' + W.selo('tela') + '</div>' +

      '<h2>Todas as formas em números</h2><table class="tabela simples formas-t"><thead><tr><th>Forma</th><th class="n">Nível</th>' + (campo ? '<th class="n">' + (campo === 'dist' ? 'Golpe de longe' : 'Golpe') + '</th><th class="n largo">Ganho no golpe</th>' : '') + '<th class="n">Poder de ki</th><th class="n largo">Ganho no ki</th></tr></thead><tbody>' +
      fs.map(function (f, j) {
        var ga = function (c) { return '<td class="n largo suave">' + (mudou(f, fs[j - 1], c).replace(/ sobre.*/, '').replace(/^Igual.*/, 'igual') || '–') + '</td>'; };
        return '<tr><td class="nome"><span class="elo">' + W.img('looks/' + f.look + '.png', 46) + '<span>Forma ' + f.forma + '<small>' + esc(f.fase) + '</small></span></span></td><td class="n"><b class="ouro">' + (f.nv || 'Renasce') + '</b></td>' + (campo ? '<td class="n">' + vezes(f[campo]) + '</td>' + ga(campo) : '') + '<td class="n">' + vezes(f.ki) + '</td>' + ga('ki') + '</tr>';
      }).join('') + '</tbody></table>' +
      '<div class="texto"><p>' + (campo ? '<b>Golpe</b> multiplica o dano da arma. ' : 'O ' + g + ' ataca de longe. O quanto o golpe da arma dele cresce em cada forma ainda não está aqui, então a tabela mostra só o poder de ki. ') + '<b>Poder de ki</b> multiplica o dano de todas as magias. ' + (campo ? 'Ao renascer os dois recomeçam de baixo e passam' : 'Ao renascer ele recomeça mais baixo e passa') + ' do ponto antigo nas formas seguintes. O <a href="imbuements.html">Imbuement</a> de Poder de ki é outra coisa: ele aumenta o Nível de Ki.</p><p>Existe também a forma inicial, antes do nível ' + fs[0].nv + '. Os números dela ainda não estão na lista.</p></div><div class="selos">' + W.selo('jogo') + '</div>' +

      '<h2>Equipamento da linha ' + esc(x.linha) + '</h2><div class="texto"><p>O ' + g + ' veste as peças da linha ' + esc(x.linha) + (mesma.length ? ', a mesma do ' + lista(mesma) : '') + '. São ' + W.n(ar.pecas) + ' peças, entre armas, capacetes, armaduras, calças e botas. <a href="itens.html">Ver todas nos Itens</a></p></div>' +
      '<h3>Armas para cada faixa de nível</h3><ul class="elos">' + ar.nivel.join('') + '</ul>' + (ar.chefe.length ? '<h3>Armas dos chefes</h3><p class="suave">Cada uma é forjada com os fragmentos de um chefe. <a href="chefes.html">Ver os chefes</a></p><ul class="elos">' + ar.chefe.join('') + '</ul>' : '') + '<div class="selos">' + W.selo('jogo') + '</div>' +

      '<h2>Magias do ' + g + '</h2>' + (ms && ms.length ? '<ul class="faixa-magias">' + ms.map(function (m) { return '<li' + (n && m.nv > n ? ' class="longe"' : '') + '><a href="magias.html#' + m.id + '" title="' + esc(m.n) + ', nível ' + m.nv + '" aria-label="' + esc(m.n) + ', nível ' + m.nv + '">' + W.img('magias/' + m.id + '.png', 44) + '</a></li>'; }).join('') + '</ul><p class="suave">São ' + W.n(ms.length) + ' magias, em ordem de nível.' + (n ? ' As apagadas ainda não abriram para você.' : '') + ' <a href="magias.html">Ver a tabela e comparar</a></p>'
        : '<p class="texto">A lista de magias do ' + g + ' ainda não foi montada. Enquanto isso, a página de <a href="magias.html">Magias</a> tem o desenho da área de ' + W.n(Object.keys(D.areas).length) + ' magias do jogo.</p>') +
      '<div class="vizinhos"><span>' + (ant ? vizinho(ant) : '') + '</span><span>' + (prox ? vizinho(prox) : '') + '</span></div>';
  }
  function vizinho(g) { return '<a class="elo" href="#' + W.slug(g) + '"><span class="fig" style="--px:46px"><img src="' + retrato(g) + '" alt=""></span><span>' + g + '<small>' + esc(D.guerreiros[g].papel) + '</small></span></a>'; }

  $('#ficha').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.seq !== undefined) { if (relogio) para(); else sequencia(); return; }
    if (b.dataset.nivel !== undefined) { W.abreNivel(); return; }
    if (b.id === 'f-ant' || b.id === 'f-prox') { para(); mostra(T.i + (b.id === 'f-ant' ? -1 : 1), true); return; }
    if (b.dataset.f !== undefined) {
      para(); mostra(+b.dataset.f, true);
      var y = $('#f-fig').getBoundingClientRect(); if (y.top < 60) scrollTo({ top: scrollY + y.top - 70, behavior: calmo.matches ? 'auto' : 'smooth' });
    }
  });
  W.aoMudarJogador(function () {
    var meu = W.guerreiro(); if (meu && !$('#lista').hidden) sel = meu;
    fila(); vitrine(); comparador(); if (!$('#ficha').hidden) fraseNivel();
  });
  W.rota({
    lista: $('#lista'), ficha: $('#ficha'), abre: ficha, nome: function (id) { return porSlug[id]; },
    depois: function () { mostra(T.i, false); fraseNivel(); },
    naLista: function (id) { para(); var a = id === 'comparar' && $('#comparar'); if (a) a.scrollIntoView(); }
  });
})();
