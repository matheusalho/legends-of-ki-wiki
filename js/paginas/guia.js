/* Guia de iniciante: o texto fica no guia.html; aqui entram os números, as figuras e as partes que mudam com o nível e o guerreiro do leitor */
(function () {
  'use strict';
  var W = window.W, D = W.d, $ = W.$, esc = W.esc, TODOS = Object.keys(D.guerreiros);
  var poe = function (sel, html) { W.$$(sel).forEach(function (e) { e.innerHTML = html; }); };
  var porNome = function (n) { return D.itens.filter(function (x) { return x.n === n; }).sort(function (a, b) { return (a.p || 0) - (b.p || 0); })[0]; };
  var junta = function (l) { return l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1]; };
  var minus = function (t) { return t.charAt(0).toLowerCase() + t.slice(1); };
  var icone = function (n) { return '<span class="fig"><img class="pix" src="' + W.icone(n) + '" alt=""></span>'; };
  var elo = function (url, fig, nome, sub) { return '<a class="elo" href="' + url + '">' + fig + '<span>' + esc(nome) + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span></a>'; };
  var missao = function (id) { return D.missoes.filter(function (m) { return m.id === id; })[0]; };
  var primeira = D.cacadas.slice().sort(function (a, b) { return a.nv - b.nv || a.id - b.id; })[0], REBORN = D.reborn.passos[0];

  /* ---------- números e ligações dentro do texto ---------- */
  poe('[data-primeira]', '<a href="cacadas.html#' + primeira.id + '">' + esc(primeira.n) + '</a>');
  W.$$('[data-item]').forEach(function (e) { var x = porNome(e.dataset.item); if (x) e.innerHTML = W.liga.item(x.id, '', 24); });
  W.$$('[data-selos]').forEach(function (e) { e.innerHTML = e.dataset.selos.split(' ').map(W.selo).join(''); });
  var v = function (n, html) { poe('[data-v="' + n + '"]', html); };
  v('guerreiros', TODOS.length); v('primeira-nv', primeira.nv);
  v('pocoes-livres', junta(D.pocoes.filter(function (p) { return p.nv === 1; }).map(function (p) { return '<a href="itens.html#pocoes">' + esc(p.n) + '</a>'; })));
  (function (p) { if (p) v('livre-ate', p.livre - 1); })(D.pocoes.filter(function (p) { return p.livre; })[0]);
  var mg = missao('e05'); if (mg) v('missao-grupo', ' A missão <a href="missoes.html#' + mg.id + '">' + esc(mg.n) + '</a> ainda paga ' + W.n(mg.rec.ouro) + ' de ouro na primeira vez.');
  (function () {
    var forte = D.cacadas.filter(function (h) { return h.mon.length === 1 && h.nv >= 30; })[0], a = W.bichos[primeira.mon[0]]; if (!forte) return;
    var b = W.bichos[forte.mon[0]];
    v('xp-exemplo', 'Um <a href="bestiario.html#' + a.id + '">' + esc(a.n) + '</a> dá ' + W.n(a.xp) + ' de XP. Um <a href="bestiario.html#' + b.id + '">' + esc(b.n) + '</a>, da caçada de nível ' + forte.nv + ', dá ' + W.n(b.xp) + '.');
  })();

  (function (x) { if (x && x.p) v('band', '. Custa ' + W.n(x.p) + ' de ouro'); })(D.itens.filter(function (x) { return x.n === 'Band Of Loss'; })[0]);
  v('insano', W.insano() + (function (x) { return x ? ' Do nível ' + x.f.nv + ' em diante, com a ' + esc(x.f.magia) + ', quem rendeu mais foi <a href="cacadas.html#' + x.l[0].h.id + '">' + esc(x.l[0].h.n) + '</a>: <b>' + W.dec(x.l[0].xph / 1e6, 0) + ' milhões por hora</b>, com os mesmos bônus. <a href="cacadas.html#ritmo-400">Ver as ' + x.l.length + ' caçadas medidas</a>' : ''; })(W.forte()) + (function (x) { return x ? '. Do nível ' + x.f.nv + ' ao ' + x.f.fim + ', foi <a href="cacadas.html#' + x.l[0].h.id + '">' + esc(x.l[0].h.n) + '</a>, com <b>' + W.dec(x.l[0].xph / 1e6, 1) + ' milhões</b>. <a href="cacadas.html#ritmo-600">Ver a tabela</a>' : ''; })(W.alto()));
  (function (l) {                                                       // num teste, a mais forte não foi a que mais rendeu
    var a = l[0], z = l.filter(function (x) { return a && x.reborn === a.reborn && x.h.nv > a.h.nv; }).sort(function (p, q) { return q.h.nv - p.h.nv; })[0]; if (!z) return;
    v('ritmo-exemplo', 'O mais forte nem sempre ganha: num teste, um ' + D.medidas.guerreiro + ' acima do nível 200 ganhou mais XP por hora em <a href="cacadas.html#' + a.h.id + '">' + esc(a.h.n) + '</a>, de nível ' + a.h.nv + ', que em <a href="cacadas.html#' + z.h.id + '">' + esc(z.h.n) + '</a>, de nível ' + z.h.nv + '. <a href="cacadas.html#ritmo">Ver a comparação</a>');
  })(W.medidas());

  /* ---------- guerreiros ---------- */
  function turma() {
    var meu = W.guerreiro();
    $('#turma').innerHTML = TODOS.map(function (g) {
      var x = D.guerreiros[g], s = W.slug(g);
      return '<li><a href="guerreiros.html#' + s + '" style="--cor:' + x.cor + '"' + (g === meu ? ' class="meu"' : '') + '><img src="img/arte/retrato_' + s + '.png" alt="" loading="lazy"><span><b>' + g + '</b><i>' + esc(x.papel) + (g === meu ? ', o seu' : '') + '</i><small>Forte em ' + esc(minus(x.forte)) + '</small></span></a></li>';
    }).join('');
  }

  /* ---------- ritmo, destino dos itens e missões ---------- */
  $('#ritmos').innerHTML = D.regras.ritmos.map(function (r, i) { return r.concat(['Para começar e para testar mapa novo.', 'Quando a vida quase não desce no Cauteloso.', 'Quando você mata rápido e tem poção. Rende mais que os dois de cima.', 'Só depois do Reborn. Dá 10% a mais de ouro que o Agressivo, mas o jogo avisa que é bem perigoso.'][i] || ''); }).map(function (r) {
    var f = ''; for (var i = 0; i < r[1]; i++) f += W.bichoImg(primeira.mon[i % primeira.mon.length], 30);
    return '<div><b>' + r[0] + '</b><span class="bando">' + f + '</span><span class="q">' + r[1] + ' bichos por canto</span><small>' + r[2] + '</small></div>';
  }).join('');

  function destinos() {
    var g = W.guerreiro(), linha = g && D.guerreiros[g].linha, vistos = {}, l = { guardar: [], vender: [], depot: [] };
    primeira.mon.forEach(function (b) {
      primeira.lm[b].forEach(function (d) {
        var x = W.itens[d[0]]; if (!x || vistos[x.id] || x.c === 'Moedas') return; vistos[x.id] = 1;
        if (x.ln && x.ln !== linha && !x.v) return;                      // peça de outra classe que o NPC não compra: nem vale pegar
        if (x.c === 'Fragmentos' && l.guardar.some(function (y) { return y.c === x.c; })) return;      // uma linha só para as várias raridades
        l[x.ln && x.ln !== linha ? 'vender' : 'guardar'].push(x);
      });
    });
    var ordem = function (x) { return x.cx ? 0 : x.c === 'Fragmentos' ? 1 : x.c === 'Materiais' ? 2 : 3; };
    l.guardar.sort(function (a, b) { return ordem(a) - ordem(b); });
    $('#destinos').innerHTML = [
      ['Guardar', 'inventario', 'Fica com você. Use para o item do <a href="codex.html">Codex</a>, para o que o <a href="reborn.html">Reborn</a> pede e para fragmento, material, comida e peça da sua classe.', l.guardar],
      ['Vender', 'moeda', 'Vira ouro na hora. Peça Comum de outra classe só serve para isso.', l.vender],
      ['Depot', 'depot', 'O seu armazém. Ele abre pelo botão Depot, na cidade, com a caçada parada. Use para a peça que você quer guardar para depois. Item do Codex que vai para cá fica em Materiais e também conta na entrega.', l.depot]
    ].map(function (c) {
      return '<div><h4>' + icone(c[1]) + c[0] + '</h4><p>' + c[2] + '</p>' + (c[3].length ? '<ul>' + c[3].map(function (x) { return '<li>' + W.liga.item(x.id, x.cx ? 'Item do Codex' : x.c === 'Fragmentos' ? 'E as outras raridades' : '', 26) + '</li>'; }).join('') + '</ul>' : '<p class="nota">Nada desta caçada.</p>') + '</div>';
    }).join('');
    $('#destinos-g').hidden = !!g;
    $('#destinos-g').innerHTML = g ? '' : '<button type="button" class="btn fino" data-nivel>Escolher meu guerreiro</button> Sem isso, as peças de todas as classes aparecem em Vender.';
  }

  function premio(r) {
    var p = [];
    if (r.ouro) p.push(W.n(r.ouro) + ' de ouro');
    if (r.xp) p.push(W.n(r.xp) + ' de XP');
    (r.frag || []).forEach(function (f) {
      var x = D.itens.filter(function (i) { return i.c === 'Fragmentos' && i.t === f[0] && i.r === f[1]; })[0];
      p.push(x ? '<a href="itens.html#' + x.id + '">' + esc(x.n) + '</a> (' + f[2] + ')' : W.plural(f[2], 'fragmento', 'fragmentos'));
    });
    if (r.titulo) p.push('título “' + esc(r.titulo) + '”');
    return p.join(', ');
  }
  (function () {
    var l = D.missoes.filter(function (m) { return m.g === 'Primeiros passos'; });
    v('missoes-ouro', W.n(l.reduce(function (s, m) { return s + (m.rec.ouro || 0); }, 0)));
    $('#missoes').innerHTML = '<table class="tabela simples"><thead><tr><th scope="col">Missão</th><th scope="col" class="largo">O que fazer</th><th scope="col" class="largo">Prêmio</th></tr></thead><tbody>' + l.map(function (m) {
      return '<tr><td><a class="elo" href="missoes.html#' + m.id + '">' + esc(m.n) + '</a><span class="mini">' + esc(m.d) + '</span><span class="mini paga">' + premio(m.rec) + '</span></td><td class="largo">' + esc(m.d) + '</td><td class="largo paga">' + premio(m.rec) + '</td></tr>';
    }).join('') + '</tbody></table>';
  })();

  /* ---------- exemplo de barra: escolhe sozinho as melhores ações do nível ---------- */
  var quadro = 0, acoes = [];
  function exemplo(n, magias, dono) {
    var tem = magias.filter(function (m) { return m.nv <= n; }), l = [];
    var pocao = function (o) { return D.pocoes.filter(function (p) { return p.o === o && p.nv <= n; }).sort(function (a, b) { return b.nv - a.nv; })[0]; };
    var maior = function (f, campo) { return tem.filter(f).sort(function (a, b) { return b[campo] - a[campo]; })[0]; };
    var add = function (x, url, fig, cond, porque) { if (x) l.push({ n: x.n, url: url, fig: fig, cond: cond, porque: porque }); };
    var addM = function (m, cond, porque) { if (m) add(m, 'magias.html#' + m.id, W.img('magias/' + m.id + '.png', 46), cond, porque); };
    var pv = pocao('vida'), pk = pocao('ki');
    var cura = maior(function (m) { return m.tipo === 'cura' && m.rec <= 5 && /^Recupera \d+% da vida/.test(m.efeito || ''); }, 'nv') || maior(function (m) { return m.tipo === 'cura' && m.rec <= 5; }, 'nv');
    var apoio = maior(function (m) { return m.tipo === 'suporte' && m.dura && m.rec >= m.dura; }, 'nv');       // os Power Up
    /* trava = segundos em que nenhum outro ataque sai depois da magia. O que conta na barra é a força por segundo de trava */
    var trava = function (m) { return m.trava || 1; }, rende = function (m) { return m.forca / trava(m); };
    var um = tem.filter(function (m) { return m.tipo === 'ataque' && m.alvo && m.rec <= trava(m); }).sort(function (a, b) { return rende(b) - rende(a); })[0];
    var resto = um && maior(function (m) { return m.tipo === 'ataque' && m.alvo && m.rec <= 1 && m.ki < um.ki; }, 'forca');
    var cheia = function (m) { var a = D.areas[m.id]; return m.forca * Math.min(5, a && a.q[0] ? a.q[0].length : 1); };      // força somada em até 5 bichos, o que cabe no desenho
    var area = tem.filter(function (m) { return m.tipo === 'ataque' && !m.alvo && m.rec <= 1; }).sort(function (a, b) { return cheia(b) - cheia(a); })[0];
    var grande = maior(function (m) { return m.tipo === 'ataque' && !m.alvo && m.rec > 1 && !m.nota && !((D.areas[m.id] || {}).atraso > 3) && (!area || rende(m) > rende(area)); }, 'forca');
    /* do nível 400 em diante, a barra que foi medida (medidas.forte.barra, no fixo.json) */
    var X = W.forte(), B = X && X.f.barra, medida = B && X.f.guerreiro === dono && area && area.n === B.area && pk, acha = function (nome) { return tem.filter(function (m) { return m.n === nome; })[0]; };
    var real = um && area ? Math.floor(rende(um) / rende(area)) + 1 : 2, alvos = Math.max(2, real);
    if (pv) add(pv, 'itens.html#pocoes', W.img('itens/' + pv.cid + '.png', 46), 'Vida abaixo de 50%', 'Vem na frente de tudo, porque sem vida a caçada acaba. Ela tem recarga própria e não atrasa os ataques. Em mapa forte, suba a condição para 70%.');
    if (pk) add(pk, 'itens.html#pocoes', W.img('itens/' + pk.cid + '.png', 46), medida ? 'Ki até ' + B.pocao_ate + '%' : 'Ki abaixo de 30%', medida ? 'A ' + esc(area.n) + ' gasta ' + W.n(area.ki) + ' de ki por uso, e esta poção devolve ' + W.n(pk.cura) + '. Com a condição alta, o ki não acaba no meio da luta.' : 'Sem ki, nenhuma magia sai. Também tem recarga própria, então pode ficar aqui na frente.');
    if (medida) addM(acha(B.ki), 'Ki até ' + B.ki_ate + '%', 'Ajuda a poção. ' + ((acha(B.ki) || {}).efeito || '') + ' e volta em ' + (acha(B.ki) || {}).rec + ' s.');
    addM(cura, 'Vida abaixo de 35%', 'É a reserva para o aperto. A magia gasta ki, que faz falta para atacar, por isso a condição é mais baixa que a da poção.');
    if (apoio) addM(apoio, 'Sem bicho por perto', 'Dura ' + apoio.dura + ' s e a recarga é de ' + apoio.rec + ' s. Com essa condição, sai entre um grupo e outro e deixa a vez da cura livre durante a luta.');
    if (grande) addM(grande, Math.max(2, um ? Math.floor(rende(um) / rende(grande)) + 1 : 2) + ' alvos ou mais', 'Acerta muitos bichos de uma vez, mas leva ' + W.dec(grande.rec) + ' s para voltar. Com a condição, ela não sai à toa num bicho só.');
    if (medida) {
      addM(area, '1 alvo ou mais', 'Bate mais que o seu ataque de um alvo só até num bicho sozinho. Num teste, a barra com ela na frente fez ' + B.depois + ' abates por minuto, contra ' + B.antes + ' da barra sem ela. <a href="magias.html#barra-400">Ver o teste</a>');
      addM(acha(B.reserva), '1 alvo ou mais', 'Fica de reserva. Gasta só ' + W.n((acha(B.reserva) || {}).ki || 0) + ' de ki, então ainda sai quando falta ki para a ' + esc(area.n) + '.');
    } else addM(area, alvos + ' alvos ou mais', 'Acerta vários bichos por perto. ' + (real < 2 ? 'Bate mais que o seu ataque de um alvo só até num bicho sozinho, mas gasta mais ki.' : 'A partir de ' + real + ', rende mais que o seu ataque de um alvo só.'));
    addM(um, 'Sempre', 'O ataque que mais rende em um bicho só. Fica sem condição, para sair quando nada da frente servir.');
    addM(resto, 'Sempre', 'Gasta menos ki que o anterior. Entra quando falta ki ou quando o outro ainda está voltando.');
    return l;
  }
  function barra() {
    var com = TODOS.filter(function (g) { return D.magias[g] && D.magias[g].length; }), g = W.guerreiro(); if (!com.length) { $('.exemplo').hidden = true; return; }
    var dono = com.indexOf(g) >= 0 ? g : com[0], n = W.nivel() || 60;
    acoes = exemplo(n, D.magias[dono], dono); if (quadro >= acoes.length) quadro = 0;
    $('#barra-t').innerHTML = 'Uma barra do ' + dono + ' no nível ' + n + '. Toque num quadrado para ver por que ele está ali.' + (g && g !== dono ? ' Ainda não temos as magias do ' + g + ', mas a ordem é a mesma.' : '');
    $('#quadros').innerHTML = acoes.map(function (a, i) { return '<button type="button" data-q="' + i + '"><u>' + (i + 1) + '</u>' + a.fig + '<span class="fora">' + esc(a.n) + '. </span><small>' + a.cond + '</small></button>'; }).join('');
    explica(quadro);
  }
  function explica(i) {
    quadro = i; var a = acoes[i]; if (!a) return;
    W.$$('#quadros button').forEach(function (b, k) { b.setAttribute('aria-pressed', k === i); });
    $('#porque').innerHTML = '<b><a href="' + a.url + '">' + esc(a.n) + '</a></b><span>' + a.porque + '</span>';
  }
  ['click', 'mouseover', 'focusin'].forEach(function (ev) { $('#quadros').addEventListener(ev, function (e) { var b = e.target.closest('[data-q]'); if (b && (ev === 'click' || +b.dataset.q !== quadro)) explica(+b.dataset.q); }); });

  /* ---------- onde caçar ---------- */
  function sugere() {
    var n = W.nivel(), l, xp = function (h) { return 'Nível ' + h.nv + ', ' + W.n(h.xp) + ' de XP' + (h.codex.length ? ', ' + h.codex.length + ' do Codex' : ''); };
    if (n) {
      var porNv = {}; D.cacadas.forEach(function (h) { if (h.nv <= n && (!porNv[h.nv] || h.codex.length > porNv[h.nv].codex.length)) porNv[h.nv] = h; });      // uma por nível, a que tem mais itens do Codex: assim a lista desce de verdade
      l = Object.keys(porNv).map(function (k) { return porNv[k]; }).sort(function (a, b) { return b.nv - a.nv; }).slice(0, 5);
      $('#sugere-t').textContent = 'Boas opções para o nível ' + n;
      $('#sugere-n').innerHTML = 'Comece pela primeira. Se ela estiver pesada, ou se os bichos demorarem a cair, desça para a seguinte.';
    } else {
      var nv = {}; l = D.cacadas.filter(function (h) { if (h.nv > 30 || nv[h.nv]) return false; nv[h.nv] = 1; return true; });
      $('#sugere-t').textContent = 'Os primeiros mapas, do mais fraco ao mais forte';
      $('#sugere-n').innerHTML = '<button type="button" class="btn fino" data-nivel>Dizer o meu nível</button> para ver aqui os mapas que servem para você.';
    }
    $('#sugere').innerHTML = l.map(function (h) { return '<li>' + W.liga.cacada(h.id, xp(h), 38) + '</li>'; }).join('');
  }
  document.addEventListener('click', function (e) { if (e.target.closest('[data-nivel]')) { e.preventDefault(); W.abreNivel(); } });

  function regua() {
    var n = W.nivel(), r = $('#regua');
    r.firstChild.classList.toggle('aqui', !!n && n < 50); r.lastChild.classList.toggle('aqui', !!n && n >= 50);
    $('#regua-n').textContent = !n ? '' : n < 50 ? 'Você está no nível ' + n + '. ' + (n === 49 ? 'Falta 1 nível' : 'Faltam ' + (50 - n) + ' níveis') + ' para a morte começar a custar.' : 'Você está no nível ' + n + '. Não cace sem bênção.';
    $('#regua-n').hidden = !n;
  }

  /* ---------- grupo ---------- */
  $('#times').innerHTML = [
    [['Goku', 'Kaio'], '2 profissões diferentes', '+10% de XP'],
    [['Goku', 'Piccolo', 'Kaio'], '3 profissões diferentes', '+20% de XP'],
    [['Goku', 'Trunks', 'Piccolo', 'Kaio'], '4 profissões diferentes', '+40% de XP'],
    [['Kuririn', 'Piccolo', 'Dende', 'Kaio'], 'Formação completa', '+40% e mais 10%', 'Piccolo, Dende, Kaio e um da frente: Goku, Vegeta, Trunks, Gohan ou Kuririn.']
  ].map(function (t) {
    return '<li><span class="caras">' + t[0].map(function (g) { return '<img src="img/arte/retrato_' + W.slug(g) + '.png" alt="" loading="lazy">'; }).join('') + '</span><span><b>' + t[1] + '</b>' + (t[3] ? '<small>' + t[3] + '</small>' : '') + '</span><strong>' + t[2] + '</strong></li>';
  }).join('');

  /* ---------- roteiro por faixa ---------- */
  var FAIXAS = [
    { de: 1, ate: 50, t: 'Do 1 ao 50', r: 'Suba sem medo. Morrer aqui não custa nada.', faz: function () {
      return ['Teste mapas, ritmos e magias à vontade. É a hora de errar.',
        'Troque de caçada sempre que o nível deixar. A XP por bicho cresce rápido nesta parte.',
        'Não gaste muito ouro com peça agora. O equipamento muda no nível ' + D.tiers[1].nv + ' e de novo no ' + D.tiers[2].nv + '.',
        'A partir do 20, lute nos <a href="cidade.html#torneio">torneios</a> todo dia. É ouro de graça, sem risco.'];
    } },
    { de: 50, ate: 100, t: 'Do 50 ao 100', r: 'A morte passa a custar XP e itens.', faz: function () {
      var c = D.chefes[0], livres = D.pocoes.filter(function (p) { return p.nv === 1; }).map(function (p) { return esc(p.n); });
      return ['Ande sempre com as 5 <a href="#morte">bênçãos</a>.',
        'Faça a missão dos moradores, que aparece no 50. Uma seta mostra o caminho pela cidade, e no fim você escolhe uma nuvem, uma aura ou um dragão que deixa o guerreiro mais rápido.',
        junta(livres) + ' deixam de ser grátis. Reserve ouro para as poções.',
        c ? 'Enfrente o primeiro <a href="chefes.html">chefe</a>, ' + W.liga.chefe(c.id, '', 28) + ', a partir do nível ' + c.entra + '. Perder não tem custo, e ' + W.MARCOS_CHEFE[0] + ' vitórias no mesmo chefe dão +1% de XP para sempre.' : ''];
    } },
    { de: 100, ate: 200, t: 'Do 100 ao 200', r: 'Hora de ficar forte e juntar os itens do Reborn.', faz: function () {
      return ['Escolha um bicho e insista nele. Com ' + W.n(W.MARCOS_BICHO[0]) + ' abates a fase 1 do <a href="bestiario.html">Bestiário</a> paga ouro, e com ' + W.n(W.MARCOS_BICHO[1]) + ' vem +1% de XP para sempre.',
        'Feche páginas do <a href="codex.html">Codex</a> nas caçadas do seu nível. O bônus é para sempre.',
        'Comece a separar o que o primeiro <a href="reborn.html">Reborn</a> pede, além de ' + W.n(REBORN.ouro) + ' de ouro:' + '<ul class="elos">' + REBORN.itens.map(function (t) { return '<li>' + W.liga.item(t[0], W.plural(t[1], 'unidade', 'unidades') + (W.itens[t[0]].cx ? ', além dos do Codex' : ''), 30) + '</li>'; }).join('') + '</ul>'];
    } },
    { de: 200, ate: null, t: 'Do 200 em diante', r: 'O Reborn abre e o jogo recomeça mais forte.', faz: function () {
      var raro = REBORN.itens.map(function (t) { return [t[0], W.ondeCai(t[0])]; }).filter(function (t) { return t[1].length; }).sort(function (a, b) { return a[1][0].media - b[1][0].media; })[0], g = W.guerreiro();
      var nvs = g ? (D.formas[g] || []).filter(function (f) { return f.fase === 'Reborn' && f.nv; }).map(function (f) { return String(f.nv); }) : [];
      var onde = raro ? raro[1].map(function (o) { return o.h; }).sort(function (a, b) { return a.nv - b.nv; })[0] : null;
      return ['O primeiro <a href="reborn.html">Reborn</a> vale do nível ' + REBORN.nv + ' ao ' + D.reborn.nivel_max + ' e só acontece uma vez. O nível volta a 1, e você ganha +' + W.n(D.reborn.vida_ki) + ' de vida e de ki máximos para sempre.',
        'Leve tudo o que ele pede na mochila. O que está no Depot não conta.',
        raro && onde ? 'O item mais difícil é ' + W.liga.item(raro[0], '', 28) + '. Ele cai a partir de <a href="cacadas.html#' + onde.id + '">' + esc(onde.n) + '</a>, de nível ' + onde.nv + '.' : '',
        'Depois de renascer, abrem as formas Reborn' + (nvs.length ? ' do ' + g + ', nos níveis ' + junta(nvs) : '') + '. Veja todas em <a href="guerreiros.html' + (g ? '#' + W.slug(g) : '') + '">Guerreiros</a>.'];
    } }
  ];
  function minhaFaixa() { var n = W.nivel(); if (!n) return -1; for (var i = 0; i < FAIXAS.length; i++) if (n >= FAIXAS[i].de && (!FAIXAS[i].ate || n < FAIXAS[i].ate)) return i; return -1; }
  function marcos(f) {
    var g = W.guerreiro(), l = {}, add = function (nv, html) { if (nv >= f.de && (!f.ate || nv < f.ate)) (l[nv] = l[nv] || []).push(html); };
    var peca = function (t) { var q = D.itens.filter(function (x) { return x.t === t.T && x.sl === 'body'; }), m = g && q.filter(function (x) { return x.ln === D.guerreiros[g].linha; })[0]; return m || q[0]; };
    if (g) (D.formas[g] || []).forEach(function (x) { if (x.fase === 'Fase 1' || x.fase === 'Ultra God') add(x.nv, elo('guerreiros.html#' + W.slug(g), W.img('looks/' + x.look + '.png', 38), x.fase === 'Fase 1' ? 'Forma ' + x.forma : 'Ultra God', x.fase === 'Fase 1' ? 'Evolua no botão Perfil' : 'No botão Reborn, depois do último passo')); });
    else {
      var quem = {}; TODOS.forEach(function (p) { (D.formas[p] || []).forEach(function (x) { if (x.fase === 'Fase 1') (quem[x.nv] = quem[x.nv] || []).push(p); }); });
      Object.keys(quem).forEach(function (nv) { add(+nv, elo('guerreiros.html', icone('personagem'), 'Nova forma', quem[nv].length === TODOS.length ? 'Para todos os guerreiros' : junta(quem[nv]))); });
    }
    add(50, elo('#morte', icone('bless'), 'A morte começa a custar', 'Compre as bênçãos'));
    add(REBORN.nv, elo('reborn.html', icone('reborn'), 'Reborn', 'Até o nível ' + D.reborn.nivel_max));
    D.chefes.forEach(function (b) { add(b.entra, W.liga.chefe(b.id, 'Chefe, ' + W.n(b.ouro) + ' de ouro', 38)); });
    D.tiers.forEach(function (t) { var x = peca(t); add(t.nv, elo('oficina.html', x ? W.itemImg(x.id, 34) : icone('forja'), 'Peças ' + t.fam, 'Equipamento do tier ' + t.T)); });
    D.pocoes.forEach(function (p) { add(p.nv, elo('itens.html#pocoes', W.img('itens/' + p.cid + '.png', 34), p.n, W.n(p.cura) + ' de ' + p.o)); });
    D.imbuements.graus.forEach(function (x, k) { add(x[1], elo('imbuements.html', icone('imbuements'), 'Imbuement ' + x[0], W.maiusc(W.imbueBonus(k)))); });
    add(20, elo('cidade.html#torneio', icone('ranking'), 'Torneios', 'Ouro de graça todo dia'));
    add(20, elo('cidade.html#guilda', icone('guilda'), 'Guilda', 'Já dá para fundar a sua'));
    add(50, elo('cidade.html#casas', icone('centralz'), 'Casas', 'Você já pode dar lance'));
    add(50, elo('cidade.html#moradores', icone('diaria'), 'Missão dos moradores', 'Dá um presente à sua escolha'));
    if (D.regras.liga) add(D.regras.liga.nv, elo('cidade.html#liga', icone('liga'), 'Liga Z', D.regras.liga.lutas + ' lutas por dia, com prêmio em coins'));
    add(150, elo('cidade.html#moradores', icone('diaria'), 'Segundo presente', 'Outra nuvem, aura ou dragão'));
    return Object.keys(l).map(Number).sort(function (a, b) { return a - b; }).map(function (nv) { return '<li><span class="nv">' + nv + '</span><div>' + l[nv].join('') + '</div></li>'; }).join('');
  }
  function faixas() {
    var eu = minhaFaixa(), abertas = W.$$('#faixas details').map(function (d) { return d.open; });
    $('#faixas').innerHTML = FAIXAS.map(function (f, i) {
      return '<details class="faixa' + (i === eu ? ' minha' : '') + '" id="faixa-' + (i + 1) + '"' + ((eu < 0 ? (abertas.length ? abertas[i] : !i) : i === eu) ? ' open' : '') + '><summary><span><b>' + f.t + '</b><small>' + f.r + '</small></span>' + (i === eu ? '<em>Você está aqui, no nível ' + W.nivel() + '</em>' : '') + '</summary><div class="dentro"><h3>O que fazer</h3><ul class="faz">' + f.faz().filter(Boolean).map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul><h3>O que abre</h3><ol class="linha-nv' + (f.ate ? '' : ' duas-col') + '">' + marcos(f) + '</ol></div></details>';
    }).join('');
    $('#roteiro-t').innerHTML = eu < 0 ? '<button type="button" class="btn fino" data-nivel>Dizer o meu nível</button> para abrir direto a parte que vale para você.' : 'A sua faixa já está aberta.' + (W.guerreiro() ? '' : ' <button type="button" class="btn fino" data-nivel>Escolher meu guerreiro</button> para ver as suas transformações.');
    $('#abre-nivel').innerHTML = eu < 0 ? '' : 'Você está no nível ' + W.nivel() + '. <a href="#faixa-' + (eu + 1) + '">Ver o que fazer ' + minus(FAIXAS[eu].t) + '</a>';
  }

  /* ---------- erros comuns ---------- */
  (function () {
    var cx = REBORN.itens.filter(function (t) { return W.itens[t[0]].cx; }), risco = D.oficina.desmontar['Incomum'], pior = risco && risco[risco.length - 1];
    $('#erros-l').innerHTML = [
      ['centralz', 'Gastar item do Codex sem perceber', 'Todo <a href="imbuements.html">Imbuement</a>, a <a href="oficina.html">forja</a> do +6 em diante e a subida de peça para Lendário consomem itens do Codex. Leia a descrição antes de confirmar. Se ela diz “Item do Codex”, veja primeiro se você já entregou os ' + D.codex[0].itens[0][1] + '.'],
      ['bless', 'Testar mapa novo sem bênção depois do 50', 'Uma morte leva XP e itens. Compre as 5 antes, e comece no Cauteloso.'],
      ['depot', 'Deixar o que o Reborn pede no Depot', 'Na hora de renascer só vale o que está na mochila. Passe tudo para ela antes de abrir a janela do <a href="reborn.html">Reborn</a>.'],
      cx.length ? ['reborn', 'Entregar tudo no Codex e esquecer do Reborn', 'O Codex destrói o que você entrega. O primeiro Reborn ainda pede ' + junta(cx.map(function (t) { return t[1] + ' de <a href="itens.html#' + t[0] + '">' + esc(W.itens[t[0]].n) + '</a>'; })) + '. Continue juntando depois dos ' + D.codex[0].itens[0][1] + '.'] : null,
      ['*itens/' + D.pocoes[0].cid, 'Curar só com magia', 'Cada cura gasta o ki que iria para os ataques. Deixe a poção na frente e a magia de cura só para o aperto.'],
      ['cacadas', 'Ficar no mapa fácil', 'Matar com um golpe é bom, mas no mapa fraco cada bicho dá pouca XP, e bater mais forte não faz nascer mais. Suba enquanto eles ainda caírem rápido e a vida aguentar.'],
      ['personagem', 'Esquecer de evoluir', 'A transformação não vem sozinha. Quando chegar ao nível, abra o Perfil e clique em Evoluir agora.'],
      pior ? ['forja', 'Desmontar peça boa', 'Peça Comum devolve metade dos fragmentos, sem risco. De Incomum para cima é uma aposta, e a peça some sempre. Nos tiers mais altos, a Incomum já tem ' + pior[2] + '% de chance de não devolver nada.'] : null
    ].filter(Boolean).map(function (e) { return '<li>' + icone(e[0]) + '<div><h3>' + e[1] + '</h3><p>' + e[2] + '</p></div></li>'; }).join('');
  })();
  $('#segue').innerHTML = ['cacadas', 'guerreiros', 'cidade', 'codex'].map(function (id) {
    var p; W.paginas.forEach(function (g) { g[1].forEach(function (x) { if (x[0] === id) p = x; }); });
    return p ? '<li><a href="' + p[0] + '.html"><img class="pix" src="' + W.icone(p[2]) + '" alt=""><span><b>' + p[1] + '</b><small>' + p[3] + '</small></span></a></li>' : '';
  }).join('');

  /* ---------- tudo que muda com o leitor ---------- */
  function tudo() { turma(); destinos(); barra(); sugere(); regua(); faixas(); }
  tudo(); W.aoMudarJogador(tudo);

  /* o texto entra depois do navegador ler o endereço: rola de novo até a parte pedida */
  function vai() {
    var id = W.hash(), e = id && document.getElementById(id); if (!e) return;
    if (e.tagName === 'DETAILS') e.open = true;
    e.scrollIntoView();
  }
  addEventListener('hashchange', vai); vai();
  if (location.hash && document.readyState !== 'complete') addEventListener('load', function () { setTimeout(vai, 60); });

  /* o índice acende a parte que está na tela */
  if (window.IntersectionObserver) {
    var links = {}; W.$$('.indice a').forEach(function (a) { links[a.getAttribute('href').slice(1)] = a; });
    var vistas = {}, obs = new IntersectionObserver(function (l) {
      l.forEach(function (x) { vistas[x.target.id] = x.isIntersecting; });
      var atual = Object.keys(links).filter(function (id) { return vistas[id]; })[0];
      Object.keys(links).forEach(function (id) { if (id === atual) links[id].setAttribute('aria-current', 'true'); else links[id].removeAttribute('aria-current'); });
    }, { rootMargin: '-25% 0px -60% 0px' });
    Object.keys(links).forEach(function (id) { var s = document.getElementById(id); if (s) obs.observe(s); });
  }
})();
