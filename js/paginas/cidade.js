/* Cidade: o que pegar todo dia, mapa com os moradores, torneio, treino, casas, guilda, mochilas e bonecos */
(function () {
  'use strict';
  var W = window.W, D = W.d, $ = W.$, esc = W.esc;
  /* o jogo não tem figura para a cereja: esta é desenhada em quadradinhos, uma cor por vez */
  var CEREJA = '<span class="fig"><svg viewBox="0 0 14 14" shape-rendering="crispEdges" width="100%" height="100%" aria-hidden="true">' + [
    ['#4f9a3c', 'M8 1h4v1h1v2h-3v-1h-2z'], ['#7a5a2c', 'M7 2h1v2h-1zM6 4h1v2h-1zM5 6h1v2h-1zM8 4h1v2h-1zM9 6h1v2h-1z'],
    ['#c81e2c', 'M2 8h4v1h1v3h-1v1h-4v-1h-1v-3h1zM8 7h4v1h1v3h-1v1h-4v-1h-1v-3h1z'], ['#ff7d7d', 'M2 9h1v1h-1zM3 8h1v1h-1zM9 8h1v1h-1zM8 8h1v2h-1z'], ['#8d0f1d', 'M5 11h1v1h-1zM3 12h3v1h-3zM11 10h1v1h-1zM9 11h3v1h-3z']
  ].map(function (c) { return '<path fill="' + c[0] + '" d="' + c[1] + '"/>'; }).join('') + '</svg></span>';
  var icone = function (n) { return n === 'cereja' ? CEREJA : '<span class="fig"><img class="pix" src="' + W.icone(n) + '" alt=""></span>'; };
  W.$$('[data-selos]').forEach(function (e) { e.innerHTML = e.dataset.selos.split(' ').map(W.selo).join(''); });
  var porNome = function (n) { return D.itens.filter(function (x) { return x.n === n; })[0]; };
  var peixe = porNome('Fish'), G = D.guilda, pocaoVida = D.pocoes[0], pocaoKi = D.pocoes.filter(function (p) { return p.o === 'ki'; })[0];
  var figPeixe = peixe ? '*itens/' + peixe.s : 'comercio', figPocao = '*itens/' + pocaoVida.cid;
  var pocoes = '<a href="itens.html#pocoes">' + esc(pocaoVida.n) + '</a> e 20 <a href="itens.html#pocoes">' + esc(pocaoKi.n) + '</a>';

  /* ---------- de graça todo dia (guardado em 'diario' = { dia, feitos }) ---------- */
  var DIA = [
    ['rel', 'ranking', 'Torneio Relâmpago', 'Ouro para o campeão. Com o Locutor, no jardim de treino.', 20],
    ['art', 'ranking', 'Torneio de Artes Marciais', 'Ouro para os três primeiros. Também com o Locutor.', 20],
    ['treino', 'personagem', 'Treino', 'Até 8 horas por dia, com o Mr. Popo, no jardim de treino.'],
    ['cereja', 'cereja', 'Cesto de cerejas', 'Embaixo da cerejeira, na praça central.'],
    ['diaria', 'diaria', 'Presente do dia', 'No botão Diária, ou com o Jaco. Com 10 e com 30 dias seguidos vem um baú.'],
    ['pesca', figPeixe, 'Pescaria', '5 peixes, na ponta de um píer do lago ou com o Android 17.'],
    ['horta', figPocao, 'Horta', '20 ' + pocoes + ', com o Yajirobe.'],
    ['liga', 'liga', 'Lutas da Liga Z', D.regras.liga.lutas + ' por dia, no botão <a href="#liga">Liga Z</a>. Voltam às 6h.', D.regras.liga.nv],
    ['guilda', 'guilda', 'Missão da guilda', W.n(G.missao_dia) + ' abates em qualquer caçada valem ' + W.plural(G.pts_dia, 'ponto', 'pontos') + ' de guilda.', 20]
  ];
  function hoje() { var d = new Date(), z = function (n) { return (n < 10 ? '0' : '') + n; }; return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()); }
  function feitos() { var x = W.ler('diario', null); return x && x.dia === hoje() && Array.isArray(x.feitos) ? x.feitos : []; }
  var ultimo = '';
  function diario() {
    var f = feitos(), n = W.nivel(); ultimo = hoje();
    $('#dia-lista').innerHTML = DIA.map(function (d) {
      var fecha = n && d[4] && n < d[4];
      return '<li' + (fecha ? ' class="fecha"' : '') + '><input type="checkbox" id="d-' + d[0] + '" value="' + d[0] + '"' + (f.indexOf(d[0]) >= 0 && !fecha ? ' checked' : '') + (fecha ? ' disabled' : '') + '><label for="d-' + d[0] + '">' + icone(d[1]) + '<b>' + d[2] + '</b></label><small>' + (fecha ? 'Abre no nível ' + d[4] + '. ' : '') + d[3] + '</small></li>';
    }).join('');
    conta();
  }
  function conta() {
    var c = W.$$('#dia-lista input:not(:disabled)'), q = c.filter(function (x) { return x.checked; }).length;
    $('#dia-barra').style.width = (c.length ? q * 100 / c.length : 0) + '%';
    $('#dia-conta').textContent = q === c.length ? 'Tudo pego hoje. Volte amanhã.' : q ? q + ' de ' + c.length + ' hoje' : 'Marque o que você já pegou hoje';
    $('#dia-limpa').hidden = !q;
  }
  function salva() { W.guardar('diario', { dia: hoje(), feitos: W.$$('#dia-lista input:checked').map(function (x) { return x.value; }) }); }
  $('#dia-lista').onchange = function (e) { if (ultimo !== hoje()) { var v = e.target.value, on = e.target.checked; diario(); $('#d-' + v).checked = on; } salva(); conta(); };
  $('#dia-limpa').onclick = function () { W.guardar('diario', null); diario(); $('#dia-lista input').focus(); };
  function virou() { if (ultimo !== hoje()) diario(); }
  setInterval(virou, 30000); document.addEventListener('visibilitychange', virou);
  addEventListener('storage', function (e) { if (e.key === 'wikiki:diario') diario(); });

  /* ---------- Liga Z (regras.liga, no fixo.json; lido na aba Como funciona) ---------- */
  (function () {
    var L = D.regras.liga, li = function (l) { return l.map(function (t) { return '<li>' + t + '</li>'; }).join(''); };
    $('#liga-p').innerHTML = 'É a disputa entre os lutadores dos jogadores. O seu <b>luta sozinho</b>: ninguém precisa estar online. Quem perde só perde pontos. Abre no nível ' + L.nv + ', pelo botão Liga Z.';
    $('#liga-e').innerHTML = li(['Na aba Equipe, escolha arma, capacete, armadura, calça e bota. O acessório é opcional.', '<b>As peças continuam com você.</b> Dá para caçar com elas normalmente.', 'Ponha ' + L.magias + ' magias em ordem. O lutador usa a primeira que estiver pronta.', 'Aperte Entrar na Liga. Cada conta entra com 1 lutador por temporada.', 'Quem passa do nível máximo da Liga conta como se estivesse nele. A janela mostra o número.']);
    $('#liga-l').innerHTML = li(['São <b>' + L.lutas + ' lutas por dia</b>. Elas voltam às 6h.', 'Você escolhe um de ' + L.rivais + ' rivais. Cada rival só pode ser atacado por você 1 vez por dia.', 'A luta é automática e dura até 1 minuto. Dá para assistir ou pular.', 'Todos começam com ' + W.n(L.comeco) + ' pontos. Vencer quem tem mais pontos vale mais, até ' + L.maximo + ' por luta.', 'Quem é atacado também ganha ou perde pontos.', 'O Histórico guarda o replay, inclusive de quando atacaram você.']);
    $('#liga-t').innerHTML = '<table class="tabela simples"><thead><tr><th>Lugar</th><th class="n">Dragon Coins</th><th>Também ganha</th></tr></thead><tbody>' + L.coins.map(function (c, i) { return '<tr><td class="nome">' + (i + 1) + 'º</td><td class="n"><b class="ouro">' + c + '</b></td><td>Medalha para a casa e troféu de estante</td></tr>'; }).join('') + '</tbody></table>';
    $('#liga-n').innerHTML = 'A temporada dura ' + L.dias + ' dias. Para ganhar prêmio, você precisa <b>atacar pelo menos ' + L.minimo + ' vezes</b> nela. O troféu é um boneco com a taça, e você escolhe o personagem.';
    $('#liga-f').innerHTML = '<table class="tabela simples"><thead><tr><th>Faixa</th><th class="n">Pontos</th></tr></thead><tbody>' + L.faixas.map(function (f, i) { return '<tr><td class="nome">' + esc(f[0]) + '</td><td class="n">' + (i ? W.n(f[1]) + ' ou mais' : 'até ' + W.n(L.faixas[1][1] - 1)) + '</td></tr>'; }).join('') + '</tbody></table>';
  })();

  /* ---------- mapa e moradores: [nome, ícone, o que faz, como abrir sem andar, 1 = o botão só leva até ele] ---------- */
  var REG = [
    ['jardim', 'Jardim e horta', figPocao, 'verde', [['Yajirobe', figPocao, 'Dá 20 ' + pocoes + ' por dia. Fica na horta.']]],
    ['lago', 'Lago do Android 17', figPeixe, 'agua', [['Android 17', figPeixe, 'Dá 5 peixes por dia. Clicar na ponta de um píer também vale.']]],
    ['palacio', 'Palácio do Guardião', 'reborn', 'ouro', [
      ['Dende', '*arte/retrato_dende', 'Mostra as <a href="missoes.html">missões</a> e paga os prêmios.', 'Central Z, aba Missões'],
      ['Kami-Sama', 'reborn', 'Cuida do <a href="reborn.html">Reborn</a>.', 'botão Reborn'],
      ['Vovó Uranai', 'ranking', 'Abre as lutas contra os <a href="chefes.html">chefes</a>.', 'Central Z, aba Chefes'],
      ['Sala de Troféus', 'ranking', 'Só sua. É onde fica o seu <a href="#mochilas">boneco</a>.', 'botão Equipamento e troféus']]],
    ['torre', 'Torre dos Serviços', 'forja', 'ouro', [
      ['Rei Cutelo', 'forja', 'Forja a sua arma. Veja os custos na <a href="oficina.html">Oficina</a>.', 'botão Oficina'],
      ['Velho Kaioshin', 'imbuements', 'Aplica os <a href="imbuements.html">Imbuements</a>.', 'botão Imbuements'],
      ['Mercador Tao', 'inventario', 'Vende armas e armaduras.', 'Loja, aba NPC'],
      ['Curandeiro Kibito', 'bless', 'Vende as <a href="guia.html#morte">bênçãos</a>.', 'botão Blessings'],
      ['Jaco', 'diaria', 'Entrega o presente do dia.', 'botão Diária'],
      ['Vados', 'vip', 'Mostra as ofertas em coins.', 'Loja, aba Loja'],
      ['Dr. Brief', 'centralz', 'Recebe os itens do <a href="codex.html">Codex</a>.', 'Central Z, aba Codex']]],
    ['patio', 'Pátio do Palácio', 'depot', 'ouro', [
      ['Baú do equipamento', 'depot', 'Dá o kit da sua profissão, uma vez por personagem, e 3 dias de <a href="bonus-xp.html">Conta VIP</a>, uma vez por conta. Fica no fim do tapete.'],
      ['Estátuas', 'personagem', 'Cada uma mostra a ficha de um <a href="guerreiros.html">guerreiro</a>.'],
      ['Os 8 mestres', 'personagem', 'Ficam na Torre das Profissões. Pise na plataforma da sua cor para ir ao andar do seu, que mostra as transformações e evolui você.', 'botão Perfil']]],
    ['comercio', 'Rua do comércio', 'comercio', 'terra', [
      ['Bulma', 'forja', 'Vende cápsulas de decoração para a <a href="#casas">casa</a> e leva à Oficina.', 'botão Oficina'],
      ['Mestre Karin', figPocao, 'Vende <a href="itens.html#pocoes">poções</a>, as <a href="itens.html#faixas">faixas de 1 hora</a> e a Band Of Loss.', 'Loja, aba NPC'],
      ['Chi-Chi', porNome('Meat') ? '*itens/' + porNome('Meat').s : 'comercio', 'Vende comida.', 'Loja, aba NPC'],
      ['Giru', 'cyclopedia', 'Conta as histórias das sagas, na biblioteca. Uma parte em cada andar.']]],
    ['praca', 'Praça central', 'moeda', 'terra', [
      ['Cesto de cerejas', 'cereja', 'Dá cerejas uma vez por dia. Fica embaixo da cerejeira gigante.'],
      ['Feira', 'moeda', 'Qualquer barraca abre o leilão entre jogadores.', 'Loja, aba Leilão'],
      ['Oolong', 'inventario', 'Muda o seu visual: <a href="#mochilas">mochila e boneco</a>.', 'Central Z, aba Cosméticos']]],
    ['guildas', 'Guildas', 'guilda', 'terra', [['Yamcha', 'guilda', 'Funda uma <a href="#guilda">guilda</a> ou deixa você entrar numa.', 'botão Guilda']]],
    ['banco', 'Banco e depósito', 'depot', 'terra', [
      ['Mr. Satan', 'moeda', 'Guarda o seu ouro no banco. O aluguel da casa sai daqui primeiro.'],
      ['Lunch', 'depot', 'Abre o seu depósito de itens. Só funciona na cidade, com a caçada parada. Com mais de 255 itens, ele vem em páginas, e a busca procura só na página aberta. Clique numa peça guardada para ver a raridade, a forja e o Imbuement dela.', 'botão Depot']]],
    ['treino', 'Treino e arena', 'ranking', 'terra', [
      ['Mr. Popo', 'personagem', 'Leva você ao <a href="#treino">treino</a>.', 'Aventuras, aba Treino', 1],
      ['Locutor', 'ranking', 'Faz a inscrição nos <a href="#torneio">torneios</a>.', 'Aventuras, aba Torneio', 1]]],
    ['moradias', 'Moradias', 'centralz', 'verde', [['Casas e apartamentos', 'centralz', W.n(D.casas.reduce(function (s, c) { return s + c.qtd; }, 0)) + ' no total, todos por <a href="#casas">leilão</a>.', 'Central Z, aba Houses']]],
    ['chegada', 'Chegada e portal', 'cacadas', 'ouro', [
      ['Mestre Kame', '*arte/mestre_kame', 'Explica a tela, as caçadas, a cidade e a sua profissão. É com ele que o <a href="guia.html">tutorial</a> começa.'],
      ['Portal', 'cacadas', 'Abre a lista de <a href="cacadas.html">caçadas</a>.', 'botão Caçar']]]
  ];
  var LADO = { lago: 'a leste do jardim', jardim: 'no alto, a oeste', palacio: 'ao norte do pátio', torre: 'a leste do palácio', patio: 'ao norte da praça', comercio: 'a oeste da praça', praca: 'no meio da cidade', guildas: 'a oeste do banco', banco: 'depois das moradias', treino: 'a leste do banco', moradias: 'logo na saída do portal', chegada: 'onde você nasce' };
  var regiao = innerWidth <= 960 ? 'torre' : null, busca = '';      // no celular começa com uma parte só, para a lista não ficar enorme
  $('#mapa').innerHTML = REG.map(function (r) { return '<button type="button" class="' + r[3] + '" style="grid-area:' + r[0] + '" data-r="' + r[0] + '" aria-pressed="false"><img class="pix" src="' + W.icone(r[2]) + '" alt=""><span>' + r[1] + '</span></button>'; }).join('');
  function gente() {
    var q = W.sem(busca.trim()), semTag = function (t) { return t.replace(/<[^>]+>/g, ''); }, n = 0;
    var h = REG.slice().reverse().filter(function (r) { return !regiao || r[0] === regiao; }).map(function (r) {
      var l = r[4].filter(function (p) { return !q || W.sem([r[1], p[0], semTag(p[2]), p[3] || ''].join(' ')).indexOf(q) >= 0; }); n += l.length;
      return l.length ? '<h3>' + r[1] + ' <small>' + LADO[r[0]] + '</small></h3><ul class="gente">' + l.map(function (p) { return '<li>' + icone(p[1]) + '<div><b>' + p[0] + '</b><p>' + p[2] + '</p></div>' + (p[3] ? '<span class="sem">' + '<i>' + (p[4] ? 'Leva até ele' : 'Sem andar') + ': </i>' + p[3] + '</span>' : '') + '</li>'; }).join('') + '</ul>' : '';
    }).join('');
    $('#gente').innerHTML = n ? h : '<div class="vazio">Ninguém com esse nome ou serviço' + (regiao ? ' nesta parte da cidade' : '') + '.</div>';
    W.$$('#mapa button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.r === regiao); });
    $('#todos').hidden = !regiao;
  }
  $('#mapa').onclick = function (e) {
    var b = e.target.closest('[data-r]'); if (!b) return;
    regiao = b.dataset.r === regiao ? null : b.dataset.r; if (regiao && busca) { busca = ''; $('#q').value = ''; } gente();
    var t = $('#gente').getBoundingClientRect().top; if (regiao && innerWidth <= 960 && t > innerHeight * .6) scrollBy({ top: t - innerHeight * .45, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  $('#todos').onclick = function () { regiao = null; gente(); $('#q').focus(); };
  $('#q').oninput = function () { busca = this.value; if (busca.trim()) regiao = null; gente(); };

  /* ---------- treino ---------- */
  function treinos() {
    var meu = W.guerreiro();
    $('#treinos').innerHTML = Object.keys(D.guerreiros).map(function (g) {
      var x = D.guerreiros[g], arma = D.itens.filter(function (i) { return i.c === 'Cápsulas e treino' && i.d.indexOf('Arma de treino do ' + g + '.') === 0; })[0];
      return '<li' + (g === meu ? ' class="meu"' : '') + '><img src="img/arte/retrato_' + W.slug(g) + '.png" alt="" loading="lazy"><div><b>' + g + '</b> <span>' + esc(x.treino) + '</span>' + (arma ? W.liga.item(arma.id, '', 24) : '') + '</div></li>';
    }).join('');
  }

  /* ---------- casas ---------- */
  $('#casas-t').innerHTML = '<table class="tabela simples"><thead><tr><th scope="col">Tipo</th><th scope="col" class="n largo">Quantas existem</th><th scope="col" class="n largo">Tamanho</th><th scope="col" class="n">Lance mínimo</th><th scope="col" class="n largo">Aluguel de 30 dias</th></tr></thead><tbody>' + D.casas.map(function (c) {
    var q = (c.q[0] === c.q[1] ? W.n(c.q[0]) : W.n(c.q[0]) + ' a ' + W.n(c.q[1])) + ' quadrados';
    return '<tr><td><b>' + esc(c.n) + '</b><span class="mini">' + W.n(c.qtd) + ' no jogo, ' + q + '</span><span class="mini">Aluguel de ' + W.n(c.aluguel) + ' a cada 30 dias</span></td><td class="n largo">' + W.n(c.qtd) + '</td><td class="n largo">' + q + '</td><td class="n"><b class="ouro">' + W.n(c.lance) + '</b></td><td class="n largo">' + W.n(c.aluguel) + '</td></tr>';
  }).join('') + '</tbody></table>';

  /* ---------- guilda ---------- */
  var ali = D.missoes.filter(function (m) { return /^Entre em uma guilda/.test(m.d); })[0];
  $('#guilda-p').innerHTML = 'A partir do nível 20 você pode fundar a sua, com o Yamcha ou pelo botão Guilda. Também dá para entrar em uma por convite.' + (ali ? ' Só de entrar você completa a missão <a href="missoes.html#' + ali.id + '">' + esc(ali.n) + '</a>, que paga ' + W.n(ali.rec.ouro) + ' de ouro.' : '') +
    ' Todo dia há uma missão: derrote ' + W.n(G.missao_dia) + ' bichos e ganhe ' + W.plural(G.pts_dia, 'ponto', 'pontos') + '. Troque os pontos por poções na Central Z, aba Guild.';
  $('#guilda-t').innerHTML = '<table class="tabela simples pocoes-g"><thead><tr><th scope="col">Poção</th><th scope="col">O que faz</th><th scope="col" class="n">Pontos</th><th scope="col" class="n largo">Dias de missão</th></tr></thead><tbody>' + G.pocoes.map(function (p) {
    var m = /^(.*?) \((.*)\)$/.exec(p.nome) || [0, p.nome, ''], dias = Math.ceil(p.pts / G.pts_dia);
    return '<tr><td><b>' + esc(m[1]) + '</b></td><td>' + esc(m[2]).replace(/ h$/, '&nbsp;h') + '</td><td class="n"><b class="ouro">' + W.n(p.pts) + '</b><span class="mini">' + W.plural(dias, 'dia', 'dias') + '</span></td><td class="n largo">' + W.n(dias) + '</td></tr>';
  }).join('') + '</tbody></table>';
  $('#guilda-b').innerHTML = 'A guilda também tem um banco. A meta da semana é de ' + W.n(G.meta_por_membro) + ' de ouro por membro ativo, e as doações dão um bônus de XP para todos, de até +' + G.bonus_max + '%. Ele soma com o do Codex, o dos chefes e o do Bestiário: veja a conta em <a href="bonus-xp.html#conta">Bônus de XP</a>. O ouro doado não volta.';

  /* ---------- mochilas e bonecos ---------- */
  var porNivel = D.mochilas.filter(function (m) { return m.nv; }), abertas = false, VER = 18;
  function vitrine(l, pasta, n, corta) {
    return l.map(function (m) {
      var tem = n && m.nv && m.nv <= n, falta = n && m.nv && m.nv > n;
      return '<li class="' + (tem ? 'tem' : falta ? 'falta' : '') + '"><img class="pix" loading="lazy" src="img/' + pasta + '/' + m.id + '.png" alt=""><b>' + esc(m.n.replace(corta, '')) + '</b><small>' + (m.nv ? 'Nível ' + W.n(m.nv) : esc(m.f || '')) + (m.saga ? '<br>' + esc(m.saga) : '') + '</small>' + (tem ? '<i>Você já tem</i>' : '') + '</li>';
    }).join('');
  }
  function colecao() {
    var n = W.nivel(), tenho = n ? porNivel.filter(function (m) { return m.nv <= n; }).length : 0, prox = porNivel[tenho], de = Math.max(0, Math.min(tenho - 12, porNivel.length - VER));
    var l = abertas ? porNivel : porNivel.slice(de, de + VER);
    $('#moch').innerHTML = vitrine(l, 'mochilas', n, /^Mochila /) + (abertas || porNivel.length <= VER ? '' : '<li class="todas"><button type="button" class="btn">Mostrar as ' + porNivel.length + '</button></li>');
    $('#moch-c').innerHTML = vitrine(D.mochilas.filter(function (m) { return !m.nv; }), 'mochilas', null, /^Mochila /);
    $('#bon').innerHTML = vitrine(D.bonecos, 'bonecos', n, /^Boneco /);
    $('#moch-t').textContent = !n ? 'Vem uma mochila nova a cada ' + (porNivel[2].nv - porNivel[1].nv) + ' níveis e um boneco a cada ' + (D.bonecos[1].nv - D.bonecos[0].nv) + '.' : 'No nível ' + n + ' você já tem ' + tenho + ' das ' + porNivel.length + ' mochilas de nível' + (prox ? '. A próxima é a ' + prox.n + ', no ' + W.n(prox.nv) + '.' : '.');
  }
  $('#moch').onclick = function (e) { if (!e.target.closest('.todas button')) return; abertas = true; colecao(); };

  function tudo() { diario(); treinos(); colecao(); }
  gente(); tudo(); W.aoMudarJogador(tudo);

  /* o conteúdo entra depois do navegador ler o endereço: rola de novo até a parte pedida */
  function vai() { var id = W.hash(), e = id && document.getElementById(id); if (e) e.scrollIntoView(); }
  if (location.hash) { vai(); if (document.readyState !== 'complete') addEventListener('load', function () { setTimeout(vai, 60); }); }
})();
