/* Bônus de XP: a conta do multiplicador, o que rende mais agora e a lista de fontes */
(function () {
  'use strict';
  var W = window.W, D = W.d, $ = W.$, esc = W.esc, CB = D.codex_bonus;
  /* preços e bônus da loja de Dragon Coins e do grupo: não estão nos arquivos do jogo, foram lidos na tela */
  var VIP = D.regras.vip, POCOES = D.regras.pocoes_xp, GRUPO = D.regras.grupo;
  var FORCAS = POCOES.map(function (p) { return p.pct; }).filter(function (v, i, l) { return l.indexOf(v) === i; }).sort(function (a, b) { return a - b; });   // +50, +100, +200: só uma poção vale por vez
  var TETO = { codex: W.codexTeto, chefes: 2 * D.chefes.length, bestiario: D.regras.bestiario.teto_xp, guilda: D.guilda.bonus_max }, ABATES_XP = W.MARCOS_BICHO[1];
  var NOMES = { codex: 'Codex', chefes: 'Chefes', bestiario: 'Bestiário', guilda: 'Doações da guilda' }, MARCADOS = ['codex', 'chefes', 'bestiario'];      // a doação da guilda não vem do progresso: a pessoa digita
  var guilda = D.guilda.pocoes.filter(function (p) { return p.id === 'xp'; })[0];

  function doProgresso() { var b = W.bonus(); return { codex: b.codex.xp, chefes: b.chefes.xp, bestiario: b.bestiario.xp }; }
  function temProgresso() { var p = doProgresso(); return p.codex + p.chefes + p.bestiario > 0; }
  /* enquanto o jogador não digita os três bônus à mão, eles seguem o progresso marcado nas outras páginas */
  var S = Object.assign({ vip: false, pocao: 0, cac: null, abates: 3000, guilda: 0, mao: false }, W.ler('xp', {}));
  if (S.pocao === true) S.pocao = FORCAS[0];                            // antes só havia a de +50%, guardada como sim ou não
  if (FORCAS.indexOf(S.pocao) < 0) S.pocao = 0;
  if (!S.mao) Object.assign(S, doProgresso());
  function guarda() { var o = { vip: S.vip, pocao: S.pocao, cac: S.cac, abates: S.abates, guilda: S.guilda, mao: S.mao }; if (S.mao) MARCADOS.forEach(function (k) { o[k] = S[k]; }); W.guardar('xp', o); }
  function limita(k, v) { return Math.max(0, Math.min(TETO[k], Math.round((+v || 0) * 10) / 10)); }
  Object.keys(TETO).forEach(function (k) { S[k] = limita(k, S[k]); });
  S.abates = Math.max(0, Math.min(20000, +S.abates || 0));

  function soma(x) { return Math.round((x.codex + x.chefes + x.bestiario + x.guilda) * 10) / 10; }
  function sempre(x) { return Math.round(soma(x)); }                       // o jogo arredonda Codex + chefes + Bestiário + doações da guilda para um número inteiro, e só depois multiplica
  function mult(x) { return (1 + (x.vip ? VIP.pct : 0) / 100 + x.pocao / 100) * (1 + sempre(x) / 100); }
  function com(muda) { return mult(Object.assign({}, S, muda)); }
  function doNivel() {                                                  // a mais forte que o jogo indica para o nível; sem nível, a mais perto do 100
    var n = W.nivel(), l = D.cacadas.filter(function (h) { return h.nv <= (n || 100); }), t = l[l.length - 1] || D.cacadas[0];
    return l.filter(function (h) { return h.nv === t.nv; }).sort(function (a, b) { return b.xp - a.xp; })[0] || t;
  }
  function cacada() { return W.cacadas[S.cac] || doNivel(); }

  /* ---------- escolhas ---------- */
  $('#vip small').textContent = '+' + VIP.pct + '%';
  $('#pocao').innerHTML = [0].concat(FORCAS).map(function (v) { return '<button type="button" class="chip" data-v="' + v + '">' + (v ? '+' + v + '%' : 'Nenhuma') + '</button>'; }).join('');
  $('#tres').innerHTML = Object.keys(TETO).map(function (k) { return '<label>' + NOMES[k] + '<span class="campo num"><input type="number" inputmode="decimal" min="0" max="' + TETO[k] + '" step="' + (k === 'codex' ? '0.1' : '1') + '" data-k="' + k + '" aria-label="' + NOMES[k] + ': bônus de XP, de 0 a ' + TETO[k] + '%"></span></label>'; }).join('');
  function opcoes() {
    var h = doNivel(), n = W.nivel();
    $('#cac').innerHTML = '<option value="">' + (n ? 'A do meu nível: ' : '') + esc(h.n) + ' (nível ' + h.nv + ')</option>' + D.cacadas.map(function (c) { return '<option value="' + c.id + '">' + c.nv + ', ' + esc(c.n) + '</option>'; }).join('');
    $('#cac').value = W.cacadas[S.cac] ? S.cac : '';
  }
  function campos(menos) { W.$$('#tres input').forEach(function (i) { if (i !== menos) i.value = S[i.dataset.k]; }); if ($('#abates') !== menos) $('#abates').value = S.abates; }
  $('#vip').onclick = function () { S.vip = !S.vip; muda(); };
  $('#pocao').onclick = function (e) { var b = e.target.closest('[data-v]'); if (b) { S.pocao = +b.dataset.v; muda(); } };
  $('#tres').oninput = function (e) { var k = e.target.dataset.k; S[k] = limita(k, e.target.value); if (k !== 'guilda') S.mao = true; muda(e.target); };
  $('#tres').addEventListener('change', function () { campos(); });
  $('#abates').oninput = function () { S.abates = Math.max(0, Math.min(20000, Math.round(+this.value || 0))); muda(this); };
  $('#cac').onchange = function () { S.cac = this.value ? +this.value : null; muda(); };
  $('#meu').onclick = function () { Object.assign(S, doProgresso(), { mao: false }); muda(); W.aviso('Pronto: Codex, chefes e Bestiário com o seu progresso.'); };

  /* ---------- resultado ---------- */
  function parte(v) { return W.dec(v / 100, 3); }
  function resultado() {
    var a = 1 + (S.vip ? VIP.pct : 0) / 100 + S.pocao / 100, fixo = soma(S), junto = sempre(S), b = 1 + junto / 100, m = mult(S), h = cacada();
    var max = mult({ vip: true, pocao: FORCAS[FORCAS.length - 1], codex: TETO.codex, chefes: TETO.chefes, bestiario: TETO.bestiario, guilda: TETO.guilda });
    var barra = function (nome, x, eu) { return '<div class="barra-xp' + (eu ? ' eu' : '') + '"><span>' + nome + '</span><b>' + W.curto(h.xp * x * S.abates) + '</b><div class="trilho"><i style="width:' + (x / max * 100) + '%"></i></div></div>'; };
    $('#resultado').innerHTML = '<p class="total">XP × ' + W.dec(m, 3) + ' <small>' + (m > 1 ? 'Você ganha ' + W.dec((m - 1) * 100, 1) + '% a mais que sem bônus.' : 'Você ainda está sem nenhum bônus.') + '</small></p>' +
      '<p class="conta-xp"><span class="g1">(1 + ' + (S.vip ? parte(VIP.pct) : 0) + ' + ' + (S.pocao ? parte(S.pocao) : 0) + ')</span><i>×</i><span class="g2">(1 + ' + parte(S.codex) + ' + ' + parte(S.chefes) + ' + ' + parte(S.bestiario) + ' + ' + parte(S.guilda) + ')</span><i>' + (fixo === junto ? '=' : '≈') + '</i><span>' + W.dec(a) + ' × ' + W.dec(b) + '</span><i>=</i><span><b>' + W.dec(m, 3) + '</b></span></p>' +
      (fixo === junto ? '' : '<p class="nota">Codex, chefes, Bestiário e guilda somam ' + W.dec(fixo, 1) + '%. O jogo arredonda essa soma para ' + junto + '% e só depois multiplica.</p>') +
      '<ul class="chaves"><li>1 + VIP + poção de XP</li><li>1 + Codex + chefes + Bestiário + guilda</li></ul>' +
      '<div class="alvo">' + W.liga.cacada(h.id, 'Nível ' + h.nv + ', ' + W.n(h.xp) + ' de XP por abate') + '</div>' +
      '<dl class="fatos"><div><dt>XP por abate</dt><dd>' + W.n(Math.floor(h.xp * m + 1e-6)) + '</dd></div><div><dt>XP por hora</dt><dd>' + W.curto(h.xp * m * S.abates) + '</dd></div><div><dt>Em 1 hora, a mais</dt><dd>' + W.curto(h.xp * (m - 1) * S.abates) + '</dd></div></dl>' +
      '<div class="barras"><h3>XP por hora com ' + W.n(S.abates) + ' abates</h3>' + barra('Sem bônus', 1) + barra('Com o seu bônus', m, true) + barra('Com tudo no máximo', max) + '</div>' +
      '<div class="selos">' + W.selo('medido') + W.selo('jogo') + '</div>';
  }

  /* ---------- o que rende mais ---------- */
  function ganhos() {
    var agora = mult(S), h = cacada(), l = [], c = W.ler('codex', {}), poe = function (nome, sub, muda, fica) { var m = com(muda); if (m > agora + 1e-9) l.push({ n: nome, s: sub, g: (m / agora - 1) * 100, x: h.xp * (m - agora) * S.abates, f: fica }); };
    if (!S.vip) poe('Conta VIP', VIP.coins + ' Dragon Coins por ' + VIP.dias + ' dias', { vip: true }, VIP.dias + ' dias');
    FORCAS.forEach(function (v) {                                       // uma linha por força; com uma poção ligada, só as mais fortes, no lugar dela
      var q = POCOES.filter(function (p) { return p.pct === v; });
      poe('Poção de XP de +' + v + '%', q.map(function (p, i) { return (i ? '' : p.n.replace('Poção de XP ', '') + ': ') + p.coins + (i ? ' por ' : ' Dragon Coins por ') + p.h + ' h' + (i ? ' na ' + p.n.replace('Poção de XP ', '') : ''); }).join(', ou ').replace(/^Poção de XP: /, '') + (S.pocao ? '. Entra na hora no lugar da de +' + S.pocao + '%, e o tempo que sobrava dela se perde' : ''), { pocao: v }, q.map(function (p) { return p.h + ' h'; }).join(' ou '));
    });
    var pag = D.codex.map(function (p) {                                // página incompleta com mais XP por item que falta
      var i = p.T - 1, falta = p.itens.filter(function (t) { return !(c[t[0]] >= t[1]); }).length; return { p: p, falta: falta, xp: falta ? Math.round((p.x ? falta * p.x : falta * CB.xp_tarefa[i] + CB.xp_pagina[i]) * 10) / 10 : 0 };
    }).filter(function (x) { return x.falta; }).sort(function (a, b) { return b.xp / b.falta - a.xp / a.falta || a.p.T - b.p.T; })[0];
    if (pag) poe('<a href="codex.html#p' + pag.p.T + '">' + (pag.p.x ? esc(pag.p.n) + ', no Codex</a>: todos os itens' : 'Página ' + pag.p.T + ' do Codex</a> completa'), (pag.falta === 1 ? 'Falta 1 item' : 'Faltam ' + pag.falta + ' itens') + ', e ela soma +' + W.dec(pag.xp) + '%', { codex: limita('codex', S.codex + pag.xp) }, 'Para sempre');
    var v = W.ler('chefes', {}), alvo = D.chefes.filter(function (b) { return (v[b.id] || 0) < W.MARCOS_CHEFE[1] && (!W.nivel() || b.entra <= W.nivel()); }).map(function (b) { var q = v[b.id] || 0; return { b: b, f: (q < W.MARCOS_CHEFE[0] ? W.MARCOS_CHEFE[0] : W.MARCOS_CHEFE[1]) - q }; }).sort(function (a, b) { return a.f - b.f; })[0];
    if (alvo && S.chefes < TETO.chefes) poe('Mais ' + W.plural(alvo.f, 'vitória', 'vitórias') + ' no <a href="chefes.html#' + alvo.b.id + '">' + esc(alvo.b.n) + '</a>', 'Soma +1% de XP. Ele libera no nível ' + alvo.b.entra, { chefes: S.chefes + 1 }, 'Para sempre');
    var k = W.ler('bestiario', {}), perto = D.bichos.filter(function (b) { return k[b.id] > 0 && k[b.id] < ABATES_XP; }).sort(function (a, b) { return k[b.id] - k[a.id]; })[0], faltaB = ABATES_XP - (perto ? k[perto.id] : 0);
    if (S.bestiario < TETO.bestiario) poe(perto ? 'Mais ' + W.n(faltaB) + ' abates de <a href="bestiario.html#' + perto.id + '">' + esc(perto.n) + '</a>' : W.n(ABATES_XP) + ' abates do mesmo bicho', 'Soma +1% de XP no <a href="bestiario.html">Bestiário</a>' + (S.abates ? '. No seu ritmo, ' + (faltaB / S.abates < 1 ? 'menos de 1 hora' : 'umas ' + W.plural(Math.round(faltaB / S.abates), 'hora', 'horas')) : ''), { bestiario: S.bestiario + 1 }, 'Para sempre');
    if (S.guilda < TETO.guilda) poe('<a href="cidade.html#guilda">Doações da guilda</a> no máximo', 'Soma até +' + TETO.guilda + '% para todos os membros. A meta é de ' + W.n(D.guilda.meta_por_membro) + ' de ouro por membro ativo', { guilda: TETO.guilda }, 'Até virar a semana');
    l.sort(function (a, b) { return b.g - a.g; });
    var frase = '';
    if (S.vip && !S.pocao) frase = 'Com o VIP ligado, ' + FORCAS.map(function (v) { return 'a poção de +' + v + '% rende <b>' + W.dec((com({ pocao: v }) / agora - 1) * 100, 0) + '% a mais</b>'; }).join(', ').replace(/, (?=[^,]*$)/, ' e ') + '. É menos do que está escrito nelas, porque VIP e poção somam entre si, não multiplicam.';
    else if (S.pocao && !S.vip) frase = 'Com a poção ligada, o VIP rende <b>' + W.dec((com({ vip: true }) / agora - 1) * 100, 0) + '% a mais</b>, e não ' + VIP.pct + '%. Os dois somam entre si, não multiplicam.';
    else if (S.vip) frase = 'Você já está com VIP e poção. Daqui para a frente, o que mais aumenta a sua XP é Codex, chefes e Bestiário, e isso fica para sempre.';
    else frase = 'Sem VIP e sem poção, o primeiro dos dois que você ligar rende tudo o que está escrito nele. O segundo rende menos, porque os dois somam entre si. Com o VIP já ligado, a poção de +' + FORCAS[0] + '% rende <b>' + W.dec((com({ vip: true, pocao: FORCAS[0] }) / com({ vip: true }) - 1) * 100, 0) + '%</b>.';
    $('#ganhos').innerHTML = '<div class="texto"><p>' + frase + '</p></div>' + (l.length ? '<table class="tabela simples ganhos"><thead><tr><th>O que buscar</th><th class="n">Você ganha</th><th class="n largo">Por hora de caçada</th><th class="largo">Dura</th></tr></thead><tbody>' + l.map(function (x) {
      return '<tr><td class="nome">' + x.n + '<small>' + x.s + '</small></td><td class="n mais-xp">+' + W.dec(x.g, 1) + '%</td><td class="n largo">+' + W.curto(x.x) + ' de XP</td><td class="largo">' + x.f + '</td></tr>';
    }).join('') + '</tbody></table>' : '<div class="vazio">Você está com tudo no máximo. Só falta caçar.</div>') + '<div class="selos">' + W.selo('medido') + '</div>';
  }

  /* ---------- fontes ---------- */
  function fonte(ic, nome, sub, url) { var f = '<span class="fig" style="--px:36px"><img class="pix" src="' + W.icone(ic) + '" alt=""></span><span>' + nome + (sub ? '<small>' + sub + '</small>' : '') + '</span>'; return url ? '<a class="elo" href="' + url + '">' + f + '</a>' : '<span class="elo">' + f + '</span>'; }
  var itensCodex = D.codex.filter(function (p) { return !p.x; }).reduce(function (s, p) { return s + p.itens.length; }, 0);
  $('#fontes').innerHTML = '<table class="tabela simples fontes"><thead><tr><th>Fonte</th><th>Bônus</th><th class="largo">Como conseguir</th></tr></thead><tbody>' + [
    ['vip', 'Conta VIP', 'Dura ' + VIP.dias + ' dias', null, '+' + VIP.pct + '%', VIP.coins + ' Dragon Coins, na Loja. Vale para todos os personagens da conta. Para testar, o <a href="guia.html#primeiros-minutos">baú do equipamento</a> dá 3 dias de graça, uma vez por conta']
  ].concat(POCOES.map(function (p) {
    return ['comercio', p.n, 'Dura ' + p.h + ' h', null, '+' + p.pct + '%', p.coins + ' Dragon Coins, na Loja' + (p.h > 1 ? '. São ' + W.dec(p.coins / p.h, 0) + ' por hora' : '') + (p.beta ? '. Liberada durante o beta' : '')];
  }), [
    ['centralz', 'Codex', 'Para sempre', 'codex.html', 'até +' + W.dec(TETO.codex, 1) + '%', 'Entregue os itens. Cada um dá de ' + W.dec(Math.min.apply(null, CB.xp_tarefa)) + '% a ' + W.dec(Math.max.apply(null, CB.xp_tarefa)) + '%, e a página completa dá mais ' + W.dec(Math.min.apply(null, CB.xp_pagina)) + '% a ' + W.dec(Math.max.apply(null, CB.xp_pagina)) + '%. São ' + itensCodex + ' itens em ' + D.codex.filter(function (p) { return !p.x; }).length + ' páginas, até +' + W.dec(CB.xp_teto) + '%' + D.codex.filter(function (p) { return p.x; }).map(function (p) { return '. Por fora desse limite, <a href="codex.html#p' + p.T + '">' + esc(p.n) + '</a> soma mais ' + W.dec(p.x * p.itens.length, 1) + '%, com ' + p.itens.length + ' itens'; }).join('')],
    ['cyclopedia', 'Bestiário', 'Para sempre', 'bestiario.html', 'até +' + TETO.bestiario + '%', '+1% por bicho com ' + W.n(ABATES_XP) + ' abates'],
    ['ranking', 'Chefes', 'Para sempre', 'chefes.html', 'até +' + TETO.chefes + '%', '+1% com ' + W.MARCOS_CHEFE[0] + ' vitórias no mesmo chefe e mais +1% com ' + W.MARCOS_CHEFE[1] + '. São ' + D.chefes.length + ' chefes'],
    ['party', 'Grupo', 'Enquanto caçam juntos', null, GRUPO.map(function (g) { return '+' + g[1] + '%'; }).join(', '), GRUPO.map(function (g) { return g[0]; }).join(', ').replace(/, (\d+)$/, ' ou $1') + ' profissões diferentes. A XP de cada bicho é dividida entre quem caça junto. A formação completa, com um da frente, Piccolo, Dende e Kaio, dá mais ' + D.regras.formacao_completa + '%'],
    guilda && ['guilda', 'Poção da guilda', 'Dura ' + guilda.horas + ' h', 'cidade.html', (/\+\d+%/.exec(guilda.nome) || [''])[0], guilda.pts + ' pontos de guilda. A missão do dia dá ' + D.guilda.pts_dia],
    ['guilda', 'Doações da guilda', 'Vale por semana', 'cidade.html#guilda', 'até +' + D.guilda.bonus_max + '%', 'Os membros doam ouro ao banco da guilda. O bônus vale para todos dela']
  ]).filter(Boolean).map(function (f) { return '<tr><td class="nome">' + fonte(f[0], f[1], f[2], f[3]) + '<span class="mini">' + f[5] + '</span></td><td><b class="ouro">' + f[4] + '</b></td><td class="largo">' + f[5] + '</td></tr>'; }).join('') + '</tbody></table>';

  $('#como').innerHTML = '<p>São dois grupos. VIP e poção de XP somam entre si. Codex, chefes, Bestiário e as doações da guilda somam entre si. Depois um grupo multiplica o outro.</p>' +
    '<p>Por isso os bônus para sempre valem mais com VIP e poção ligados: +10% do Codex viram +20% sobre a XP base com VIP e a poção de +50%, e +35% com VIP e a de +200%.</p>' +
    '<p><b>O jogo arredonda o segundo grupo.</b> A soma de Codex, chefes, Bestiário e guilda vira um número inteiro antes de multiplicar: 14,8% valem 15%, e 12,4% valem 12%. Por isso, um item do Codex, que soma ' + W.dec(Math.min.apply(null, CB.xp_tarefa)) + '% ou ' + W.dec(Math.max.apply(null, CB.xp_tarefa)) + '%, às vezes só aparece na sua XP depois do próximo.</p>' +
    '<div class="dica">Esta conta foi <b>medida por jogador</b>, comparando a XP recebida com a XP base do bicho. As doações da guilda foram conferidas no painel Bônus do jogo: com VIP e 35% no segundo grupo, ele mostrou +102,5%. Com VIP, poção de +50% e 39%, mostrou +178%. Com VIP, poção de +200% e 50%, mostrou +425%. Na mesma caçada, a XP por abate com a Suprema 2 foi 1,74 vez a da poção de +50%, e a conta dá 1,75. A Suprema 1, de +100%, ainda não foi medida: a conta dela segue a regra escrita na Loja. O bônus de grupo e a poção da guilda ainda não foram medidos, por isso ficaram fora. O jogo avisa que Bestiário, Codex e guilda juntos vão até +150%. No jogo, o painel Bônus mostra o total com tudo o que está ativo em você.</div>';
  /* quanto custa cada 1% de XP extra por hora: o menor custo ganha */
  var custo = function (p) { return p.coins / (p.pct * p.h); }, menor = Math.min.apply(null, POCOES.map(custo)), curto = function (p) { return p.n.replace('Poção de XP ', '') + ' (+' + p.pct + '% por ' + p.h + ' h)'; };
  var iguais = POCOES.filter(function (p) { return custo(p) - menor < 1e-9; }), piores = POCOES.filter(function (p) { return custo(p) - menor >= 1e-9; }), lista = function (l) { return l.join(', ').replace(/, (?=[^,]*$)/, ' e '); };
  $('#dicas').innerHTML = '<ul><li>Use em <b>caçada longa</b>, no melhor mapa que você aguenta. O tempo começa a contar quando você usa.</li>' +
    '<li><b>Só uma poção vale por vez.</b> O bônus de uma não soma com o da outra, só com o do VIP. A poção fica no personagem que comprou.</li>' +
    '<li><b>Duas da mesma força somam o tempo.</b></li>' +
    '<li><b>A mais forte entra na hora</b> no lugar da mais fraca, e o tempo que sobrava da fraca se perde. Se puder, espere a fraca acabar.</li>' +
    '<li>Com a forte ligada, a mais fraca fica guardada para depois.</li>' +
    '<li>Para usar Dragon Coins, a conta precisa ter o <b>e-mail confirmado</b>.</li>' +
    '<li><b>Cuidado com os nomes.</b> A Suprema II é a de 3 horas, com +50%. A Suprema 2 é a de 1 hora, com +200%.</li>' +
    (iguais.length > 1 ? '<li>' + lista(iguais.map(function (p, i) { return (i ? 'a ' : 'A ') + curto(p); })) + ' dão <b>a mesma XP extra por Dragon Coin</b>. A mais forte junta tudo em menos tempo, então gasta menos stamina.' + (piores.length ? ' ' + piores.map(function (p) { return 'A ' + p.n + ' comum, de ' + p.h + ' h, sai ' + W.dec((custo(p) / menor - 1) * 100, 0) + '% mais cara.'; }).join(' ') : '') + '</li>' : '') +
    '<li>Não gaste poção em caçada fraca só para juntar item do Codex. O bônus é sobre a XP do bicho, e bicho fraco dá pouca.</li>' +
    '<li>Antes de usar, confira a stamina e o estoque de poções de vida, para a caçada não parar no meio.</li>' +
    '<li>Para comparar: as ' + VIP.coins + ' Dragon Coins de ' + VIP.dias + ' dias de VIP compram só ' + W.dec(VIP.coins / (menor * VIP.pct), 1) + ' h de poção com o mesmo +' + VIP.pct + '%.</li></ul>';

  W.$$('[data-selos]').forEach(function (d) { d.innerHTML = d.dataset.selos.split(' ').map(W.selo).join(''); });
  function desenha(menos) {
    $('#vip').setAttribute('aria-pressed', S.vip); W.$$('#pocao .chip').forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.v === S.pocao); });
    campos(menos); resultado(); ganhos();
    var p = doProgresso(), igual = p.codex === S.codex && p.chefes === S.chefes && p.bestiario === S.bestiario;
    $('#meu').disabled = !temProgresso() || igual;
    $('#meu-nota').innerHTML = !temProgresso() ? 'Marque o que já fez nas páginas <a href="codex.html">Codex</a>, <a href="chefes.html">Chefes</a> e <a href="bestiario.html">Bestiário</a>, e a Wiki preenche aqui.' : igual ? 'Codex, chefes e Bestiário estão com o progresso que você marcou na Wiki.' : 'O que você marcou na Wiki dá Codex ' + W.dec(p.codex) + '%, chefes ' + p.chefes + '% e Bestiário ' + p.bestiario + '%.';
    $('#meu-nota').innerHTML += ' As doações da guilda você digita: o número está na Central Z, aba Guild.';
  }
  function muda(menos) { guarda(); desenha(menos); }
  W.aoMudarJogador(function () { if (!S.mao) Object.assign(S, doProgresso()); opcoes(); desenha(); });
  opcoes(); desenha();
  /* o conteúdo entra depois do navegador ler o endereço: rola de novo até a parte pedida */
  function vai() { var id = W.hash(), e = id && document.getElementById(id); if (e) e.scrollIntoView(); }
  if (location.hash) { vai(); if (document.readyState !== 'complete') addEventListener('load', function () { setTimeout(vai, 60); }); }
})();
