/* Caçadas: tabela com filtros e a ficha de cada uma (cacadas.html#id) */
(function () {
  'use strict';
  var W = window.W, D = W.d, $ = W.$, faixa = null, busca = '', soCodex = false;
  var FAIXAS = [[1, 50], [51, 100], [101, 200], [201, 300], [301, 450], [451, 600], [601, 1000]];
  var entregue = function () { return W.ler('codex', {}); };          // { id do item: quantos eu tenho } (a página do Codex escreve aqui)
  function faltaCodex(h) { var c = entregue(); return h.codex.filter(function (i) { return !(c[i] >= W.codexPede[i]); }); }

  $('#faixas').innerHTML = '<button type="button" class="chip" data-f="" aria-pressed="true">Todas</button>' + FAIXAS.map(function (f, i) { return '<button type="button" class="chip" data-f="' + i + '" aria-pressed="false">' + (f[1] === 1000 ? f[0] + ' ou mais' : f[0] + ' a ' + f[1]) + '</button>'; }).join('');
  $('#selos').innerHTML = W.selo('jogo');
  function resiste(h) { var r = W.resCacada(h); return !r ? '' : r[0] === r[1] ? W.resTexto(r[0]) : 'resiste de ' + W.dec(r[0], 1) + '% a ' + W.dec(r[1], 1) + '%'; }

  var tab = W.tabela($('#tabela'), {
    linhas: D.cacadas, ordem: 1, por: 100,
    conta: function (n) { $('#conta').textContent = W.plural(n, 'caçada', 'caçadas'); },
    vazio: 'Nenhuma caçada com esses filtros. Tire um deles e tente de novo.',
    classe: function (h) { var n = W.nivel(); return n && h.nv > n + 60 ? 'longe' : ''; },
    antes: function (h, ant, o) {
      var n = W.nivel(); if (!n || o.coluna !== 1) return '';
      var passou = o.desc ? h.nv <= n && (!ant || ant.nv > n) : h.nv > n && (!ant || ant.nv <= n);
      return passou ? 'Você está aqui, no nível ' + n : '';
    },
    colunas: [
      { t: 'Caçada', o: function (h) { return h.n; }, f: function (h) { return W.liga.cacada(h.id, W.esc(h.reg)) + '<span class="mini">' + W.n(h.xp) + ' de XP, ' + W.n(h.moeda + h.venda) + ' de ouro' + (h.codex.length ? ', ' + h.codex.length + ' do Codex' : '') + '</span>'; } },
      { t: 'Nível', n: 1, o: function (h) { return h.nv; }, f: function (h) { return '<b class="ouro">' + h.nv + '</b>'; } },
      { t: 'Vida', n: 1, largo: 1, o: function (h) { return h.hp; }, f: function (h) { var r = W.resCacada(h); return W.n(h.hp) + (r && r[1] ? '<span class="sob">' + resiste(h) + '</span>' : ''); } },
      { t: 'XP por abate', n: 1, largo: 1, desc: 1, o: function (h) { return h.xp; }, f: function (h) { return W.n(h.xp); } },
      { t: 'XP por mil de dano', n: 1, largo: 1, desc: 1, dica: 'Já com a resistência dos bichos', o: function (h) { return h.eficiencia; }, f: function (h) { return W.n(h.eficiencia); } },
      { t: 'Maior golpe', n: 1, largo: 1, o: function (h) { return h.soco; }, f: function (h) { return W.n(h.soco); } },
      { t: 'Ouro por abate', n: 1, largo: 1, desc: 1, o: function (h) { return h.moeda + h.venda; }, f: function (h) { return W.n(h.moeda + h.venda); } },
      { t: 'Codex', c: 'c', largo: 1, desc: 1, o: function (h) { return h.codex.length; }, f: function (h) { return h.codex.length ? '<span class="bola" title="' + W.plural(h.codex.length, 'item', 'itens') + ' do Codex">' + h.codex.length + '</span>' : ''; } }
    ]
  });
  function filtra() {
    var q = W.sem(busca.trim()), f = faixa === null ? null : FAIXAS[faixa];
    tab.filtra(function (h) {
      if (f && (h.nv < f[0] || h.nv > f[1])) return false;
      if (soCodex && !faltaCodex(h).length) return false;
      return !q || W.sem(h.n + ' ' + h.reg + ' ' + h.mon.map(function (b) { return W.bichos[b].n; }).join(' ')).indexOf(q) >= 0;
    });
  }
  $('#q').oninput = function () { busca = this.value; filtra(); };
  $('#so-codex').onchange = function () { soCodex = this.checked; filtra(); };
  $('#faixas').onclick = function (e) { var b = e.target.closest('[data-f]'); if (!b) return; faixa = b.dataset.f === '' ? null : +b.dataset.f; W.$$('.chip', this).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); filtra(); };
  $('#ordem').onchange = function () { var b = $('#tabela [data-o="' + this.value + '"]'); if (b) b.click(); };
  $('#tabela').addEventListener('click', function (e) { var b = e.target.closest('[data-o]'); if (b) $('#ordem').value = $('#ordem option[value="' + b.dataset.o + '"]') ? b.dataset.o : ''; });
  W.aoMudarJogador(function () { tab.redesenha(); if (!$('#ficha').hidden) { var y = scrollY; $('#ficha').innerHTML = ficha(W.hash()); scrollTo(0, y); } });

  /* ---------- quanto cada uma rendeu num teste ---------- */
  var MED = W.medidas(), M = D.medidas || {};
  (function () {
    if (MED.length < 2) return;
    var a = MED[0], outras = MED.filter(function (x) { return x.reborn === a.reborn && x.h.hp > a.h.hp * 2; }), vez = function (k) { return outras.map(function (x) { return x.h[k] / a.h[k]; }); };
    $('#ritmo').hidden = false;
    $('#ritmo-t').innerHTML = '<p>A conta é simples: XP por abate vezes abates por hora. Este é o resultado de um ' + M.guerreiro + ', do nível ' + M.de + ' ao ' + M.ate + ', no ' + M.modo + '. Ao lado de cada caçada está o Reborn que ele tinha.</p>';
    $('#ritmo-l').innerHTML = '<table class="tabela simples"><thead><tr><th>Caçada</th><th class="n largo">Vida dos bichos</th><th class="n largo">XP por abate</th><th class="n largo">Abates por minuto</th><th class="n">XP por hora,<br>sem bônus</th><th class="n largo">Menor vida no teste</th></tr></thead><tbody>' + MED.map(function (x) {
      return '<tr><td class="nome">' + W.liga.cacada(x.h.id, 'Nível ' + x.h.nv + ', com o Reborn ' + x.reborn + (x.curta ? ', medida curta' : '')) + '<span class="mini">' + x.ritmo + ' por minuto, ' + W.n(x.h.hp) + ' de vida</span></td><td class="n largo">' + W.n(x.h.hp) + '</td><td class="n largo">' + W.n(x.h.xp) + '</td><td class="n largo">' + x.ritmo + '</td><td class="n"><b class="ouro">' + W.curto(x.xph) + '</b></td><td class="n largo">' + x.vida + '%</td></tr>';
    }).join('') + '</tbody></table>';
    $('#ritmo-n').innerHTML = (outras.length && a.golpe ? '<p><b>A caçada de nível mais alto nem sempre ganha.</b> Em ' + W.esc(a.h.n) + ' quase todo bicho caía num golpe só. Nas de nível ' + outras.map(function (x) { return x.h.nv; }).filter(function (n, i, l) { return l.indexOf(n) === i; }).sort(function (p, q) { return p - q; }).join(', ').replace(/, (\d+)$/, ' e $1') + ', com o mesmo Reborn ' + a.reborn + ', cada um tem mais de ' + Math.floor(Math.min.apply(null, vez('hp'))) + ' vezes a vida e dá no máximo ' + Math.round((Math.max.apply(null, vez('xp')) - 1) * 100) + '% de XP a mais. Por minuto caíram de ' + Math.min.apply(null, outras.map(function (x) { return x.de; })) + ' a ' + Math.max.apply(null, outras.map(function (x) { return x.ate; })) + ', contra ' + a.ritmo + ' em ' + W.esc(a.h.n) + '.</p>' : '') +
      '<p>O seu número vai ser outro, porque depende do nível, das magias e do equipamento. Na dúvida entre dois mapas, conte os abates de 5 minutos em cada um e multiplique pela XP por abate. Conta VIP e a poção de XP de +50% juntas dobram o resultado. Os outros bônus estão em <a href="bonus-xp.html">Bônus de XP</a>.</p>';
    if (M.insano) $('#ritmo-n').innerHTML += '<p><b>E no Insano?</b> ' + W.insano() + ' Não compare com a tabela: nela, a XP está sem nenhum bônus.</p>';
    $('#ritmo-s').innerHTML = W.selo('medido') + W.selo('jogo');
  })();
  /* ---------- a mesma comparação, com a magia forte do nível 400 ---------- */
  var FORTE = W.forte(), mi = function (v) { return W.dec(v / 1e6, 1) + ' milhões'; };
  (function () {
    if (!FORTE || FORTE.l.length < 2 || MED.length < 2) return;
    var f = FORTE.f, l = FORTE.l, a = l[0], elo = function (h) { return '<a href="#' + h.id + '">' + W.esc(h.n) + '</a>'; }, mg = (D.magias[f.guerreiro] || []).filter(function (m) { return m.n === f.magia; })[0];
    var antiga = l.filter(function (x) { return x.h.id === MED[0].h.id; })[0], alta = l.slice().sort(function (p, q) { return q.h.nv - p.h.nv; })[0], rica = l.slice().sort(function (p, q) { return q.ouro - p.ouro; })[0], mins = l.map(function (x) { return x.min; });
    $('#ritmo-400').hidden = false;
    $('#forte-h').textContent = 'Do nível ' + f.nv + ' em diante, no Insano';
    $('#forte-t').innerHTML = '<p>No nível ' + f.nv + ' o ' + f.guerreiro + ' aprende a ' + (mg ? '<a href="magias.html#' + mg.id + '">' + W.esc(mg.n) + '</a>' : W.esc(f.magia)) + ', e a ordem muda. Este é o resultado de um ' + f.guerreiro + ' no Reborn ' + f.reborn + ', do nível ' + f.de + ' ao ' + f.ate + '. Ele estava com ' + FORTE.com + '.</p><p>Aqui a XP <b>já vem com os bônus dele</b>: o painel Bônus mostrava +' + f.painel + '%. O ouro já desconta as poções.</p>';
    $('#forte-l').innerHTML = '<table class="tabela simples"><thead><tr><th>Caçada</th><th class="n largo">Vida dos bichos</th><th class="n largo">Abates por minuto</th><th class="n">XP por hora</th><th class="n largo">Ouro por hora</th><th class="n largo">Menor vida no teste</th></tr></thead><tbody>' + l.map(function (x) {
      return '<tr><td class="nome">' + W.liga.cacada(x.h.id, 'Nível ' + x.h.nv) + '<span class="mini">' + x.pm + ' por minuto, ' + W.curto(x.ouro) + ' de ouro por hora</span></td><td class="n largo">' + W.n(x.h.hp) + '</td><td class="n largo">' + x.pm + '</td><td class="n"><b class="ouro">' + W.curto(x.xph) + '</b></td><td class="n largo">' + W.curto(x.ouro) + '</td><td class="n largo">' + x.vida + '%</td></tr>';
    }).join('') + '</tbody></table>';
    $('#forte-n').innerHTML = (antiga && antiga !== a ? '<p><b>' + elo(a.h) + ' rendeu mais</b>: ' + Math.round((a.xph / antiga.xph - 1) * 100) + '% de XP acima de ' + elo(antiga.h) + ', que ganhava antes. Os bichos têm ' + W.dec(a.h.hp / antiga.h.hp, 0) + ' vezes a vida, e cada um dá mais XP. Com a ' + W.esc(f.magia) + ', caíram ' + a.pm + ' por minuto, contra ' + antiga.pm + '.' + (alta !== a && alta.pm < a.pm ? ' Subir ainda mais não ajudou: em ' + elo(alta.h) + ', de nível ' + alta.h.nv + ', caíram só ' + alta.pm + ' por minuto.' : '') + '</p>' : '') +
      (rica !== a ? '<p><b>Para ouro</b>, ' + elo(rica.h) + ' pagou um pouco mais: ' + mi(rica.ouro) + ' por hora, contra ' + mi(a.ouro) + '.</p>' : '') +
      '<p>Para comparar com a tabela de cima: sem nenhum bônus, ' + W.esc(a.h.n) + ' daria perto de ' + W.dec(a.base / 1e6, 0) + ' milhões de XP por hora. Cada medida durou de ' + W.dec(Math.min.apply(null, mins), 0) + ' a ' + W.dec(Math.max.apply(null, mins), 0) + ' minutos, uma por caçada. Uma diferença pequena entre duas delas pode ser só sorte.</p>' +
      (f.barra ? '<p><a href="magias.html#barra-400">Ver a barra de magias que ele usou</a></p>' : '');
    $('#forte-s').innerHTML = W.selo('medido');
  })();
  /* ---------- do nível 600 ao 800 ---------- */
  var ALTO = W.alto();
  (function () {
    if (!ALTO || MED.length < 2) return;
    var f = ALTO.f, l = ALTO.l, a = l[0], elo = function (h) { return '<a href="#' + h.id + '">' + W.esc(h.n) + '</a>'; }, rb = l.map(function (x) { return x.reborn; });
    var rica = l.slice().sort(function (p, q) { return q.ouro - p.ouro; })[0], fraca = l.filter(function (x) { return x.h.nv > a.h.nv && x.h.mon.length === 1 && x.h.hp > a.h.hp * 3; }).sort(function (p, q) { return p.pm - q.pm; })[0], menor = l.slice().sort(function (p, q) { return p.vida - q.vida; })[0];
    var curtas = l.filter(function (x) { return x.curta; }), ar = f.area && W.cacadas[f.area.cacada] && f.area;
    $('#ritmo-600').hidden = false;
    $('#alto-h').textContent = 'Do nível ' + f.nv + ' ao ' + f.fim;
    $('#alto-t').innerHTML = '<p>Este é o resultado de um ' + f.guerreiro + ', do nível ' + f.de + ' ao ' + f.ate + ', com ' + ALTO.com + '. O Reborn dele foi do ' + Math.min.apply(null, rb) + ' ao ' + Math.max.apply(null, rb) + ', e o equipamento melhorou no caminho. Por isso, trate uma diferença pequena como empate.</p><p>A XP <b>já vem com os bônus dele</b>. O ouro são só as moedas que caem, sem descontar as poções.</p>';
    $('#alto-l').innerHTML = '<table class="tabela simples"><thead><tr><th>Caçada</th><th class="n largo">Vida dos bichos</th><th class="n largo">Abates por minuto</th><th class="n">XP por hora</th><th class="n largo">Moedas por hora</th><th class="n largo">Menor vida no teste</th></tr></thead><tbody>' + l.map(function (x) {
      return '<tr><td class="nome">' + W.liga.cacada(x.h.id, 'Nível ' + x.h.nv + ', ' + x.modo + ', ' + W.duracao(x.min) + ' de teste') + '<span class="mini">' + W.dec(x.pm, 0) + ' por minuto, ' + W.curto(x.ouro) + ' em moedas por hora</span></td><td class="n largo">' + W.n(x.h.hp) + '</td><td class="n largo">' + W.dec(x.pm, 0) + '</td><td class="n"><b class="ouro">' + W.curto(x.xph) + '</b></td><td class="n largo">' + W.curto(x.ouro) + '</td><td class="n largo">' + x.vida + '%</td></tr>';
    }).join('') + '</tbody></table>';
    $('#alto-n').innerHTML = '<p><b>Para XP, ' + elo(a.h) + '.</b> O nível dela é só ' + a.h.nv + ', mas os bichos têm pouca vida e caem rápido: ' + W.dec(a.pm, 0) + ' por minuto.' + (fraca ? ' Em ' + elo(fraca.h) + ', de nível ' + fraca.h.nv + ', cada um tem quase ' + Math.ceil(fraca.h.hp / a.h.hp) + ' vezes essa vida, e caíram ' + W.dec(fraca.pm, 0) + '.' : '') + '</p>' +
      (rica !== a ? '<p><b>Para ouro, ' + elo(rica.h) + '.</b> Foram ' + mi(rica.ouro) + ' em moedas por hora, contra ' + mi(a.ouro) + ' em ' + elo(a.h) + '. A XP ficou só ' + Math.round((1 - rica.xph / a.xph) * 100) + '% menor.</p>' : '') +
      '<p><b>As de XP menor valem pelo item que você procura.</b> Fique de olho na vida: em ' + elo(menor.h) + ' ela desceu até ' + menor.vida + '%.</p>' +
      (ar ? '<p><b>A área maior ajudou um pouco.</b> No meio do teste, ele pôs numa peça o bônus que aumenta a área da ' + W.esc(ar.magia) + ' em 1 quadrado. Em ' + elo(W.cacadas[ar.cacada]) + ', os abates foram de ' + W.dec(ar.antes, 0) + ' para ' + W.dec(ar.depois, 0) + ' por minuto, uns ' + Math.round((ar.depois / ar.antes - 1) * 100) + '% a mais.</p>' : '') +
      (curtas.length ? '<p>A medida de ' + curtas.map(function (x) { return elo(x.h) + ' durou só ' + W.plural(x.min, 'minuto', 'minutos'); }).join(', e a de ') + '. Ela vale só como indício.</p>' : '');
    $('#alto-s').innerHTML = W.selo('medido');
    $('#forte-n').insertAdjacentHTML('beforeend', '<p><a href="#ritmo-600">Ver as caçadas do nível ' + f.nv + ' ao ' + f.fim + '</a></p>');
  })();
  function medidaAlto(id) {
    var x = ALTO && ALTO.l.filter(function (m) { return m.h.id === +id; })[0], f = ALTO && ALTO.f; if (!x) return '';
    return '<p class="nota">Num teste do nível ' + f.nv + ' ao ' + f.fim + ', um ' + f.guerreiro + ' no Reborn ' + x.reborn + ' derrubou <b>' + W.dec(x.pm, 0) + ' por minuto</b> aqui, no ' + x.modo + '. Foram ' + mi(x.xph) + ' de XP e ' + mi(x.ouro) + ' em moedas por hora, com ' + ALTO.com + '. A vida nunca ficou abaixo de ' + x.vida + '%.' + (x.curta ? ' A medida foi curta, então vale só como indício.' : '') + ' <a href="#ritmo-600">Comparar com as outras do nível ' + f.nv + ' ao ' + f.fim + '</a></p>';
  }
  function medidaForte(id) {
    var x = FORTE && FORTE.l.filter(function (m) { return m.h.id === +id; })[0], f = FORTE && FORTE.f; if (!x) return '';
    return '<p class="nota">Com a ' + W.esc(f.magia) + ', do nível ' + f.de + ' ao ' + f.ate + ', no Insano, foram <b>' + x.pm + ' abates por minuto</b>, ' + mi(x.xph) + ' de XP e ' + mi(x.ouro) + ' de ouro por hora. Ele estava com ' + FORTE.com + '. A vida nunca ficou abaixo de ' + x.vida + '%. <a href="#ritmo-400">Comparar com as outras do nível ' + f.nv + '</a></p>';
  }
  function medida(id) {
    var x = MED.filter(function (m) { return m.h.id === +id; })[0];
    return x ? '<p class="nota">Num teste, um ' + M.guerreiro + ' no Reborn ' + x.reborn + ' derrubou ' + x.ritmo + ' por minuto aqui, no ' + M.modo + '.' + (x.curta ? ' A medida foi curta, então vale só como indício.' : '') + (D.barra_teste && D.barra_teste.cacada === x.h.id ? ' Foi com a barra para bicho de muita vida. Com a de bicho fraco, foram só ' + W.dec(D.barra_teste.antes, 1) + '. <a href="magias.html#qual-barra">Ver as duas barras</a>.' : '') + ' <a href="#ritmo">Comparar com outras caçadas</a></p>' + (M.insano && M.insano.id === x.h.id ? '<p class="nota">' + W.insano(true) + '</p>' : '') + medidaForte(id) : medidaForte(id);
  }

  /* ---------- ficha ---------- */
  function ficha(id) {
    var h = W.cacadas[id]; if (!h) return null;
    var i = D.cacadas.indexOf(h), ant = D.cacadas[i - 1], prox = D.cacadas[i + 1], n = W.nivel(), itens = {}, media = {};
    h.mon.forEach(function (b) { h.lm[b].forEach(function (l) { (itens[l[0]] = itens[l[0]] || []).push([b, l[1], l[2]]); media[l[0]] = (media[l[0]] || 0) + l[1] / 100 * (1 + l[2]) / 2 / h.mon.length; }); });
    var chance = function (x) { return itens[x].reduce(function (s, l) { return s + l[1]; }, 0) / h.mon.length; };
    var ids = Object.keys(itens).map(Number).filter(function (x) { return W.itens[x] && W.itens[x].c !== 'Moedas'; }).sort(function (a, b) { return chance(b) - chance(a) || media[b] - media[a]; });
    var falta = faltaCodex(h);
    var estado = !n ? '' : h.nv > n ? 'Você entra daqui a ' + W.plural(h.nv - n, 'nível', 'níveis') + '.' : h.nv === n ? 'É exatamente o seu nível.' : 'Está ' + W.plural(n - h.nv, 'nível', 'níveis') + ' abaixo do seu.';
    return W.volta('Todas as caçadas') +
      '<div class="palco"><div class="quem"><h1>' + W.esc(h.n) + '</h1><p><b class="ouro">Nível ' + h.nv + '</b> · ' + W.esc(h.reg) + '</p>' + (estado ? '<p>' + estado + '</p>' : '') + '</div><div class="bonecos">' +
      h.mon.map(function (b) { var x = W.bichos[b]; return '<a href="bestiario.html#' + b + '"><img class="pix" src="img/looks/' + x.look + '.png" alt="">' + W.esc(x.n) + '</a>'; }).join('') + '</div></div>' +
      '<dl class="fatos"><div><dt>Vida média</dt><dd>' + W.n(h.hp) + '</dd></div>' + (W.resCacada(h) ? '<div><dt>Resistência</dt><dd>' + (W.resCacada(h)[1] ? (W.resCacada(h)[0] === W.resCacada(h)[1] ? '' : W.dec(W.resCacada(h)[0], 1) + '% a ') + W.dec(W.resCacada(h)[1], 1) + '% <small>do dano</small>' : 'não tem') + '</dd></div>' : '') + '<div><dt>XP por abate</dt><dd>' + W.n(h.xp) + '</dd></div><div><dt>Maior golpe</dt><dd>' + W.n(h.soco) + '</dd></div><div><dt>Ouro por abate</dt><dd>' + W.n(h.moeda + h.venda) + ' <small>' + (h.venda ? W.n(h.venda) + ' em itens' : '') + '</small></dd></div></dl>' + medida(id) +
      medidaAlto(id) + (h.mon.length > 1 ? '<h2>Os bichos</h2><div class="rola"><table class="tabela simples"><thead><tr><th>Bicho</th><th class="n">Vida</th><th class="n">XP</th><th class="n largo">Soco</th><th class="n largo">Golpe especial</th></tr></thead><tbody>' + h.mon.map(function (b) { var x = W.bichos[b], a = x.at.slice().sort(function (p, q) { return q.max - p.max; })[0]; return '<tr><td class="nome">' + W.liga.bicho(b) + '</td><td class="n">' + W.n(x.hp) + '</td><td class="n">' + W.n(x.xp) + '</td><td class="n largo">' + (x.soco ? W.n(x.soco) : '–') + '</td><td class="n largo">' + (a ? W.n(a.max) + ' <small class="suave">' + W.esc(a.n) + '</small>' : '–') + '</td></tr>'; }).join('') + '</tbody></table></div>' : '') +
      (W.temElemento ? '<h2>Resistências</h2>' + h.mon.map(function (b) { return h.mon.length > 1 ? '<div class="res-bicho">' + W.liga.bicho(b) + W.res(W.bichos[b]) + '</div>' : W.res(W.bichos[b]); }).join('') : '') +
      (h.codex.length ? '<h2>Itens do Codex</h2><ul class="elos">' + h.codex.map(function (x) { return '<li>' + W.liga.item(x, W.maiusc(W.cxNome(W.itens[x].cx)) + ', ' + W.n(W.codexPede[x] / media[x]) + ' abates para juntar ' + W.codexPede[x]) + '</li>'; }).join('') + '</ul>' + (falta.length < h.codex.length ? '<p class="nota">Você já marcou ' + W.plural(h.codex.length - falta.length, 'item', 'itens') + ' daqui como pronto na página do <a href="codex.html">Codex</a>.</p>' : '') : '') +
      '<h2>Tudo o que cai</h2>' + (ids.length ? '<div class="rola"><table class="tabela simples"><thead><tr><th>Item</th><th class="n">Chance por abate</th><th class="n largo">Um a cada</th>' + (h.mon.length > 1 ? '<th class="largo">Quem derruba</th>' : '') + '<th class="n largo">NPC paga</th></tr></thead><tbody>' +
      ids.map(function (x) {
        var it = W.itens[x], q = itens[x], ch = chance(x), mx = Math.max.apply(null, q.map(function (l) { return l[2]; }));
        var bs = q.map(function (l) { return l[0]; }).filter(function (b, k, t) { return t.indexOf(b) === k; });          // o mesmo bicho pode ter o item em duas linhas
        return '<tr><td class="nome">' + W.liga.item(x, W.esc(it.c) + (mx > 1 ? ', vem de 1 a ' + mx : '')) + (bs.length < h.mon.length ? '<span class="mini">Só de ' + bs.map(function (b) { return W.esc(W.bichos[b].n); }).join(' e ') + '</span>' : '') + '</td><td class="n">' + W.pct(ch) + '</td><td class="n largo">' + W.cada(ch) + '</td>' + (h.mon.length > 1 ? '<td class="largo">' + (bs.length === h.mon.length ? 'Todos' : bs.map(function (b) { return W.esc(W.bichos[b].n); }).join(', ')) + '</td>' : '') + '<td class="n largo">' + (it.v ? W.n(it.v) : '') + '</td></tr>';
      }).join('') + '</tbody></table></div>' : '<p>Os arquivos do jogo não mostram itens nesta caçada.</p>') +
      (h.mon.length > 1 ? '<p class="nota">A conta divide os abates por igual entre os ' + h.mon.length + ' bichos. Na caçada de verdade, um pode aparecer mais que o outro.</p>' : '') +
      '<div class="selos">' + W.selo('jogo') + '</div>' +
      '<div class="vizinhos"><span>' + (ant ? W.liga.cacada(ant.id) : '') + '</span><span>' + (prox ? W.liga.cacada(prox.id) : '') + '</span></div>';
  }
  W.rota({ lista: $('#lista'), ficha: $('#ficha'), abre: ficha, nome: function (id) { return W.cacadas[id].n; }, naLista: function (id) {
    var rit = (/^ritmo(-[46]00)?$/.test(id) && !$('#' + id).hidden) && $('#' + id); if (!rit && (id !== 'meu-nivel' || !W.nivel())) return;
    var rola = function () { if (rit) return rit.scrollIntoView(); var a = $('#tabela tr.aqui') || $('#tabela tbody tr:last-child'); if (a) scrollTo(0, a.getBoundingClientRect().top + scrollY - innerHeight * .45); };
    rola(); if (document.readyState !== 'complete') addEventListener('load', function () { setTimeout(rola, 60); });
  } });
  /* o link da ficha sempre vai para a comparação, mesmo quando a lista já estava em #ritmo */
  var pedeRitmo = false;
  $('#ficha').addEventListener('click', function (e) { pedeRitmo = !!e.target.closest('a[href^="#ritmo"]'); });
  addEventListener('hashchange', function () { if (pedeRitmo && /^ritmo(-[46]00)?$/.test(W.hash())) $('#' + W.hash()).scrollIntoView(); pedeRitmo = false; });
})();
