/* Imbuements: calculadora de custo e a tabela completa */
(function () {
  'use strict';
  var W = window.W, D = W.d, $ = W.$, esc = W.esc, I = D.imbuements;
  var precisaCodex = {}; D.codex.forEach(function (p) { p.itens.forEach(function (t) { precisaCodex[t[0]] = t[1]; }); });
  function maiorGrau(n) { var r = 0; I.graus.forEach(function (g, i) { if (n && n >= g[1]) r = i; }); return r; }
  function lista(l) { return l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1]; }
  var ONDE = { arma: 'na arma', armadura: 'na armadura', capacete: 'no capacete' }, PECA = Object.keys(ONDE);
  var ordem = I.efeitos.map(function (e, i) { return i; }).sort(function (a, b) { return PECA.indexOf(I.efeitos[a].p) - PECA.indexOf(I.efeitos[b].p) || a - b; });      // primeiro os da arma, como na janela do jogo
  function icone(e, px) { return '<span class="fig ef' + e + '" style="--px:' + px + 'px"><img class="pix" src="' + W.icone('imbuements') + '" alt=""></span>'; }

  var S = { e: 0, g: maiorGrau(W.nivel()), h: I.tempo.length - 1, mexeu: false };

  /* ---------- escolhas ---------- */
  function escolhas() {
    var n = W.nivel(), ef = I.efeitos[S.e];
    $('#efeitos').innerHTML = ordem.map(function (i) { var e = I.efeitos[i]; return '<button type="button" class="quadro" data-e="' + i + '" aria-pressed="' + (i === S.e) + '">' + icone(i, 32) + '<span>' + esc(e.n) + '<small>' + W.maiusc(e.p) + ', +' + e.graus[S.g].pct + '%</small></span></button>'; }).join('');
    $('#graus').innerHTML = I.graus.map(function (g, i) { return '<button type="button" class="chip' + (n && n >= g[1] ? ' livre' : '') + '" data-g="' + i + '" aria-pressed="' + (i === S.g) + '">' + esc(g[0]) + '<small>' + (n && n >= g[1] ? 'você já pode' : 'nível ' + g[1]) + '</small></button>'; }).join('');
    $('#horas').innerHTML = I.tempo.map(function (t, i) { return '<button type="button" class="chip" data-h="' + i + '" aria-pressed="' + (i === S.h) + '">' + t[0] + ' h<small>' + W.curto(ef.graus[S.g].ouro * t[1]) + '</small></button>'; }).join('');
    var a = I.tempo[0], b = I.tempo[I.tempo.length - 1];
    $('#hora-dica').textContent = b[0] + ' h custam ' + b[1] + ' vezes o preço de ' + a[0] + ' h e duram ' + b[0] / a[0] + ' vezes mais. Cada hora sai ' + W.dec((1 - (b[1] / b[0]) / (a[1] / a[0])) * 100, 0) + '% mais barata.';
  }
  function clica(sel, attr, chave) {
    $(sel).onclick = function (e) {
      var b = e.target.closest('[data-' + attr + ']'); if (!b) return;
      S[chave] = +b.dataset[attr]; if (chave === 'g') S.mexeu = true; tudo(); $(sel + ' [data-' + attr + '="' + S[chave] + '"]').focus();
    };
  }
  clica('#efeitos', 'e', 'e'); clica('#graus', 'g', 'g'); clica('#horas', 'h', 'h');

  /* ---------- resultado ---------- */
  /* material com um terceiro número veio de um grau de baixo: m[2] diz de qual */
  /* outro item que vale no lugar deste: { id do material: id do outro } */
  function noLugar(id, q) {
    var k = (I.no_lugar || {})[id], o = k && W.ondeCai(k)[0]; if (!k) return '';
    return '<small class="outro">ou <a href="itens.html#' + k + '">' + esc(W.itens[k].n) + '</a>' + (o ? ': ' + W.n(Math.ceil(q / o.media)) + ' abates em <a href="cacadas.html#' + o.h.id + '">' + esc(o.h.n) + '</a>, nível ' + o.h.nv : '') + '</small>';
  }
  function deBaixo(m) { return m.length > 2 ? 'Material do ' + esc(I.graus[m[2]][0]) : ''; }
  function avisoCodex(id, gasta) {
    var x = W.itens[id]; if (!x.cx) return '';
    var q = precisaCodex[id] || W.codexPede[id], c = +W.ler('codex', {})[id] || 0, p = '<a href="codex.html#p' + x.cx + '">Codex, página ' + x.cx + '</a>';
    if (c >= q) return '<small class="cx ok">' + p + ': já entregue, pode gastar</small>';
    if (c) { var sobra = Math.max(0, c - gasta); return '<small class="cx falta">' + p + ': você tem ' + c + '. ' + (c < gasta ? 'Não chega para o Imbuement' : 'Gastando ' + gasta + (sobra === 1 ? ', sobra ' : ', sobram ') + sobra + (q - sobra === 1 ? ' e falta ' : ' e faltam ') + (q - sobra) + ' para os ' + q) + '</small>'; }
    return '<small class="cx">' + p + ': pede ' + q + ' deste item</small>';
  }
  function teste(efeito, grau) { return (I.testes || []).filter(function (t) { return t.efeito === efeito && t.grau === grau; })[0]; }
  function resultado() {
    var e = I.efeitos[S.e], g = I.graus[S.g], x = e.graus[S.g], t = I.tempo[S.h], n = W.nivel(), ouro = x.ouro * t[1], codex = x.mat.filter(function (m) { return W.itens[m[0]].cx; });
    var h = '<div class="alvo">' + icone(S.e, 48) + '<div><h2>' + esc(g[0]) + ' ' + esc(e.n) + '</h2><p>' + W.maiusc(ONDE[e.p]) + ': +' + x.pct + '% de ' + esc(e.o) + ', por ' + t[0] + ' h de caçada</p></div></div>';
    h += '<dl class="fatos"><div><dt>Ouro</dt><dd class="ouro">' + W.n(ouro) + '</dd></div><div><dt>Ouro por hora</dt><dd>' + W.n(ouro / t[0]) + '</dd></div><div><dt>Nível mínimo</dt><dd>' + g[1] + ' <small>' + (!n ? '' : n >= g[1] ? 'você já pode' : (g[1] - n === 1 ? 'falta ' : 'faltam ') + (g[1] - n)) + '</small></dd></div></dl>';
    var prova = teste(e.n, S.g); if (prova) h += '<p class="dica"><b>Na prática:</b> num teste com um ' + prova.guerreiro + ' no nível ' + prova.nv + ', o Nível de Ki foi de ' + prova.de + ' para ' + prova.ate + '. O dano que a janela das magias mostra subiu <b>' + W.dec(prova.dano, 1) + '%</b>, igual em todas.</p>';
    h += '<table class="tabela"><thead><tr><th>Material</th><th class="n">Juntar</th><th class="largo onde">Onde cai</th><th class="n largo">Em média</th></tr></thead><tbody>' + x.mat.map(function (m) {
      var q = m[1] * t[1], cai = W.ondeCai(m[0]), o = cai[0], ab = o ? W.n(Math.ceil(q / o.media)) + ' abates' : '';
      return '<tr><td class="nome">' + W.liga.item(m[0]) + avisoCodex(m[0], q) + (m.length > 2 ? '<small class="outro">' + deBaixo(m) + '</small>' : '') + (o ? '<span class="mini">' + ab + ' em <a href="cacadas.html#' + o.h.id + '">' + esc(o.h.n) + '</a>, nível ' + o.h.nv + '</span>' : '') + noLugar(m[0], q) + '</td><td class="n"><span class="qtd">' + q + '</span></td><td class="largo onde">' +
        (o ? W.liga.cacada(o.h.id, 'Nível ' + o.h.nv + (cai.length > 1 ? ', e em mais ' + (cai.length - 1) : ''), 34) : '<span class="suave">Ainda não sabemos</span>') + '</td><td class="n largo">' + ab + '</td></tr>';
    }).join('') + '</tbody></table><div class="fecho">';
    if (codex.length) h += '<p><b>Cuidado com o Codex.</b> ' + (codex.length === x.mat.length ? 'Todos os materiais são' : W.plural(codex.length, 'material é', 'materiais são')) + ' também do Codex, que pede ' + W.codexPede[codex[0][0]] + ' de cada. Entregue lá primeiro e use aqui o que sobrar.</p>';
    if (S.g > 0) h += '<p><b>O ' + esc(g[0]) + ' também gasta os materiais comuns ' + lista(I.graus.slice(0, S.g).map(function (k) { return 'do ' + k[0]; })) + '.</b> Eles já estão na lista. Os itens do Codex dos graus de baixo não entram.</p>';
    h += '<p><b>Quer as três peças?</b> Arma, armadura e capacete no ' + esc(g[0]) + ' por ' + t[0] + ' h custam <b class="ouro">' + W.n(PECA.reduce(function (s, p) { return s + I.efeitos.filter(function (o) { return o.p === p; })[0].graus[S.g].ouro * t[1]; }, 0)) + '</b> de ouro. Cada uma pede os materiais do efeito dela.</p>';
    if (n && n < g[1]) { var pode = I.graus.filter(function (k) { return n >= k[1]; }).map(function (k) { return k[0]; }); h += '<p>No nível ' + n + ' ' + (pode.length ? 'você faz só ' + lista(pode.map(function (k) { return 'o ' + k; })) + '.' : 'ainda não dá para fazer nenhum. O primeiro abre no nível ' + I.graus[0][1] + '.') + '</p>'; }
    $('#resultado').innerHTML = h + '</div><div class="selos">' + W.selo('tela') + W.selo('jogo') + (prova ? W.selo('medido') : '') + '</div>';
  }

  /* ---------- caçadas que juntam mais de um ---------- */
  function juntas() {
    var x = I.efeitos[S.e].graus[S.g], por = {};
    x.mat.filter(function (m) { return m.length < 3; }).forEach(function (m) { W.ondeCai(m[0]).forEach(function (o) { var p = por[o.h.id] = por[o.h.id] || { h: o.h, m: [], cx: 0 }; p.m.push(m[0]); if (W.itens[m[0]].cx) p.cx++; }); });
    var l = Object.keys(por).map(function (k) { return por[k]; }).filter(function (p) { return p.m.length > 1; }).sort(function (a, b) { return b.m.length - a.m.length || b.cx - a.cx || a.h.nv - b.h.nv; }).slice(0, 5);
    $('#juntas').hidden = !l.length;
    $('#juntas').innerHTML = '<h3>Caçadas que soltam mais de um</h3><ul class="juntas">' + l.map(function (p) {
      return '<li>' + W.liga.cacada(p.h.id, 'Nível ' + p.h.nv, 30) + '<span class="figs">' + p.m.map(function (i) { return '<a href="itens.html#' + i + '" title="' + esc(W.itens[i].n) + '" aria-label="' + esc(W.itens[i].n) + '">' + W.itemImg(i, 30) + '</a>'; }).join('') + '</span></li>';
    }).join('') + '</ul>';
  }

  /* ---------- regras ---------- */
  function deQuem(cond) { return lista(Object.keys(D.guerreiros).filter(cond)); }
  $('#regras').innerHTML = '<ul><li><b>Cada peça tem o seu, e os três valem juntos.</b> A arma aceita Força ou Poder de ki. A armadura aceita Vitalidade, e o capacete, Ki ampliado.</li>' +
    '<li><b>Ele fica preso à peça.</b> Se ela for para a mochila, para o Depot ou para o leilão, o Imbuement vai junto, com o tempo que falta.</li>' +
    '<li><b>No leilão</b>, a oferta mostra o efeito e o tempo que resta. Para vender uma peça com Imbuement, o jogo pede uma confirmação. Se você tem duas peças iguais, ele vende antes a que está sem.</li>' +
    '<li>O tempo <b>só corre durante a caçada, com a peça vestida</b>. Na cidade ou com a peça guardada, ele não gasta.</li>' +
    '<li>Cabe um por peça. Aplicar outro ou remover <b>apaga o que estava nela</b>, com o tempo que sobrava. O ouro e os materiais não voltam.</li>' +
    '<li>Peça com Imbuement fica protegida: não é vendida no Despachar loot nem gasta na <a href="oficina.html">forja</a>, na evolução ou no <a href="codex.html">Codex</a>.</li>' +
    '<li>Se o seu nível ficar abaixo do que ele pede, como depois do <a href="reborn.html#fica">Reborn</a>, ele <b>pausa</b>: para de valer, e o tempo não corre.</li>' +
    '<li><b>Já tinha um antes da atualização de 25/12?</b> Ele mantém o bônus antigo até o tempo acabar: ' + lista(I.graus.map(function (g, i) { return '+' + I.antigos[i] + '% no ' + g[0]; })) + '. Se foi aplicado antes da regra de nível, que chegou em 24/12, também não pausa.</li>' +
    '<li>Contam os materiais que estão na mochila e na bolsa de materiais.</li>' +
    '<li><b>Força</b> aumenta o ataque da arma na mão, de perto ou de longe. O jogo avisa que ela não vale para cajado, as armas com Staff no nome, que ' + deQuem(function (g) { return D.guerreiros[g].linha === 'Curandeiro'; }) + ' usam. No Goku, ela vale só para o soco: as magias não usam o ataque da luva.</li>' +
    '<li><b>Poder de ki</b> aumenta o Nível de Ki, uma das coisas que mudam o <a href="magias.html">dano das magias</a>.' + (I.testes || []).filter(function (t) { return t.efeito === 'Poder de ki'; }).map(function (t) { var e = I.efeitos.filter(function (e) { return e.n === t.efeito; })[0]; return ' O bônus do ' + I.graus[t.grau][0] + ' é de +' + e.graus[t.grau].pct + '%, mas num teste o dano das magias subiu ' + W.dec(t.dano, 1) + '%.'; }).join('') + '</li>' +
    '<li>' + deQuem(function (g) { return D.guerreiros[g].linha === 'Curandeiro'; }) + ' batem com magia, e a arma deles é fraca de propósito. Para eles, escolha Poder de ki, e não Força.</li>' +
    '<li><b>Vitalidade</b> e <b>Ki ampliado</b> aumentam a vida e o ki máximos. Eles não disputam lugar com o da arma. Comece pela Vitalidade se você morre na caçada, ou pelo Ki ampliado se fica sem ki.</li>' +
    '<li>A Oficina também usa estes materiais: fundir uma peça em Místico pede 3 iguais do Powerful. Veja na <a href="oficina.html">Oficina</a>.</li></ul>';

  /* ---------- tabela completa ---------- */
  function completa() {
    var n = W.nivel(), pode = I.graus.filter(function (g) { return n && n >= g[1]; });
    $('#todos-nota').textContent = 'Preço e materiais para ' + I.tempo[0][0] + ' h. ' + lista(I.tempo.slice(1).map(function (t) { return t[0] + ' h gastam ' + t[1] + ' vezes isso'; })) + '. ' + W.maiusc(lista(I.graus.slice(1).map(function (g) { return 'o ' + g[0]; }))) + ' também gastam os materiais comuns dos graus de baixo, que já estão na lista.' + (n ? pode.length ? ' No nível ' + n + ' você faz ' + lista(pode.map(function (g) { return 'o ' + g[0]; })) + '.' : ' O primeiro grau abre no nível ' + I.graus[0][1] + '.' : '');
    $('#tabela').innerHTML = ordem.map(function (i) {
      var e = I.efeitos[i];
      return '<h3>' + icone(i, 34) + '<span>' + esc(e.n) + ' <small>' + ONDE[e.p] + ', mais ' + esc(e.o) + '</small></span></h3><table class="tabela simples"><thead><tr><th>Grau</th><th class="n largo">Ouro</th><th>Materiais</th></tr></thead><tbody>' + e.graus.map(function (g, k) {
        var G = I.graus[k];
        return '<tr' + (n ? ' class="' + (n >= G[1] ? 'livre' : 'longe') + '"' : '') + '><td class="grau"><b>' + esc(G[0]) + '</b> +' + g.pct + '%<small>nível ' + G[1] + '</small><span class="mini">' + W.curto(g.ouro) + ' de ouro</span></td><td class="n largo">' + W.n(g.ouro) + '</td><td><ul class="mats">' + g.mat.map(function (m) { return '<li><b>' + m[1] + '</b>' + W.liga.item(m[0], W.itens[m[0]].cx ? '<span class="cx">Codex, página ' + W.itens[m[0]].cx + '</span>' : deBaixo(m) || undefined, 30) + '</li>'; }).join('') + '</ul></td></tr>';
      }).join('') + '</tbody></table>';
    }).join('');
  }

  W.$$('[data-selos]').forEach(function (d) { d.innerHTML = d.dataset.selos.split(' ').map(W.selo).join(''); });
  function tudo() { escolhas(); resultado(); juntas(); }
  W.aoMudarJogador(function () { if (!S.mexeu) S.g = maiorGrau(W.nivel()); tudo(); completa(); });
  tudo(); completa();
})();
