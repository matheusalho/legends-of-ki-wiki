/* Codex: o que já entreguei, quanto isso dá de bônus e onde caçar o que falta (codex.html#p3 rola até a página 3).
   Guarda em 'codex' = { id do item: quantos já juntou, 50 = entregue } */
(function () {
  'use strict';
  var W = window.W, D = W.d, $ = W.$, B = D.codex_bonus, CHAVE = 'codex';
  var meu, pede = {}, pagina = {}, onde = {}, aberto = null, antes = {}, ver = 0, POR = 6, acima = false;
  var pct = function (v) { return '+' + W.dec(v, 1) + '%'; };
  var TOTAL = D.codex.reduce(function (s, p) { return s + p.itens.length; }, 0), PAGS = D.codex.filter(function (p) { return !p.x; }), EXTRA = D.codex.filter(function (p) { return p.x; })[0];
  var nomeP = function (p) { return p.x ? p.n : 'Página ' + p.T; };
  D.codex.forEach(function (p) { pagina[p.T] = p; p.itens.forEach(function (t) { pede[t[0]] = t[1]; }); });

  function le() { var v = W.ler(CHAVE, {}); meu = v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }
  var tem = function (id) { return Math.max(0, Math.min(pede[id], Math.floor(+meu[id]) || 0)); };
  var falta = function (id) { return pede[id] - tem(id); };
  var estado = function (id) { return tem(id) >= pede[id] ? 2 : tem(id) ? 1 : 0; };
  /* a melhor caçada de um item: média de itens por abate na caçada inteira */
  function melhor(id) {
    if (id in onde) return onde[id];
    var l = W.ondeCai(id).map(function (o) { return { h: o.h, media: o.quem.reduce(function (s, q) { return s + (q.ch > 100 ? 0 : q.ch / 100 * (1 + q.max) / 2); }, 0) / o.h.mon.length }; }).filter(function (o) { return o.media > 0; });
    return onde[id] = l.sort(function (a, b) { return Math.abs(b.media - a.media) > 1e-9 ? b.media - a.media : a.h.nv - b.h.nv; })[0] || null;
  }
  var abates = function (id) { var m = melhor(id); return m ? Math.round(falta(id) / m.media) : null; };
  /* o que o Reborn ainda pede deste item: [[passo, quantos]] */
  function reborn(id) {
    var r = W.ler('reborn', {}), feito = r && +r.feito || 0, l = [];
    D.reborn.passos.forEach(function (p) { if (p.n > feito) p.itens.forEach(function (t) { if (t[0] === id) l.push([p.n, t[1]]); }); });
    return l;
  }
  
  /* ---------- guardar ---------- */
  function poe(id, v) {
    v = Math.max(0, Math.min(pede[id], Math.round(+v) || 0));
    if (v) meu[id] = v; else delete meu[id];
  }
  function salva() { if (!W.guardar(CHAVE, Object.keys(meu).length ? meu : null)) W.aviso('Este navegador não deixou guardar. O que você marcar some quando fechar a página.'); }

  /* ---------- placar ---------- */
  $('#frase').textContent = 'São ' + PAGS.reduce(function (s, p) { return s + p.itens.length; }, 0) + ' itens em ' + PAGS.length + ' páginas' + (EXTRA ? ', e mais ' + EXTRA.itens.length + ' em ' + EXTRA.n : '') + '. Cada item entregue dá bônus para sempre. Marque o que você já tem e veja onde caçar o resto.';
  $('#indice').innerHTML = D.codex.map(function (p) { return '<a href="#p' + p.T + '">' + (p.x ? 'Novas' : p.T) + '<small></small><div class="barra"><i></i></div></a>'; }).join('');
  function placar() {
    var b = W.bonus().codex, juntando = 0;
    D.codex.forEach(function (p) {
      var q = 0, soma = 0, a = $('#indice a[href="#p' + p.T + '"]');
      p.itens.forEach(function (t) { var e = estado(t[0]); q += +(e === 2); juntando += +(e === 1); soma += tem(t[0]) / t[1]; });
      a.className = (p.x ? 'extra' : '') + (q === p.itens.length ? ' cheia' : '');
      a.setAttribute('aria-label', (p.x ? p.n : 'Página ' + p.T + ', ' + p.n) + ': ' + q + ' de ' + p.itens.length + ' entregues');
      $('small', a).textContent = q + '/' + p.itens.length; $('i', a).style.width = soma / p.itens.length * 100 + '%';
    });
    $('#r-itens').textContent = b.itens === TOTAL ? 'Codex completo' : b.itens + ' de ' + TOTAL + ' itens entregues';
    $('#r-meio').textContent = juntando ? W.plural(juntando, 'item', 'itens') + ' a caminho' : '';
    $('#r-barra').style.width = b.itens / TOTAL * 100 + '%';
    $('#r-fatos').innerHTML = '<div><dt>XP extra</dt><dd>' + pct(b.xp) + ' <small>de ' + W.dec(W.codexTeto, 1) + '%</small></dd></div><div><dt>Poder extra</dt><dd>' + pct(b.poder) + ' <small>de ' + W.dec(B.teto) + '%</small></dd></div>' +
      '<div><dt>Páginas</dt><dd>' + b.paginas + ' <small>de ' + PAGS.length + '</small></dd></div>';
  }

  /* ---------- onde caçar agora ---------- */
  /* sem saber o nível, 4 itens juntos valem o mesmo que 3: assim as primeiras da lista são as mais fáceis */
  function peso(r) { return W.nivel() ? r.itens.length : Math.min(3, r.itens.length); }
  function cacadas() {
    var por = {}, l = [];
    Object.keys(pede).forEach(function (k) {
      var id = +k, m = melhor(id); if (!m || !falta(id)) return;
      var r = por[m.h.id]; if (!r) l.push(r = por[m.h.id] = { h: m.h, itens: [], total: 0 });
      r.itens.push(id); r.total = Math.max(r.total, abates(id));
    });
    l.forEach(function (r) { r.itens.sort(function (a, b) { return abates(a) - abates(b); }); });
    return l.sort(function (a, b) { return peso(b) - peso(a) || a.total - b.total || a.h.nv - b.h.nv; });
  }
  function desenhaCacar() {
    var n = W.nivel(), tudo = cacadas(), l = n && !acima ? tudo.filter(function (r) { return r.h.nv <= n; }) : tudo, soma = l.reduce(function (s, r) { return s + r.total; }, 0), el = $('#cacar'), grupo = 0, h = '';
    if (document.activeElement !== $('#nv')) $('#nv').value = n || '';
    $('#acima-l').hidden = !n;
    $('#cacar-conta').textContent = !tudo.length ? '' : !l.length ? '' : (n ? (acima ? 'Contando todas: ' : 'Até o nível ' + n + ': ') : 'Em todos os níveis: ') + W.plural(l.length, 'caçada', 'caçadas') + ' com item que falta. Para fechar todas, cerca de ' + W.curto(soma) + ' abates.' + (n ? '' : ' Diga o seu nível para tirar da lista o que ainda é forte demais.');
    var chefe = Object.keys(pede).map(Number).filter(function (id) { return W.dupla(id) && falta(id); }).sort(function (a, b) { return W.dupla(a).b.entra - W.dupla(b).b.entra; });
    $('#so-chefe').innerHTML = chefe.length ? '<h3>Só de chefe</h3><p>' + (chefe.length === 1 ? 'Este não cai' : 'Estes não caem') + ' em caçada. Cada vitória contra o parceiro do chefe dá 1.</p><ul class="elos">' + chefe.map(function (id) { var du = W.dupla(id); return '<li>' + W.liga.item(id, 'Chefe ' + W.esc(du.d.n) + ', nível ' + du.b.entra + '. ' + (falta(id) === 1 ? 'Falta 1' : 'Faltam ' + falta(id))) + '</li>'; }).join('') + '</ul>' : '';
    if (!tudo.length && chefe.length) { el.innerHTML = '<div class="vazio">Não falta nenhum item que cai em caçada. Agora são só os dos chefes.</div>'; return; }
    if (!tudo.length) { el.innerHTML = '<div class="vazio">Você entregou tudo. Não falta nenhum item do Codex.</div>'; return; }
    if (!l.length) { var p = tudo.slice().sort(function (a, b) { return a.h.nv - b.h.nv; })[0]; el.innerHTML = '<div class="vazio">Você já fechou tudo o que cai até o nível ' + n + '. A próxima com item que falta é ' + W.esc(p.h.n) + ', no nível ' + p.h.nv + '.<br><button type="button" class="btn" data-acima>Mostrar as acima do meu nível</button></div>'; return; }
    ver = Math.max(ver, POR);
    l.slice(0, ver).forEach(function (r) {
      var q = r.itens.length;
      if (peso(r) !== grupo) { grupo = peso(r); h += '<li class="grupo">' + (q > 1 ? grupo + (!n && grupo === 3 ? ' ou mais' : '') + ' itens que faltam, todos ao mesmo tempo' : '1 item que falta') + '</li>'; }
      h += '<li class="rota' + (n && r.h.nv > n ? ' longe' : '') + '"><div>' + W.liga.cacada(r.h.id) + '</div><ul class="alvos' + (q === 4 ? ' quatro' : '') + '">' + r.itens.map(function (id) {
        return '<li>' + W.liga.item(id, W.n(abates(id)) + ' abates') + '<button type="button" class="quantos" data-ir="' + id + '" title="Mudar quantos você tem" aria-label="' + W.esc(W.itens[id].n) + ': tenho ' + tem(id) + ' de ' + pede[id] + '. Mudar">' + tem(id) + '/' + pede[id] + '</button></li>';
      }).join('') + '</ul><div class="fim"><b>' + W.n(r.total) + '</b><span>' + (q > 1 ? 'abates pelos ' + q : 'abates') + '</span></div></li>';
    });
    el.innerHTML = '<ol class="cacar">' + h + '</ol>' + (l.length > ver ? '<div class="mais"><button type="button" class="btn" data-mais>Mostrar mais ' + Math.min(POR, l.length - ver) + ' de ' + (l.length - ver) + '</button></div>' : '');
  }
  $('#cacar-nota').textContent = 'A conta: o que falta dividido pela chance média por abate na caçada inteira. Vêm primeiro as que fecham mais itens juntos e, no empate, as que pedem menos abates. É uma média: pode vir antes ou demorar mais.';
  $('#nv').oninput = function () { ver = 0; W.setNivel(this.value); };
  $('#acima').onchange = function () { acima = this.checked; ver = 0; desenhaCacar(); };
  $('#cacar').addEventListener('click', function (e) {
    if (e.target.closest('[data-mais]')) { var de = ver; ver += POR; desenhaCacar(); var a = W.$$('.rota', this)[de]; if (a) $('a', a).focus({ preventScroll: true }); return; }
    if (e.target.closest('[data-acima]')) { acima = $('#acima').checked = true; ver = 0; desenhaCacar(); return; }
    var b = e.target.closest('[data-ir]'); if (b) abre(+b.dataset.ir, true);
  });

  /* ---------- as folhas ---------- */
  function faixa(p) { var l = p.itens.map(function (t) { var m = melhor(t[0]); return m ? m.h.nv : null; }).filter(Boolean); return l.length ? [Math.min.apply(null, l), Math.max.apply(null, l)] : []; }
  function niveis(p) { var f = faixa(p); return f.length ? 'Caçadas do nível ' + f[0] + ' ao ' + f[1] + '. ' : ''; }
  $('#folhas').innerHTML = D.codex.map(function (p) {
    return '<section class="folha" id="p' + p.T + '" data-p="' + p.T + '" aria-labelledby="pt' + p.T + '"><header><h3 id="pt' + p.T + '">' + (p.x ? '' : 'Página ' + p.T + ': ') + W.esc(p.n) + '</h3><p>' + niveis(p) + (p.x ? pct(p.x) + ' de XP por item, por fora do limite de ' + W.dec(B.xp_teto) + '%. Aqui não há bônus de poder.' : pct(B.xp_tarefa[p.T - 1]) + ' de XP por item, mais ' + W.dec(B.xp_pagina[p.T - 1], 1) + '% na página inteira.') + '</p><button type="button" class="btn fino" data-inteira="' + p.T + '"></button></header>' +
      '<div class="pecas">' + p.itens.map(function (t) { return '<button type="button" class="pc" id="i' + t[0] + '" data-i="' + t[0] + '" aria-expanded="false">' + W.itemImg(t[0], 40) + '<b>' + W.esc(W.itens[t[0]].n) + '</b><small></small><span class="q"></span><i></i></button>'; }).join('') + '</div></section>';
  }).join('');
  function peca(id) {
    var b = $('#i' + id), e = estado(id), m = melhor(id), du = W.dupla(id), r = reborn(id), im = $('.rb', b);
    b.dataset.e = e; $('.q', b).textContent = e === 1 ? tem(id) : ''; $(':scope > i', b).style.width = tem(id) / pede[id] * 100 + '%';
    $('small', b).innerHTML = e === 2 ? 'Entregue' : m ? '<span>Nível ' + m.h.nv + ',</span> <span>' + W.n(abates(id)) + ' abates</span>' : du ? '<span>Chefe ' + W.esc(du.d.n) + ',</span> <span>1 por vitória</span>' : 'Ainda não sabemos onde cai';
    if (r.length && !im) b.insertAdjacentHTML('beforeend', '<img class="rb pix" src="img/icones/reborn.png" alt="">'); else if (!r.length && im) im.remove();
    b.setAttribute('aria-label', W.itens[id].n + ': ' + (e === 2 ? 'entregue' : 'tenho ' + tem(id) + ' de ' + pede[id] + (m ? '. Cai em ' + m.h.n + ', nível ' + m.h.nv + ', cerca de ' + W.n(abates(id)) + ' abates' : du ? '. Vem do chefe ' + du.d.n + ', 1 por vitória' : '')) + (r.length ? '. O Reborn também pede' : ''));
  }
  function folha(T) {
    var p = pagina[T], el = $('#p' + T), cheia = p.itens.every(function (t) { return estado(t[0]) === 2; }), b = $('[data-inteira]', el);
    el.classList.toggle('cheia', cheia); b.textContent = cheia ? 'Desmarcar' : 'Marcar tudo'; b.setAttribute('aria-label', (cheia ? 'Desmarcar: ' : 'Marcar como entregue: ') + nomeP(p));
    p.itens.forEach(function (t) { peca(t[0]); });
  }

  function semanas(id, du) { var s = Math.ceil(falta(id) / du.b.semana); return s === 1 ? 'cabe em uma semana' : 'são pelo menos ' + s + ' semanas'; }
  /* o controle: régua de 0 a 50, número e "Entregue" */
  function texto(id) {
    var m = melhor(id), du = W.dupla(id), r = reborn(id), q = r.reduce(function (s, x) { return s + x[1]; }, 0), e = estado(id);
    return (m ? '<p>' + (e === 2 ? 'Já entregue. Se precisar de mais, cai em ' : (falta(id) === 1 ? 'Falta ' : 'Faltam ') + falta(id) + ', cerca de <b>' + W.n(abates(id)) + ' abates</b> em ') + '<a href="cacadas.html#' + m.h.id + '">' + W.esc(m.h.n) + '</a> (nível ' + m.h.nv + ', um a cada ' + W.n(1 / m.media) + ' abates em média).</p>' : du ? '<p>' + (e === 2 ? 'Já entregue. ' : (falta(id) === 1 ? 'Falta ' : 'Faltam ') + falta(id) + '. ') + 'Não cai em caçada: vem <b>1 por vitória</b> contra o chefe <a href="chefes.html#' + du.b.id + '">' + W.esc(du.d.n) + '</a>, que faz dupla com ' + W.esc(du.b.n) + '.' + (e === 2 ? '' : ' Com ' + du.b.semana + ' tentativas por semana, ' + semanas(id, du) + '.') + '</p>' : '<p>Ainda não sabemos onde este item cai.</p>') +
      (r.length ? '<p>' + r.map(function (x) { return '<a href="reborn.html#' + x[0] + '">' + (x[0] === 1 ? 'Renascer' : 'O ' + W.passo(x[0])) + '</a> também pede ' + x[1] + '. '; }).join('') + (e === 2 ? 'Os que você entregou não contam: junte mais ' + q + '.' : 'Junte ' + (pede[id] + q) + ' no total.') + '</p>' : '');
  }
  function mostra(id, menos) {                                    // atualiza o controle aberto sem tirar o foco de quem está digitando
    var a = $('.ajuste'); if (!a || aberto !== id) return;
    [['[data-regua]'], ['[data-num]']].forEach(function (s) { var i = $(s[0], a); if (i !== menos) i.value = tem(id); });
    $('[data-ok]', a).setAttribute('aria-pressed', estado(id) === 2); $('[data-ok]', a).textContent = estado(id) === 2 ? 'Entregue' : 'Já entreguei';
    $('.diz', a).innerHTML = texto(id);
  }
  function fecha(foco) {
    if (aberto === null) return; var b = $('#i' + aberto), a = $('.ajuste'); if (a) a.remove();
    b.setAttribute('aria-expanded', 'false'); aberto = null; if (foco) b.focus();
  }
  function abre(id, rola) {
    fecha(); aberto = id;
    var b = $('#i' + id), a = document.createElement('div'), n = W.esc(W.itens[id].n); b.setAttribute('aria-expanded', 'true');
    a.className = 'ajuste'; a.setAttribute('role', 'group'); a.setAttribute('aria-label', 'Quantos ' + W.itens[id].n + ' você tem');
    a.innerHTML = '<div class="topo-a">' + W.liga.item(id, 'Ver para que serve') + '<button type="button" class="btn fino" data-fecha>Fechar</button></div>' +
      '<div class="regua"><input type="range" min="0" max="' + pede[id] + '" data-regua aria-label="Quantos ' + n + ' você tem"><label class="campo num">Tenho <input type="number" inputmode="numeric" min="0" max="' + pede[id] + '" data-num> de ' + pede[id] + '</label><button type="button" class="chip" data-ok></button></div><div class="diz"></div>';
    b.after(a); mostra(id);
    if (rola) b.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    $('[data-num]', a).focus({ preventScroll: true }); $('[data-num]', a).select();
  }
  function mudou(id, menos) { salva(); if (id) { folha(W.itens[id].cx); mostra(id, menos); } placar(); desenhaCacar(); }
  $('#folhas').addEventListener('click', function (e) {
    var b = e.target.closest('.pc'); if (b) { if (aberto === +b.dataset.i) fecha(); else abre(+b.dataset.i); return; }
    if (e.target.closest('[data-fecha]')) { fecha(true); return; }
    if (e.target.closest('[data-ok]')) {
      var id = aberto, v = estado(id) === 2; if (!v) antes['i' + id] = tem(id); poe(id, v ? antes['i' + id] || 0 : pede[id]); mudou(id); return;
    }
    var t = e.target.closest('[data-inteira]'); if (!t) return;
    var T = +t.dataset.inteira, p = pagina[T], cheia = p.itens.every(function (x) { return estado(x[0]) === 2; });
    if (!cheia) { antes['p' + T] = {}; p.itens.forEach(function (x) { antes['p' + T][x[0]] = tem(x[0]); poe(x[0], x[1]); }); }
    else p.itens.forEach(function (x) { poe(x[0], (antes['p' + T] || {})[x[0]] || 0); });      // volta para o que estava antes de marcar tudo
    salva(); folha(T); mostra(aberto); placar(); desenhaCacar();
    W.aviso(nomeP(p) + (p.x ? (cheia ? ': desmarcado.' : ': tudo entregue.') : cheia ? ' desmarcada.' : ' completa.'));
  });
  $('#folhas').addEventListener('input', function (e) {
    var i = e.target; if (aberto === null || !(i.matches('[data-regua]') || i.matches('[data-num]'))) return;
    poe(aberto, i.value); mudou(aberto, i);
  });
  $('#folhas').addEventListener('focusout', function (e) { if (e.target.matches('[data-num]') && aberto !== null) e.target.value = tem(aberto); });
  $('#folhas').addEventListener('keydown', function (e) { if (aberto !== null && (e.key === 'Escape' || (e.key === 'Enter' && e.target.matches('[data-num]')))) { e.preventDefault(); e.stopPropagation(); fecha(true); } });

  /* ---------- textos ---------- */
  /* o ritmo medido: um Goku de nível 200 com a Explosive, nas caçadas das duas primeiras páginas */
  /* PROVA = item que foi contado do começo ao fim: [id, abates]. O ritmo das caçadas fortes vem de W.medidas() */
  function ritmo(q) {
    var RAPIDO = 88, LENTO = 75, PROVA = [11203, 4300], faz = function (t) { var o = W.ondeCai(t[0])[0]; return o ? Math.ceil(t[1] / o.media) : 0; };
    var l = D.codex[0].itens.concat(D.codex[1].itens).map(function (t) { return { id: t[0], ab: faz(t) }; }).filter(function (x) { return x.ab; }); if (!l.length) return '';
    var meio = l.map(function (x) { return x.ab; }).sort(function (a, b) { return a - b; })[l.length >> 1], raros = l.filter(function (x) { return x.ab > meio * 2; }), min = function (ab, r) { return Math.round(ab / r / 5) * 5; };
    var comuns = l.filter(function (x) { return x.ab <= meio * 2; }).map(function (x) { return x.ab; });
    return '<li><b>Quanto demora:</b> num teste com um Goku de nível 200, usando a <a href="magias.html#explosive">Explosive</a>, morreram de ' + LENTO + ' a ' + RAPIDO + ' bichos por minuto nas caçadas mais fracas. Nesse ritmo, juntar os ' + q + ' de cada item das páginas 1 e 2 leva de ' + min(Math.min.apply(null, comuns), RAPIDO) + ' a ' + min(Math.max.apply(null, comuns), LENTO) + ' minutos.' +
      (raros.length ? ' ' + (raros.length === 1 ? 'A exceção é ' : 'As exceções são ') + raros.map(function (x) { return '<a href="itens.html#' + x.id + '">' + W.esc(W.itens[x.id].n) + '</a>'; }).join(' e ') + ', que são bem mais raros: conte de ' + min(raros[0].ab, RAPIDO) + ' a ' + min(raros[raros.length - 1].ab, LENTO) + ' minutos.' : '') +
      (function (l) {
        var a = l[0], z = l.filter(function (x) { return a && x.reborn === a.reborn && x.ate < a.de * .6; }), m = D.medidas || {}; if (!z.length) return '';
        return ' Nas caçadas mais fortes depende do seu dano: um ' + m.guerreiro + ' no Reborn ' + a.reborn + ' derrubou ' + a.ritmo + ' por minuto em <a href="cacadas.html#' + a.h.id + '">' + W.esc(a.h.n) + '</a>, de nível ' + a.h.nv + ', e só de ' + Math.min.apply(null, z.map(function (x) { return x.de; })) + ' a ' + Math.max.apply(null, z.map(function (x) { return x.ate; })) + ' nas de nível ' + Math.min.apply(null, z.map(function (x) { return x.h.nv; })) + ' a ' + Math.max.apply(null, z.map(function (x) { return x.h.nv; })) + '.' + (function (x) { return x ? ' Do nível ' + x.f.nv + ' em diante, com a ' + W.esc(x.f.magia) + ' e no Insano, foram de ' + Math.min.apply(null, x.l.map(function (y) { return y.pm; })) + ' a ' + Math.max.apply(null, x.l.map(function (y) { return y.pm; })) + ' por minuto nas mesmas caçadas fortes.' : ''; })(W.forte()) + ' <a href="cacadas.html#ritmo">Ver a comparação</a>';
      })(W.medidas()) + '</li>' +
      (function (t) { return t && W.itens[t[0]] ? '<li><b>A média da Wiki bate com o jogo:</b> para juntar os ' + t[1] + ' ' + W.esc(W.itens[t[0]].n) + ', a conta prevê ' + W.n(faz(t)) + ' abates. Num teste, foram cerca de ' + W.n(PROVA[1]) + '.</li>' : ''; })(D.codex[1].itens.filter(function (t) { return t[0] === PROVA[0]; })[0]);
  }
  function textos() {
    var teto = Math.ceil(B.teto / (D.codex[0].itens.length * B.por_tarefa + B.por_pagina)), q = D.codex[0].itens[0][1];
    $('#como').innerHTML = '<ul><li>Abra a Central Z, aba Codex, e entregue ' + q + ' de cada item. <b>Os itens entregues são destruídos.</b></li>' +
      '<li><b>Na janela da caçada, deixe o destino do item em Guardar ou em Depot.</b> O Codex conta a mochila e o que está em <b>Materiais</b>, no Depot. Desde a atualização de 25/12/2026, o material que a caçada manda para o Depot já cai em Materiais. Se o <a href="reborn.html">Reborn</a> também pede o item, prefira Guardar: lá só vale o que está na mochila. Para trazer de volta, pare a caçada, abra o Depot, clique no item e use “Levar para a mochila”.</li>' +
      '<li>A sua XP não mexeu depois de uma entrega? É normal. O jogo soma Codex, chefes, Bestiário e doações da guilda. Depois arredonda a soma para um número inteiro, antes de dar o <a href="bonus-xp.html">bônus de XP</a>. A diferença pode aparecer só no próximo item.</li>' +
      '<li>As páginas não têm tranca. Você pode começar por qualquer uma e ir pulando entre elas.</li>' +
      '<li>O bônus é para sempre: as ' + PAGS.length + ' páginas dão até ' + pct(B.xp_teto) + ' de XP e ' + pct(B.teto) + ' de poder. Cada item dá ' + pct(B.por_tarefa) + ' de poder, e a página inteira dá mais ' + W.dec(B.por_pagina, 1) + '%.</li>' +
      (EXTRA ? '<li><b><a href="#p' + EXTRA.T + '">' + W.esc(EXTRA.n) + '</a></b> é uma parte à parte, com itens de caçadas do nível ' + faixa(EXTRA).join(' ao ') + '. Cada item dá ' + pct(EXTRA.x) + ' de XP, mesmo para quem já chegou aos ' + W.dec(B.xp_teto) + '%. São mais ' + W.dec(W.codexExtra, 1) + '% no total, sem bônus de poder.</li>' : '') +
      '<li>O poder chega ao teto com ' + teto + ' páginas completas. Depois disso, as outras só somam XP. A conta inteira está em <a href="bonus-xp.html">Bônus de XP</a>.</li>' +
      '<li>Comece pelas caçadas que dão 3 itens ou mais ao mesmo tempo: cada abate vale por três. Quando elas acabarem, vá para as de 1 item.</li>' +
      ritmo(q) +
      '<li>Com uma das ' + PAGS.length + ' páginas completa abre a troca do que sobrar: itens repetidos dela mais ouro viram fragmentos do mesmo tier. O limite renova na segunda, às 6h.</li></ul>';
    var rb = Object.keys(pede).filter(function (id) { return reborn(+id).length; }).length;
    $('#gasta').innerHTML = '<ul><li><b><a href="imbuements.html">Imbuements</a>.</b> Todos pedem itens do Codex. Se você está perto dos ' + q + ', entregue primeiro.</li>' +
      '<li><b><a href="oficina.html">Forja do +6 em diante</a>.</b> Até o +5 ela só pede ouro e a cópia da peça. Do +6 em diante gasta itens do Codex a cada tentativa, até quando falha.</li>' +
      '<li><b>Subir uma peça para Lendário</b>, na Oficina. Você escolhe quais itens do Codex vai gastar, então confira antes de confirmar.</li>' +
      '<li><b><a href="reborn.html">Reborn</a>.</b> ' + (rb ? rb + ' itens daqui também servem para ele. ' : '') + 'O Codex destrói os seus ' + q + ', e o Reborn pede mais. Nas folhas acima, eles têm o dragão verde no canto.</li>' +
      '<li><b>Vender sem olhar.</b> A janela Despachar loot segura o que o Codex ainda pede. Depois da entrega ela deixa de segurar, mesmo que o Reborn ainda peça o item.</li></ul>';
  }
  W.$$('[data-selo]').forEach(function (s) { s.outerHTML = W.selo(s.dataset.selo); });

  /* ---------- cópia de segurança ---------- */
  var mexe = $('#mexe');
  function caixa(h) { mexe.hidden = false; mexe.innerHTML = h; }
  function solta(foco) { mexe.hidden = true; mexe.innerHTML = ''; if (foco) foco.focus(); }
  $('#copiar').onclick = function () {
    var t = W.exporta();
    caixa('<p>Este é o seu progresso. Se ele não foi copiado sozinho, selecione tudo e copie.</p><textarea readonly aria-label="Meu progresso em texto"></textarea><button type="button" class="btn fino" data-x>Fechar</button>');
    var a = $('textarea', mexe); a.value = t;
    var falhou = function () { a.focus(); a.select(); var ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; } W.aviso(ok ? 'Progresso copiado.' : 'Selecione o texto da caixa e copie.'); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { W.aviso('Progresso copiado.'); }, falhou); else falhou();
  };
  $('#colar').onclick = function () {
    caixa('<p>Cole aqui o texto que você copiou no outro aparelho. Ele troca o que está marcado neste navegador.</p><textarea aria-label="Texto do progresso" spellcheck="false"></textarea><div class="filtros"><button type="button" class="btn" data-carrega>Usar este progresso</button><button type="button" class="btn" data-x>Cancelar</button></div><p class="nota" role="alert"></p>');
    var a = $('textarea', mexe); a.focus();
    if (navigator.clipboard && navigator.clipboard.readText) navigator.clipboard.readText().then(function (t) { if (!a.value && /^\s*\{/.test(t)) a.value = t; }, function () { /* sem permissão: a pessoa cola na caixa */ });
  };
  $('#zerar').onclick = function () {
    var n = Object.keys(meu).length;
    if (!n) { solta(); W.aviso('Nada marcado no Codex ainda.'); return; }
    caixa('<p><b>Apagar o que você marcou no Codex?</b> ' + (n === 1 ? 'É 1 item, e não dá para desfazer.' : 'São ' + n + ' itens, e não dá para desfazer.') + ' O resto do seu progresso na Wiki fica como está.</p><div class="filtros"><button type="button" class="btn" data-apaga>Apagar</button><button type="button" class="btn" data-x>Cancelar</button></div>');
    $('[data-x]', mexe).focus();
  };
  mexe.addEventListener('click', function (e) {
    if (e.target.closest('[data-x]')) { solta($('#copiar')); return; }
    if (e.target.closest('[data-apaga]')) { W.guardar(CHAVE, null); antes = {}; fecha(); tudo(); solta($('#zerar')); W.aviso('Codex zerado.'); return; }
    if (e.target.closest('[data-carrega]')) {
      if (W.importa($('textarea', mexe).value.trim())) { antes = {}; fecha(); tudo(); solta($('#colar')); W.aviso('Progresso carregado.'); }
      else $('[role="alert"]', mexe).textContent = 'Este texto não é um progresso da Wiki. Copie de novo, inteiro, do primeiro { ao último }.';
    }
  });

  /* ---------- começo ---------- */
  function tudo() { le(); D.codex.forEach(function (p) { folha(p.T); }); placar(); desenhaCacar(); textos(); }
  function vai() {
    var m = /^#p(\d+)$/.exec(location.hash), el = m && $('#p' + m[1]);
    W.$$('.folha.alvo').forEach(function (x) { x.classList.remove('alvo'); });
    if (el) { el.classList.add('alvo'); el.scrollIntoView({ block: 'start' }); }
  }
  W.aoMudarJogador(function () { le(); desenhaCacar(); });
  addEventListener('storage', function (e) { if (!e.key || /^wikiki:/.test(e.key)) { fecha(); tudo(); } });
  addEventListener('hashchange', vai);
  tudo(); vai();
})();
