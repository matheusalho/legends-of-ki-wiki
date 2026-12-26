/* Bestiário: tabela ou galeria, as 3 fases e a ficha de cada bicho (bestiario.html#id) */
(function () {
  'use strict';
  var W = window.W, D = W.d, $ = W.$, esc = W.esc;
  var FAIXAS = [[1, 50], [51, 100], [101, 200], [201, 300], [301, 450], [451, 600], [601, 1000]];
  var M = W.MARCOS_BICHO, CURTO = ['ouro', '+1% de XP', '+1% de poder'], TETO = { xp: D.regras.bestiario.teto_xp, poder: D.regras.bestiario.teto_poder };
  var LENTO = 400, RAPIDO = 700, PERTO = .75, POR = 48;                        // "perto de fechar" = passou de 75% do próximo marco
  var resiste = '', faixa = null, busca = '', ordem = 'nivel', soPerto = false, soMeus = false, ver = 'tabela', cabe = POR, tab = null, aberto = null;

  /* ---------- contas de cada bicho ---------- */
  D.bichos.forEach(function (b) {
    b.esp = b.at.slice().sort(function (x, y) { return y.max - x.max; })[0] || null;
    b.golpe = Math.max(b.soco || 0, b.esp ? b.esp.max : 0);
    var h = W.cacadas[b.cac];
    b.k = W.sem(b.n + ' ' + h.n + ' ' + h.reg + ' ' + b.at.map(function (a) { return a.n; }).join(' '));
  });
  function abates(id) { return +W.ler('bestiario', {})[id] || 0; }
  function anota(id, n) { var t = W.ler('bestiario', {}); n = Math.max(0, Math.min(9999999, n)); if (n) t[id] = n; else delete t[id]; W.guardar('bestiario', t); return n; }
  function digitado(v) { return +String(v).replace(/\D/g, '') || 0; }              // aceita 2500 e 2.500
  function prox(n) { for (var i = 0; i < M.length; i++) if (n < M[i]) return { i: i, m: M[i], falta: M[i] - n }; return null; }
  function falta(n) { var p = prox(n); return !n ? '' : p ? (p.falta === 1 ? 'falta ' : 'faltam ') + W.n(p.falta) + ' para a fase ' + (p.i + 1) : 'as 3 fases prontas'; }
  function perto(b) { var n = abates(b.id), p = prox(n); return !!(n && p && n >= p.m * PERTO); }
  function ouroFase1(b) { return b.f1 || 0; }                                     // vem de uma tabela do jogo e não segue o nível
  function premio1(b) { return b.f1 ? W.n(b.f1) + ' de ouro' : 'ouro'; }
  function ritmo(b) { return !b.vel ? '' : b.vel <= LENTO ? 'lento' : b.vel >= RAPIDO ? 'rápido' : 'médio'; }
  function trilha(n, legendas) {
    return '<ol class="trilha' + (legendas ? '' : ' so') + '"' + (legendas ? '' : ' aria-hidden="true"') + '>' + M.map(function (m, i) {
      var ant = i ? M[i - 1] : 0, p = Math.max(0, Math.min(100, (n - ant) / (m - ant) * 100));
      return '<li' + (n >= m ? ' class="ok"' : '') + ' style="--p:' + p.toFixed(1) + '%"><span class="fio"><i></i></span><span class="bola">' + (i + 1) + '</span>' + (legendas ? '<span class="leg"><b>' + W.n(m) + '<span> abates</span></b>' + legendas[i] + '</span>' : '') + '</li>';
    }).join('') + '</ol>';
  }

  /* ---------- painel das fases ---------- */
  function resumo() {
    var LEG = ['ouro, um valor por bicho', CURTO[1], CURTO[2]], t = W.ler('bestiario', {}), meus = D.bichos.filter(function (b) { return t[b.id] > 0; }), r = W.bonus().bestiario;
    $('#so-meus').hidden = !meus.length; if (!meus.length && soMeus) { soMeus = false; $('#meus').checked = false; }
    var q = M.map(function (m) { return meus.filter(function (b) { return t[b.id] >= m; }).length; });
    $('#legenda').innerHTML = '<p>Matar muito o <b>mesmo bicho</b> dá prêmio em 3 fases. O bônus vale para sempre.</p>' + trilha(q[2] ? M[2] : q[1] ? M[1] : q[0] ? M[0] : 0, LEG.map(function (l, i) { return l + (q[i] ? '<br><span class="ouro">' + W.plural(q[i], 'bicho seu', 'bichos seus') + '</span>' : ''); }));
    if (!meus.length) { $('#meu').innerHTML = '<p>Abra um bicho e anote quantos você já matou. A Wiki soma o seu bônus e diz o que falta para a próxima fase.</p>'; return; }
    var f = meus.filter(function (b) { return prox(t[b.id]); }).sort(function (a, b) { return prox(t[a.id]).falta - prox(t[b.id]).falta; }).slice(0, 2);
    $('#meu').innerHTML = '<p>' + (r.xp ? 'Você tem <b>+' + r.xp + '% de XP</b> e <b>+' + r.poder + '% de poder</b> do Bestiário' : 'Seu bônus de XP começa na fase 2') + (f.length ? '. Onde falta menos:' : ', com ' + W.plural(meus.length, 'bicho completo', 'bichos completos') + '.') + '</p>' +
      (f.length ? '<ul class="elos">' + f.map(function (b) { return '<li>' + W.liga.bicho(b.id, falta(t[b.id]), 38) + '</li>'; }).join('') + '</ul>' : '');
  }

  /* ---------- filtros e lista ---------- */
  function faixas() {                                                       // com o nível dito, entra o botão "Perto do meu nível"
    if (faixa === 'eu' && !W.nivel()) { faixa = null; }
    $('#faixas').innerHTML = [['', 'Todos']].concat(W.nivel() ? [['eu', 'Perto do meu nível']] : [], FAIXAS.map(function (f, i) { return [i, f[1] === 1000 ? f[0] + ' ou mais' : f[0] + ' a ' + f[1]]; })).map(function (t) {
      return '<button type="button" class="chip" data-f="' + t[0] + '" aria-pressed="' + (String(faixa === null ? '' : faixa) === String(t[0])) + '">' + t[1] + '</button>';
    }).join('');
  }
  function passa(b) {
    if (resiste.charAt(0) === '=') { if (W.resiste(b) !== +resiste.slice(1)) return false; }
    else if (resiste) { var v = (b.res || {})[resiste.slice(1)] || 0; if (resiste.charAt(0) === '-' ? v >= 0 : v <= 0) return false; }
    var f = faixa === null ? null : faixa === 'eu' ? [W.nivel() - 40, W.nivel() + 25] : FAIXAS[faixa];
    if (f && (b.nv < f[0] || b.nv > f[1])) return false;
    if (soPerto && !perto(b)) return false;
    if (soMeus && !abates(b.id)) return false;
    return busca.split(/\s+/).every(function (p) { return b.k.indexOf(p) >= 0; });
  }
  function emOrdem() {
    if (ordem === 'ouro') return D.bichos.slice().sort(function (a, b) { return ouroFase1(b) - ouroFase1(a) || a.nv - b.nv; });
    var s = ordem === 'fraco' ? 1 : ordem === 'perigo' ? -1 : 0;
    return s ? D.bichos.slice().sort(function (a, b) { return s * (a.golpe - b.golpe) || a.nv - b.nv; }) : D.bichos;
  }
  function vazio() {
    if (soPerto && !Object.keys(W.ler('bestiario', {})).length) return 'Você ainda não anotou nenhum abate. Abra um bicho e escreva quantos já matou.';
    return soPerto ? 'Nenhum bicho anotado passou de ' + W.n(PERTO * 100) + '% da próxima fase com esses filtros.' : 'Nenhum bicho com esses filtros. Tire um deles e tente de novo.';
  }
  function conta(n) { $('#conta').textContent = W.plural(n, 'bicho', 'bichos') + (ordem === 'fraco' ? ', do golpe mais fraco para o mais forte' : ordem === 'perigo' ? ', do golpe mais forte para o mais fraco' : ordem === 'ouro' ? ', do maior prêmio de ouro para o menor' : ''); }
  function divisa(nv, ant, desc) {
    var n = W.nivel(); if (!n) return '';
    return (desc ? nv <= n && (ant === null || ant > n) : nv > n && (ant === null || ant <= n)) ? 'Você está aqui, no nível ' + n : '';
  }
  var COLUNAS = [
    { t: 'Bicho', o: function (b) { return b.n; }, f: function (b) { var n = abates(b.id); return W.liga.bicho(b.id) + '<span class="mini">' + W.n(b.hp) + ' de vida' + (W.resiste(b) ? ', ' + W.resTexto(W.resiste(b)) : '') + ', golpe de até ' + W.n(b.golpe) + (ritmo(b) ? ', ' + ritmo(b) : '') + (b.f1 ? '<br>Fase 1: ' + premio1(b) : '') + (n ? '<br>' + W.plural(n, 'abate', 'abates') + ', ' + falta(n) : '') + '</span>'; } },
    { t: 'Nível', n: 1, o: function (b) { return b.nv; }, f: function (b) { return '<b class="ouro">' + b.nv + '</b>'; } },
    { t: 'Vida', n: 1, largo: 1, desc: 1, o: function (b) { return b.hp; }, f: function (b) { return W.n(b.hp) + (W.resiste(b) ? '<span class="sob">' + W.resTexto(W.resiste(b)) + '</span>' : ''); } },
    { t: 'XP', n: 1, largo: 1, desc: 1, o: function (b) { return b.xp; }, f: function (b) { return W.n(b.xp); } },
    { t: 'Soco', n: 1, largo: 1, desc: 1, o: function (b) { return b.soco || null; }, f: function (b) { return b.soco ? W.n(b.soco) : '–'; } },
    { t: 'Golpe especial', n: 1, largo: 1, desc: 1, dica: 'O mais forte dos ataques especiais', o: function (b) { return b.esp ? b.esp.max : null; }, f: function (b) { return b.esp ? W.n(b.esp.max) + '<span class="sob">' + esc(b.esp.n) + '</span>' : '–'; } },
    { t: 'Velocidade', n: 1, largo: 1, desc: 1, o: function (b) { return b.vel || null; }, f: function (b) { return b.vel ? W.n(b.vel) + '<span class="sob' + (b.vel >= RAPIDO ? ' rapido' : '') + '">' + ritmo(b) + '</span>' : '–'; } },
    { t: 'Ouro da<br>fase 1', n: 1, largo: 1, desc: 1, dica: 'Pago uma vez só, com ' + W.n(M[0]) + ' abates do bicho', o: function (b) { return b.f1 || null; }, f: function (b) { return b.f1 ? W.curto(b.f1) : '–'; } },
    { t: 'Caçada', c: 'lugar', largo: 1, o: function (b) { return W.cacadas[b.cac].n; }, f: function (b) { var h = W.cacadas[b.cac]; return '<a href="cacadas.html#' + h.id + '">' + esc(h.n) + '</a><span class="sob">' + esc(h.reg) + '</span>'; } },
    { t: 'Meus abates', n: 1, largo: 1, desc: 1, o: function (b) { return abates(b.id) || null; }, f: function (b) { return campo(b) + '<span class="falta">' + falta(abates(b.id)) + '</span>'; } }
  ];
  function campo(b) { var n = abates(b.id); return '<label class="abates"><span class="fora">Meus abates de ' + esc(b.n) + '</span><input type="text" inputmode="numeric" autocomplete="off" maxlength="9" placeholder="anotar" data-ab="' + b.id + '" value="' + (n ? W.n(n) : '') + '"></label>'; }

  function monta() {                                                        // refaz a lista inteira (mudou a ordem ou o jeito de ver)
    var el = $('#tabela'); el.innerHTML = ''; tab = null;
    if (ver === 'galeria') return galeria();
    var d = document.createElement('div'); el.appendChild(d);
    tab = W.tabela(d, {
      linhas: emOrdem(), ordem: ordem === 'nivel' ? 1 : -1, por: 60, conta: conta, colunas: COLUNAS, vazio: '<span id="nada"></span>',
      classe: function (b) { var n = W.nivel(); return n && b.nv > n + 60 ? 'longe' : ''; },
      antes: function (b, ant, o) { return o.coluna === 1 ? divisa(b.nv, ant ? ant.nv : null, o.desc) : ''; }
    });
    filtra();
  }
  /* filtro de resistência: só existe quando o jogo publica esse dado */
  if (W.temRes && !W.temElemento) (function () {                            // um número só, para todo dano
    var vs = {}; D.bichos.forEach(function (b) { var v = W.resiste(b); if (v !== null) vs[v] = 1; });
    $('#res').innerHTML = '<option value="">Resistência: todas</option>' + Object.keys(vs).map(Number).sort(function (a, b) { return a - b; }).map(function (v) { var t = W.resTexto(v); return '<option value="=' + v + '">' + t.charAt(0).toUpperCase() + t.slice(1) + '</option>'; }).join('');
    $('#res-cx').hidden = $('#ler-res').hidden = false; $('#faixas-res').innerHTML = W.faixasResHTML();
    $('#res').onchange = function () { resiste = this.value; filtra(); };
  })();
  if (W.temElemento) (function () {
    var menos = {}, mais = {}; D.bichos.forEach(function (b) { Object.keys(b.res || {}).forEach(function (k) { (b.res[k] < 0 ? mais : menos)[k] = 1; }); });
    var op = function (nome, l, s) { var ks = Object.keys(l).sort(); return ks.length ? '<optgroup label="' + nome + '">' + ks.map(function (k) { return '<option value="' + s + esc(k) + '">' + (s === '-' ? 'Fraco contra ' : 'Resiste a ') + esc(W.elemento(k).toLowerCase()) + '</option>'; }).join('') + '</optgroup>' : ''; };
    $('#res').innerHTML = '<option value="">Resistência: todas</option>' + op('Recebe mais dano', mais, '-') + op('Recebe menos dano', menos, '+');
    $('#res-cx').hidden = $('#ler-res').hidden = false;
    $('#res').onchange = function () { resiste = this.value; filtra(); };
  })();
  function filtra() {
    if (ver === 'galeria') { cabe = POR; return galeria(); }
    tab.filtra(passa); var v = $('#nada'); if (v) v.textContent = vazio();
  }
  function galeria() {
    var l = emOrdem().filter(passa), n = W.nivel(); conta(l.length);
    $('#tabela').innerHTML = !l.length ? '<div class="vazio">' + vazio() + '</div>' : '<ul class="cartas">' + l.slice(0, cabe).map(function (b) {
      var a = abates(b.id);
      return '<li><a class="carta' + (n && b.nv > n + 60 ? ' longe' : '') + '" href="bestiario.html#' + b.id + '">' + W.bichoImg(b.id, 166) + '<b>' + esc(b.n) + '</b><span class="t"><span class="nv">Nível ' + b.nv + '</span><br>' + W.n(b.hp) + ' de vida' + (W.resiste(b) ? ', ' + W.resTexto(W.resiste(b)) : '') + '<br>Golpe de até ' + W.n(b.golpe) + (ordem === 'ouro' && b.f1 ? '<br><span class="ouro">Fase 1: ' + premio1(b) + '</span>' : '') + '</span>' + (a ? '<span class="prog">' + trilha(a) + '<span class="falta">' + falta(a) + '</span></span>' : '') + '</a></li>';
    }).join('') + '</ul>' + (l.length > cabe ? '<div class="mais"><button type="button" class="btn" data-cabe>Mostrar mais ' + Math.min(POR, l.length - cabe) + ' de ' + W.n(l.length - cabe) + '</button></div>' : '');
  }
  function atualiza() { resumo(); if (ver === 'galeria') galeria(); else if (tab) tab.redesenha(); }

  $('#q').oninput = function () { busca = W.sem(this.value.trim()); filtra(); };
  $('#ordem').onchange = function () { ordem = this.value; monta(); };
  $('#perto').onchange = function () { soPerto = this.checked; filtra(); };
  $('#meus').onchange = function () { soMeus = this.checked; filtra(); };
  $('.ver').onclick = function (e) { var b = e.target.closest('[data-ver]'); if (!b || b.dataset.ver === ver) return; ver = b.dataset.ver; cabe = POR; W.$$('.chip', this).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); if (!ordem) ordem = $('#ordem').value = 'nivel'; monta(); };
  $('#faixas').onclick = function (e) { var b = e.target.closest('[data-f]'); if (!b) return; faixa = b.dataset.f === '' ? null : b.dataset.f === 'eu' ? 'eu' : +b.dataset.f; W.$$('.chip', this).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); filtra(); };
  $('#tabela').addEventListener('click', function (e) {
    if (e.target.closest('[data-cabe]')) { cabe += POR; galeria(); return; }
    var o = e.target.closest('[data-o]'); if (!o) return;                    // clicou no título de uma coluna: a ordem passa a ser a dela
    ordem = ''; $('#ordem').value = ''; conta(tab.linhas().length);
  });
  $('#tabela').addEventListener('input', function (e) {
    var i = e.target.closest('[data-ab]'); if (!i) return;
    var n = anota(i.dataset.ab, digitado(i.value)); i.closest('td').querySelector('.falta').textContent = falta(n); resumo();
  });

  /* ---------- dicas (só com conta que sai dos dados) ---------- */
  var menor = D.bichos[0], maior = D.bichos[D.bichos.length - 1], link = function (b) { return '<a href="bestiario.html#' + b.id + '">' + esc(b.n) + '</a>'; };
  $('#dicas').innerHTML = '<ul>' +
    '<li>O +1% de XP e o +1% de poder são iguais em qualquer bicho. Um ' + link(menor) + ' vale tanto quanto um ' + link(maior) + '. Se o que você quer é bônus, escolha um bicho que cai com um golpe.</li>' +
    (function () {
      var l = D.bichos.filter(function (b) { return b.f1; }); if (!l.length) return '';
      var v = l.map(ouroFase1), bom = l.filter(function (b) { return b.nv > 50; }).sort(function (a, b) { return b.f1 / b.nv - a.f1 / a.nv; })[0];      // o que mais paga para o nível dele
      var perto = bom && l.filter(function (b) { return b !== bom && Math.abs(b.nv - bom.nv) <= 15; }).sort(function (a, b) { return a.f1 - b.f1; })[0];
      return '<li>O ouro da fase 1 não segue o nível: cada bicho paga um valor, de ' + W.n(Math.min.apply(null, v)) + ' a ' + W.n(Math.max.apply(null, v)) + '.' + (perto ? ' O ' + link(bom) + ', de nível ' + bom.nv + ', paga ' + W.n(bom.f1) + '. O ' + link(perto) + ', de nível ' + perto.nv + ', paga ' + W.n(perto.f1) + '.' : '') + ' Para ver quem paga mais, use a ordem “Mais ouro na fase 1”.</li>';
    })() +
    '<li>Para o máximo de XP você precisa de ' + TETO.xp + ' bichos na fase 2. Para o máximo de poder, de ' + TETO.poder + ' bichos na fase 3.</li>' +
    '<li>Numa caçada com vários bichos os abates se dividem entre eles. Uma caçada de um bicho só fecha a fase mais rápido.</li></ul><div class="selos">' + W.selo('jogo') + W.selo('tela') + '</div>';
  $('#selos-lista').innerHTML = W.selo('jogo') + W.selo('medido');

  /* ---------- ficha ---------- */
  var moeda = function (id) { var m = /Vale ([\d.]+) de ouro/.exec(W.itens[id].d); return m ? +m[1].replace(/\./g, '') : 1; };
  function listaDrops(b) {                                                  // junta as linhas repetidas do mesmo item; as moedas viram uma média de ouro
    var it = {}, ouro = 0;
    W.cacadas[b.cac].lm[b.id].forEach(function (l) {
      var x = W.itens[l[0]]; if (!x) return;
      if (x.c === 'Moedas') { ouro += l[1] / 100 * (1 + l[2]) / 2 * moeda(x.id); return; }
      var t = it[x.id] || (it[x.id] = { x: x, ch: 0, max: 1, media: 0 }); t.ch += l[1]; t.max = Math.max(t.max, l[2]); t.media += l[1] / 100 * (1 + l[2]) / 2;
    });
    return { ouro: ouro, itens: Object.keys(it).map(function (k) { return it[k]; }).sort(function (p, q) { return q.ch - p.ch || q.media - p.media; }) };
  }
  function fraseNivel(b) {
    var n = W.nivel(); if (!n) return '';
    return b.nv > n ? 'A caçada dele é para ' + W.plural(b.nv - n, 'nível', 'níveis') + ' acima do seu.' : b.nv === n ? 'A caçada dele é exatamente do seu nível.' : 'A caçada dele está ' + W.plural(n - b.nv, 'nível', 'níveis') + ' abaixo do seu.';
  }
  function textoFalta(b, n) {
    var p = prox(n), pr = [premio1(b), CURTO[1] + ' para sempre', CURTO[2] + ' para sempre'];
    return p ? (p.falta === 1 ? 'Falta <b>' : 'Faltam <b>') + W.plural(p.falta, 'abate', 'abates') + '</b> para a fase ' + (p.i + 1) + ': ' + pr[p.i] + '.' : 'As 3 fases deste bicho estão prontas. Pode partir para outro.';
  }
  function progresso(b) { var n = abates(b.id); return '<p class="falta-txt" role="status">' + textoFalta(b, n) + '</p>' + trilha(n, [premio1(b), CURTO[1], CURTO[2]]); }
  function ficha(id) {
    var b = W.bichos[id]; if (!b) return null;
    var h = W.cacadas[b.cac], i = D.bichos.indexOf(b), ant = D.bichos[i - 1], pro = D.bichos[i + 1], dr = listaDrops(b), outros = h.mon.filter(function (x) { return x !== id; });
    var golpes = (b.soco ? [{ n: 'Soco, de perto', max: b.soco }] : []).concat(b.at.slice().sort(function (p, q) { return q.max - p.max; }));
    var rit = !b.vel ? '' : b.vel >= RAPIDO ? 'Rápido: costuma chegar em você antes de você atacar.' : b.vel <= LENTO ? 'Lento: dá tempo de bater antes de ele chegar.' : 'Velocidade média.';
    return W.volta('Todos os bichos') +
      '<div class="palco"><div class="quem"><h1>' + esc(b.n) + '</h1><p><b class="ouro">Nível ' + b.nv + '</b> · ' + esc(h.n) + (h.reg !== h.n ? ', ' + esc(h.reg) : '') + '</p>' + (rit ? '<p>' + rit + '</p>' : '') + (fraseNivel(b) ? '<p>' + fraseNivel(b) + '</p>' : '') + '</div><div class="um">' + W.img('looks/' + b.look + '.png', 200, b.n) + '</div></div>' +
      '<dl class="fatos"><div><dt>Vida</dt><dd>' + W.n(b.hp) + '</dd></div>' + (W.resiste(b) === null ? '' : '<div><dt>Resistência</dt><dd>' + (W.resiste(b) ? W.dec(W.resiste(b), 1) + '% <small>do dano</small>' : 'não tem') + '</dd></div>') + '<div><dt>XP por abate</dt><dd>' + W.n(b.xp) + '</dd></div><div><dt>Soco</dt><dd>' + (b.soco ? W.n(b.soco) : 'não usa') + '</dd></div><div><dt>Golpe especial</dt><dd>' + (b.esp ? W.n(b.esp.max) : 'não tem') + '</dd></div><div><dt>Velocidade</dt><dd>' + (b.vel ? W.n(b.vel) + ' <small>' + ritmo(b) + '</small>' : '–') + '</dd></div><div><dt>Ouro por abate</dt><dd>' + W.n(dr.ouro) + ' <small>em moedas</small></dd></div></dl>' +
      (W.resiste(b) > 0 ? '<p class="nota">Para tirar os ' + W.n(b.hp) + ' de vida dele, os seus golpes precisam somar <b>' + W.n(W.danoPara(b)) + '</b> de dano. O número da janela da magia não desconta a resistência.</p>' : '') +
      '<div class="colunas"><section><h2>Golpes</h2><table class="tabela simples"><thead><tr><th>Golpe</th><th class="n">Mínimo</th><th class="n">Máximo</th></tr></thead><tbody>' + golpes.map(function (g) { return '<tr><td>' + esc(g.n) + '</td><td class="n suave">' + (g.min === undefined ? '–' : W.n(g.min)) + '</td><td class="n"><b>' + W.n(g.max) + '</b></td></tr>'; }).join('') + '</tbody></table></section>' +
      '<section><h2>Onde ele aparece</h2><ul class="elos">' + b.cacs.map(function (c) { var k = W.cacadas[c]; return '<li>' + W.liga.cacada(c, 'Nível ' + k.nv + ', ' + esc(k.reg)) + '</li>'; }).join('') + '</ul>' +
      (outros.length ? '<h3>Quem mais está nessa caçada</h3><ul class="elos">' + outros.map(function (o) { return '<li>' + W.liga.bicho(o, 'Golpe de até ' + W.n(W.bichos[o].golpe)) + '</li>'; }).join('') + '</ul>' : '<p class="nota">Ele é o único bicho dessa caçada, então todo abate conta para a fase dele.</p>') + '</section></div>' +
      (W.temElemento ? '<h2>Resistências</h2>' + W.res(b) : '') +
      '<section class="painel seus"><div><h2>Seus abates</h2><p class="nota">A conta do jogo fica na Cyclopedia, aba Bestiary. O que você escrever aqui fica só neste navegador.</p><div class="anota"><button type="button" class="btn" data-mais="-100" aria-label="Tirar 100 abates">−100</button>' + campo(b) + '<button type="button" class="btn" data-mais="100" aria-label="Somar 100 abates">+100</button><button type="button" class="btn" data-mais="1000" aria-label="Somar 1.000 abates">+1.000</button></div></div><div id="progresso">' + progresso(b) + '</div></section>' +
      '<h2>Tudo o que ele derruba</h2>' + (dr.itens.length ? '<table class="tabela simples"><thead><tr><th>Item</th><th class="n">Chance por abate</th><th class="n largo">Um a cada</th><th class="n largo">NPC paga</th></tr></thead><tbody>' + dr.itens.map(function (t) {
        var x = t.x, sub = x.cx ? 'Codex, página ' + x.cx + ', ' + W.n(W.codexPede[x.id] / t.media) + ' abates para juntar ' + W.codexPede[x.id] : esc(x.c) + (t.max > 1 ? ', vem de 1 a ' + t.max : '');
        return '<tr><td class="nome">' + W.liga.item(x.id, sub) + '</td><td class="n">' + W.pct(Math.min(100, t.ch)) + (t.ch < 100 ? '<span class="mini">' + W.umEm(t.ch) + '</span>' : '') + '</td><td class="n largo">' + W.cada(t.ch) + '</td><td class="n largo">' + (x.v ? W.n(x.v) : '') + '</td></tr>';
      }).join('') + '</tbody></table>' : '<p>Os arquivos do jogo não mostram itens neste bicho.</p>') +
      '<div class="selos">' + W.selo('jogo') + W.selo('tela') + '</div>' +
      '<div class="vizinhos"><span>' + (ant ? W.liga.bicho(ant.id, 'Nível ' + ant.nv) : '') + '</span><span>' + (pro ? W.liga.bicho(pro.id, 'Nível ' + pro.nv) : '') + '</span></div>';
  }
  $('#ficha').addEventListener('click', function (e) {
    var b = e.target.closest('[data-mais]'); if (!b || !aberto) return;
    var n = anota(aberto, abates(aberto) + +b.dataset.mais); $('#ficha [data-ab]').value = n ? W.n(n) : ''; $('#progresso').innerHTML = progresso(W.bichos[aberto]);
  });
  $('#ficha').addEventListener('input', function (e) { if (!e.target.closest('[data-ab]')) return; anota(aberto, digitado(e.target.value)); $('#progresso').innerHTML = progresso(W.bichos[aberto]); });

  $('#principal').addEventListener('change', function (e) { var i = e.target.closest('[data-ab]'); if (i) { var n = digitado(i.value); i.value = n ? W.n(n) : ''; } });
  $('#principal').addEventListener('focusin', function (e) { var i = e.target.closest('[data-ab]'); if (i) i.select(); });

  faixas(); monta(); resumo();
  W.rota({ lista: $('#lista'), ficha: $('#ficha'), abre: ficha, nome: function (id) { return W.bichos[id].n; }, depois: function (id) { aberto = id; }, naLista: function () { if (aberto) { aberto = null; if (soPerto || soMeus) filtra(); else atualiza(); resumo(); } } });
  W.aoMudarJogador(function () { var era = faixa; faixas(); if (aberto) $('#ficha').innerHTML = ficha(aberto); if (era === 'eu') filtra(); else atualiza(); });
})();
