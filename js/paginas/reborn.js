/* Reborn: a trilha dos passos, o que cada um pede, onde caçar e o que muda no guerreiro (reborn.html#3 abre o Reborn 3).
   Guarda em 'reborn' = { id do item: quantos tenho na mochila, feito: número do último passo feito } */
(function () {
  'use strict';
  var W = window.W, D = W.d, $ = W.$, R = D.reborn, P = R.passos, CHAVE = 'reborn';
  var meu, sel = null, voltar = null, todos = false, PRIMEIROS = 10, onde = {}, codexPede = {};
  D.codex.forEach(function (p) { p.itens.forEach(function (t) { codexPede[t[0]] = t[1]; }); });

  function le() { var v = W.ler(CHAVE, {}); meu = v && typeof v === 'object' && !Array.isArray(v) ? v : {}; }
  function salva() { if (!W.guardar(CHAVE, Object.keys(meu).length ? meu : null)) W.aviso('Este navegador não deixou guardar. O que você marcar some quando fechar a página.'); }
  var tem = function (id) { return Math.max(0, Math.floor(+meu[id]) || 0); };
  var feito = function () { return Math.max(0, Math.floor(+meu.feito) || 0); };
  function poe(id, v) { v = Math.max(0, Math.min(99999, Math.round(+v) || 0)); if (v) meu[id] = v; else delete meu[id]; }
  function entregue(id) { var c = W.ler('codex', {}); return !!c && c[id] >= codexPede[id]; }

  /* ---------- guerreiro e formas ---------- */
  var quem = function () { return W.guerreiro() || 'Goku'; };
  var formas = function (g, fase) { return (D.formas[g] || []).filter(function (f) { return f.fase === fase; }); };
  /* a forma que o passo dá. Quem tem menos formas não passa por todos os passos: o nível é que casa um com o outro */
  var forma = function (g, p) { if (p.ug) return formas(g, 'Ultra God')[0] || null; return formas(g, 'Reborn').filter(function (f) { return p.n === 1 ? !f.nv : f.nv === p.nv; })[0] || null; };
  var passosDe = function (g) { return P.filter(function (p) { return forma(g, p); }); };
  var nome = function (p) { var f = forma(quem(), p); return p.ug ? 'Ultra God' : p.n === 1 ? 'Renascer' : 'Reborn ' + (f ? f.forma : p.n); };
  var proximo = function () { return passosDe(quem()).filter(function (p) { return p.n > feito(); })[0] || null; };
  var passo = function (n) { return P.filter(function (p) { return p.n === +n; })[0] || null; };
  var img = function (f) { return '<img class="pix" src="img/looks/' + f.look + '.png" alt="">'; };

  /* ---------- onde cai ---------- */
  /* as caçadas de um item, da melhor para a pior */
  function caem(id) {
    return onde[id] || (onde[id] = W.ondeCai(id).map(function (o) { return { h: o.h, media: o.quem.reduce(function (s, q) { return s + (q.ch > 100 ? 0 : q.ch / 100 * (1 + q.max) / 2); }, 0) / o.h.mon.length }; })
      .filter(function (o) { return o.media > 0; }).sort(function (a, b) { return Math.abs(b.media - a.media) > 1e-9 ? b.media - a.media : a.h.nv - b.h.nv; }));
  }
  function ate(id, limite) { var l = caem(id), q = l.filter(function (o) { return o.h.nv <= limite; }); return q.length ? q : l; }
  var limite = function (p) { return Math.max(p.nv, W.nivel() || 0); };
  /* o roteiro com menos abates: começa pelo item mais demorado, e o que já cai no caminho não pede caçada nova.
     Se um item empata em várias caçadas, fica numa que já está no roteiro; se ainda for muito abate, vai para a mais fácil */
  function roteiro(p) {
    var lim = limite(p), rota = [], faltam = p.itens.map(function (t) { return { id: t[0], q: Math.max(0, t[1] - tem(t[0])), op: ate(t[0], lim) }; }).filter(function (x) { return x.q && x.op.length; });
    faltam.forEach(function (x) { x.ab = x.q / x.op[0].media; });
    faltam.sort(function (a, b) { return (a.op.length > 1) - (b.op.length > 1) || b.ab - a.ab; });
    faltam.forEach(function (x) {
      var rende = function (r) { var o = x.op.filter(function (y) { return y.h === r.h; })[0]; return o ? o.media : 0; };
      var resta = x.q - rota.reduce(function (s, r) { return s + r.ab * rende(r); }, 0), dono = null;
      if (resta > x.q * .1) {                                        // falta menos de 10%: vem no caminho
        var melhores = x.op.filter(function (o) { return o.media > x.op[0].media * .999; }), extra = resta / x.op[0].media;
        dono = rota.filter(function (r) { return extra <= r.ab && melhores.some(function (o) { return o.h === r.h; }); })[0]; if (!dono) rota.push(dono = { h: melhores[0].h, ab: 0, itens: [] });
        dono.ab += extra;
      } else dono = rota.slice().sort(function (a, b) { return b.ab * rende(b) - a.ab * rende(a); })[0];
      dono.itens.push(x);
    });
    return rota.sort(function (a, b) { return b.ab - a.ab; });
  }

  /* ---------- trilha ---------- */
  $('#frase').textContent = 'No nível ' + P[0].nv + ' você pode renascer: o nível volta a 1 e você ganha ' + W.n(R.vida_ki) + ' de vida e de ki para sempre. Escolha um passo, marque o que já tem e veja onde caçar o resto.';
  $('#rostos').innerHTML = Object.keys(D.guerreiros).map(function (g) { return '<button type="button" data-g="' + g + '" style="--cor:' + D.guerreiros[g].cor + '" aria-label="' + g + '" title="' + g + '"><img src="img/arte/retrato_' + W.slug(g) + '.png" alt=""></button>'; }).join('');
  $('#rostos').onclick = function (e) { var b = e.target.closest('[data-g]'); if (b) W.setGuerreiro(b.dataset.g); };
  function trilha() {
    var g = quem(), pr = proximo(), l = passosDe(g);
    $('#de-quem').textContent = W.guerreiro() ? 'A trilha do ' + g + (feito() ? (pr ? '. Próximo passo: ' + nome(pr) : '. Todos os passos feitos') : '') : 'Mostrando o Goku. Qual é o seu guerreiro?';
    W.$$('#rostos button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.g === W.guerreiro()); });
    $('#trilha').innerHTML = l.map(function (p) {
      var f = forma(g, p), c = p.n <= feito() ? 'feito' : p === pr ? 'prox' : 'trava';
      return '<li class="' + c + '"><a href="#' + p.n + '"' + (p === sel ? ' aria-current="step"' : '') + '>' + img(f) + '<i></i><b>' + nome(p) + '</b>Nível ' + p.nv + '<span class="fora">' + (c === 'feito' ? ', já feito' : c === 'prox' ? ', o seu próximo passo' : '') + '</span></a></li>';
    }).join('');
  }

  /* ---------- o passo escolhido ---------- */
  function lugares(id, p) {
    var l = ate(id, limite(p)), igual = l.filter(function (o) { return o.media > l[0].media * .999; }).slice(0, 2), resto = caem(id).length - igual.length;
    if (!l.length) return 'Ainda não sabemos onde cai.';
    return 'Cai em ' + igual.map(function (o) { return '<a href="cacadas.html#' + o.h.id + '">' + W.esc(o.h.n) + '</a> (nível ' + o.h.nv + ')'; }).join(' e ') + ', ' + (l[0].media >= 1 ? 'todo abate' : '1 a cada ' + W.n(1 / l[0].media) + ' abates') + '.' + (resto > 0 ? ' <a href="itens.html#' + id + '">Mais ' + W.plural(resto, 'caçada', 'caçadas') + '</a>.' : '');
  }
  function linhaCodex(id, q) {
    var x = W.itens[id]; if (!x.cx) return '';
    return '<br><a href="codex.html#p' + x.cx + '">Codex, página ' + x.cx + '</a>: ' + (entregue(id) ? 'você já entregou. Faltam só os daqui.' : 'junte ' + (codexPede[id] + q) + ' para os dois.');
  }
  function desenhaPasso() {
    var p = sel, g = quem(), f = forma(g, p), l = passosDe(g), i = l.indexOf(p), ant = p.n === 1 ? formas(g, 'Fase 1').pop() : i > 0 ? forma(g, l[i - 1]) : null, cx = p.itens.filter(function (t) { return W.itens[t[0]].cx; }), n = W.nivel(), h = '';
    var nivel = p.n === 1 ? (n ? (n < p.nv ? (p.nv - n === 1 ? 'falta ' : 'faltam ') + W.plural(p.nv - n, 'nível', 'níveis') : n > R.nivel_max ? 'o seu nível já passou do limite' : 'seu nível já serve') : 'uma vez só') : feito() && n ? (n < p.nv ? (p.nv - n === 1 ? 'falta ' : 'faltam ') + W.plural(p.nv - n, 'nível', 'níveis') : 'seu nível já serve') : 'depois de renascer';
    h += '<div><h2 id="passo-t" tabindex="-1">' + (p.n === 1 ? 'Para renascer, junte isto' : f ? 'Para o ' + nome(p) + (f.forma !== p.n && !p.ug ? ' <small>(na lista do jogo, Reborn ' + p.n + ')</small>' : '') + ', junte isto' : 'O que pede a forma do nível ' + p.nv) + '</h2>' +
      (f ? '' : '<p class="dica">O ' + g + ' não passa por aqui: ele não tem a forma do nível ' + p.nv + '. ' + (function (l) { return l.length ? 'Este passo é de ' + l.join(', ').replace(/, ([^,]*)$/, ' e $1') : 'Ainda não sabemos de quem é este passo'; })(Object.keys(D.formas).filter(function (x) { return forma(x, p); })) + '.</p>') +
      (p.ug && R.ultra ? '<p class="dica">É o passo depois do último Reborn, na mesma janela do botão Reborn. <b>Você mantém o nível</b> e ganha +' + W.n(R.ultra.vida_ki) + ' de vida e de ki, para sempre.</p>' : '') +
      '<dl class="fatos"><div><dt>Nível</dt><dd>' + (p.n === 1 ? p.nv + ' a ' + R.nivel_max : p.nv) + '<small>' + nivel + '</small></dd></div><div><dt>Ouro</dt><dd>' + (p.ouro ? W.n(p.ouro) + '<small>o jogo gasta na hora</small>' : 'Ainda não sabemos') + '</dd></div><div><dt>Itens prontos</dt><dd id="pronto"></dd></div></dl>' +
      (cx.length ? '<p class="dica cuidado"><b>' + cx.length + (cx.length === 1 ? ' destes itens também é' : ' destes itens também são') + ' do Codex.</b> O Codex destrói os ' + codexPede[cx[0][0]] + ' que você entrega, e o que você entregou lá não conta aqui. Junte para os dois antes de gastar.</p>' : '') +
      '<ul class="falta">' + p.itens.map(function (t) {
        var id = t[0], q = t[1], x = W.itens[id];
        return '<li data-l="' + id + '" data-q="' + q + '">' + W.liga.item(id, '', 40) + '<p class="onde">' + lugares(id, p) + linhaCodex(id, q) + '</p><label class="campo num"><span class="fora">Quantos ' + W.esc(x.n) + ' tenho na mochila</span><input type="number" inputmode="numeric" min="0" max="99999" data-num="' + id + '"> de ' + q + '</label><button type="button" class="chip tenho" data-tudo="' + id + '">Já tenho</button><div class="barra"><i></i></div></li>';
      }).join('') + '</ul></div>' +
      '<div class="lateral">' + (f ? '<div class="forma">' + img(f) + '<div><b>' + (p.n === 1 ? g + ' renascido' : nome(p)) + '</b><p>' + compara(f, ant, p.n === 1 ? 'da forma\u00a0' + ant.forma : 'da anterior') + '</p></div></div>' : '') +
      '<div><h3>Por onde caçar</h3><div id="rota"></div></div>' +
      (f ? '<button type="button" class="btn" id="feito">' + (p.n <= feito() ? 'Desmarcar este passo' : p.n === 1 ? 'Já renasci' : 'Já fiz este passo') + '</button>' : '') + '</div>';
    $('#passo').innerHTML = h;
    numeros();
  }
  /* quem ataca de longe (Piccolo, Dende e Kaio) tem o golpe em "dist"; os outros, em "golpe" */
  var campoGolpe = function (g) { var l = D.formas[g] || []; return l.some(function (f) { return f.golpe !== 1; }) ? 'golpe' : l.some(function (f) { return f.dist > 0; }) ? 'dist' : null; };
  function compara(f, ant, de) {
    var um = function (rot, a, b) { return rot + ' ' + W.dec(b) + (a === undefined || a === null ? '' : a === b ? ', igual ao ' + de : ', contra ' + W.dec(a) + ' ' + de); };
    var k = campoGolpe(quem());
    return um('Poder de ki', ant && ant.ki, f.ki) + '.' + (k ? '<br>' + um(k === 'dist' ? 'Golpe de longe' : 'Golpe', ant && ant[k], f[k]) + '.' : '');
  }
  /* tudo o que muda quando a pessoa digita: não recria os campos, para o foco ficar no lugar */
  function numeros(menos) {
    var p = sel, prontos = 0;
    W.$$('[data-num]').forEach(function (i) { if (i !== menos) i.value = tem(i.dataset.num) || ''; if (!i.placeholder) i.placeholder = '0'; });
    W.$$('.falta > li').forEach(function (li) {
      var id = +li.dataset.l, q = +li.dataset.q, t = tem(id), ok = t >= q, m = ate(id, limite(p))[0], b = $('.tenho', li), s = $('.elo small', li) || $('.elo > span:not(.fig)', li).appendChild(document.createElement('small'));
      prontos += +ok; li.classList.toggle('ok', ok); b.setAttribute('aria-pressed', ok); b.textContent = ok ? 'Pronto' : 'Já tenho'; b.setAttribute('aria-label', W.itens[id].n + ': ' + (ok ? 'pronto. Desmarcar' : 'já tenho os ' + q));
      s.textContent = ok ? (t > q ? 'Completo, sobram ' + W.n(t - q) : 'Completo') : (q - t === 1 ? 'Falta ' : 'Faltam ') + W.n(q - t) + (m ? ', cerca de ' + W.n((q - t) / m.media) + ' abates' : '');
      $('.barra i', li).style.width = Math.min(100, t / q * 100) + '%';
    });
    var fez = p.n <= feito(), seg = proximo();
    $('#pronto').innerHTML = fez ? 'Passo feito<small>itens já gastos</small>' : prontos + ' de ' + p.itens.length + '<small>' + (prontos === p.itens.length ? 'tudo pronto' : 'só vale na mochila') + '</small>';
    var rota = fez ? [] : roteiro(p), soma = rota.reduce(function (s, r) { return s + r.ab; }, 0);
    $('#rota').innerHTML = !rota.length ? '<p class="suave" style="margin:0">' + (fez ? 'Você já fez este passo.' + (seg ? ' O próximo é o <a href="#' + seg.n + '">' + nome(seg) + '</a>.' : '') : 'Você já tem todos os itens deste passo. Leve tudo na mochila.') + '</p>' :
      '<p class="suave" style="margin:0 0 8px;font-size:13.5px">Cerca de ' + W.n(soma) + ' abates em ' + W.plural(rota.length, 'caçada', 'caçadas') + '. É uma média: pode vir antes ou demorar mais.</p><ol class="roteiro">' + rota.map(function (r) {
        return '<li>' + W.liga.cacada(r.h.id, 'Nível ' + r.h.nv + ', ' + W.plural(Math.max(1, Math.round(r.ab)), 'abate', 'abates'), 38) + '<p>' + r.itens.map(function (x) { return x.q + ' ' + W.esc(W.itens[x.id].n); }).join(', ') + '</p></li>';
      }).join('') + '</ol>' + prova(p);
    W.$$('#total tr[data-t]').forEach(function (tr) { linhaTotal(tr); });
  }

  /* um teste feito no jogo: quantos abates levou para vir tudo o que o passo pede daquela caçada */
  function prova(p) {
    return (R.provas || []).filter(function (x) { return x.passo === p.n && W.cacadas[x.cacada]; }).map(function (x) {
      var h = W.cacadas[x.cacada], l = p.itens.filter(function (t) { return ate(t[0], limite(p)).some(function (o) { return o.h === h; }); });
      return l.length ? '<p class="nota">Num teste, ' + l.map(function (t) { return t[1] + ' ' + W.esc(W.itens[t[0]].n); }).join(' e ') + ' caíram em cerca de ' + W.n(x.abates) + ' abates na caçada <a href="cacadas.html#' + h.id + '">' + W.esc(h.n) + '</a>.</p>' : '';
    }).join('');
  }

  /* ---------- total geral ---------- */
  function soma() {
    var s = {}, l = [];
    passosDe(quem()).filter(function (p) { return p.n > feito(); }).forEach(function (p) { p.itens.forEach(function (t) { if (!s[t[0]]) l.push(s[t[0]] = { id: t[0], q: 0, ps: [] }); s[t[0]].q += t[1]; s[t[0]].ps.push(p); }); });
    return l;
  }
  function desenhaTotal() {
    var l = soma(), ps = passosDe(quem()).filter(function (p) { return p.n > feito(); }), ouro = ps.reduce(function (s, p) { return s + (p.ouro || 0); }, 0), sem = ps.filter(function (p) { return !p.ouro; });
    if (!l.length) { $('#total-n').textContent = ''; $('#total').innerHTML = '<div class="vazio">Você já fez todos os passos do Reborn.</div>'; return; }
    $('#total-n').innerHTML = 'A soma de ' + (ps.length === 1 ? 'só um passo: ' + nome(ps[0]) : W.plural(ps.length, 'passo', 'passos')) + '. ' + (ouro ? 'De ouro são <b class="ouro">' + W.n(ouro) + '</b>' : 'O ouro ainda não sabemos') + (ouro && sem.length ? ', sem contar o Reborn ' + sem.map(function (p) { return forma(quem(), p).forma; }).join(', ').replace(/, ([^,]*)$/, ' e $1') + ', que ainda não sabemos' : '') + '. Marque um passo como feito e ele sai da conta.';
    $('#total').innerHTML = '<table class="tabela simples"><thead><tr><th>Item</th><th>Tenho na mochila</th><th class="n largo">O Reborn pede</th><th class="n largo">Com o Codex</th><th class="n">Falta</th><th class="n largo">Abates</th></tr></thead><tbody>' + (todos ? l : l.slice(0, PRIMEIROS)).map(function (x) {
      var cx = codexPede[x.id] && !entregue(x.id) ? codexPede[x.id] : 0;
      return '<tr data-t="' + x.id + '" data-q="' + x.q + '" data-cx="' + cx + '" data-nv="' + limite(x.ps[0]) + '"><td class="nome">' + W.liga.item(x.id, x.ps.map(nome).join(' e ')) + '<span class="mini">Pede ' + x.q + (cx ? ', com o Codex ' + (x.q + cx) : '') + '</span></td><td><label class="campo num"><span class="fora">Quantos ' + W.esc(W.itens[x.id].n) + ' tenho na mochila</span><input type="number" inputmode="numeric" min="0" max="99999" data-num="' + x.id + '"></label></td><td class="n largo">' + x.q + '</td><td class="n largo">' + (cx ? x.q + cx : codexPede[x.id] ? '<span class="suave">já entregue</span>' : '<span class="suave">–</span>') + '</td><td class="n"></td><td class="n largo"></td></tr>';
    }).join('') + '</tbody></table>' + (l.length > PRIMEIROS && !todos ? '<div class="mais"><button type="button" class="btn" data-todos>Mostrar os outros ' + (l.length - PRIMEIROS) + ' itens</button></div>' : '') + '<p class="nota">Falta e abates contam o Reborn mais o Codex que você ainda não entregou. O que já foi para o Codex você marca na <a href="codex.html">página do Codex</a>.</p>';
  }
  function linhaTotal(tr) {
    var id = +tr.dataset.t, q = Math.max(0, +tr.dataset.q + +tr.dataset.cx - tem(id)), m = ate(id, +tr.dataset.nv)[0], c = tr.cells;
    c[4].innerHTML = q ? '<b>' + W.n(q) + '</b>' : '<span class="pronto">Pronto</span>'; c[5].textContent = q && m ? W.n(q / m.media) : '';
  }

  /* ---------- o que muda ---------- */
  function desenhaMuda() {
    var g = quem(), ult = formas(g, 'Fase 1').pop(), rs = formas(g, 'Reborn'), ug = formas(g, 'Ultra God'), tudo = [ult].concat(rs, ug), golpe = campoGolpe(g), rotG = golpe === 'dist' ? 'golpe de longe' : 'golpe da forma';
    var mk = Math.max.apply(null, tudo.map(function (f) { return f.ki; })), mg = golpe ? Math.max.apply(null, tudo.map(function (f) { return f[golpe]; })) : 1;
    var rot = function (f) { return f === ult ? 'Forma ' + f.forma + ', antes de renascer' : f.fase === 'Reborn' ? (f.forma === 1 ? 'Renascido' : 'Reborn ' + f.forma) : 'Ultra God'; };
    var passa = function (k) { return rs.filter(function (f) { return f[k] > ult[k]; })[0]; }, pk = passa('ki'), pg = golpe && passa(golpe);
    $('#muda-n').innerHTML = '<p>Ao renascer você volta ao nível 1 e ganha ' + W.n(R.vida_ki) + ' de vida e de ki máximos, para sempre. O poder de ki do ' + g + ' ' + (rs[0].ki < ult.ki ? 'cai' : 'vai') + ' de ' + W.dec(ult.ki) + ' para ' + W.dec(rs[0].ki) + (golpe ? ', e o ' + rotG + ', de ' + W.dec(ult[golpe]) + ' para ' + W.dec(rs[0][golpe]) : '') + (golpe ? '. Os dois voltam' : '. Ele volta') + ' a subir nos passos seguintes.' + '</p>' +
      '<p>' + (pk ? 'O poder de ki passa o da forma antiga no Reborn ' + pk.forma + ' (nível ' + pk.nv + ')' : '') + (golpe && pg ? ', e o golpe, no Reborn ' + pg.forma + ' (nível ' + pg.nv + ')' : '') + '.' + (ug.length ? ' O último passo é o <a href="#10">Ultra God</a>, no nível ' + ug[0].nv + (R.ultra ? ': você mantém o nível e ganha mais ' + W.n(R.ultra.vida_ki) + ' de vida e de ki' : '') + '.' : '') + '</p>';
    var barra = function (v, m) { return W.dec(v) + '<div class="barra"><i style="width:' + Math.max(1, v / m * 100) + '%"></i></div>'; };
    $('#muda').innerHTML = '<table class="tabela simples quadro"><thead><tr><th>Forma do ' + g + '</th><th class="n">Nível</th><th>Poder de ki</th>' + (golpe ? '<th>' + rotG.charAt(0).toUpperCase() + rotG.slice(1) + '</th>' : '') + '</tr></thead><tbody>' + tudo.map(function (f) {
      return '<tr' + (f === ult ? ' class="base"' : '') + '><td class="nome"><span class="elo">' + W.img('looks/' + f.look + '.png', 52) + '<span>' + rot(f) + '</span></span></td><td class="n">' + (f.nv || 1) + '</td><td>' + barra(f.ki, mk) + '</td>' + (golpe ? '<td>' + barra(f[golpe], mg) + '</td>' : '') + '</tr>';
    }).join('') + '</tbody></table><p class="nota">Os números valem para comparar uma forma com a outra. ' + (R.conferido && R.conferido.guerreiro === g ? 'O poder de ki do Reborn ' + R.conferido.de + ' ao ' + R.conferido.ate + ' foi conferido dentro do jogo. ' : '') + 'Todas as formas do ' + g + ' estão na <a href="guerreiros.html#' + W.slug(g) + '">página dele</a>.</p>';
  }
  function desenhaAntes() {
    var g = quem(), ult = formas(g, 'Fase 1').pop(), ms = D.missoes.filter(function (m) { return /reborn/i.test(m.d + m.n); }), menos = passosDe(g).length < P.length, so = function (l) { return l.filter(function (p) { return !p.ug; }).length; };
    var t1 = D.tiers[0], t5 = D.tiers.filter(function (x) { return x.nv <= P[0].nv; }).pop(), linha = D.guerreiros[g].linha;
    var soma = function (T) { return D.itens.filter(function (x) { return x.t === T && x.ln === linha && !x.ch; }).reduce(function (s, x) { return s + (x.ar || 0); }, 0); }, velha = soma(t5.T) * .4, nova = soma(t1.T);
    var golpes = (D.magias[g] || []).filter(function (m) { return m.tipo === 'ataque' && m.nv <= 50; }).sort(function (a, b) { return a.nv - b.nv; });
    $('#antes').innerHTML = '<ul><li><b>Evolua até a última forma da Fase 1.</b> A do ' + g + ' é a ' + ult.forma + ', no nível ' + ult.nv + '. Use o botão Perfil, "Evoluir agora". Sem ela o Reborn não abre.</li>' +
      '<li><b>Ponha tudo na mochila.</b> O que está no Depot não vale. Confira na janela Reborn se cada item aparece com o visto.</li>' +
      '<li><b>Pare a caçada.</b> Se você esquecer, a janela avisa, e o jogo encerra a caçada antes de renascer.</li>' +
      '<li><b>Não precisa correr.</b> O primeiro Reborn vale do nível ' + P[0].nv + ' ao ' + R.nivel_max + ', uma vez só. Dá para passar do ' + P[0].nv + ', caçar o que falta e renascer depois.</li>' +
      '<li><b>Não venda a sua roupa.</b> Mesmo no nível 1, ela ainda vale pelo menos 40%, e melhora enquanto você sobe.' + (velha > nova ? ' Pela conta, 40% da armadura do conjunto ' + W.esc(t5.fam) + ', do nível ' + t5.nv + ', já passa a do conjunto ' + W.esc(t1.fam) + ' inteiro, do nível ' + t1.nv + '. Não precisa comprar roupa de nível baixo.' : '') + '</li>' +
      '<li><b>Monte uma barra com ataques de nível baixo.</b> ' + (golpes.length ? 'Para o ' + g + ': ' + golpes.map(function (m) { return '<a href="magias.html#' + m.id + '">' + W.esc(m.n) + '</a> (nível ' + m.nv + ')'; }).join(', ') + '. ' : '') + 'Sem um ataque do nível 1, a barra não tem o que usar logo depois de renascer.</li>' +
      '<li><b>Subir mais antes de renascer não é perda.</b> A vida e o ki de cada nível continuam com você depois.</li>' +
      '<li>Depois de renascer, os outros passos mantêm o nível e mudam o guerreiro na hora. O <a href="imbuements.html">Imbuement</a> também não perde tempo neles.</li>' +
      '<li>No ranking por nível, quem fez Reborn fica acima de quem não fez.</li>' +
      (ms.length ? '<li>Missões ligadas ao Reborn: ' + ms.map(function (m) { return '<a href="missoes.html#' + m.id + '">' + W.esc(m.n) + '</a>'; }).join(' e ') + '.</li>' : '') + '</ul>' +
      (menos ? '<p class="dica">O ' + g + ' tem ' + so(passosDe(g)) + ' formas no Reborn, uma a menos que outros guerreiros. A lista de itens que o jogo publica é a de ' + so(P) + ' passos, então aqui cada forma foi casada com o pedido do mesmo nível. Do nível 400 em diante, confira na janela Reborn antes de gastar.</p>'.replace('Do nível 400 em diante', 'Do nível ' + depoisDoBuraco(g) + ' em diante') : '');
  }
  function depoisDoBuraco(g) { var b = P.filter(function (p) { return !forma(g, p); })[0]; return (passosDe(g).filter(function (p) { return p.n > b.n; })[0] || b).nv; }
  /* o que fica: a conta da vida, com o exemplo do fixo.json */
  W.$$('[data-vk]').forEach(function (s) { s.textContent = '+' + W.n(R.vida_ki); });
  (function () {
    var x = R.exemplo, g = x && D.guerreiros[x.guerreiro]; if (!g) { $('#exemplo').hidden = true; return; }
    var volta = x.vida + R.vida_ki + (x.nv - 1) * g.vida;
    $('#exemplo').innerHTML = '<b>Na conta:</b> um ' + W.esc(x.guerreiro) + ' que renasce no nível ' + x.nv + ', com ' + W.n(x.vida) + ' de vida, fica com <b>' + W.n(x.vida + R.vida_ki) + '</b> no nível 1. Quando ele volta ao ' + x.nv + ', tem <b>' + W.n(volta) + '</b>.';
  })();
  /* a subida de volta: o caminho medido, do fixo.json */
  (function () {
    var x = R.subida, l = x && x.cacadas ? x.cacadas.filter(function (id) { return W.cacadas[id]; }) : []; if (!l.length) { $('#volta').hidden = true; return; }
    $('#volta-t').innerHTML = '<p>Num teste com VIP, uns 12% de bônus do Codex, dos chefes e do Bestiário e sem poção de XP, a subida do nível 1 ao ' + x.ate + ' levou <b>cerca de ' + x.minutos + ' minutos</b>. O caminho foi este, e a vida não passou abaixo de ' + x.vida_minima + '%. Foi antes de 26/12, só com a roupa dos níveis baixos:</p>';
    $('#caminho').innerHTML = l.map(function (id) { return '<li>' + W.liga.cacada(id) + '</li>'; }).join('');
    $('#volta-n').innerHTML = ((x.longe || []).length ? '<p>No mesmo teste, contando desde o nível 1, ' + x.longe.map(function (l, i) { return (i ? 'ao ' + l.nv + ', ' : 'chegar ao ' + l.nv + ' levou ') + '<b>cerca de ' + W.plural(l.horas, 'hora', 'horas') + '</b>'; }).join(', e ') + '. A maior parte foi sem poção de XP, com paradas nas caçadas que davam item do Codex.' + (x.depois ? ' Já no Reborn ' + x.depois.reborn + ', com VIP e poção de XP, ir do ' + x.depois.de + ' ao ' + x.depois.ate + ' levou mais de ' + W.plural(x.depois.horas, 'hora', 'horas') + ', também com paradas.' : '') + '</p>' : '') + '<p>Do nível ' + x.ate + ' em diante, vá para a <a href="cacadas.html#meu-nivel">mais forte em que você ainda mata rápido</a>. Os mapas baixos também dão os itens das <a href="codex.html#p1">primeiras páginas do Codex</a>. É uma boa hora para juntar os que faltam.</p>';
  })();
  W.$$('[data-selo]').forEach(function (s) { s.outerHTML = W.selo(s.dataset.selo); });

  /* ---------- toques ---------- */
  document.addEventListener('input', function (e) { if (!e.target.matches('main [data-num]')) return; poe(e.target.dataset.num, e.target.value); salva(); numeros(e.target); });
  $('#passo').addEventListener('click', function (e) {
    var b = e.target.closest('[data-tudo]');
    if (b) { var id = b.dataset.tudo, q = +b.closest('li').dataset.q; poe(id, tem(id) >= q ? 0 : q); salva(); numeros(); return; }
    if (!e.target.closest('#feito')) return;
    var p = sel;
    if (p.n <= feito()) {                                          // desmarcar: volta a mochila se foi agora mesmo
      if (voltar && voltar.n === p.n) meu = JSON.parse(voltar.antes); else { var a = passosDe(quem()).filter(function (x) { return x.n < p.n; }).pop(); if (a) meu.feito = a.n; else delete meu.feito; }
      voltar = null; salva(); tudo(); W.aviso(nome(p) + ' desmarcado.');
    } else {
      voltar = { n: p.n, antes: JSON.stringify(meu) };
      var tinha = p.itens.some(function (t) { return tem(t[0]); }); p.itens.forEach(function (t) { poe(t[0], tem(t[0]) - t[1]); });      // o jogo gasta os itens do passo
      meu.feito = p.n; salva(); tudo();
      W.aviso(nome(p) + ' feito.' + (tinha ? ' Tirei da sua lista os itens que ele gastou.' : ''));
    }
    $('#feito').focus({ preventScroll: true });
  });

  $('#total').addEventListener('click', function (e) {
    if (!e.target.closest('[data-todos]')) return;
    todos = true; desenhaTotal(); numeros(); var a = W.$$('#total tbody a.elo')[PRIMEIROS]; if (a) a.focus({ preventScroll: true });
  });

  /* ---------- começo ---------- */
  function escolhe() { sel = passo(location.hash.slice(1)) || proximo() || passosDe(quem()).pop(); }
  function tudo() { if (!sel) escolhe(); trilha(); desenhaTotal(); desenhaPasso(); desenhaMuda(); desenhaAntes(); }
  W.aoMudarJogador(function () { le(); if (!location.hash) sel = null; tudo(); });
  addEventListener('hashchange', function () { sel = null; tudo(); var a = $('#trilha [aria-current]'); if (a && document.activeElement === document.body) a.focus({ preventScroll: true }); });
  addEventListener('storage', function (e) { if (!e.key || /^wikiki:/.test(e.key)) { le(); tudo(); } });
  le(); tudo();
  if (location.hash && passo(location.hash.slice(1)) && innerWidth <= 720) $('#trilha').scrollIntoView({ block: 'start' });
  /* o passo a passo entra depois do navegador ler o endereço: rola de novo até a parte pedida */
  var parte = { '#fica': 1, '#volta': 1 }[location.hash] && $(location.hash);
  if (parte) { parte.scrollIntoView(); if (document.readyState !== 'complete') addEventListener('load', function () { setTimeout(function () { parte.scrollIntoView(); }, 60); }); }
})();
