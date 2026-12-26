/* Magias: tabela, comparador, desenho das áreas e a ficha de cada uma (magias.html#genki-dama).
   A lista completa existe por guerreiro em D.magias. Quem ainda não tem lista vê só os desenhos de D.areas. */
(function () {
  'use strict';
  var W = window.W, D = W.d, $ = W.$, esc = W.esc;
  var GUERREIROS = Object.keys(D.guerreiros), IDS = Object.keys(D.areas), LADOS = ['Cima', 'Direita', 'Baixo', 'Esquerda'];      // a ordem dos lados nos dados
  var TIPOS = { ataque: ['Ataque', 'Ataques'], cura: ['Cura', 'Curas'], suporte: ['Apoio', 'Apoios'] };
  var temLista = function (g) { return !!(D.magias[g] && D.magias[g].length); };
  var LISTAS = GUERREIROS.filter(temLista);
  var quem = W.guerreiro() || LISTAS[0] || GUERREIROS[0];
  var tipo = '', busca = '', soMinhas = false, tab = null;

  /* ---------- áreas ---------- */
  function quadros(a, lado) { return ((a && a.q[a.gira ? lado || 0 : 0]) || []).filter(function (q) { return q[0] || q[1]; }); }      // sem o quadrado do próprio jogador
  function longe(a) { return quadros(a).reduce(function (m, q) { return Math.max(m, Math.abs(q[0]), Math.abs(q[1])); }, 0); }
  var EXT = IDS.reduce(function (m, k) { return Math.max(m, longe(D.areas[k])); }, 1);
  var desenhada = function (a) { return a && (a.alvo ? a.alc > 0 : quadros(a).length > 0); };
  /* desenho em SVG: 10 unidades = 1 quadrado. raio = quantos quadrados cabem do jogador até a borda.
     pequeno = figura de lista: sem o alcance, com o jogador e o alvo maiores para dar para ver */
  function desenho(a, lado, raio, grade, pequeno) {
    var n = raio * 2 + 1, u = function (v) { return (v + raio) * 10; }, c = u(0) + 5, h = '', i;
    if (grade) { var d = ''; for (i = 1; i < n; i++) d += 'M0 ' + i * 10 + 'H' + n * 10 + 'M' + i * 10 + ' 0V' + n * 10; h += '<path class="gr" d="' + d + '"/>'; }
    if (a.alvo) {
      var x = pequeno ? 3 : Math.max(2, Math.round(a.alc * .5)), y = pequeno ? -3 : -Math.max(1, Math.round(a.alc * .4)), l = (a.alc * 2 + 1) * 10;
      if (!pequeno) h += '<rect class="alc" x="' + u(-a.alc) + '" y="' + u(-a.alc) + '" width="' + l + '" height="' + l + '" rx="4"/>';
      h += '<path class="mira" d="M' + c + ' ' + c + 'L' + (u(x) + 5) + ' ' + (u(y) + 5) + '"/><circle class="alvo" cx="' + (u(x) + 5) + '" cy="' + (u(y) + 5) + '" r="' + (pequeno ? 11 : 7) + '"/>';
    } else h += quadros(a, lado).map(function (q) { return '<rect class="hit" x="' + (u(q[0]) + .8) + '" y="' + (u(q[1]) + .8) + '" width="8.4" height="8.4" rx="2.6"/>'; }).join('');
    return '<svg viewBox="0 0 ' + n * 10 + ' ' + n * 10 + '" aria-hidden="true" focusable="false">' + h + '<path class="eu" transform="translate(' + c + ' ' + c + ') rotate(' + (a.gira ? (lado || 0) * 90 : 0) + ') scale(' + (pequeno ? (a.alvo ? 2 : 1.4) : a.alvo ? 1.4 : 1) + ')" d="M0 -5.2L4.6 4.2H-4.6Z"/></svg>';
  }
  var mini = function (a, px) { px = px || 38; return desenhada(a) ? '<span class="mini-r" style="--px:' + px + 'px">' + (px > 100 ? desenho(a, 0, a.alvo ? a.alc + 1 : EXT + 1, true) : desenho(a, 0, a.alvo ? 6 : EXT, false, true)) + '</span>' : ''; };
  function descreve(a) {                                          // o desenho em palavras, tirado das coordenadas
    if (a.alvo) return a.alc ? 'Um alvo só, a até ' + W.plural(a.alc, 'quadrado', 'quadrados') : 'Um alvo só';
    var q = quadros(a), n = q.length; if (!n) return 'Área sem desenho nos dados do jogo';
    if (!a.gira) return n + ' quadrados em volta de você';
    var larg = Math.max.apply(null, q.map(function (p) { return p[0]; })) * 2 + 1, fundo = longe(a);
    return n + ' quadrados à frente, ' + (larg === 1 ? 'em linha reta' : larg * fundo === n ? larg + ' de largura por ' + fundo + ' de fundo' : 'até ' + larg + ' de largura e ' + fundo + ' de fundo');
  }
  var areaDe = function (m) { return D.areas[m.id] || (m.tipo === 'ataque' ? { alvo: !!m.alvo, alc: m.alcance || 0, gira: false, q: [[]] } : null); };
  var umAlvo = function (m) { return areaDe(m).alvo; };
  /* atraso = segundos entre usar e o golpe cair. TARDE: acima disso, em caçada, o bicho já não está ali. AVISA: daqui em diante a janela da magia no jogo avisa */
  var TARDE = 3, AVISA = 2.5, atraso = function (m) { var a = areaDe(m); return a && !a.alvo ? a.atraso || 0 : 0; }, tardia = function (m) { return atraso(m) > TARDE; };
  var cabem = function (m) { return umAlvo(m) ? 1 : quadros(areaDe(m)).length || 1; };       // o máximo de bichos que ela acerta

  /* ---------- magias ---------- */
  var porKi = function (m) { return m.forca && m.ki ? m.forca / m.ki * 1000 : null; };
  /* trava = segundos em que nenhum outro ataque sai depois dela (quase todas: 1 s). rende = força por segundo de trava, que é o que conta na barra */
  var trava = function (m) { return m.trava || 1; }, rende = function (m) { return m.forca / trava(m); };
  var porSeg = function (m) { return m.forca && m.rec ? m.forca / m.rec : null; };
  var seg = function (s) { return W.dec(s, 1) + ' s'; };
  var ataques = function (g) { return (D.magias[g] || []).filter(function (m) { return m.tipo === 'ataque' && m.forca; }); };
  function acha(id) {
    var gs = [quem].concat(GUERREIROS), r = null;
    gs.some(function (g) { return (D.magias[g] || []).some(function (m) { if (m.id === id) { r = { g: g, m: m }; return true; } }); });
    return r;
  }
  function resumo(m) {
    if (m.tipo === 'ataque') return descreve(areaDe(m));
    return m.efeito || (m.dura ? 'Apoio que dura ' + seg(m.dura) : TIPOS[m.tipo][0]);
  }
  var figura = function (id, px) { return W.img('magias/' + id + '.png', px || 42); };
  var liga = function (id, nome, sub, px) { return '<a class="elo" href="#' + id + '">' + figura(id, px) + '<span>' + esc(nome) + (sub ? '<small>' + sub + '</small>' : '') + '</span></a>'; };
  var maior = function (l, f) { return l.reduce(function (a, b) { return !a || f(b) > f(a) || (f(b) === f(a) && b.rec < a.rec) ? b : a; }, null); };       // no empate, a que recarrega antes
  var forca = function (m) { return m.forca; };

  /* ---------- escolha do guerreiro ---------- */
  function mostraQuem() { $('#quem').innerHTML = W.classesHtml(quem); }
  $('#quem').onclick = function (e) { var b = e.target.closest('[data-g]'); if (b) troca(b.dataset.g); };
  function troca(g) {
    quem = g; mostraQuem();
    var tem = temLista(g), d = $('#desenhos-cx'), b = $('#barra-cx');
    $('#com-lista').hidden = !tem; $('#sem-lista').hidden = tem;
    if (tem) { b.parentNode.insertBefore(b, d); melhores(); tabela(); iniciaComparador(); }
    else {
      b.parentNode.insertBefore(d, b);
      $('#sem-lista').innerHTML = '<div class="falta"><img src="img/arte/retrato_' + W.slug(g) + '.png" alt=""><div><h2>A lista do ' + g + ' ainda não foi montada</h2><p>Ainda não sabemos o nível, o ki e a força das magias dele. O que já dá para ver é o desenho da área de ' + W.n(IDS.length) + ' magias do jogo, logo abaixo. Os dados não dizem de qual guerreiro cada uma é.</p>' +
        (LISTAS.length ? '<div class="chips">' + LISTAS.map(function (o) { return '<button type="button" class="btn" data-ir="' + o + '">Ver as magias do ' + o + '</button>'; }).join('') + '</div>' : '') + '</div></div>';
    }
    $('#atalhos').innerHTML = (tem ? '<a href="#comparar">Comparar</a>' : '') + '<a href="#barra">Barra de ações</a><a href="#desenhos">Desenhos</a>';
  }
  $('#sem-lista').onclick = function (e) { var b = e.target.closest('[data-ir]'); if (b) troca(b.dataset.ir); };

  /* ---------- o melhor para o nível ---------- */
  function melhores() {
    var cx = $('#melhores'), n = W.nivel();
    if (!$('#nv-m')) {
      cx.innerHTML = '<div class="melhores"><div class="nv-cx"><label for="nv-m">Seu nível</label><input id="nv-m" type="number" inputmode="numeric" min="1" max="' + W.NIVEL_MAX + '" placeholder="?"></div><ul id="melhores-l"></ul></div><p class="nota" id="melhores-n"></p>';
      $('#nv-m').oninput = function () { W.setNivel(this.value); };
    }
    if (document.activeElement !== $('#nv-m')) $('#nv-m').value = n || '';
    if (!n) { $('#melhores-n').innerHTML = ''; $('#melhores-l').innerHTML = '<li class="pede">Diga o seu nível para ver aqui os ataques que mais rendem e o próximo que abre.</li>'; return; }
    var meus = ataques(quem).filter(function (m) { return m.nv <= n; }), um = maior(meus.filter(umAlvo), rende), areas = meus.filter(function (m) { return !umAlvo(m) && !tardia(m); });
    var livres = areas.filter(function (m) { return !m.nota; }), area = maior(livres.length ? livres : areas, function (m) { return rende(m) * Math.min(5, cabem(m)); }), rapida = maior(areas, function (m) { return m.forca * Math.min(5, cabem(m)) / m.rec; }), prox = D.magias[quem].filter(function (m) { return m.nv > n; }).sort(function (a, b) { return a.nv - b.nv; });
    var carta = function (t, m, sub) { return m ? '<li><a href="#' + m.id + '">' + figura(m.id, 48) + '<span><small>' + t + '</small><b>' + esc(m.n) + '</b><small>' + sub + '</small></span></a></li>' : ''; };
    var dados = function (m) { return 'Força ' + W.dec(m.forca, 1) + (umAlvo(m) ? '' : ' em ' + cabem(m) + ' quadrados') + (m.rec > 1 ? ', recarga ' + seg(m.rec) : '') + (trava(m) > 1 ? ', trava os ataques por ' + seg(trava(m)) : '') + (atraso(m) >= AVISA ? ', cai ' + seg(atraso(m)) + ' depois' : ''); };
    var sobra = meus.filter(tardia);
    $('#melhores-n').innerHTML = sobra.length ? sobra.map(function (m) { return 'A <a href="#' + m.id + '">' + esc(m.n) + '</a>'; }).join(' e ') + (sobra.length > 1 ? ' ficam' : ' fica') + ' fora desta escolha: o golpe só cai ' + seg(atraso(sobra[0])) + ' depois do uso, e em caçada quase sempre já não há bicho ali.' : areas.filter(function (m) { return m.nota && m !== area && rende(m) > rende(area); }).map(function (m) { return 'A <a href="#' + m.id + '">' + esc(m.n) + '</a> fica fora desta escolha. ' + esc((m.medido ? m.medido + ' ' : '') + m.nota); }).join(' ');
    $('#melhores-l').innerHTML = carta('Rende mais em um alvo', um, um && dados(um)) + carta('Rende mais em área', area, area && dados(area)) + (rapida && rapida !== area ? carta('Melhor área para repetir', rapida, dados(rapida)) : '') +
      (prox[0] ? carta('Próxima que abre', prox[0], 'Nível ' + prox[0].nv + (prox[0].forca ? ', força ' + W.dec(prox[0].forca, 1) : ', ' + TIPOS[prox[0].tipo][0].toLowerCase()) + (prox[1] && prox[1].nv === prox[0].nv ? ', junto com ' + prox.filter(function (m) { return m !== prox[0] && m.nv === prox[0].nv; }).map(function (m) { return esc(m.n); }).join(' e ') : '')) : '');
  }

  /* ---------- tabela ---------- */
  $('#tipos').innerHTML = '<button type="button" class="chip" data-t="" aria-pressed="true">Todas</button>' + Object.keys(TIPOS).map(function (t) { return '<button type="button" class="chip" data-t="' + t + '" aria-pressed="false">' + TIPOS[t][1] + '</button>'; }).join('');
  $('#tipos').onclick = function (e) { var b = e.target.closest('[data-t]'); if (!b) return; tipo = b.dataset.t; W.$$('.chip', this).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); tabela(); };
  $('#q').oninput = function () { busca = this.value; filtra(); };
  $('#so-minhas').onchange = function () { soMinhas = this.checked; if (soMinhas && !W.nivel()) W.abreNivel(); filtra(); };
  $('#selos-tab').innerHTML = W.selo('tela') + W.selo('jogo');
  function filtra() {
    var q = W.sem(busca.trim()), n = W.nivel();
    if (tab) tab.filtra(function (m) {
      if (tipo && m.tipo !== tipo) return false;
      if (soMinhas && n && m.nv > n) return false;
      return !q || W.sem(m.n + ' ' + resumo(m) + ' ' + TIPOS[m.tipo][0]).indexOf(q) >= 0;
    });
  }
  function tabela() {
    var ata = !tipo || tipo === 'ataque', traco = '<span class="suave">–</span>', cx = document.createElement('div');
    var num = function (f, casas) { return function (m) { var v = f(m); return v === null || v === undefined ? traco : W.dec(v, casas); }; };
    var c = [
      { t: 'Magia', o: function (m) { return m.n; }, f: function (m) { return liga(m.id, m.n, esc(resumo(m))) + '<span class="mini">' + W.n(m.ki) + ' de ki, recarga ' + seg(m.rec) + (porKi(m) ? ', ' + W.dec(porKi(m), 0) + ' por mil de ki' : '') + '</span>'; } },
      { t: 'Nível', n: 1, o: function (m) { return m.nv; }, f: function (m) { return '<b class="ouro">' + m.nv + '</b>'; } }
    ];
    if (!tipo) c.push({ t: 'Tipo', largo: 1, o: function (m) { return TIPOS[m.tipo][0]; }, f: function (m) { return TIPOS[m.tipo][0]; } });
    if (ata) c.push(
      { t: 'Força', n: 1, desc: 1, o: function (m) { return m.forca || null; }, f: function (m) { return m.forca ? '<b>' + W.dec(m.forca, 1) + '</b>' : traco; } },
      { t: 'Quadrados', n: 1, largo: 1, desc: 1, o: function (m) { return m.tipo === 'ataque' ? cabem(m) : null; }, f: function (m) { return m.tipo === 'ataque' ? '<span class="qd">' + cabem(m) + mini(areaDe(m)) + '</span>' : traco; } });
    c.push({ t: 'Ki', n: 1, largo: 1, o: function (m) { return m.ki; }, f: function (m) { return W.n(m.ki); } }, { t: 'Recarga', n: 1, largo: 1, o: function (m) { return m.rec; }, f: function (m) { return seg(m.rec); } });
    if (ata) c.push(
      { t: 'Força por<br>mil de ki', n: 1, largo: 1, desc: 1, o: porKi, f: num(porKi, 0) },
      { t: 'Força por<br>segundo', n: 1, largo: 1, desc: 1, o: porSeg, f: num(porSeg, 1) });
    $('#tabela').innerHTML = ''; $('#tabela').appendChild(cx);
    tab = W.tabela(cx, {
      linhas: D.magias[quem], ordem: 1, por: 100, colunas: c,
      conta: function (n) { $('#conta').textContent = W.plural(n, 'magia do ', 'magias do ') + quem; },
      vazio: 'Nenhuma magia com esses filtros. Tire um deles e tente de novo.',
      classe: function (m) { var n = W.nivel(); return n && m.nv > n ? 'longe' : ''; },
      antes: function (m, ant, o) {
        var n = W.nivel(); if (!n || o.coluna !== 1) return '';
        var passou = o.desc ? m.nv <= n && (!ant || ant.nv > n) : m.nv > n && (!ant || ant.nv <= n);
        return passou ? 'Você está aqui, no nível ' + n : '';
      }
    });
    filtra();
  }

  /* ---------- comparador ---------- */
  var comp = [], bichos = 5;
  function iniciaComparador(escolhidas) {
    var l = ataques(quem), n = W.nivel() || D.reborn.passos[0].nv, meus = l.filter(function (m) { return m.nv <= n; });      // sem nível, começa pelo nível em que dá para renascer
    var areas = meus.filter(function (m) { return !umAlvo(m) && !tardia(m); }).sort(function (a, b) { return b.nv - a.nv; });
    comp = (escolhidas || [maior(meus.filter(umAlvo), rende)].concat(areas.slice(0, 2)).concat(meus.slice().sort(function (a, b) { return b.forca - a.forca; }).concat(l)).filter(Boolean).map(function (m) { return m.id; })).filter(function (x, i, t) { return x && t.indexOf(x) === i; }).slice(0, 3);
    var op = function (sel, vazia) {
      var g = function (nome, f) { return '<optgroup label="' + nome + '">' + l.filter(f).map(function (m) { return '<option value="' + m.id + '"' + (m.id === sel ? ' selected' : '') + '>' + esc(m.n) + ' (nível ' + m.nv + ')</option>'; }).join('') + '</optgroup>'; };
      return (vazia ? '<option value="">Nenhuma</option>' : '') + g('Um alvo', umAlvo) + g('Área', function (m) { return !umAlvo(m); });
    };
    $('#comparador').innerHTML = '<div class="comp-m"><div class="comp-sel">' + [0, 1, 2].map(function (i) { return '<label><span>' + ['Primeira', 'Segunda', 'Terceira'][i] + '</span><select class="escolha" data-c="' + i + '">' + op(comp[i], i === 2) + '</select></label>'; }).join('') + '</div>' +
      '<div class="comp-n"><label for="qb">Bichos juntos</label><input type="range" id="qb" min="1" max="12" value="' + bichos + '"><output id="qb-n" for="qb"></output></div><div id="comp-l"></div><div class="texto" id="comp-t"></div></div>';
    compara();
  }
  function frase(a, s) {                                          // área a contra alvo único s
    var teto = cabem(a), nf = Math.floor(rende(s) / rende(a) + 1e-9) + 1, nk = a.ki && s.ki ? Math.max(1, Math.ceil(porKi(s) / porKi(a) - 1e-9)) : 0, A = 'A <b>' + esc(a.n) + '</b>', S = 'a <b>' + esc(s.n) + '</b>';
    var t = (rende(a) > rende(s) ? A + ' já rende mais que ' + S + ' com um bicho só' : nf > teto ? A + ' não rende mais que ' + S + ' nem com o desenho cheio' : A + ' passa d' + S + ' a partir de <b>' + W.n(nf) + ' bichos</b>') + (trava(a) > 1 || trava(s) > 1 ? ', descontado o tempo em que cada uma trava os ataques.' : '.');
    if (nk) t += nk === 1 ? ' Por ki gasto, ' + (porKi(a) > porKi(s) + 1e-9 ? 'também rende mais.' : 'as duas rendem igual com um bicho e a área rende mais daí em diante.') : nk > teto ? ' Por ki gasto, ela nunca rende igual.' : ' Para render o mesmo por ki gasto, precisa de <b>' + W.n(nk) + '</b>.';
    return t;
  }
  function compara() {
    var l = comp.map(function (id) { return id && acha(id); }).filter(Boolean).map(function (x) { return x.m; });
    l = l.filter(function (m, i) { return l.indexOf(m) === i; });
    var total = function (m, n) { return rende(m) * Math.min(n, cabem(m)); }, teto = Math.max.apply(null, l.map(function (m) { return total(m, 12); })), melhor = Math.max.apply(null, l.map(function (m) { return total(m, bichos); }));
    $('#qb-n').textContent = bichos;
    $('#comp-l').innerHTML = l.map(function (m) {
      var t = total(m, bichos);
      return '<div class="comp-r' + (t === melhor ? ' melhor' : '') + '">' + mini(areaDe(m), 64) + '<div class="cr-n">' + liga(m.id, m.n, 'Força ' + W.dec(m.forca, 1) + ', ' + W.n(m.ki) + ' de ki, recarga ' + seg(m.rec) + (atraso(m) >= 1 ? ', cai ' + seg(atraso(m)) + ' depois' : ''), 34) + '</div>' +
        '<div class="cr-b"><div class="barra"><i style="width:' + (t / teto * 100).toFixed(1) + '%"></i></div><span>Força somada <b>' + W.dec(t * trava(m), 1) + '</b></span>' + (trava(m) > 1 ? '<span>Trava os ataques por ' + seg(trava(m)) + ': rende <b>' + W.dec(t, 1) + '</b> por segundo</span>' : '') + '<span>Por mil de ki <b>' + (m.ki ? W.dec(t * trava(m) / m.ki * 1000, 0) : '–') + '</b></span></div></div>';
    }).join('');
    var areas = l.filter(function (m) { return !umAlvo(m); }), uns = l.filter(umAlvo), fr = [];
    areas.forEach(function (a) { uns.forEach(function (s) { fr.push(frase(a, s)); }); });
    if (!fr.length && l.length > 1) { var o = l.slice().sort(function (a, b) { return rende(b) - rende(a); }), tr = trava(o[0]) > 1 || trava(o[1]) > 1; fr.push('A <b>' + esc(o[0].n) + '</b> ' + (tr ? 'rende ' : 'bate ') + (rende(o[0]) === rende(o[1]) ? 'igual à ' : W.dec((rende(o[0]) / rende(o[1]) - 1) * 100, 0) + '% mais que a ') + '<b>' + esc(o[1].n) + '</b> em cada bicho' + (tr ? ', já descontando o tempo em que cada uma trava os ataques' : '') + '.'); }
    $('#comp-t').innerHTML = '<ul>' + fr.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul><p class="nota">O ritmo da caçada diz quantos bichos vêm por canto: ' + D.regras.ritmos.map(function (r) { return r[1] + ' no ' + r[0]; }).join(', ').replace(/, ([^,]*)$/, ' e $1') + '. Conte só os que cabem no desenho da área. A conta divide a força pelo tempo em que a magia trava os outros ataques, e não pela recarga. Por isso o valor pode ser diferente da “Força por segundo” da tabela. Passada a trava, as outras magias saem enquanto ela recarrega.</p>';
  }
  $('#comparador').addEventListener('input', function (e) {
    if (e.target.id === 'qb') { bichos = +e.target.value; compara(); }
    if (e.target.dataset.c !== undefined) { comp[+e.target.dataset.c] = e.target.value; compara(); }
  });

  /* ---------- a barra ---------- */
  var recs = D.pocoes.map(function (p) { return p.rec; }), r0 = Math.min.apply(null, recs), r1 = Math.max.apply(null, recs);
  $('#pocoes').innerHTML = 'As poções não usam esses relógios. Cada uma tem a própria recarga, de ' + (r0 === r1 ? seg(r0) : W.dec(r0, 1) + ' a ' + seg(r1)) + '. Curar com <a href="itens.html#pocoes">poção</a> não gasta ki, e ele sobra para os ataques.';
  (function () {                                                   // as que travam os outros ataques por mais de 1 s
    var l = []; Object.keys(D.magias).forEach(function (g) { ataques(g).forEach(function (m) { if (trava(m) > 1) l.push(m); }); });
    if (!l.length) { $('#trava').hidden = true; return; }
    l.sort(function (a, b) { return trava(b) - trava(a) || a.nv - b.nv; });
    var t = l.map(function (m) { return '<a href="#' + m.id + '">' + esc(m.n) + '</a> (' + seg(trava(m)) + ')'; });
    $('#trava').innerHTML = '<b>Algumas magias travam o relógio do ataque por mais tempo:</b> ' + (t.length > 1 ? t.slice(0, -1).join(', ') + ' e ' : '') + t[t.length - 1] + '. Enquanto isso, nenhum outro ataque sai. Por isso a que bate mais por uso nem sempre é a que rende mais na barra.';
  })();
  (function () {                                                   // o que sobe o Nível de Ki, com o que já foi medido
    var t = (D.imbuements.testes || []).filter(function (x) { return x.efeito === 'Poder de ki'; })[0], s = D.reborn.subida || {}; if (!t) return;
    $('#ler-ki').hidden = false;
    $('#selos-tab').innerHTML += W.selo('medido');
    $('#ler-ki').innerHTML = '<b>Dá para subir o Nível de Ki</b> com o <a href="imbuements.html">Imbuement</a> de Poder de ki, na arma, com o anel do seu tier e com o conjunto de peças da mesma <a href="oficina.html#conjuntos">equipe</a>. Num teste com um ' + t.guerreiro + ' no nível ' + t.nv + ', o Imbuement ' + D.imbuements.graus[t.grau][0] + ' aumentou em ' + W.dec(t.dano, 1) + '% o dano que a janela mostra, em todas as magias.' + (s.ki_do_conjunto ? ' Em outro, vestir o conjunto ' + esc(D.tiers[0].fam) + ' inteiro somou ' + s.ki_do_conjunto + ' no Nível de Ki.' : '');
  })();
  $('#ler-res').hidden = !D.bichos.some(function (b) { return W.resiste(b) > 0; });
  (function () {                                                   // a magia de área que mais demora para cair
    var l = []; Object.keys(D.magias).forEach(function (g) { ataques(g).forEach(function (m) { if (atraso(m) >= AVISA) l.push(m); }); });
    var m = l.sort(function (x, y) { return atraso(y) - atraso(x); })[0]; if (!m) { $('#demora').hidden = true; return; }
    $('#demora').innerHTML = 'Nem todo golpe cai na hora. O da <a href="#' + m.id + '">' + esc(m.n) + '</a> ' + (tardia(m) ? 'só ' : '') + 'cai <b>' + seg(atraso(m)) + ' depois</b>. ' + (tardia(m) ? 'Em caçada, quase sempre já não há bicho ali, então não gaste ki com ela.' : 'Ele acerta quem estiver no desenho nessa hora.');
  })();
  $('#selos-barra').innerHTML = W.selo('medido') + W.selo('tela');
  /* bicho fraco pede uma barra, bicho forte pede outra: o teste está em barra_teste, no fixo.json */
  (function () {
    var T = D.barra_teste || {}, h = W.cacadas[T.cacada], por = function (n) { return (D.magias[T.guerreiro] || []).filter(function (m) { return m.n === n; })[0]; };
    var a = por(T.area), u = por(T.um), g = por(T.grande), o = por(T.outra); if (!h || !a || !u || !g || !o) return;
    var elo = function (m) { return '<a href="#' + m.id + '">' + esc(m.n) + '</a>'; }, vida = function (h) { return Math.max.apply(null, h.mon.map(function (b) { return W.bichos[b].hp; })); }, E = T.empate && W.cacadas[T.empate.cacada];
    var minimo = Math.max(2, Math.floor(u.forca / a.forca) + 1);
    $('#qual-barra').hidden = false;
    $('#qual-l').innerHTML = '<table class="tabela simples"><thead><tr><th>Magia do ' + T.guerreiro + '</th><th>O bicho cai num golpe</th><th>O bicho aguenta vários</th></tr></thead><tbody>' + [
      ['Área sem recarga', elo(a), 'Com 2 bichos ou mais, ou com o alvo abaixo de 80% da vida', 'Só com ' + minimo + ' ou mais'],
      ['Mais forte em um alvo', elo(u), 'Só com o alvo acima de 80% da vida', '<b class="ouro">Sempre</b>, sem condição'],
      ['Área com recarga', elo(g), 'Ainda não medimos', 'Com 2 bichos ou mais']
    ].map(function (l) { return '<tr><td class="nome"><b>' + l[0] + '</b><br>' + l[1] + '</td><td>' + l[2] + '</td><td>' + l[3] + '</td></tr>'; }).join('') + '</tbody></table>';
    $('#qual-t').innerHTML = '<p>As magias do quadro são as do ' + T.guerreiro + ' no nível do teste. Em outro nível, o número de bichos pode mudar: veja o seu na <a href="guia.html#barra">barra de exemplo do Guia</a>.</p><p>Num teste com um ' + T.guerreiro + ' no Reborn ' + T.reborn + ', do nível ' + T.de + ' ao ' + T.ate + ', a caçada foi a <a href="cacadas.html#' + h.id + '">' + esc(h.n) + '</a>, com bichos de até ' + W.n(vida(h)) + ' de vida. A barra de bicho fraco fez <b>' + W.dec(T.antes, 1) + ' abates por minuto</b>. A de bicho forte fez <b>' + W.dec(T.depois, 1) + '</b>, ' + W.dec((T.depois / T.antes - 1) * 100, 0) + '% a mais. Foram só ' + T.rodadas + ' rodadas curtas de cada, mas a diferença apareceu em todas.' + (T.longo ? ' Depois, em ' + T.longo.minutos + ' minutos seguidos, a barra de bicho forte fez ' + W.dec(T.longo.por_minuto, 1) + ' por minuto.' : '') + '</p>' +
      '<p>São dois motivos. A ' + elo(a) + ' pegava em média ' + W.dec(T.por_uso, 1) + ' bicho por uso, e num bicho só a ' + elo(u) + ' bate ' + W.dec(u.forca / a.forca, 1) + ' vezes mais. Além disso, a barra de bicho forte usa a ' + elo(g) + ', que estava desligada na outra. Numa medida curta, só ligar ela já deu boa parte do ganho.</p>' +
      (E ? '<p>Na <a href="cacadas.html#' + E.id + '">' + esc(E.n) + '</a>, com ' + W.n(vida(E)) + ' de vida, ligar ou não a ' + elo(g) + ' e a ' + elo(o) + ' na barra de bicho fraco deu no mesmo: de ' + T.empate.de + ' a ' + T.empate.ate + ' por minuto. A barra de bicho forte ainda não foi testada ali.</p>' : '');
    $('#qual-s').innerHTML = W.selo('medido');
  })();

  /* a barra do nível 400, com a magia forte: medidas.forte.barra, no fixo.json */
  (function () {
    var X = W.forte(), f = X && X.f, b = f && f.barra, h = b && W.cacadas[b.cacada]; if (!h) return;
    var por = function (n) { return (D.magias[f.guerreiro] || []).filter(function (m) { return m.n === n; })[0]; }, a = por(b.area), r = por(b.reserva), u = por(b.um), k = por(b.ki), p = D.pocoes.filter(function (x) { return x.n === b.pocao; })[0]; if (!a || !r || !u || !k || !p) return;
    var elo = function (m) { return '<a href="#' + m.id + '">' + esc(m.n) + '</a>'; }, vidas = X.l.reduce(function (s, x) { return s.concat(x.h.mon.map(function (m) { return W.bichos[m].hp; })); }, []), milhar = function (v) { return Math.round(v / 1000) + ' mil'; };
    $('#barra-400').hidden = false;
    $('#b400-h').textContent = 'Do nível ' + f.nv + ' em diante: a ' + b.area + ' na frente';
    $('#b400-t').innerHTML = '<p>Com a ' + elo(a) + ', uma barra só serviu para todas as caçadas do teste, com bichos de ' + milhar(Math.min.apply(null, vidas)) + ' a ' + milhar(Math.max.apply(null, vidas)) + ' de vida. A poção de vida e as curas continuam no lugar de sempre. O resto fica nesta ordem:</p>';
    $('#b400-l').innerHTML = '<table class="tabela simples"><thead><tr><th>Ação, na ordem</th><th>Quando</th></tr></thead><tbody>' + [
      ['<a href="itens.html#pocoes">' + esc(p.n) + '</a>', 'Ki até ' + b.pocao_ate + '%'],
      [elo(k), 'Ki até ' + b.ki_ate + '%'],
      [elo(a), 'Com 1 bicho ou mais'],
      [elo(r), 'Com 1 bicho ou mais'],
      [elo(u), '<b class="ouro">Sempre</b>, sem condição']
    ].map(function (l, i) { return '<tr><td class="nome">' + (i + 1) + '. ' + l[0] + '</td><td>' + l[1] + '</td></tr>'; }).join('') + '</tbody></table>';
    $('#b400-n').innerHTML = '<p>O cuidado é com o ki. A ' + esc(a.n) + ' gasta ' + W.n(a.ki) + ' por uso, e uma ' + esc(p.n) + ' devolve ' + W.n(p.cura) + '. Por isso a condição do ki é tão alta. A ' + esc(r.n) + ' gasta só ' + W.n(r.ki) + ' e fica de reserva.</p>' +
      '<p>Em <a href="cacadas.html#' + h.id + '">' + esc(h.n) + '</a>, no Insano, esta barra fez <b>' + b.depois + ' abates por minuto</b>, em ' + b.rodadas[1] + ' rodadas. A barra de antes, sem a ' + esc(a.n) + ', fez ' + b.antes + ', em ' + b.rodadas[0] + '.' + (b.sem_ki ? ' Só pôr a ' + esc(a.n) + ', sem mudar a poção nem usar a ' + esc(k.n) + ', deu ' + b.sem_ki[0] + ', em ' + b.sem_ki[1] + '. O resto do ganho veio do ki.' : '') + ' <a href="cacadas.html#ritmo-400">Ver onde ela rendeu mais</a></p>';
    $('#b400-s').innerHTML = W.selo('medido') + W.selo('tela');
  })();

  /* ---------- todos os desenhos ---------- */
  var chave = function (a) { return a.alvo ? 'alvo' : quadros(a).length ? a.gira + JSON.stringify(quadros(a).slice().sort(function (p, q) { return p[0] - q[0] || p[1] - q[1]; })) : 'sem'; };
  var grupos = (function () {
    var m = {}; IDS.forEach(function (k) { var c = chave(D.areas[k]); (m[c] = m[c] || []).push(k); });
    return Object.keys(m).map(function (c) { return { c: c, ids: m[c].sort(function (a, b) { return D.areas[b].alc - D.areas[a].alc || a.localeCompare(b); }) }; })
      .sort(function (a, b) { return (a.c === 'sem') - (b.c === 'sem') || (a.c === 'alvo') - (b.c === 'alvo') || quadros(D.areas[b.ids[0]]).length - quadros(D.areas[a.ids[0]]).length; });
  })();
  function deQuem(id) { return LISTAS.map(function (g) { var m = D.magias[g].filter(function (x) { return x.id === id; })[0]; return m ? g + ', nível ' + m.nv : ''; }).filter(Boolean).join('; '); }
  function desenhos() {
    var q = W.sem($('#qd').value.trim()), h = '';
    grupos.forEach(function (g) {
      var ids = g.ids.filter(function (k) { return !q || W.sem(D.areas[k].n).indexOf(q) >= 0; }); if (!ids.length) return;
      var a = D.areas[g.ids[0]];
      h += '<section class="dz">' + (g.c === 'sem' ? '<span class="mini-r vazia" style="--px:132px">?</span>' : mini(a, 132)) + '<div><h3>' + (g.c === 'alvo' ? 'Um alvo só' : g.c === 'sem' ? 'Sem desenho nos dados do jogo' : descreve(a)) + ' <small>' + W.plural(ids.length, 'magia', 'magias') + '</small></h3><ul class="elos">' + ids.map(function (k) {
        var x = D.areas[k], sub = [g.c === 'alvo' ? (x.alc ? 'até ' + x.alc + ' quadrados' : '') : '', deQuem(k)].filter(Boolean).join(' · ');
        return '<li>' + liga(k, x.n, esc(sub.charAt(0).toUpperCase() + sub.slice(1)), 32) + '</li>';
      }).join('') + '</ul></div></section>';
    });
    $('#dz').innerHTML = h || '<div class="vazio">Nenhuma magia com esse nome. Os nomes seguem o jogo.</div>';
  }
  $('#desenhos-l').innerHTML = '<p class="texto">O triângulo é você. Os quadrados acesos são os que a magia acerta. São ' + W.n(IDS.length) + ' magias do jogo, juntas pelo desenho.</p><div class="filtros"><label class="campo busca"><span class="lupa"></span><span class="fora">Buscar magia pelo nome</span><input id="qd" type="search" placeholder="Nome da magia" autocomplete="off"></label></div><div id="dz"></div><div class="selos">' + W.selo('jogo') + '</div>';
  $('#qd').oninput = desenhos; desenhos();

  /* ---------- ficha ---------- */
  var olha = 0, naFicha = null;
  function radar(a) {
    var raio = a.alvo ? a.alc + 1 : Math.max(5, longe(a) + 1);
    return '<div class="radar-m"><div class="tela-m" id="tela-m" role="img" aria-label="' + esc(descreve(a)) + (a.gira ? ', olhando para ' + (olha % 2 ? 'a ' : '') + LADOS[olha].toLowerCase() : '') + '">' + desenho(a, olha, raio, true) + '</div></div>' +
      (a.gira ? '<div class="lados" role="group" aria-label="Para que lado você olha"><span>Você olha para</span><div class="chips">' + LADOS.map(function (t, i) { return '<button type="button" class="chip" data-lado="' + i + '" aria-pressed="' + (i === olha) + '">' + t + '</button>'; }).join('') + '</div></div>'
        : '<p class="legenda">' + (a.alvo ? 'O quadrado claro é o alcance. O círculo é um exemplo de alvo.' : 'O triângulo é você. Ela acerta em volta, para qualquer lado que você olhe.') + '</p>');
  }
  function escada(g, m) {                                         // todos os ataques em ordem de nível, com a magia da ficha acesa
    var l = ataques(g).slice().sort(function (a, b) { return a.nv - b.nv; }), teto = Math.max.apply(null, l.map(forca));
    return '<ol class="escada">' + l.map(function (x) { return '<li' + (x === m ? ' class="esta"' : '') + '><a href="#' + x.id + '"' + (x === m ? ' aria-current="true"' : '') + '>' + figura(x.id, 30) + '<span class="nm">' + esc(x.n) + (umAlvo(x) ? '' : ' <small>área</small>') + '</span><span class="nv">Nível ' + x.nv + '</span><span class="barra"><i style="width:' + (x.forca / teto * 100).toFixed(1) + '%"></i></span><b>' + W.dec(x.forca, 1) + '</b></a></li>'; }).join('') + '</ol>';
  }
  function dicas(g, m) {                                          // o que a magia faz perto das outras: quando compensa e quando trocar
    var l = ataques(g).slice().sort(function (a, b) { return a.nv - b.nv; }), h = [], n = Math.max(m.nv, W.nivel() || 0), nome = function (x) { return '<a href="#' + x.id + '">' + esc(x.n) + '</a>'; };
    if (umAlvo(m)) {
      var antes = maior(l.filter(function (x) { return umAlvo(x) && x !== m && x.nv <= m.nv; }), rende), base = antes && rende(antes) > rende(m) ? antes : m, depois = l.filter(function (x) { return umAlvo(x) && x !== m && x.nv >= m.nv && rende(x) > rende(base); })[0], pc = function (a, b) { return W.dec((a / b - 1) * 100, 0) + '%'; };
      if (antes) h.push(antes.forca < m.forca ? 'Por uso, bate ' + pc(m.forca, antes.forca) + ' mais que a ' + nome(antes) + ', a que mais rende em um alvo até ali.' : antes.forca === m.forca ? 'Bate igual à ' + nome(antes) + (antes.rec !== m.rec ? ', que tem recarga de ' + seg(antes.rec) : '') + '.' : 'Bate menos que a ' + nome(antes) + ', do nível ' + antes.nv + '.');
      if (antes && trava(antes) > trava(m) && rende(m) > rende(antes)) h.push('Ela trava os ataques por ' + seg(trava(m)) + ', e a ' + nome(antes) + ', por ' + seg(trava(antes)) + '. Por segundo, ela rende ' + (rende(m) >= rende(antes) * 2 ? W.dec(rende(m) / rende(antes), 1) + ' vezes mais' : pc(rende(m), rende(antes)) + ' mais') + '.');
      else if (antes && trava(m) > 1) h.push('<b>Mas ela trava os ataques por ' + seg(trava(m)) + '</b>, e a ' + nome(antes) + ', por ' + seg(trava(antes)) + '. ' + (rende(antes) > rende(m) ? 'Nesse tempo, a ' + nome(antes) + ' rende ' + (rende(antes) >= rende(m) * 2 ? W.dec(rende(antes) / rende(m), 1) + ' vezes mais' : pc(rende(antes), rende(m)) + ' mais') + '. Pela conta, não vale pôr a ' + esc(m.n) + ' na frente dela.' : 'Mesmo assim, por segundo ela rende ' + pc(rende(m), rende(antes)) + ' mais.'));
      h.push(depois ? 'A próxima de um alvo que rende mais que ' + (base === m ? 'ela' : 'a ' + nome(base)) + ' é a ' + nome(depois) + ', no nível ' + depois.nv + ': ' + pc(rende(depois), rende(base)) + ' a mais' + (trava(depois) > 1 ? ', já descontando os ' + seg(trava(depois)) + ' em que ela trava os ataques' : '') + '.' : 'Nenhuma outra magia de um alvo do ' + g + ' rende mais que ' + (base === m ? 'ela' : 'a ' + nome(base)) + '.');
    } else {
      var s = maior(l.filter(function (x) { return umAlvo(x) && x.nv <= n; }), rende), depoisA = l.filter(function (x) { return !umAlvo(x) && x !== m && x.nv >= m.nv && rende(x) > rende(m); })[0];
      if (tardia(m)) h.push('<b>O golpe só cai ' + seg(atraso(m)) + ' depois do uso.</b> Ele acerta quem estiver nos quadrados nessa hora. Em caçada, quase sempre já não há ninguém ali.');
      else if (atraso(m) >= 1) h.push('O golpe cai ' + seg(atraso(m)) + ' depois do uso' + (atraso(m) >= AVISA ? ', em quem estiver nos quadrados nessa hora.' : '.'));
      if (m.medido || m.nota) h.push(esc([m.medido, m.nota].filter(Boolean).join(' ')));
      if (s) h.push((tardia(m) ? 'Se todos ficarem parados: no nível ' : 'No nível ') + n + ', a que mais rende em um alvo é a ' + nome(s) + '. ' + frase(m, s));
      if (trava(m) > 1) h.push('Ela trava os ataques por ' + seg(trava(m)) + ': nesse tempo, nenhum outro sai.');
      if (depoisA) h.push('A próxima de área que rende mais por bicho é a ' + nome(depoisA) + ', no nível ' + depoisA.nv + '.');
    }
    if (m.acertos > 1) h.push('São ' + m.acertos + ' acertos. A força ' + W.dec(m.forca, 1) + ' já soma todos.');
    if (m.rec > 1 && m.rec > trava(m)) h.push('Depois de usar, ela demora ' + seg(m.rec) + ' para sair de novo.');
    return '<ul>' + h.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>';
  }
  function ficha(id) {
    var x = acha(id), a = D.areas[id]; if (!x && !a) return null;
    var m = x && x.m, g = x && x.g, nome = m ? m.n : a.n, h, fatos = [];
    a = a || (m.tipo === 'ataque' ? areaDe(m) : null); olha = 0; naFicha = a;
    var tipoN = m ? (m.tipo === 'ataque' ? (umAlvo(m) ? 'Ataque de um alvo' : 'Ataque em área') : m.tipo === 'cura' ? 'Magia de cura' : 'Magia de apoio') : '';
    if (m) {
      fatos.push(['Nível', m.nv], ['Ki', W.n(m.ki)], ['Recarga', seg(m.rec)]);
      if (m.forca) fatos.push(['Força', W.dec(m.forca, 1) + (umAlvo(m) ? '' : ' <small>por bicho</small>')], ['Força por mil de ki', porKi(m) ? W.dec(porKi(m), 0) : '–'], ['Força por segundo', W.dec(porSeg(m), 1)]);
      if (m.tipo === 'ataque' && trava(m) > 1) fatos.push(['Trava os ataques', seg(trava(m))]);
      if (atraso(m) >= 1) fatos.push(['O golpe cai', seg(atraso(m)) + ' <small>depois do uso</small>']);
      if (m.dura) fatos.push(['Dura', seg(m.dura)]);
    }
    var texto = !m ? 'Ainda não sabemos de qual guerreiro ela é, nem o nível, o ki e a força.' : m.tipo === 'cura' ? (m.efeito || 'Magia de cura') + '.' : m.tipo === 'suporte' ? 'Não causa dano. O jogo diz que o apoio serve para se fortalecer, mudar de forma ou criar um efeito. ' + (m.medido || 'O efeito exato desta ainda não está na Wiki.') + (m.dura > m.rec ? ' Dá para soltar de novo em ' + seg(m.rec) + ', mas o efeito já está ligado. A barra espera ele acabar.' : '') : '';
    if (a) texto = (texto ? esc(texto) + '</p><p>' : '') + descreve(a) + '. ' + (a.alvo ? 'Precisa de um bicho marcado.' : a.gira ? 'Sai para o lado que você olha, sem precisar marcar alvo.' : quadros(a).length ? 'Não precisa marcar alvo.' : '') + (!m && !a.alvo && a.atraso >= 1 ? quadros(a).length ? ' O golpe cai ' + seg(a.atraso) + ' depois do uso.' : ' É uma rajada: bate várias vezes, por cerca de ' + W.dec(a.atraso, 0) + ' s.' : '') + (!m && a.nota ? ' ' + esc(a.nota) : '');
    else texto = esc(texto);
    h = W.volta('Todas as magias') + '<div class="ficha-m' + (desenhada(a) ? '' : ' so-texto') + '"><div class="fm-cab">' + figura(id, 72) + '<div><h1>' + esc(nome) + '</h1><p>' + (m ? '<b class="ouro">Nível ' + m.nv + '</b> · ' + tipoN + ' do ' + g : 'Magia do jogo') + '</p></div></div>' +
      (desenhada(a) ? '<div class="fm-fig">' + radar(a) + '</div>' : '') +
      '<div class="fm-txt"><p>' + texto + '</p>' + (m ? '<p id="m-status"></p>' : '') +
      (fatos.length ? '<dl class="fatos">' + fatos.map(function (f) { return '<div><dt>' + f[0] + '</dt><dd>' + f[1] + '</dd></div>'; }).join('') + '</dl>' : '') +
      (m && m.forca ? '<p><a class="btn" href="#comparar" data-comparar="' + id + '">Comparar com outras</a></p>' : '') + '<div class="selos">' + (m ? W.selo('tela') : '') + (a ? W.selo('jogo') : '') + (m && (m.medido || tardia(m)) ? W.selo('medido') : '') + '</div></div></div>';
    if (m && m.forca) h += '<h2>' + (umAlvo(m) ? 'Quando ela vale a pena' : 'Quantos bichos ela precisa acertar') + '</h2><div class="texto">' + dicas(g, m) + '</div><h2>A força dela perto dos outros ataques do ' + g + '</h2>' + escada(g, m);
    else if (m) h += '<h2>' + (m.tipo === 'cura' ? 'Todas as curas' : 'Todos os apoios') + ' do ' + g + '</h2><table class="tabela simples"><thead><tr><th>Magia</th><th class="n">Nível</th><th class="n largo">Ki</th><th class="n largo">Recarga</th></tr></thead><tbody>' +
      D.magias[g].filter(function (o) { return o.tipo === m.tipo; }).map(function (o) { return '<tr' + (o === m ? ' class="esta"' : '') + '><td class="nome">' + liga(o.id, o.n, esc(resumo(o))) + '<span class="mini">' + W.n(o.ki) + ' de ki, recarga ' + seg(o.rec) + '</span></td><td class="n"><b class="ouro">' + o.nv + '</b></td><td class="n largo">' + W.n(o.ki) + '</td><td class="n largo">' + seg(o.rec) + '</td></tr>'; }).join('') + '</tbody></table>' +
      (m.tipo === 'cura' ? '<p class="nota">Na barra, a cura não gasta a vez do ataque. Ela divide a vez com o apoio e gasta ki. Poção tem a própria recarga. <a href="#barra">Como a barra funciona</a></p>' : '');
    if (a && !a.alvo && quadros(a).length) {
      var iguais = grupos.filter(function (o) { return o.c === chave(a); })[0], outras = iguais ? iguais.ids.filter(function (k) { return k !== id; }) : [];
      if (outras.length) h += '<h2>Outras magias com este desenho</h2><ul class="elos">' + outras.map(function (k) { return '<li>' + liga(k, D.areas[k].n, esc(deQuem(k)), 32) + '</li>'; }).join('') + '</ul>';
    }
    var ordem = m ? D.magias[g].slice().sort(function (p, q) { return p.nv - q.nv; }) : IDS.map(function (k) { return { id: k, n: D.areas[k].n }; }), k = m ? ordem.indexOf(m) : IDS.indexOf(id), v = function (o) { return o ? liga(o.id, o.n, o.nv ? 'Nível ' + o.nv : '', 38) : ''; };
    return h + '<div class="vizinhos"><span>' + v(ordem[k - 1]) + '</span><span>' + v(ordem[k + 1]) + '</span></div>';
  }
  function status(m) {                                            // já posso usar? muda na hora quando a pessoa troca o nível
    var p = $('#m-status'), n = W.nivel(); if (!p) return;
    p.hidden = !n; p.className = n >= m.nv ? 'pode' : 'suave';
    p.textContent = n >= m.nv ? 'Você já pode usar.' : 'Abre daqui a ' + W.plural(m.nv - n, 'nível', 'níveis') + '.';
  }
  $('#ficha').addEventListener('click', function (e) {
    var b = e.target.closest('[data-lado]'), c = e.target.closest('[data-comparar]');
    if (b) { olha = +b.dataset.lado; $('.fm-fig').innerHTML = radar(naFicha); $('[data-lado="' + olha + '"]').focus(); }
    if (c) {
      var x = acha(c.dataset.comparar); if (x.g !== quem) troca(x.g);
      var l = ataques(quem), n = Math.max(x.m.nv, W.nivel() || 0), outro = function (f) { var o = maior(l.filter(function (y) { return y !== x.m && y.nv <= n && f(y); }), rende); return o && o.id; };
      iniciaComparador([x.m.id, outro(umAlvo), outro(function (y) { return !umAlvo(y); })].filter(Boolean));
    }
  });

  troca(quem);
  W.aoMudarJogador(function () {
    var g = W.guerreiro(); if (g && g !== antes) { antes = g; if (g !== quem) { troca(g); return; } }
    antes = g; if (temLista(quem)) { melhores(); filtra(); if (!$('#comparador').contains(document.activeElement)) iniciaComparador(); }
    var x = !$('#ficha').hidden && acha(W.hash()); if (x) status(x.m);
  });
  var antes = W.guerreiro();
  W.rota({
    lista: $('#lista'), ficha: $('#ficha'), abre: ficha, nome: function (id) { var x = acha(id); return x ? x.m.n : D.areas[id].n; },
    depois: function (id) { var x = acha(id); if (x) status(x.m); },
    naLista: function (id) {
      if (['comparar', 'barra', 'qual-barra', 'barra-400', 'desenhos'].indexOf(id) < 0) return;
      var el = $('#' + id); if (el.closest('[hidden]')) return;
      el.scrollIntoView(); if (document.readyState !== 'complete') addEventListener('load', function () { setTimeout(function () { el.scrollIntoView(); }, 60); });
    }
  });
})();
