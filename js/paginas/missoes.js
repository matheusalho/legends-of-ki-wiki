/* Missões e conquistas: lista por grupo, com o prêmio, o que já foi feito e o que cabe no nível da pessoa (missoes.html#p01) */
(function () {
  'use strict';
  var W = window.W, D = W.d, $ = W.$, esc = W.esc, mostra = 'todas';
  var feitas = function () { return W.ler('missoes', {}); };                  // { id da missão ou da conquista: 1 }
  function grupos(l) { var g = []; l.forEach(function (m) { if (g.indexOf(m.g) < 0) g.push(m.g); }); return g; }
  function fragmento(f) { return D.itens.filter(function (x) { return x.c === 'Fragmentos' && x.t === f[0] && x.r === f[1]; })[0]; }
  function cabe(m) { return !!W.nivel() && m.min <= W.nivel(); }
  function pronta(m) { var a = /^Chegue ao nível (\d+)/.exec(m.d); return !!a && !!W.nivel() && W.nivel() >= +a[1]; }      // missão de nível que a pessoa já passou

  /* o texto da missão com as palavras que têm página na Wiki viradas em ligação (só a primeira vez de cada uma) */
  function comLigas(t) {
    var g = W.guerreiro(), achados = [];
    function poe(i, palavra, url) { if (i >= 0 && !achados.some(function (a) { return a.url === url || (i < a.i + a.p.length && a.i < i + palavra.length); })) achados.push({ i: i, p: palavra, url: url }); }
    D.chefes.forEach(function (b) { var i = t.indexOf('chefe ' + b.n); if (i >= 0) poe(i + 6, b.n, 'chefes.html#' + b.id); });
    D.cacadas.forEach(function (h) { ['escolha ' + h.n + ' ', 'caçada ' + h.n + ')'].forEach(function (k) { var i = t.indexOf(k); if (i >= 0) poe(i + k.indexOf(' ') + 1, h.n, 'cacadas.html#' + h.id); }); });
    [[/imbuement/i, 'imbuements.html'], [/Codex/, 'codex.html'], [/Bestiário|bichos/, 'bestiario.html'], [/Reborn/, 'reborn.html'], [/forma(?![a-zç])|Ultra God/, 'guerreiros.html' + (g ? '#' + W.slug(g) : '')],
      [/bênção/, 'guia.html#morte'], [/Oficina/, 'oficina.html'], [/Forja/, 'oficina.html'], [/peças?(?![a-zç])|Forje/, 'oficina.html'], [/chefes?(?! [A-Z])/, 'chefes.html'], [/guilda|diária/, 'cidade.html'], [/em grupo/, 'bonus-xp.html'], [/leilão/, 'itens.html#vender'], [achados.length ? /^$/ : /caçadas?(?! [A-Z])/, 'cacadas.html']
    ].forEach(function (k) { var m = k[0].exec(t); if (m) poe(m.index, m[0], k[1]); });
    var h = '', fim = 0;
    achados.sort(function (a, b) { return a.i - b.i; }).forEach(function (a) { h += esc(t.slice(fim, a.i)) + '<a href="' + a.url + '">' + esc(a.p) + '</a>'; fim = a.i + a.p.length; });
    return h + esc(t.slice(fim));
  }
  function caixa(m, ok) { return '<label class="caixinha"><input type="checkbox" data-id="' + m.id + '"' + (ok ? ' checked' : '') + ' aria-label="Já fiz: ' + esc(m.n) + '"></label>'; }
  function ponto(t) { return /[.!?]$/.test(t) ? t : t + '.'; }

  function premios(r) {
    var h = '';
    if (r.ouro) h += '<li><img class="pix" src="img/icones/moeda.png" alt="Ouro:">' + W.n(r.ouro) + '</li>';
    if (r.xp) h += '<li class="xp">' + W.n(r.xp) + '</li>';
    (r.frag || []).forEach(function (f) { var x = fragmento(f); h += '<li>' + (x ? '<a class="elo" href="itens.html#' + x.id + '">' + W.itemImg(x.id, 30) + '<span>' + f[2] + ' × ' + esc(x.n) + '</span></a>' : f[2] + ' fragmentos ' + esc(f[1]) + ', tier ' + f[0]) + '</li>'; });
    if (r.titulo) h += '<li class="tit">Título “' + esc(r.titulo) + '”</li>';
    return '<ul class="premios" aria-label="Prêmio">' + h + '</ul>';
  }

  function soma(l) { return l.reduce(function (s, m) { s.ouro += m.rec.ouro || 0; s.xp += m.rec.xp || 0; (m.rec.frag || []).forEach(function (f) { s.frag += f[2]; }); return s; }, { ouro: 0, xp: 0, frag: 0 }); }
  function resumo() {
    var c = feitas(), falta = D.missoes.filter(function (m) { return !c[m.id]; }), q = D.missoes.length - falta.length, s = soma(falta), n = W.nivel(), a = falta.filter(cabe), sa = soma(a);
    var ja = function (v) { return n ? ' <small>' + (v ? W.curto(v) : 'nada') + ' até o nível ' + n + '</small>' : ''; };
    $('#soma').innerHTML = '<dl class="fatos"><div><dt>Missões feitas</dt><dd>' + q + ' <small>de ' + D.missoes.length + '</small><div class="barra" aria-hidden="true"><i style="width:' + q / D.missoes.length * 100 + '%"></i></div></dd></div>' +
      '<div><dt>Ouro que falta pegar</dt><dd>' + W.n(s.ouro) + ja(sa.ouro) + '</dd></div><div><dt>XP que falta pegar</dt><dd>' + W.n(s.xp) + ja(sa.xp) + '</dd></div><div><dt>Fragmentos que faltam</dt><dd>' + W.n(s.frag) + ja(sa.frag) + '</dd></div></dl>';
    var op = [['todas', 'Todas', D.missoes.length], ['faltam', 'Só as que faltam', falta.length], ['nivel', 'O que dá para fazer no meu nível', n ? a.length : null]];
    var foco = document.activeElement && document.activeElement.dataset.v;
    $('#filtro').innerHTML = op.map(function (o) { return '<button type="button" class="chip" data-v="' + o[0] + '" aria-pressed="' + (mostra === o[0]) + '">' + o[1] + (o[2] === null ? '' : ' <b>' + o[2] + '</b>') + '</button>'; }).join('');
    if (foco) $('[data-v="' + foco + '"]').focus();
    W.$$('#missoes h2').forEach(function (h) { var l = D.missoes.filter(function (m) { return m.g === h.dataset.g; }); $('small', h).textContent = conta(l, c); });
    var pt = D.conquistas.reduce(function (t, k) { return t + k.pts; }, 0), meus = D.conquistas.reduce(function (t, k) { return t + (c[k.id] ? k.pts : 0); }, 0);
    $('#pontos').innerHTML = '<p>' + (meus ? 'Você marcou <b class="ouro">' + meus + '</b> de ' + pt + ' pontos.' : 'São ' + D.conquistas.length + ' conquistas, que somam ' + pt + ' pontos.') + '</p><div class="barra" aria-hidden="true"><i style="width:' + meus / pt * 100 + '%"></i></div>';
  }
  function conta(l, c) { var q = l.filter(function (m) { return c[m.id]; }).length; return q ? q + ' de ' + l.length + ' feitas' : l.length + ' missões'; }

  function missoes() {
    var c = feitas(), n = W.nivel();
    var l = D.missoes.filter(function (m) { return mostra === 'faltam' ? !c[m.id] : mostra === 'nivel' && n ? cabe(m) && !c[m.id] : true; });
    $('#missoes').innerHTML = grupos(l).map(function (g) {
      return '<h2 data-g="' + esc(g) + '">' + esc(g) + '<small></small></h2><ul class="lista-m">' + l.filter(function (m) { return m.g === g; }).map(function (m) {
        return '<li class="missao' + (c[m.id] ? ' feita' : n && !cabe(m) ? ' longe' : '') + '" id="' + m.id + '">' + caixa(m, c[m.id]) + '<div><h3>' + esc(m.n) + (pronta(m) && !c[m.id] ? '<span class="pronta">já dá para pegar</span>' : '') + '</h3><p>' + comLigas(ponto(m.d)) + '</p></div><div class="nv"><small>do nível</small><b>' + m.min + '</b></div>' + premios(m.rec) + '</li>';
      }).join('') + '</ul>';
    }).join('') || '<div class="vazio">' + (mostra === 'nivel' ? 'Você já marcou tudo o que cabe no nível ' + n + '. A próxima abre no nível ' + (D.missoes.filter(function (m) { return !c[m.id]; }).map(function (m) { return m.min; }).sort(function (a, b) { return a - b; })[0] || n) + '.' : 'Você marcou todas as missões como feitas.') + '<br><button type="button" class="btn" data-todas>Mostrar todas</button></div>';
    $('#conta').textContent = mostra === 'nivel' && !n ? 'Diga o seu nível no alto da tela para separar as que cabem nele.' : mostra === 'todas' ? '' : W.plural(l.length, 'missão', 'missões');
    $('#conta').hidden = !$('#conta').textContent;
  }
  function conquistas() {
    var c = feitas();
    $('#lista-conquistas').innerHTML = '<p class="legenda-m"><span><i class="medalha" style="font-style:normal">1</i>bronze</span><span><i class="medalha prata" style="font-style:normal">3</i>prata</span><span><i class="medalha de-ouro" style="font-style:normal">5</i>ouro</span></p>' + grupos(D.conquistas).map(function (g) {
      return '<h3>' + esc(g) + '</h3><ul class="grade-c">' + D.conquistas.filter(function (k) { return k.g === g; }).map(function (k) {
        var m = D.mochilas.filter(function (b) { return b.f === 'Conquista: ' + k.n + '.'; })[0];
        return '<li class="missao' + (c[k.id] ? ' feita' : '') + '" id="' + k.id + '">' + caixa(k, c[k.id]) + '<span class="medalha' + (k.pts >= 5 ? ' de-ouro' : k.pts >= 3 ? ' prata' : '') + '" title="' + W.plural(k.pts, 'ponto', 'pontos') + '"><span>' + k.pts + '</span><span class="fora"> ' + (k.pts === 1 ? 'ponto' : 'pontos') + '</span></span><div><h3>' + esc(k.n) + '</h3><p>' + comLigas(ponto(k.d)) + '<span class="suave">Título “' + esc(k.titulo) + '”</span></p>' + (m ? '<span class="elo">' + W.img('mochilas/' + m.id + '.png', 34) + '<span>Também dá a ' + esc(m.n) + '</span></span>' : '') + '</div></li>';
      }).join('') + '</ul>';
    }).join('');
  }
  function tudo() { missoes(); conquistas(); resumo(); }

  document.addEventListener('change', function (e) {
    var id = e.target.dataset.id; if (!id) return;
    var c = feitas(); if (e.target.checked) c[id] = 1; else delete c[id];
    if (!W.guardar('missoes', c)) W.aviso('Este navegador não deixa guardar.');
    e.target.closest('.missao').classList.toggle('feita', e.target.checked); resumo();       // a linha fica no lugar: quem marcou sem querer desmarca ali mesmo
    var s = $('.pronta', e.target.closest('.missao')); if (s) s.hidden = e.target.checked;
  });
  $('#filtro').onclick = function (e) {
    var b = e.target.closest('[data-v]'); if (!b) return; mostra = b.dataset.v; missoes(); resumo();
    if (mostra === 'nivel' && !W.nivel()) W.abreNivel();
  };
  $('#missoes').addEventListener('click', function (e) { if (e.target.closest('[data-todas]')) { mostra = 'todas'; missoes(); resumo(); } });
  W.aoMudarJogador(tudo);

  /* ---------- missoes.html#p01 ---------- */
  function destaca() {
    var id = W.hash(); W.$$('.foco').forEach(function (x) { x.classList.remove('foco'); });
    if (D.missoes.some(function (m) { return m.id === id; }) && !document.getElementById(id)) { mostra = 'todas'; missoes(); resumo(); }
    var a = id && document.getElementById(id); if (!a || !a.classList.contains('missao')) return;
    a.classList.add('foco');
    var vai = function () { scrollTo(0, a.getBoundingClientRect().top + scrollY - Math.max(90, innerHeight * .3)); }; vai();
    if (document.readyState !== 'complete') addEventListener('load', function () { setTimeout(vai, 60); });
  }
  W.$$('[data-selo]').forEach(function (s) { s.outerHTML = W.selo(s.dataset.selo); });
  tudo(); destaca(); addEventListener('hashchange', destaca);
})();
