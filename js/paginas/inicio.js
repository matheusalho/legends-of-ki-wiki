/* Início: o radar das caçadas, as caçadas perto do nível e o que abre nos próximos níveis */
(function () {
  'use strict';
  var W = window.W, D = W.d, $ = W.$;
  var campo = $('#nv'), barra = $('#nv-barra'), nivel = W.nivel() || 1;

  function perto(n) {                                            // as 9 mais perto: até 5 no nível ou abaixo, e as próximas acima
    var abaixo = D.cacadas.filter(function (h) { return h.nv <= n; }).slice(-5), acima = D.cacadas.filter(function (h) { return h.nv > n; });
    return abaixo.concat(acima.slice(0, 9 - abaixo.length));
  }
  function radar(l) {
    var raio = function (d) { return 15 + 28 * Math.sqrt(Math.min(Math.abs(d), 80) / 80); };      // longe do centro = longe do seu nível
    var h = [5, 25, 80].map(function (r) { var t = raio(r) * 2; return '<span class="anel" style="width:' + t + '%;height:' + t + '%"></span>'; }).join('');
    [[l.filter(function (c) { return c.nv > nivel; }), -1], [l.filter(function (c) { return c.nv <= nivel; }).reverse(), 1]].forEach(function (par) {
      par[0].forEach(function (c, i) {
        var q = par[0].length, k = (i * 2 + 1) % (q % 2 ? q : q + 1), a = (.12 + .76 * (q === 1 ? .5 : (q % 2 ? k : k - (k > q ? 1 : 0)) / (q % 2 ? q - 1 || 1 : q))) * Math.PI, r = raio(c.nv - nivel);
        h += '<a class="ponto' + (c.codex.length ? '' : ' vazia') + '" data-h="' + c.id + '" href="cacadas.html#' + c.id + '" style="left:' + (50 - Math.cos(a) * r).toFixed(1) + '%;top:' + (50 + par[1] * Math.sin(a) * r).toFixed(1) + '%" title="' + W.esc(c.n) + ', nível ' + c.nv + '" aria-label="' + W.esc(c.n) + ', nível ' + c.nv + (c.codex.length ? ', ' + W.plural(c.codex.length, 'item', 'itens') + ' do Codex' : '') + '"><i>' + (c.codex.length || '') + '</i></a>';
      });
    });
    $('#pontos').innerHTML = h;
  }
  function cartas(l) {
    $('#perto').innerHTML = l.map(function (h) {
      return '<li><a href="cacadas.html#' + h.id + '" data-h="' + h.id + '"><span class="sp">' + h.mon.slice(0, 2).map(function (b) { return '<img class="pix" src="img/looks/' + W.bichos[b].look + '.png" alt="">'; }).join('') + '</span><b>' + W.esc(h.n) + '</b><span class="nv">Nível ' + h.nv + '</span><span>' + W.n(h.xp) + ' de XP por abate</span>' +
        (h.codex.length ? '<span>' + W.plural(h.codex.length, 'item', 'itens') + ' do Codex</span>' : '') + '</a></li>';
    }).join('');
    var forte = l.filter(function (h) { return h.nv <= nivel; }).pop();
    var primeira = W.cacadas[1] || D.cacadas[0];                                  // Man-Wolf, a que o tutorial do jogo indica
    $('#perto-n').innerHTML = nivel < 5 ? 'Comece por <a href="cacadas.html#' + primeira.id + '">' + W.esc(primeira.n) + '</a>, a primeira da lista do jogo.' :
      forte ? 'A mais forte em que você já entra no nível ' + nivel + ' é <a href="cacadas.html#' + forte.id + '">' + W.esc(forte.n) + '</a>. Se ela estiver pesada, ou se os bichos demorarem a cair, desça de mapa.' : '';
  }
  function marcos() {
    var g = W.guerreiro(), l = [], poe = function (nv, fig, nome, sub, url) { if (nv > nivel) l.push([nv, fig, nome, sub, url]); };
    (g ? D.formas[g] || [] : []).forEach(function (f) { if (f.fase === 'Fase 1') poe(f.nv, W.img('looks/' + f.look + '.png', 38), 'Forma ' + f.forma + ' do ' + g, 'Poder de ki ' + W.dec(f.ki) + '. Evolua no botão Perfil', 'guerreiros.html#' + W.slug(g));
      if (f.fase === 'Ultra God') poe(f.nv, W.img('looks/' + f.look + '.png', 38), 'Ultra God do ' + g, 'No botão Reborn, depois do último passo', 'guerreiros.html#' + W.slug(g)); });
    D.chefes.forEach(function (b) { poe(b.entra, W.chefeImg(b.id, 38), 'Chefe ' + b.n, W.n(b.ouro) + ' de ouro por vitória', 'chefes.html#' + b.id); });
    D.tiers.forEach(function (t) { poe(t.nv, '<span class="fig"><img class="pix" src="' + W.icone('forja') + '" alt=""></span>', 'Peças ' + t.fam, 'Equipamento do tier ' + t.T, 'oficina.html'); });
    D.pocoes.forEach(function (p) { poe(p.nv, W.img('itens/' + p.cid + '.png', 34), p.n, 'Recupera ' + W.n(p.cura) + ' de ' + p.o, 'itens.html#pocoes'); });
    D.imbuements.graus.forEach(function (x, k) { poe(x[1], '<span class="fig"><img class="pix" src="' + W.icone('imbuements') + '" alt=""></span>', 'Imbuement ' + x[0], W.maiusc(W.imbueBonus(k)), 'imbuements.html'); });
    poe(20, '<span class="fig"><img class="pix" src="' + W.icone('guilda') + '" alt=""></span>', 'Guilda e torneio', 'Você já pode fundar uma guilda e lutar no torneio', 'cidade.html');
    poe(50, '<span class="fig"><img class="pix" src="' + W.icone('bless') + '" alt=""></span>', 'A morte deixa de ser protegida', 'Compre as bênçãos antes de testar mapa novo', 'guia.html#morte');
    if (D.regras.liga) poe(D.regras.liga.nv, '<span class="fig"><img class="pix" src="' + W.icone('liga') + '" alt=""></span>', 'Liga Z', D.regras.liga.lutas + ' lutas por dia contra o lutador de outros jogadores', 'cidade.html#liga');
    poe(D.reborn.passos[0].nv, '<span class="fig"><img class="pix" src="' + W.icone('reborn') + '" alt=""></span>', 'Reborn', 'Dá para renascer. Comece a juntar os itens antes', 'reborn.html');
    l.sort(function (a, b) { return a[0] - b[0]; });
    $('#marcos').innerHTML = l.slice(0, 7).map(function (x) { return '<li><span class="nv">' + x[0] + '</span>' + x[1] + '<span><a class="elo" href="' + x[4] + '">' + W.esc(x[2]) + '</a><small>' + W.esc(x[3]) + '</small></span></li>'; }).join('') || '<li><span></span><span></span><span>Você já passou de todos os marcos que conhecemos.</span></li>';
    $('#marcos-t').innerHTML = g ? 'O que abre depois do nível ' + nivel + ' para o ' + g + '.' : 'O que abre depois do nível ' + nivel + '. <button type="button" class="btn fino" id="esc-g">Escolher meu guerreiro</button> para ver também as transformações.';
    var b = $('#esc-g'); if (b) b.onclick = function () { W.abreNivel(); };
  }
  function tudo() {
    var l = perto(nivel);
    if (document.activeElement !== campo) campo.value = nivel;
    barra.value = nivel;
    radar(l); cartas(l); marcos();
  }
  function muda(n) { nivel = Math.max(1, Math.min(W.NIVEL_MAX, Math.round(+n) || 1)); W.setNivel(nivel); }
  campo.oninput = function () { if (campo.value) muda(campo.value); };
  campo.onblur = function () { campo.value = nivel; };
  barra.oninput = function () { muda(barra.value); };
  $('#pergunta').addEventListener('click', function (e) { var b = e.target.closest('[data-p]'); if (b) { muda(nivel + +b.dataset.p); campo.value = nivel; } });
  $('#pergunta').onsubmit = function (e) { e.preventDefault(); location.href = 'cacadas.html#meu-nivel'; };
  W.aoMudarJogador(function () { nivel = W.nivel() || 1; tudo(); });
  /* passar o mouse numa esfera acende a carta, e o contrário */
  document.addEventListener('mouseover', function (e) { var a = e.target.closest && e.target.closest('[data-h]'), id = a && a.dataset.h; W.$$('[data-h]').forEach(function (x) { x.classList.toggle('foco', x.dataset.h === id); }); });
  $('#paginas').innerHTML = W.paginas.map(function (g) { return g[1].filter(function (p) { return p[0] !== 'index'; }).map(function (p) { return '<li><a href="' + p[0] + '.html"><img class="pix" src="' + W.icone(p[2]) + '" alt=""><span><b>' + p[1] + '</b><small>' + p[3] + '</small></span></a></li>'; }).join(''); }).join('');
  $('#selos').innerHTML = W.selo('jogo') + W.selo('tela');
  tudo();
})();
