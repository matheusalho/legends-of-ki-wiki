/* Itens: a busca "Onde cai?", a lista com filtros, as poções da barra, o que vender e a ficha de cada item (itens.html#id) */
(function () {
  'use strict';
  var W = window.W, D = W.d, $ = W.$, esc = W.esc;

  /* ---------- o que se sabe de cada item ---------- */
  var ORDEM_CAT = ['Itens do Codex', 'Materiais', 'Fragmentos', 'Armas', 'Capacetes', 'Armaduras', 'Pernas', 'Botas', 'Escudos', 'Amuletos', 'Anéis', 'Poções', 'Comida', 'Munição', 'Cápsulas e treino', 'Moedas'];
  var CATS = ORDEM_CAT.concat(D.itens.map(function (x) { return x.c; })).filter(function (c, i, l) { return l.indexOf(c) === i && D.itens.some(function (x) { return x.c === c; }); });
  var PARTE = { head: 'Capacete', body: 'Armadura', legs: 'Pernas', feet: 'Botas', weapon: 'Arma', necklace: 'Amuleto', ring: 'Anel', shield: 'Escudo' };
  var ORDEM_PARTE = ['weapon', 'head', 'body', 'legs', 'feet', 'necklace', 'ring', 'shield'];
  var TIER = {}, VESTE = {}, GUARDA = {}, IMB = {}, CODEX = {};
  D.tiers.forEach(function (t) { TIER[t.T] = t; });
  Object.keys(D.guerreiros).forEach(function (g) { var l = D.guerreiros[g].linha; (VESTE[l] = VESTE[l] || []).push(g); });
  D.reborn.passos.forEach(function (p) { p.itens.forEach(function (t) { (GUARDA[t[0]] = GUARDA[t[0]] || []).push({ n: p.n, nv: p.nv, q: t[1] }); }); });
  D.imbuements.efeitos.forEach(function (e) { e.graus.forEach(function (g, i) { g.mat.forEach(function (m) { (IMB[m[0]] = IMB[m[0]] || []).push({ ef: e.n, grau: D.imbuements.graus[i][0], q: m[1], mat: g.mat }); }); }); });
  D.codex.forEach(function (p) { p.itens.forEach(function (t, i) { CODEX[t[0]] = { T: p.T, q: t[1], pos: i, pag: p }; }); });

  function lista(l) { return l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1]; }
  function texto(x) { return x.d.replace(/\bNao\b/g, 'Não').replace(/\babsorcao\b/g, 'absorção').replace(/\(Medio\)/g, '(Médio)'); }     // três palavras que ainda chegam sem acento
  function nivelDe(x) { var m = /nível (\d+)\+/i.exec(x.d); return x.t && TIER[x.t] ? TIER[x.t].nv : m && (x.sl || x.ch) ? +m[1] : null; }
  function extra(x) { return !!(x.cx && W.codexPag[x.cx].x); }                // item das Caçadas novas: não tem tier
  function tierDe(x) { if (extra(x)) return null; if (x.t || x.cx) return x.t || x.cx; if (!x.ch) return null; var n = nivelDe(x), t = D.tiers.filter(function (k) { return k.nv === n; })[0]; return t ? t.T : null; }
  function tipo(x) { return x.cx ? 'Codex, ' + W.cxNome(x.cx) : x.ch ? (x.ln ? 'Arma de ' + x.ln : 'Acessório') + ' do chefe ' + (W.chefes[x.ch] ? W.chefes[x.ch].n : x.ch) : x.sl ? PARTE[x.sl] + (x.ln ? ' de ' + x.ln : '') : x.c; }
  function cabe(h) { var n = W.nivel(); return !n || h.nv <= n; }
  var SORTE = 1 / 20000;                                                     // abaixo disto é sorte grande: peça de tier alto que cai uma vez em centenas de milhares de abates
  function perto(id) { return W.ondeCai(id).filter(function (o) { return cabe(o.h) && o.media >= SORTE; }); }                  // as caçadas que o nível da pessoa alcança e onde o item cai de verdade
  function melhor(id) { return perto(id)[0] || W.ondeCai(id)[0] || null; }
  function media(m) { return m > .505 ? W.dec(m, 1) + ' por abate' : '1 a cada ' + W.n(1 / m) + ' abates'; }
  function curtoMedia(m) { return m > .505 ? W.dec(m, 1) + ' por abate' : '1 em ' + W.n(1 / m); }

  /* para que serve: [{c: nome curto, h: texto com ligação}] */
  function usos(x) {
    var r = [], cx = CODEX[x.id];
    if (cx) r.push({ c: 'Codex', h: '<a href="codex.html#p' + cx.T + '">Codex, ' + W.cxNome(cx.T) + '</a>: entregar ' + cx.q });
    (GUARDA[x.id] || []).forEach(function (p) { r.push({ c: p.n === 1 ? 'Reborn 1' : W.passo(p.n), h: '<a href="reborn.html#' + p.n + '">' + (p.n === 1 ? 'Primeiro Reborn' : W.passo(p.n)) + '</a>, no nível ' + p.nv + ': ' + W.plural(p.q, 'unidade', 'unidades') }); });
    (IMB[x.id] || []).forEach(function (m) { r.push({ c: 'Imbuement', h: '<a href="imbuements.html">Imbuement ' + esc(m.grau) + ' de ' + esc(m.ef) + '</a>: ' + W.plural(m.q, 'unidade', 'unidades') + ' por ' + D.imbuements.tempo[0][0] + ' horas' }); });
    (x.uso || []).forEach(function (u) {
      var m;
      if (/^(Renascer|Reborn \d|Ultra God \(|Imbuement |Codex · )/.test(u)) return;                                                                   // já veio das listas de Reborn e Imbuements
      if ((m = /^Oficina: (\d+) = 1 (.+)$/.exec(u))) { var es = D.oficina.trocas.filter(function (t) { return t[0] === x.id; })[0]; r.push({ c: 'Oficina', h: '<a href="oficina.html#trocas">Oficina</a>: ' + m[1] + ' viram 1 ' + (es ? '<a href="#' + es[2] + '">' + esc(m[2]) + '</a>' : esc(m[2])) }); }
      else if ((m = /^Imbuement: (?:vale como|no lugar do) (.+)$/.exec(u))) { var or = D.itens.filter(function (k) { return k.n === m[1]; })[0]; r.push({ c: 'Imbuement', h: '<a href="imbuements.html">Imbuement</a>: vale no lugar de ' + (or ? '<a href="#' + or.id + '">' + esc(or.n) + '</a>' : esc(m[1])) }); }
      else if ((m = /^Forja (.+?) das peças do tier (\d+): (\d+) por tentativa/.exec(u))) r.push({ c: 'Forja', h: '<a href="oficina.html">Forja</a> das peças do tier ' + m[2] + ', para tentar ' + lista(m[1].split(', ')) + ': ' + m[3] + ' por tentativa' });
      else if ((m = /(subir para Lendário) no tier (\d+)|roca repetível da página (\d+)/.exec(u))) {
        if (m[2]) r.push({ c: '', h: '<a href="oficina.html">Oficina</a>: subir uma peça do tier ' + m[2] + ' para Lendário' });
        var T = +(m[2] || m[3]);
        r.push({ c: '', h: 'Troca do que sobrar, com a <a href="codex.html#p' + T + '">página ' + T + '</a> completa: vira ' + ['Raro', 'Muito raro'].map(function (k) { var f = fragmento(T, k); return f ? '<a href="#' + f.id + '">' + esc(f.n) + '</a>' : ''; }).filter(Boolean).join(' ou ') });
      } else r.push({ c: u, h: u === 'Oficina' ? 'Usado na <a href="oficina.html">Oficina</a>' : esc(u) });
    });
    if (x.c === 'Fragmentos') r.push({ c: 'Oficina', h: 'Montar e evoluir as peças ' + esc(TIER[x.t].fam) + ', do tier ' + x.t + ', na <a href="oficina.html">Oficina</a>' });
    if (x.c === 'Fragmentos de chefe') r.push({ c: 'Oficina', h: x.ch ? 'Forjar os itens do <a href="chefes.html#' + x.ch + '">' + esc(W.chefes[x.ch].n) + '</a>, na Oficina' : '<a href="oficina.html">Oficina</a>: subir peças para Lendário e fundir em Místico' });
    return r;
  }
  function fragmento(T, r) { return D.itens.filter(function (x) { return x.c === 'Fragmentos' && x.t === T && x.r === r; })[0]; }
  function curtos(x) { var v = []; usos(x).forEach(function (u) { if (u.c && v.indexOf(u.c) < 0) v.push(u.c); }); var rb = v.filter(function (c) { return /^Reborn /.test(c); }); if (rb.length > 1) v = v.filter(function (c) { return rb.indexOf(c) < 0; }).concat('Reborn ' + lista(rb.map(function (c) { return c.slice(7); }))); return v; }

  /* como conseguir, fora a queda nas caçadas */
  function origens(x) {
    var r = [], caiu = W.ondeCai(x.id).length > 0, du = W.dupla(x.id);
    if (du) r.push('Vem 1 por vitória contra o chefe <a href="chefes.html#' + du.b.id + '">' + esc(du.d.n) + '</a>, que faz dupla com ' + esc(du.b.n) + '. São ' + du.b.semana + ' tentativas por semana');
    (x.orig || []).forEach(function (o) {
      var m;
      if ((m = /^Central Z: montar com (\d+) fragmentos? Comu(?:m|ns) (\S+) \(tier (\d+)\)/.exec(o))) { var f = fragmento(+m[3], 'Comum'); r.push('Monte na <a href="oficina.html">Oficina</a> com ' + m[1] + ' × ' + (f ? '<a href="#' + f.id + '">' + esc(f.n) + '</a>' : 'fragmentos Comuns ' + esc(m[2]))); }
      else if (o === 'Loja, aba NPC') r.push('Compre na Loja, aba NPC, por ' + W.n(x.p) + ' de ouro');
      else if (o === 'Blessings') r.push('Compre na janela Blessings, com ouro. O preço aparece lá');
      else if (o === 'Loja') r.push('Compre na Loja, com Dragon Coins');
      else if (x.ch && /^Chefe /.test(o)) { var b = W.chefes[x.ch]; r.push((/pode vir ao vencer/.test(o) ? 'Pode vir direto quando você vence o chefe ' : 'Monte com os fragmentos do chefe ') + '<a href="chefes.html#' + x.ch + '">' + esc(b ? b.n : x.ch) + '</a>' + (/pode vir ao vencer/.test(o) ? '. Também dá para montar com os fragmentos dele' : '')); }
      else if (/^Escudo: /.test(o)) { if (!caiu) r.push(esc(o)); }
      else if ((m = /^Cai de (.+)$/.exec(o))) { var bi = D.bichos.filter(function (k) { return k.n === m[1]; })[0]; r.push('Cai de ' + (bi ? '<a href="bestiario.html#' + bi.id + '">' + esc(bi.n) + '</a>' : esc(m[1]))); }
      else if (o === 'Script / quest') r.push('Vem de quest. Não cai de bicho nem está à venda');
      else if (o === 'Quest ou evento') r.push('Vem de quest ou de evento');
      else if (/^Moeda: /.test(o)) return;
      else r.push(esc(o));
    });
    if (x.c === 'Fragmentos') {
      var ms = D.missoes.filter(function (m) { return (m.rec.frag || []).some(function (f) { return f[0] === x.t && f[1] === x.r; }); });
      if (ms.length) r.push('Prêmio de missão: ' + lista(ms.map(function (m) { var q = m.rec.frag.filter(function (f) { return f[0] === x.t && f[1] === x.r; })[0][2]; return '<a href="missoes.html#' + m.id + '">' + esc(m.n) + '</a> (' + q + ')'; })));
      if (x.r === 'Raro' || x.r === 'Muito raro') r.push('Troca do que sobrar do Codex, com a <a href="codex.html#p' + x.t + '">página ' + x.t + '</a> completa');
    }
    if (x.n === 'HP Potion' || x.n === 'Ki Potion') r.push('De graça: o Yajirobe, na horta da <a href="cidade.html">cidade</a>, dá 20 por dia');
    if (r.length && caiu) r.push('Cai nas caçadas da tabela abaixo');
    return r;
  }

  /* ---------- tabela "onde cai" (serve para a busca e para a ficha) ---------- */
  function ondeHtml(id, max) {
    var tudo = W.ondeCai(id), n = W.nivel(); if (!tudo.length) return '';
    var alcanca = n ? tudo.filter(function (o) { return o.h.nv <= n; }) : tudo, longe = n ? tudo.filter(function (o) { return o.h.nv > n; }) : [], total = tudo.length;
    if (max && total > max) { var q = Math.min(longe.length, Math.max(3, max - alcanca.length)); alcanca = alcanca.slice(0, max - q); longe = longe.slice(0, q); }
    var mostra = alcanca.length + longe.length, varios = tudo.some(function (o) { return o.h.mon.length > 1; });
    function linha(o) {
      var h = o.h, ch = o.quem.reduce(function (s, k) { return s + k.ch; }, 0) / h.mon.length, bs = o.quem.map(function (k) { return k.b; }).filter(function (b, i, l) { return l.indexOf(b) === i; });
      var quem = bs.length === h.mon.length && bs.length > 3 ? 'Todos os ' + bs.length + ' bichos' : lista(bs.map(function (b) { return '<a href="bestiario.html#' + b.id + '">' + esc(b.n) + '</a>'; }));
      return '<tr' + (n && h.nv > n ? ' class="longe"' : '') + '><td class="nome">' + W.liga.cacada(h.id, esc(h.reg), 38) + (varios || bs[0].n !== h.n ? '<span class="mini">' + quem + '</span>' : '') + '</td><td class="n"><b class="ouro">' + h.nv + '</b></td><td class="n largo">' + W.pct(ch) + '</td><td class="n quanto"><span class="largo">' + media(o.media) + '</span><span class="mini">' + curtoMedia(o.media) + '</span></td><td class="largo">' + quem + '</td></tr>';
    }
    var h = '<table class="tabela simples"><thead><tr><th>Caçada</th><th class="n">Nível</th><th class="n largo">Chance por abate</th><th class="n">Em média</th><th class="largo">Quem derruba</th></tr></thead><tbody>';
    if (n && alcanca.length) h += '<tr class="grupo"><td colspan="5">Cabem no seu nível, ' + n + '</td></tr>';
    h += alcanca.map(linha).join('');
    if (longe.length) h += '<tr class="grupo fora-nv"><td colspan="5">Acima do seu nível' + '</td></tr>' + longe.map(linha).join('');
    h += '</tbody></table>';
    if (total > mostra) h += '<div class="mais"><button type="button" class="btn" data-outras="' + id + '">' + (total - mostra === 1 ? 'Mostrar a outra caçada' : 'Mostrar as outras ' + W.n(total - mostra) + ' caçadas') + '</button></div>';
    if (!n && total > 1) h += '<p class="convite">Com o seu nível, as caçadas que você alcança aparecem primeiro. <button type="button" class="btn fino" data-nivel>Dizer o meu nível</button></p>';
    return h;
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-outras]');
    if (b) { var c = b.closest('[data-onde]'); c.dataset.max = ''; c.innerHTML = ondeHtml(+b.dataset.outras, 0); return; }
    if (e.target.closest('[data-nivel]')) W.abreNivel();
  });

  /* ---------- "Onde cai?": digitar, escolher, ver ---------- */
  var chaves = D.itens.map(function (x) { return { x: x, k: W.sem(x.n), d: W.sem(texto(x) + ' ' + x.c), cai: W.ondeCai(x.id).length > 0 }; });
  var campo = $('#onde-q'), op = $('#onde-op'), sel = -1, achado = null;
  function sugere(q) {
    var ps = W.sem(q).split(/\s+/).filter(Boolean); if (!ps.length) return [];
    return chaves.map(function (c) {
      var p = c.cai ? 0 : -2;
      for (var i = 0; i < ps.length; i++) { var a = c.k.indexOf(ps[i]); if (a === 0) p += 4; else if (a > 0) p += /[^a-z0-9]/.test(c.k.charAt(a - 1)) ? 3 : 1; else if (c.d.indexOf(ps[i]) >= 0) p += .3; else return null; }
      return [p, c.x];
    }).filter(Boolean).sort(function (a, b) { return b[0] - a[0] || a[1].n.length - b[1].n.length || a[1].n.localeCompare(b[1].n, 'pt-BR'); }).slice(0, 8).map(function (t) { return t[1]; });
  }
  function abreOp() {
    var l = sugere(campo.value); if (!campo.value.trim()) { fechaOp(); return; }
    op.innerHTML = l.length ? l.map(function (x, i) { return '<li role="option" id="op' + i + '" data-id="' + x.id + '" aria-selected="' + (i === 0) + '">' + W.itemImg(x.id, 34) + '<span>' + esc(x.n) + '</span><small>' + esc(tipo(x)) + '</small></li>'; }).join('') : '<li class="nada">Nenhum item com esse nome. Muitos nomes estão em inglês, como no jogo.</li>';
    op.hidden = false; op.scrollTop = 0; campo.setAttribute('aria-expanded', 'true'); sel = l.length ? 0 : -1; marcaOp();
  }
  function marcaOp() { W.$$('[data-id]', op).forEach(function (li, i) { li.setAttribute('aria-selected', i === sel); if (i === sel) li.scrollIntoView({ block: 'nearest' }); }); if (sel >= 0) campo.setAttribute('aria-activedescendant', 'op' + sel); else campo.removeAttribute('aria-activedescendant'); }
  function fechaOp() { op.hidden = true; op.innerHTML = ''; sel = -1; campo.setAttribute('aria-expanded', 'false'); campo.removeAttribute('aria-activedescendant'); }
  function escolhe(id) { achado = id; campo.value = W.itens[id].n; fechaOp(); resultado(); }
  function resultado() {
    var r = $('#onde-r');
    if (!achado) {
      var p = D.reborn.passos[0];
      r.innerHTML = '<div class="sugere"><p>O primeiro Reborn, no nível ' + p.nv + ', pede estes. Toque para ver onde caem:</p><ul class="elos">' + p.itens.map(function (t) { return '<li><button type="button" class="elo" data-acha="' + t[0] + '">' + W.itemImg(t[0], 30) + '<span>' + esc(W.itens[t[0]].n) + '</span></button></li>'; }).join('') + '</ul></div>'; return;
    }
    var x = W.itens[achado], html = ondeHtml(achado, 6), og = html ? [] : origens(x);
    r.innerHTML = '<div class="achou">' + W.liga.item(achado, esc(tipo(x)) + (x.v ? ', NPC paga ' + W.n(x.v) : ''), 48) + '<a class="btn fino" href="#' + achado + '">Ver a ficha do item</a></div>' +
      (html ? '<div data-onde="' + achado + '" data-max="6">' + html + '</div>' : '<p>Este item não cai de bicho.' + (og.length ? '</p><ul class="usos">' + og.map(function (o) { return '<li>' + o + '.</li>'; }).join('') + '</ul>' : ' ' + esc(texto(x)) + '</p>'));
  }
  campo.oninput = function () { if (!campo.value.trim() && achado) { achado = null; resultado(); } abreOp(); };
  campo.onfocus = function () { if (campo.value) campo.select(); };
  campo.onblur = function () { setTimeout(fechaOp, 120); };
  campo.onkeydown = function (e) {
    var n = W.$$('[data-id]', op).length;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (op.hidden) { abreOp(); return; } if (n) { sel = (sel + (e.key === 'ArrowDown' ? 1 : n - 1)) % n; marcaOp(); } }
    else if (e.key === 'Enter' && !op.hidden && sel >= 0) { e.preventDefault(); escolhe(+W.$$('[data-id]', op)[sel].dataset.id); }
    else if (e.key === 'Escape' && !op.hidden) { e.stopPropagation(); fechaOp(); }
  };
  op.addEventListener('pointerdown', function (e) { e.preventDefault(); });
  op.addEventListener('click', function (e) { var li = e.target.closest('[data-id]'); if (li) escolhe(+li.dataset.id); });
  $('#onde-r').addEventListener('click', function (e) { var b = e.target.closest('[data-acha]'); if (b) escolhe(+b.dataset.acha); });

  /* ---------- todos os itens ---------- */
  var f = { q: '', cat: '', tier: '', linha: '', meuNivel: false, meu: false }, ordem = { k: 'nome', desc: false }, tab = null;
  var ORDENS = [['nome', 'Por nome'], ['tier', 'Por tier'], ['p', 'Por preço na loja'], ['v', 'Por quanto o NPC paga'], ['ar', 'Por armadura'], ['at', 'Por ataque']];
  function figuraCat(c) { var l = D.itens.filter(function (x) { return x.c === c; }), g = l.filter(function (x) { return x.t === D.tiers.length; }); return (g[0] || l[0]).id; }
  $('#cats').innerHTML = '<button type="button" class="chip" data-c="" aria-pressed="true">Todos</button>' + CATS.map(function (c) { return '<button type="button" class="chip" data-c="' + esc(c) + '" aria-pressed="false">' + W.itemImg(figuraCat(c), 26) + '<span>' + esc(c) + '</span></button>'; }).join('');
  $('#cat').innerHTML = '<option value="">Categoria: todas</option>' + CATS.map(function (c) { return '<option>' + esc(c) + '</option>'; }).join('');
  $('#tier').innerHTML = '<option value="">Tier: todos</option>' + D.tiers.map(function (t) { return '<option value="' + t.T + '">Tier ' + t.T + ', ' + esc(t.fam) + ' (nível ' + t.nv + ')</option>'; }).join('');
  $('#linha').innerHTML = '<option value="">Linha: todas</option>' + Object.keys(VESTE).map(function (l) { return '<option value="' + esc(l) + '">' + esc(l) + ' (' + lista(VESTE[l]) + ')</option>'; }).join('');
  $('#ordem').innerHTML = ORDENS.map(function (o) { return '<option value="' + o[0] + '">' + o[1] + '</option>'; }).join('');

  function veste(x, g) {                                                     // o que o guerreiro da pessoa pode usar
    var l = D.guerreiros[g].linha;
    if (x.ln) return x.ln === l;
    if (x.c === 'Munição') return l === 'Atirador';
    if (x.c === 'Escudos') return l !== 'Atirador';
    return x.c === 'Amuletos' || x.c === 'Anéis' || new RegExp('^Arma de treino do ' + g + '\\b').test(x.d);
  }
  function passa(x) {
    if (f.cat && x.c !== f.cat) return false;
    if (f.tier && tierDe(x) !== +f.tier) return false;
    if (f.linha && x.ln !== f.linha) return false;
    if (f.meu && W.guerreiro() && !veste(x, W.guerreiro())) return false;
    if (f.meuNivel && W.nivel() && !perto(x.id).length) return false;
    if (!f.q) return true;
    var t = busca[x.id]; return f.q.every(function (p) { return t.indexOf(p) >= 0; });
  }
  var busca = {}; D.itens.forEach(function (x) { busca[x.id] = W.sem([x.n, x.c, texto(x), curtos(x).join(' '), x.ln || '', x.ch && W.chefes[x.ch] ? W.chefes[x.ch].n : ''].join(' ')); });
  function valor(k) { return function (x) { return k === 'ar' ? x.ar || x.de || null : k === 'tier' ? tierDe(x) : x[k] || null; }; }
  function resumo(x) {                                                       // no celular a linha inteira cabe embaixo do nome
    var r = [], m = melhor(x.id), t = tierDe(x);
    if (t && !x.cx) r.push('tier ' + t); if (x.at) r.push('ataque ' + x.at); if (x.ar) r.push('armadura ' + x.ar); else if (x.de && !x.at) r.push('defesa ' + x.de);
    if (x.v) r.push('NPC paga ' + W.n(x.v)); if (x.p) r.push('custa ' + W.n(x.p));
    if (!r.length) { var c = curtos(x); if (c.length) r.push('serve para ' + c.join(', ')); }
    var s = r.join(', '); s = s.charAt(0).toUpperCase() + s.slice(1);
    return (s ? s + '.' : '') + (m ? (s ? '<br>' : '') + 'Cai em ' + esc(m.h.n) + ', nível ' + m.h.nv : '');
  }
  var COL = {
    nome: { t: 'Item', o: function (x) { return x.n; }, f: function (x) { return W.liga.item(x.id, esc(tipo(x)), 38) + '<span class="mini">' + resumo(x) + '</span>'; } },
    tier: { t: 'Tier', c: 'c', largo: 1, o: valor('tier'), f: function (x) { return x.cx && !extra(x) ? '<span class="bola" title="Página ' + x.cx + ' do Codex">' + x.cx + '</span>' : tierDe(x) || ''; } },
    serve: { t: 'Serve para', largo: 1, f: function (x) { return '<span class="serve">' + esc(curtos(x).join(', ')) + '</span>'; } },
    at: { t: 'Ataque', n: 1, largo: 1, desc: 1, o: valor('at'), f: function (x) { return x.at || ''; } },
    ar: { t: 'Armadura', n: 1, largo: 1, desc: 1, dica: 'Nas armas e nos escudos, é a defesa', o: valor('ar'), f: function (x) { return x.ar || x.de || ''; } },
    p: { t: 'Preço na loja', n: 1, largo: 1, desc: 1, o: valor('p'), f: function (x) { return x.p ? W.n(x.p) : ''; } },
    v: { t: 'NPC paga', n: 1, largo: 1, desc: 1, o: valor('v'), f: function (x) { return x.v ? '<b class="ouro">' + W.n(x.v) + '</b>' : ''; } },
    onde: { t: 'Onde cai mais', largo: 1, f: function (x) { var m = melhor(x.id); return m ? '<a class="elo pq" href="cacadas.html#' + m.h.id + '"><span>' + esc(m.h.n) + '<small>Nível ' + m.h.nv + ', ' + curtoMedia(m.media) + '</small></span></a>' : ''; } }
  };
  function monta() {
    var linhas = D.itens.filter(passa), tem = function (k) { return linhas.some(function (x) { return valor(k)(x); }); }, equip = !!f.cat || !!f.linha || (f.meu && !!W.guerreiro());
    var cs = ['nome'];
    if (tem('tier') || ordem.k === 'tier') cs.push('tier');
    if (linhas.some(function (x) { return curtos(x).length; })) cs.push('serve');
    ['at', 'ar'].forEach(function (k) { if (ordem.k === k || (equip && tem(k))) cs.push(k); });
    ['p', 'v'].forEach(function (k) { if (ordem.k === k || tem(k)) cs.push(k); });
    if (linhas.some(function (x) { return W.ondeCai(x.id).length; })) cs.push('onde');
    var div = document.createElement('div'); $('#tabela').replaceChildren(div);
    tab = W.tabela(div, {
      linhas: linhas, colunas: cs.map(function (k) { return k === 'ar' && !linhas.some(function (x) { return x.ar; }) ? Object.assign({}, COL.ar, { t: 'Defesa', dica: '' }) : COL[k]; }), ordem: cs.indexOf(ordem.k), desc: ordem.desc, por: 40,
      conta: function (n) { $('#conta').textContent = W.plural(n, 'item', 'itens') + (n < D.itens.length ? ' de ' + W.n(D.itens.length) : ''); },
      vazio: 'Nenhum item com esses filtros.<br><button type="button" class="btn" data-limpa>Limpar os filtros</button>',
      antes: function (x, ant) { return ordem.k !== 'nome' && ant && valor(ordem.k)(ant) && !valor(ordem.k)(x) ? { tier: 'Daqui para baixo, itens sem tier', p: 'Daqui para baixo, o que a loja não vende', v: 'Daqui para baixo, o que o NPC não compra', ar: 'Daqui para baixo, itens sem armadura', at: 'Daqui para baixo, itens sem ataque' }[ordem.k] : ''; }
    });
    div.addEventListener('click', function (e) {                             // clicou no título da coluna: a lista de ordem acompanha
      if (!e.target.closest('[data-o]')) return;
      var th = $('th[aria-sort]', div), i = W.$$('th', div).indexOf(th); if (i < 0) return;
      ordem = { k: cs[i], desc: th.getAttribute('aria-sort') === 'descending' }; $('#ordem').value = ordem.k; tab.redesenha(); var b = $('[data-o="' + i + '"]', div); if (b) b.focus();
    });
  }
  function marcas() {
    var n = W.nivel(), g = W.guerreiro(); if (!n) f.meuNivel = false; if (!g) f.meu = false;
    $('#marcas').innerHTML = (n ? '<label class="marcar"><input type="checkbox" data-m="meuNivel"' + (f.meuNivel ? ' checked' : '') + '> Só o que cai até o meu nível (' + n + ')</label>' : '') +
      (g ? '<label class="marcar"><input type="checkbox" data-m="meu"' + (f.meu ? ' checked' : '') + '> Só o que o ' + g + ' usa</label>' : '') +
      (!n || !g ? '<span class="convite" style="margin:0"><button type="button" class="btn fino" data-nivel>' + (n ? 'Dizer o meu guerreiro' : g ? 'Dizer o meu nível' : 'Dizer meu nível e guerreiro') + '</button> para filtrar o que vale para você</span>' : '');
  }
  function categoria(c) { f.cat = c; $('#cat').value = c; W.$$('#cats .chip').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.c === c); }); }
  $('#cats').onclick = function (e) { var b = e.target.closest('[data-c]'); if (b) { categoria(b.dataset.c); monta(); } };
  $('#cat').onchange = function () { categoria(this.value); monta(); };
  $('#tier').onchange = function () { f.tier = this.value; monta(); };
  $('#linha').onchange = function () { f.linha = this.value; monta(); };
  $('#ordem').onchange = function () { ordem = { k: this.value, desc: !!COL[this.value].desc }; monta(); };
  $('#q').oninput = function () { var p = W.sem(this.value).split(/\s+/).filter(Boolean); f.q = p.length ? p : ''; monta(); };
  $('#marcas').onchange = function (e) { var m = e.target.dataset.m; if (m) { f[m] = e.target.checked; monta(); } };
  $('#tabela').addEventListener('click', function (e) { if (!e.target.closest('[data-limpa]')) return; f = { q: '', cat: '', tier: '', linha: '', meuNivel: false, meu: false }; $('#q').value = $('#tier').value = $('#linha').value = ''; categoria(''); marcas(); monta(); $('#q').focus(); });

  /* ---------- poções da barra ---------- */
  function pocoes() {
    var n = W.nivel(), fam = [], melhorDe = {}, gratis = function (p) { return p.livre && n && n < p.livre; }, ate = function (p) { return p.livre ? '<small class="suave"><br>grátis até o nível ' + (p.livre - 1) + '</small>' : ''; };
    D.pocoes.forEach(function (p) { if (fam.indexOf(p.o) < 0) fam.push(p.o); p.por = p.cura / p.preco; if (n && p.nv <= n && (!melhorDe[p.o] || p.cura > melhorDe[p.o].cura)) melhorDe[p.o] = p; });
    $('#tab-pocoes').innerHTML = '<table class="tabela simples pocoes"><thead><tr><th>Poção</th><th class="n">Nível</th><th class="n largo">Cura</th><th class="n">Ouro por uso</th><th class="n largo">Cura por 1 de ouro</th><th class="n largo">Recarga</th></tr></thead><tbody>' + fam.map(function (o) {
      return '<tr class="fam"><td colspan="6">Para ' + (o === 'vida' ? 'a vida' : o === 'ki' ? 'o ki' : 'vida e ki juntos') + '</td></tr>' + D.pocoes.filter(function (p) { return p.o === o; }).map(function (p) {
        var cura = W.n(p.cura) + ' de ' + (o === 'vida e ki' ? 'cada' : o);
        return '<tr class="' + (melhorDe[o] === p ? 'sua' : n && p.nv > n ? 'longe' : '') + '"><td class="nome">' + W.img('itens/' + p.cid + '.png', 34) + '<b>' + esc(p.n) + '</b>' + (melhorDe[o] === p ? '<span class="tag">a mais forte para você</span>' : '') + '<span class="mini">Cura ' + cura + '. ' + (gratis(p) ? 'De graça' : W.dec(p.por, 1) + ' por 1 de ouro') + ', recarga de ' + W.dec(p.rec, 1) + ' s</span></td><td class="n"><b class="ouro">' + p.nv + '</b></td><td class="n largo">' + cura + '</td><td class="n">' + (gratis(p) ? 'de graça' : W.n(p.preco)) + ate(p) + '</td><td class="n largo">' + (gratis(p) ? '–' : W.dec(p.por, 1)) + '</td><td class="n largo">' + W.dec(p.rec, 1) + ' s</td></tr>';
      }).join('');
    }).join('') + '</tbody></table>';
    var rende = function (o) { return D.pocoes.filter(function (p) { return p.o === o; }).sort(function (a, b) { return b.por - a.por; })[0]; }, v = rende('vida'), k = rende('ki');
    $('#dica-pocoes').innerHTML = '<ul>' + (D.pocoes.some(function (p) { return p.livre; }) ? '<li>' + D.pocoes.filter(function (p) { return p.livre; }).map(function (p) { return '<b>' + esc(p.n) + '</b>'; }).join(' e ') + ' são de graça até o nível ' + (D.pocoes.filter(function (p) { return p.livre; })[0].livre - 1) + '.</li>' : '') + '<li>Entre as pagas, a mais barata por ponto de vida é a <b>' + esc(v.n) + '</b>. Para o ki, é a <b>' + esc(k.n) + '</b>. As mais fortes custam mais por ponto, mas curam muito mais em cada uso.</li>' +
      '<li>Se a poção da barra pede um nível que você ainda não tem, o jogo usa no lugar dela a mais forte que o seu nível permite.</li>' +
      '<li>A recarga das poções é separada da recarga das magias. Curar com poção deixa as <a href="magias.html">magias</a> livres para atacar.</li></ul>';
  }

  /* ---------- o que vender ---------- */
  function vender() {
    var n = W.nivel(), ate = n ? ' até o nível ' + n : '';
    var its = D.itens.filter(function (x) { return x.v && perto(x.id).length; }).sort(function (a, b) { return b.v - a.v || melhor(b.id).media - melhor(a.id).media; }).slice(0, 10);
    var hs = D.cacadas.filter(cabe).sort(function (a, b) { return b.moeda + b.venda - a.moeda - a.venda; }).slice(0, 10);
    $('#tab-vender').innerHTML = '<div class="colunas vende"><div><h3>O NPC paga mais por estes' + ate + '</h3>' + (its.length ? '<table class="tabela simples"><thead><tr><th>Item</th><th class="n">NPC paga</th></tr></thead><tbody>' + its.map(function (x) { var m = melhor(x.id); return '<tr><td class="nome">' + W.liga.item(x.id, 'Cai em ' + esc(m.h.n) + ', nível ' + m.h.nv + ', ' + curtoMedia(m.media)) + '</td><td class="n"><b class="ouro">' + W.n(x.v) + '</b></td></tr>'; }).join('') + '</tbody></table>' : '<p class="nota">Até este nível, nada do que cai tem preço no NPC.</p>') + '</div>' +
      '<div><h3>Caçadas com mais ouro' + ate + '</h3><table class="tabela simples"><thead><tr><th>Caçada</th><th class="n">Ouro por abate</th></tr></thead><tbody>' + hs.map(function (h) { return '<tr><td class="nome">' + W.liga.cacada(h.id, 'Nível ' + h.nv + (h.venda ? ', ' + W.n(h.venda) + ' vêm dos itens' : ''), 34) + '</td><td class="n"><b class="ouro">' + W.n(h.moeda + h.venda) + '</b></td></tr>'; }).join('') + '</tbody></table></div></div>' +
      '<p class="nota">O ouro por abate é uma média: as moedas que caem mais o preço dos itens no NPC, sem nenhum bônus. A peça de equipamento conta como Comum. Peças de tier alto também caem em caçadas fracas, mas só uma vez em centenas de milhares de abates: elas ficaram fora da lista.</p>';
    var g = D.itens.filter(function (x) { return x.v && GUARDA[x.id]; });
    $('#nao-venda').innerHTML = g.length ? '<p class="dica">Antes de vender ' + lista(g.map(function (x) { return '<a href="#' + x.id + '">' + esc(x.n) + '</a>'; })) + ', separe o que o Reborn pede: ' + g.map(function (x) { return W.n(GUARDA[x.id].reduce(function (s, p) { return s + p.q; }, 0)) + ' no total (' + lista(GUARDA[x.id].map(function (p) { return p.q + ' no Reborn ' + p.n; })) + ')'; }).join('; ') + '.</p>' : '';
  }

  /* ---------- ficha ---------- */
  function familia(x) { return D.itens.filter(function (y) { return y.t && y.sl === x.sl && y.ln === x.ln && (x.sl !== 'shield' || y.n.split(' ').pop() === x.n.split(' ').pop()); }).sort(function (a, b) { return a.t - b.t; }); }
  function efeito(x) { return x.at ? 'Ataque ' + x.at + ', defesa ' + (x.de || 0) : x.ar ? 'Armadura ' + x.ar : x.sl === 'shield' ? 'Defesa ' + x.de + (/Absorve \d+%/.test(x.d) ? ', absorve ' + /Absorve (\d+%)/.exec(x.d)[1] + ' do dano' : '') : (texto(x).split('. ')[1] || ''); }
  function elos(ids, sub, este) { return '<ul class="elos larga">' + ids.map(function (id) { var l = W.liga.item(id, sub(W.itens[id])); return '<li>' + (id === este ? l.replace('class="elo"', 'class="elo este" aria-current="true"') : l) + '</li>'; }).join('') + '</ul>'; }
  function fatos(x) {
    var c = W.ondeCai(x.id), m = melhor(x.id), nv = nivelDe(x), l = [];
    if (x.cx) l.push(extra(x) ? ['Parte do Codex', 'Caçadas novas'] : ['Página do Codex', x.cx], ['O Codex pede', CODEX[x.id].q]);
    if (nv) l.push(x.c === 'Fragmentos' ? ['Peças do nível', nv] : ['Nível para usar', nv]);
    if (x.at) l.push(['Ataque', x.at]); if (x.ar) l.push(['Armadura', x.ar]); if (x.de) l.push(['Defesa', x.de]);
    if (x.p) l.push(['Preço na loja', W.n(x.p) + ' <small>de ouro</small>']);
    if (x.c !== 'Moedas') l.push(['NPC paga', x.v ? W.n(x.v) + ' <small>de ouro' + (x.t && x.sl ? ', só a Comum' : '') + '</small>' : 'Não compra']);
    if (c.length) l.push(['Cai em', W.plural(c.length, 'caçada', 'caçadas')], [W.nivel() && cabe(m.h) ? 'Chance no seu nível' : 'Melhor chance', curtoMedia(m.media)]);
    return '<dl class="fatos">' + l.map(function (k) { return '<div><dt>' + k[0] + '</dt><dd>' + k[1] + '</dd></div>'; }).join('') + '</dl>';
  }
  function juntarTexto(x) {
    var c = CODEX[x.id], tem = W.ler('codex', {})[x.id] || 0, falta = c.q - tem, m = melhor(x.id), rb = (GUARDA[x.id] || []).reduce(function (s, p) { return s + p.q; }, 0);
    var r = falta <= 0 ? 'Entregue. Este item já conta no <a href="codex.html#p' + c.T + '">Codex, ' + W.cxNome(c.T) + '</a>.' : (falta === 1 ? 'Falta 1' : 'Faltam ' + falta) + (m ? ': cerca de ' + W.n(falta / m.media) + ' abates em <a href="cacadas.html#' + m.h.id + '">' + esc(m.h.n) + '</a>, nível ' + m.h.nv + '.' : '.');
    if (rb) r += ' O ' + lista(GUARDA[x.id].map(function (p) { return '<a href="reborn.html#' + p.n + '">Reborn ' + p.n + '</a>'; })) + ' também pede ' + rb + (falta > 0 ? ', então junte ' + (c.q + rb) + ' no total.' : ', e o Codex fica com os que você entregou.');
    return r;
  }
  function juntar(x) {
    var c = CODEX[x.id], tem = Math.min(c.q, W.ler('codex', {})[x.id] || 0);
    return '<section class="painel juntar"><h2>Juntar ' + c.q + ' para o Codex</h2><div class="linha"><label class="campo num">Já tenho <input id="j-n" type="number" inputmode="numeric" min="0" max="' + c.q + '" value="' + tem + '"> de ' + c.q + '</label><div class="barra" aria-hidden="true"><i style="width:' + tem / c.q * 100 + '%"></i></div><label class="marcar"><input type="checkbox" id="j-ok"' + (tem >= c.q ? ' checked' : '') + '> Já entreguei os ' + c.q + '</label></div><p id="j-t">' + juntarTexto(x) + '</p></section>';
  }
  function ficha(id) {
    var x = W.itens[id]; if (!x) return null;
    id = x.id;
    var us = usos(x), og = origens(x), cs = W.ondeCai(id), blocos = [], h = '', T = tierDe(x), antes = null, prox = null;
    h += W.volta('Todos os itens') + '<div class="palco item"><div class="quem"><h1>' + esc(x.n) + '</h1><p><span class="etiqueta">' + esc(tipo(x)) + (x.t ? ', tier ' + x.t : '') + '</span></p><p>' + esc(texto(x)) + '</p></div><div class="vitrine">' + W.itemImg(id, 120) + '</div></div>' + fatos(x);
    if (x.ln) blocos.push('<h2>Quem usa</h2><ul class="quem-usa">' + VESTE[x.ln].map(function (g) { return '<li><a href="guerreiros.html#' + W.slug(g) + '" style="--cor:' + D.guerreiros[g].cor + '"><img src="img/arte/retrato_' + W.slug(g) + '.png" alt=""><span>' + g + '</span></a></li>'; }).join('') + '</ul>');
    if (x.n === 'HP Potion' || x.n === 'Ki Potion') us.push({ h: 'Curar durante a caçada. Compare com as <a href="#pocoes">outras poções da barra</a>' });
    if (us.length) blocos.push('<h2>Para que serve</h2><ul class="usos">' + us.map(function (u) { return '<li>' + u.h + '</li>'; }).join('') + '</ul>');
    if (og.length) blocos.push('<h2>Como conseguir</h2><ul class="usos">' + og.map(function (o) { return '<li>' + o + '</li>'; }).join('') + '</ul>');
    if (x.cx) h += juntar(x);
    if (blocos.length) h += blocos.length > 1 ? '<div class="colunas">' + blocos.map(function (b) { return '<section>' + b + '</section>'; }).join('') + '</div>' : blocos[0];
    if (cs.length) h += '<h2>Onde cai</h2><div data-onde="' + id + '" data-max="10">' + ondeHtml(id, 10) + '</div>' + (cs.some(function (o) { return o.h.mon.length > 1; }) ? '<p class="nota">Onde há mais de um tipo de bicho, a conta divide os abates por igual entre eles. Na caçada de verdade, um pode aparecer mais que o outro.</p>' : '');

    if (x.cx) {
      var pg = CODEX[id].pag, tem = W.ler('codex', {});
      h += '<h2>' + (extra(x) ? 'Os outros itens das Caçadas novas' : 'Outros itens da página ' + x.cx + ' do Codex') + '</h2>' + elos(pg.itens.map(function (t) { return t[0]; }).filter(function (i) { return i !== id; }), function (y) { var m = melhor(y.id); return tem[y.id] >= CODEX[y.id].q ? 'Entregue' : m ? esc(m.h.n) + ', nível ' + m.h.nv : ''; }) + '<p><a href="codex.html#p' + x.cx + '">Ver a ' + (extra(x) ? 'parte Caçadas novas' : 'página ' + x.cx + ' inteira') + ' no Codex</a></p>';
      var todos = [].concat.apply([], D.codex.map(function (p) { return p.itens.map(function (t) { return t[0]; }); })), i = todos.indexOf(id); antes = todos[i - 1]; prox = todos[i + 1];
    } else if (x.t && x.sl) {
      var eq = /^Equipe (.+?) \(/.exec(x.d), ord = function (a, b) { return ORDEM_PARTE.indexOf(a.sl) - ORDEM_PARTE.indexOf(b.sl) || a.id - b.id; }, mesmo = D.itens.filter(function (y) { return y.t === x.t && y.sl; }).sort(ord), ids = function (l) { return l.map(function (y) { return y.id; }); };
      if (x.ln) {
        var conj = mesmo.filter(function (y) { return y.ln === x.ln; });
        h += '<h2>Conjunto ' + esc(eq ? eq[1] : TIER[x.t].fam) + '</h2>' + elos(ids(conj), function (y) { return PARTE[y.sl] + (y.ar || y.at ? ', ' + efeito(y).replace(/^\S/, function (c) { return c.toLowerCase(); }) : ''); }, id) + '<p class="nota">Vestir 2, 3 ou 5 peças da mesma equipe dá bônus de conjunto. As quatro peças de armadura somam ' + W.n(conj.reduce(function (s, y) { return s + (y.ar || 0); }, 0)) + ' de armadura.</p><h3>Do mesmo tier, para qualquer linha</h3>' + elos(ids(mesmo.filter(function (y) { return !y.ln && (y.sl !== 'shield' || x.ln !== 'Atirador'); })), efeito, id);
      } else h += '<h2>Acessórios ' + esc(TIER[x.t].fam) + '</h2>' + elos(ids(mesmo.filter(function (y) { return !y.ln; })), efeito, id);
      var fm = familia(x), k = fm.indexOf(x); antes = fm[k - 1] && fm[k - 1].id; prox = fm[k + 1] && fm[k + 1].id;
      h += '<h2>' + PARTE[x.sl] + ' em cada tier</h2><table class="tabela simples"><thead><tr><th>Peça</th><th class="n">Nível</th><th class="' + (x.at || x.ar || x.sl === 'shield' ? 'n' : '') + '">' + (x.at ? 'Ataque' : x.ar ? 'Armadura' : x.sl === 'shield' ? 'Defesa' : 'Efeito') + '</th><th class="n largo">Preço na loja</th><th class="n largo">NPC paga</th></tr></thead><tbody>' + fm.map(function (y) { var num = y.at || y.ar || (y.sl === 'shield' && y.de); return '<tr' + (y === x ? ' class="este"' : '') + '><td class="nome">' + W.liga.item(y.id, 'Tier ' + y.t) + '</td><td class="n"><b class="ouro">' + nivelDe(y) + '</b></td><td class="' + (num ? 'n' : '') + '">' + (num ? W.n(num) : esc(efeito(y))) + '</td><td class="n largo">' + (y.p ? W.n(y.p) : '–') + '</td><td class="n largo">' + (y.v ? W.n(y.v) : '–') + '</td></tr>'; }).join('') + '</tbody></table>';
    } else if (x.ch) {
      var b = W.chefes[x.ch];
      h += '<h2>Tudo do chefe ' + esc(b ? b.n : x.ch) + '</h2>' + elos(D.itens.filter(function (y) { return y.ch === x.ch; }).map(function (y) { return y.id; }), function (y) { return y.ln ? 'Arma de ' + y.ln + ', ataque ' + y.at : esc((texto(y).split('. ')[1] || '')); }, id) + (b ? '<p style="margin-top:14px">' + W.liga.chefe(x.ch, 'Entra no nível ' + b.entra) + '</p>' : '');
    } else if (x.c === 'Fragmentos') {
      var custo = D.oficina.custo.filter(function (c) { return c[0] === x.r; })[0], irm = D.itens.filter(function (y) { return y.c === 'Fragmentos' && y.r === x.r; }).sort(function (a, b) { return a.t - b.t; }), j = irm.indexOf(x);
      if (custo) h += '<h2>Quantos cada peça pede</h2><p class="texto suave">Para ' + (x.r === 'Comum' ? 'montar a peça Comum' : 'subir a peça para ' + esc(x.r)) + ':</p><dl class="fatos">' + ORDEM_PARTE.map(function (s) { return '<div><dt>' + PARTE[s] + '</dt><dd>' + Math.round(custo[1] * D.oficina.peso[s]) + '</dd></div>'; }).join('') + '</dl>';
      h += '<h2>Fragmentos ' + esc(TIER[x.t].fam) + '</h2>' + elos(D.oficina.custo.map(function (c) { return fragmento(x.t, c[0]); }).filter(Boolean).map(function (y) { return y.id; }), function (y) { var m = melhor(y.id); return m ? curtoMedia(m.media) + ' na melhor caçada' : ''; }, id);
      antes = irm[j - 1] && irm[j - 1].id; prox = irm[j + 1] && irm[j + 1].id;
    } else if (IMB[id]) {
      var im = IMB[id][0];
      h += '<h2>Materiais do Imbuement ' + esc(im.grau) + ' de ' + esc(im.ef) + '</h2>' + elos(im.mat.map(function (m) { return m[0]; }), function (y) { var q = im.mat.filter(function (m) { return m[0] === y.id; })[0][1]; return q + ' por ' + D.imbuements.tempo[0][0] + ' horas'; }, id);
    } else if (GUARDA[id]) {
      var p = D.reborn.passos.filter(function (k) { return k.n === GUARDA[id][0].n; })[0];
      h += '<h2>Tudo o que o ' + (p.n === 1 ? 'primeiro Reborn' : W.passo(p.n)) + ' pede</h2>' + elos(p.itens.map(function (t) { return t[0]; }), function (y) { return W.plural(p.itens.filter(function (t) { return t[0] === y.id; })[0][1], 'unidade', 'unidades'); }, id);
    } else {
      var ou = D.itens.filter(function (y) { return y.c === x.c && y !== x && !y.sl && !y.ch && !IMB[y.id] && !GUARDA[y.id]; }), pr = function (y) { return y.n.split(' '); };
      var par = ou.filter(function (y) { return pr(y)[0] === pr(x)[0] || pr(y).pop() === pr(x).pop() || (/^Arma de treino/.test(x.d) && /^Arma de treino/.test(y.d)); });       // parentes: mesma palavra no começo ou no fim do nome
      if (par.length || x.c === 'Materiais') ou = par;
      if (ou.length) h += '<h2>' + (par.length ? 'Parecidos' : 'Outros em ' + esc(x.c)) + '</h2>' + elos(ou.map(function (y) { return y.id; }), function (y) { return y.p ? W.n(y.p) + ' de ouro' : ''; });
    }
    h += '<div class="selos">' + W.selo('jogo') + (og.length || x.cx ? W.selo('tela') : '') + '</div>';
    if (antes || prox) h += '<div class="vizinhos"><span>' + (antes ? W.liga.item(antes, legenda(antes)) : '') + '</span><span>' + (prox ? W.liga.item(prox, legenda(prox)) : '') + '</span></div>';
    return h;
  }
  function legenda(id) { var x = W.itens[id]; return x.cx ? W.maiusc(W.cxNome(x.cx)) : 'Tier ' + x.t; }
  var antesOk = {};                                              // desmarcar "Já entreguei" devolve o número que estava anotado
  function contaCodex(v) {
    var x = W.itens[W.hash()]; if (!x || !CODEX[x.id]) return;
    var q = CODEX[x.id].q, c = W.ler('codex', {}); v = Math.max(0, Math.min(q, Math.round(v) || 0));
    if (v) c[x.id] = v; else delete c[x.id];
    if (!W.guardar('codex', c)) W.aviso('Este navegador não deixa guardar.');
    $('.juntar .barra i').style.width = v / q * 100 + '%'; $('#j-t').innerHTML = juntarTexto(x); $('#j-ok').checked = v >= q; if (document.activeElement !== $('#j-n')) $('#j-n').value = v;
  }
  $('#ficha').addEventListener('input', function (e) { if (e.target.id === 'j-n') contaCodex(+e.target.value); });
  $('#ficha').addEventListener('change', function (e) { if (e.target.id === 'j-ok') { var k = W.hash(); if (e.target.checked) { antesOk[k] = +$('#j-n').value || 0; contaCodex(1e9); } else contaCodex(antesOk[k] || 0); } if (e.target.id === 'j-n') e.target.value = Math.max(0, Math.min(+e.target.max, Math.round(+e.target.value) || 0)); });

  /* ---------- liga tudo ---------- */
  $('#taxa').textContent = D.regras.leilao_taxa + '%';
  W.$$('[data-selo]').forEach(function (s) { s.outerHTML = W.selo(s.dataset.selo); });
  /* as faixas de tempo (Bands): anéis que valem 1 hora no dedo. O efeito sai do texto do item */
  (function () {
    var l = D.itens.map(function (x) { var m = /^Faixa de tempo: (.+?)\. Dura (.+?) vestida/.exec(x.d); return m && { x: x, ef: W.maiusc(m[1]), t: m[2] }; }).filter(Boolean).sort(function (a, b) { return (b.x.p || 0) - (a.x.p || 0) || a.x.n.localeCompare(b.x.n); });
    $('#faixas-cx').hidden = !l.length; if (!l.length) return;
    $('#faixas-t').innerHTML = '<p>São anéis que valem por <b>' + esc(l[0].t) + '</b>, só enquanto estão no dedo. O Mestre Karin vende: abra a Loja, aba NPC. Só cabe um anel por vez, então a faixa entra no lugar do que você usa.</p>';
    $('#faixas-l').innerHTML = '<table class="tabela simples"><thead><tr><th>Faixa</th><th>O que faz</th><th class="n">Ouro</th></tr></thead><tbody>' + l.map(function (o) { return '<tr><td class="nome">' + W.liga.item(o.x.id) + '</td><td>' + esc(o.ef) + '</td><td class="n"><b class="ouro">' + (o.x.p ? W.n(o.x.p) : '–') + '</b></td></tr>'; }).join('') + '</tbody></table>';
    $('#faixas-s').innerHTML = W.selo('jogo');
  })();

  function tudo() { marcas(); monta(); resultado(); pocoes(); vender(); }
  tudo();
  W.aoMudarJogador(function () {
    tudo();
    if ($('#ficha').hidden) return;
    var y = scrollY; $('#ficha').innerHTML = ficha(W.hash()); scrollTo(0, y);
  });
  W.rota({ lista: $('#lista'), ficha: $('#ficha'), abre: ficha, nome: function (id) { return W.itens[id].n; }, naLista: function (id) {
    var alvo = { pocoes: 1, faixas: 1, vender: 1, todos: 1 }[id] && document.getElementById(id); if (!alvo) return;
    var vai = function () { alvo.scrollIntoView(); }; vai();
    if (document.readyState !== 'complete') addEventListener('load', function () { setTimeout(vai, 60); });
  } });
})();
