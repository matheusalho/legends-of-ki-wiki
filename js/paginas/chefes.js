/* Chefes: fila com a arte de cada um, conta da luta em grupo, contador de vitórias e a ficha (chefes.html#id) */
(function () {
  'use strict';
  var W = window.W, D = W.d, $ = W.$, esc = W.esc;
  var M = W.MARCOS_CHEFE, PREMIO = ['+1% de XP', '+1% de XP', '+1% de poder'];
  var REG = D.regras.chefe, POR_PESSOA = REG.vida_por_pessoa, GRUPO_MAX = REG.pessoas, EFEITO = REG.efeito_raro;
  var FEM = { Raro: 'Rara', 'Muito raro': 'Muito rara', 'Lendário': 'Lendária' };
  var pessoas = 1, dps = 0, aberto = null;
  var BONUS = { poder: ['+', '% de poder'], absorcao: ['', '% menos dano recebido'], ouro: ['+', '% de ouro'], velocidade: ['+', ' de velocidade'], xp: ['+', '% de XP'], vida: ['+', '% de vida'], ki: ['+', '% de ki'], critico: ['+', '% de chance de crítico'], roubo: ['+', '% de roubo de vida'] };
  var MED = (D.medidas || {}).chefes, LUTAS = (MED || {}).lutas || {};                // lutas medidas por um jogador (fixo.json, medidas.chefes)
  var tier = {}; D.tiers.forEach(function (t) { tier[t.T] = t; });

  /* ---------- contas ---------- */
  function vida(b, p) { return b.hp * (1 + POR_PESSOA * (p - 1)); }
  function precisa(b, p) { return vida(b, p) / b.tempo / p; }                // dano por segundo de cada pessoa para vencer no tempo
  function relogio(s) { s = Math.round(s); var m = Math.floor(s / 60), r = s % 60; return (m ? m + ' min' : '') + (m && r ? ' ' : '') + (r || !m ? r + ' s' : ''); }
  function vitorias(id) { return +W.ler('chefes', {})[id] || 0; }
  function anota(id, n) { var v = W.ler('chefes', {}); n = Math.max(0, Math.min(99999, n)); if (n) v[id] = n; else delete v[id]; W.guardar('chefes', v); return n; }
  function digitado(v) { return +String(v).replace(/\D/g, '') || 0; }              // aceita 30000 e 30.000
  function prox(n) { for (var i = 0; i < M.length; i++) if (n < M[i]) return i; return -1; }
  function falta(n) { var i = prox(n); return i < 0 ? 'Todos os bônus dele já são seus' : (M[i] - n === 1 ? 'Falta 1 vitória' : 'Faltam ' + (M[i] - n) + ' vitórias') + ' para ' + PREMIO[i]; }
  function trilha(n, legendas) {
    return '<ol class="trilha' + (legendas ? '' : ' so') + '"' + (legendas ? '' : ' aria-hidden="true"') + '>' + M.map(function (m, i) {
      var ant = i ? M[i - 1] : 0, p = Math.max(0, Math.min(100, (n - ant) / (m - ant) * 100));
      return '<li' + (n >= m ? ' class="ok"' : '') + ' style="--p:' + p.toFixed(1) + '%"><span class="fio"><i></i></span><span class="bola">' + (i + 1) + '</span>' + (legendas ? '<span class="leg"><b>' + m + ' vitórias</b>' + legendas[i] + '</span>' : '') + '</li>';
    }).join('') + '</ol>';
  }
  function retrato(b, p) { return '<span class="retrato' + (p ? ' p' : '') + '" style="background-image:url(img/chefes/' + b.arte + '.png)"></span>'; }
  function liga(b, sub) { return '<a class="elo" href="chefes.html#' + b.id + '">' + retrato(b) + '<span>' + esc(b.n) + (sub ? '<small>' + sub + '</small>' : '') + '</span></a>'; }
  function contador(b) {
    return '<span class="vit"><button type="button" data-v="-1" data-id="' + b.id + '" aria-label="Tirar uma vitória contra ' + esc(b.n) + '">−</button><input type="text" inputmode="numeric" autocomplete="off" maxlength="6" data-vit="' + b.id + '" value="' + vitorias(b.id) + '" aria-label="Minhas vitórias contra ' + esc(b.n) + '"><button type="button" data-v="1" data-id="' + b.id + '" aria-label="Somar uma vitória contra ' + esc(b.n) + '">+</button></span>';
  }
  function bonusDe(p) {                                                       // o que o acessório dá; na velocidade vale o número escrito no item
    if (!p.b) return '';
    var t = BONUS[p.b[0]]; if (!t) return '';
    var m = p.b[0] === 'velocidade' && /\+([\d.]+) de velocidade/.exec(W.itens[p.id].d);
    return t[0] + (m ? m[1] : W.dec(p.b[1])) + t[1];
  }
  function veredito(b, p) {
    if (!dps) return '';
    var t = vida(b, p) / (dps * p);
    return t <= b.tempo ? ['sim', 'Com o seu dano, cai em cerca de ' + relogio(t) + '.'] : ['nao', 'Não dá tempo: faltam ' + W.n(precisa(b, p) - dps) + ' de dano por segundo' + (p > 1 ? ' para cada um' : '') + '.'];
  }

  function quemMediu() { return 'um ' + D.medidas.guerreiro + ' de nível ' + MED.nivel + ', no Reborn ' + MED.reborn + ', com ' + MED.com; }
  function medida(b) {
    var m = LUTAS[b.id]; if (!m) return '';
    return '<div class="dica"><b>Num teste, a luta levou de ' + relogio(m.s[0]) + ' a ' + relogio(m.s[1]) + '.</b> Foi ' + quemMediu() + ', sozinho. Ele venceu as ' + m.n + ' lutas' + (m.de ? ', e o tempo é de ' + m.de + ' delas' : '') + '. A vida nunca ficou abaixo de ' + m.vida + '%.' +
      (m.alvo ? ' O ALVO estava em ' + esc(m.alvo) + ', para acertar ' + (b.invoca.length ? 'os ' + esc(b.invoca[0]) : 'os ajudantes') + ' primeiro.' : '') + (D.barra_teste ? ' A barra era a de <a href="magias.html#qual-barra">bicho de muita vida</a>.' : '') + '</div>';
  }
  function medidos() {
    var l = D.chefes.filter(function (b) { return LUTAS[b.id]; }); if (!l.length) return '';
    var s = l.map(function (b) { return LUTAS[b.id].s; }), a = Math.min.apply(null, s.map(function (x) { return x[0]; })), z = Math.max.apply(null, s.map(function (x) { return x[1]; }));
    return '<li><b>Quanto tempo leva?</b> Num teste, ' + quemMediu() + ', venceu sozinho ' + l.map(function (b) { return '<a href="chefes.html#' + b.id + '">' + esc(b.n) + '</a>'; }).join(', ').replace(/, ([^,]*)$/, ' e $1') + '. Cada luta levou de ' + relogio(a) + ' a ' + relogio(z) + '.</li>';
  }

  /* ---------- painel da conta ---------- */
  function chipsPessoas() { var h = ''; for (var i = 1; i <= GRUPO_MAX; i++) h += '<button type="button" class="chip" data-p="' + i + '" aria-pressed="' + (i === pessoas) + '">' + i + '</button>'; return h; }
  $('#calc').innerHTML = '<div class="par"><span class="rot" id="rot-p">Pessoas na luta</span><div class="chips" role="group" aria-labelledby="rot-p" id="pessoas">' + chipsPessoas() + '</div></div>' +
    '<div class="par"><label class="rot" for="dps">Seu dano por segundo</label><span class="campo num dps"><input id="dps" type="text" inputmode="numeric" autocomplete="off" placeholder="se souber"></span></div>' +
    '<details class="sei"><summary>Descobrir o meu dano por segundo</summary><p>Use uma luta que você já venceu sozinho. O seu melhor tempo aparece na ficha do chefe, na Central Z.</p><div class="linha"><label><span class="fora">Chefe</span><select class="escolha" id="sei-b">' + D.chefes.map(function (b) { return '<option value="' + b.id + '">' + esc(b.n) + '</option>'; }).join('') + '</select></label> em <label class="campo num"><span class="fora">Segundos</span><input id="sei-s" type="text" inputmode="numeric" autocomplete="off" maxlength="4" placeholder="90"> segundos</label></div></details>';
  $('#pessoas').onclick = function (e) { var b = e.target.closest('[data-p]'); if (!b) return; pessoas = +b.dataset.p; W.$$('.chip', this).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); numeros(); };
  $('#dps').oninput = function () { dps = digitado(this.value); numeros(); };
  function descobre() { var s = digitado($('#sei-s').value), b = W.chefes[$('#sei-b').value]; if (!(s > 0)) return; dps = Math.round(b.hp / s); $('#dps').value = W.n(dps); numeros(); }
  $('#sei-s').oninput = descobre; $('#sei-b').onchange = descobre;

  function resumo() {
    var n = W.nivel(), abre = D.chefes.filter(function (b) { return n && b.entra <= n; }), pr = D.chefes[abre.length], r = W.bonus().chefes;
    $('#resumo').innerHTML = !n ? 'São ' + D.chefes.length + ' lutas de até ' + relogio(D.chefes[0].tempo) + ', na Central Z. <button type="button" class="link" id="diz">Diga o seu nível</button> e a lista mostra quais você já pode enfrentar.' :
      abre.length === D.chefes.length ? 'No nível ' + n + ' você já entra em todos os ' + D.chefes.length + ' chefes.' :
      (abre.length ? 'No nível ' + n + ' você já entra em ' + (abre.length === 1 ? '<b>1</b> dos ' : '<b>' + abre.length + '</b> dos ') + D.chefes.length + ' chefes. O próximo é ' : 'O primeiro chefe abre no nível ' + pr.entra + ': ') + '<a href="chefes.html#' + pr.id + '">' + esc(pr.n) + '</a>' + (abre.length ? ', no nível ' + pr.entra + '.' : '.');
    if ($('#diz')) $('#diz').onclick = function () { W.abreNivel(); };
    var v = W.ler('chefes', {}), q = M.map(function (m) { return D.chefes.filter(function (b) { return v[b.id] >= m; }).length; });
    $('#meu').innerHTML = '<p>' + (r.xp || r.poder ? 'Suas vitórias já dão <b>+' + r.xp + '% de XP</b> e <b>+' + r.poder + '% de poder</b>.' : 'Vencer o mesmo chefe várias vezes dá bônus <b>para sempre</b>.') + ' O máximo é +' + D.chefes.length * 2 + '% de XP e +' + D.chefes.length + '% de poder.</p>' +
      trilha(q[2] ? M[2] : q[1] ? M[1] : q[0] ? M[0] : 0, PREMIO.map(function (p, i) { return p + (q[i] ? '<br><span class="ouro">' + W.plural(q[i], 'chefe seu', 'chefes seus') + '</span>' : ''); }));
  }

  /* ---------- fila ---------- */
  function fila() {
    var n = W.nivel(), posta = false;
    $('#fila').innerHTML = D.chefes.map(function (b) {
      var pode = n && b.entra <= n, linha = '';
      if (n && !pode && !posta) { posta = true; linha = '<li class="divisa">Você está aqui, no nível ' + n + '</li>'; }
      return linha + '<li class="faixa' + (n && !pode ? ' fechado' : '') + '"><span class="arte" style="background-image:url(img/chefes/' + b.arte + '.png)"></span><div class="dentro"><h2><a href="chefes.html#' + b.id + '"><span>' + esc(W.nomeChefe(b)) + '</span></a></h2>' +
        '<p class="quando"><b>Entra no nível ' + b.entra + '</b>' + (!n ? '' : pode ? ' · <span class="sim">você já pode lutar</span>' : ' · ' + (b.entra - n === 1 ? 'falta 1 nível' : 'faltam ' + (b.entra - n) + ' níveis')) + '</p><p class="como">' + esc(b.como) + '</p>' +
        '<dl class="numeros" data-num="' + b.id + '"></dl><p class="veredito" data-ver="' + b.id + '" hidden></p>' +
        '<div class="placar" data-placar="' + b.id + '">' + contador(b) + trilha(vitorias(b.id)) + '<span class="txt">' + falta(vitorias(b.id)) + '</span></div></div></li>';
    }).join('');
    numeros();
  }
  function numeros() {
    D.chefes.forEach(function (b) {
      var v = veredito(b, pessoas), p = $('[data-ver="' + b.id + '"]');
      $('[data-num="' + b.id + '"]').innerHTML = '<div><dt>Vida' + (pessoas > 1 ? ' com ' + pessoas : '') + '</dt><dd>' + W.n(vida(b, pessoas)) + '</dd></div><div><dt>' + (pessoas > 1 ? 'Dano por segundo, cada um' : 'Dano por segundo mínimo') + '</dt><dd>' + W.n(precisa(b, pessoas)) + '</dd></div><div><dt>Golpe forte</dt><dd>' + W.n(b.forte) + '</dd></div><div><dt>Ouro por vitória</dt><dd>' + W.n(b.ouro) + '</dd></div>';
      p.hidden = !v; if (v) { p.className = 'veredito ' + v[0]; p.textContent = v[1]; }
    });
  }
  function pinta(id) {                                                       // atualiza só o que mudou, para o foco ficar no botão
    var n = vitorias(id), p = $('[data-placar="' + id + '"]');
    if (p) { $('.trilha', p).outerHTML = trilha(n); $('.txt', p).textContent = falta(n); }
    if (aberto === id) $('#progresso').innerHTML = progresso(W.chefes[id]);
    W.$$('[data-vit="' + id + '"]').forEach(function (i) { if (i !== document.activeElement) i.value = n; });
    resumo();
  }
  $('#principal').addEventListener('click', function (e) { var b = e.target.closest('[data-v]'); if (!b) return; anota(b.dataset.id, vitorias(b.dataset.id) + +b.dataset.v); pinta(b.dataset.id); });
  $('#principal').addEventListener('input', function (e) { var i = e.target.closest('[data-vit]'); if (!i || i.value === '') return; anota(i.dataset.vit, digitado(i.value)); pinta(i.dataset.vit); });
  $('#principal').addEventListener('change', function (e) { var i = e.target.closest('[data-vit]'); if (!i) return; if (!digitado(i.value)) { anota(i.dataset.vit, 0); pinta(i.dataset.vit); } i.value = vitorias(i.dataset.vit); });

  $('#principal').addEventListener('focusin', function (e) { if (e.target.matches('[data-vit], .dps input, #sei-s')) e.target.select(); });

  /* ---------- tabela para comparar ---------- */
  var num = function (t, f, x) { return Object.assign({ t: t, n: 1, largo: 1, desc: 1, o: f, f: function (b) { return W.n(f(b)); } }, x || {}); };
  W.tabela($('#tabela'), { linhas: D.chefes, ordem: 1, colunas: [
    { t: 'Chefe', o: function (b) { return b.n; }, f: function (b) { return liga(b, b.dupla ? 'ou ' + esc(b.dupla.n) : '') + '<span class="mini">Soco ' + W.n(b.soco) + ', golpe forte ' + W.n(b.forte) + ', em área ' + W.n(b.area) + '.<br>' + b.fases + ' fases, ' + b.semana + ' tentativas por semana.</span>'; } },
    { t: 'Nível', n: 1, o: function (b) { return b.entra; }, f: function (b) { return '<b class="ouro">' + b.entra + '</b>'; } },
    num('Vida', function (b) { return b.hp; }), num('Dano por segundo', function (b) { return precisa(b, 1); }), num('Soco', function (b) { return b.soco; }), num('Golpe forte', function (b) { return b.forte; }), num('Golpe em área', function (b) { return b.area; }),
    num('Fases', function (b) { return b.fases; }), num('Tentativas por semana', function (b) { return b.semana; }), num('Ouro por vitória', function (b) { return b.ouro; })
  ] });
  $('#selos').innerHTML = W.selo('jogo');

  var porSemana = D.chefes.map(function (b) { return b.semana; });
  $('#porque').innerHTML = '<ul>' +
    '<li><b>O bônus é para sempre.</b> No mesmo chefe, ' + M[0] + ' vitórias dão +1% de XP, ' + M[1] + ' dão mais +1% de XP e ' + M[2] + ' dão +1% de poder.</li>' +
    '<li><b>Morrer na arena não tem penalidade.</b> Você não perde XP nem item, então pode tentar antes de se sentir pronto.</li>' +
    '<li><b>As tentativas voltam toda segunda às 6h.</b> São ' + Math.min.apply(null, porSemana) + ' a ' + Math.max.apply(null, porSemana) + ' por semana, e cada chefe tem o seu limite.</li>' +
    '<li><b>Dá para ir em grupo de até ' + GRUPO_MAX + '.</b> A vida do chefe sobe ' + W.dec(POR_PESSOA * 100) + '% por pessoa a mais, mas o dano que cada um precisa fazer diminui. Com ' + GRUPO_MAX + ', cada um faz ' + W.dec((1 - (1 + POR_PESSOA * (GRUPO_MAX - 1)) / GRUPO_MAX) * 100, 0) + '% menos do que faria sozinho.</li>' +
    (function (l) { return l.length ? '<li><b>' + (['', 'Um chefe tem', 'Dois chefes têm', 'Três chefes têm', 'Quatro chefes têm', 'Cinco chefes têm'][l.length] || l.length + ' chefes têm') + ' um parceiro.</b> Você escolhe contra quem lutar: ' + l.map(function (b) { return '<a href="chefes.html#' + b.id + '">' + esc(b.n) + ' ou ' + esc(b.dupla.n) + '</a>'; }).join(', ').replace(/, (?=[^,]*$)/, ' e ') + '. A força e os prêmios são iguais, e o parceiro ainda dá 1 item do Codex por vitória.</li>' : ''; })(D.chefes.filter(function (b) { return b.dupla; })) +
    '<li><b>Dá para sair direto da caçada.</b> Se você vencer, a caçada volta sozinha.</li>' +
    '<li><b>Cada chefe tem um efeito visual raro só dele.</b> A chance é de 1 em ' + EFEITO + ' por vitória, e dá para vender por ouro enquanto você não usar.</li>' +
    medidos() +
    '<li><b>A luta não dá XP.</b> Ela paga em ouro, peças, fragmentos e bônus. Uma boa hora para lutar é quando a stamina está baixa e você não vai caçar.</li></ul><div class="selos">' + W.selo('jogo') + W.selo('tela') + '</div>';

  /* ---------- ficha ---------- */
  function progresso(b) {
    var n = vitorias(b.id), i = prox(n), sem = i < 0 ? 0 : Math.ceil((M[i] - n) / b.semana);
    return '<p>' + (i < 0 ? 'Todos os bônus dele já são seus.' : (M[i] - n === 1 ? 'Falta <b>1 vitória</b>' : 'Faltam <b>' + (M[i] - n) + ' vitórias</b>') + ' para ' + PREMIO[i] + ' para sempre. ' + (sem === 1 ? 'Cabe nas ' + b.semana + ' tentativas de uma semana.' : 'Com ' + b.semana + ' tentativas por semana, leva pelo menos ' + sem + ' semanas.')) + '</p>' + trilha(n, PREMIO);
  }
  function tabelaGrupo(b) {
    var l = ''; for (var p = 1; p <= GRUPO_MAX; p++) { var v = veredito(b, p); l += '<tr><td class="quem">' + (p === 1 ? 'Sozinho' : p + ' pessoas') + '</td><td class="n">' + W.n(vida(b, p)) + '</td><td class="n"><b>' + W.n(precisa(b, p)) + '</b></td>' + (dps ? '<td class="n"><span class="veredito ' + v[0] + '">' + (v[0] === 'sim' ? relogio(vida(b, p) / (dps * p)) : 'não dá tempo') + '</span></td>' : '') + '</tr>'; }
    return '<table class="tabela simples"><thead><tr><th>Quem luta</th><th class="n">Vida do chefe</th><th class="n">Cada um faz, por segundo</th>' + (dps ? '<th class="n">Tempo com o seu dano</th>' : '') + '</tr></thead><tbody>' + l + '</tbody></table>';
  }
  /* chefe em dupla: os dois adversários lado a lado */
  function dupla(b) {
    var d = b.dupla; if (!d) return '';
    var x = d.item && W.itens[d.item], pede = x && W.codexPede[x.id], mist = b.direto.mistico;
    var lado = function (nome, look, m, extra) { return '<div>' + (look ? '<img class="pix" src="img/looks/' + look + '.png" alt="">' : '') + '<div><b>' + esc(nome) + '</b><ul>' + (m && mist ? '<li>' + m + ' ' + (/a$/.test(m) ? 'Mística' : 'Místico') + ': ' + chance(mist) + '</li>' : '') + '<li>' + extra + '</li></ul></div></div>'; };
    return '<h2>Escolha o adversário</h2><div class="dupla-luta">' + lado(b.n, b.look, b.m, 'Os prêmios do chefe') + lado(d.n, d.look, d.m, 'Os mesmos prêmios' + (x ? ', e mais 1 <a href="itens.html#' + x.id + '">' + esc(x.n) + '</a> por vitória' : '')) + '</div>' +
      '<div class="texto"><p>Os dois têm a mesma vida, os mesmos golpes e os mesmos prêmios. As tentativas da semana e as vitórias são somadas.' + (x && x.cx ? ' O <a href="codex.html#p' + x.cx + '">Codex, na página ' + x.cx + '</a>, pede ' + pede + ' ' + esc(x.n) + ': com ' + b.semana + ' tentativas, são pelo menos ' + Math.ceil(pede / b.semana) + ' semanas.' : '') + '</p></div>';
  }
  function chance(c) { return W.pct(c * 100); }
  function cada(c) { return c >= 1 ? 'toda vitória' : W.dec(1 / c, 1 / c < 10 ? 1 : 0) + ' vitórias'; }
  function premioItem(id, sub, ch, um) { return '<tr><td class="nome">' + W.liga.item(id, sub) + '</td><td class="n">' + ch + '</td><td class="n largo">' + um + '</td></tr>'; }
  function fragMuitoRaro(T) { return D.itens.filter(function (x) { return x.c === 'Fragmentos' && x.t === T && x.r === 'Muito raro'; })[0].id; }
  function linhaPremio(fig, nome, sub, c, q) { return '<tr><td class="nome"><span class="elo">' + fig + '<span>' + nome + (sub ? '<small>' + sub + '</small>' : '') + '</span></span></td><td class="n">' + c + '</td><td class="n largo">' + q + '</td></tr>'; }
  function ficha(id) {
    var b = W.chefes[id]; if (!b) return null;
    var n = W.nivel(), g = W.guerreiro(), i = D.chefes.indexOf(b), ant = D.chefes[i - 1], pro = D.chefes[i + 1], t = tier[b.T], d = b.direto, custo = D.oficina.chefe[b.ate], cura = /regenera/i.test(b.como);
    var acc = b.premios.filter(function (p) { return p.b; }), armas = b.premios.filter(function (p) { return !p.b; });
    var pecaFig = function (slot) { var l = D.itens.filter(function (x) { return x.t === b.T && x.sl === slot && !x.ch; }), x = l.filter(function (x) { return g && x.ln === D.guerreiros[g].linha; })[0] || l[0]; return x ? W.itemImg(x.id) : ''; };
    var ajuda = b.invoca.map(function (nome) { var m = D.bichos.filter(function (x) { return x.n === nome; })[0]; return m ? '<li>' + W.liga.bicho(m.id, 'Também está na caçada ' + esc(W.cacadas[m.cac].n) + ', nível ' + m.nv) + '</li>' : '<li><span class="elo">' + esc(nome) + '</span></li>'; }).join('');
    var linha = function (ln) { return Object.keys(D.guerreiros).filter(function (k) { return D.guerreiros[k].linha === ln; }); };
    var vit = function (q) { return b.frag ? W.n(Math.ceil(q / b.frag)) : '–'; }, precisaFrag = function (q) { return '<td class="n">' + q + '<span class="mini">cerca de ' + vit(q) + ' vitórias</span></td><td class="n largo">' + vit(q) + '</td>'; };
    var mis = D.missoes.filter(function (m) { return new RegExp('chefe ' + b.n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b').test(m.d); });
    var estado = !n ? '' : b.entra > n ? (b.entra - n === 1 ? 'Falta 1 nível' : 'Faltam ' + (b.entra - n) + ' níveis') + ' para você entrar.' : 'No nível ' + n + ' você já pode lutar.';
    return W.volta('Todos os chefes') +
      '<div class="palco chefe"><span class="arte" style="background-image:url(img/chefes/' + b.arte + '.png)"></span>' + (b.look ? '<figure class="na-luta"><img class="pix" src="img/looks/' + b.look + '.png" alt=""><figcaption>Na luta</figcaption></figure>' : '') + '<div class="quem"><h1>' + esc(W.nomeChefe(b)) + '</h1><p><b class="ouro">Entra no nível ' + b.entra + '</b>' + (estado ? '. ' + estado : '') + '</p><p>' + esc(b.como) + '</p>' + (cura ? '<p>Ele se cura durante a luta. Leve mais dano do que o mínimo da tabela.</p>' : '') + '</div>' + '</div>' +
      '<dl class="fatos quatro"><div><dt>Vida</dt><dd>' + W.n(b.hp) + '</dd></div><div><dt>Dano por segundo mínimo</dt><dd>' + W.n(precisa(b, 1)) + ' <small>em ' + relogio(b.tempo) + '</small></dd></div><div><dt>Fases da luta</dt><dd>' + b.fases + (b.limiar && b.limiar.length ? ' <small>muda com ' + b.limiar.map(function (l) { return W.dec(l * 100, 0) + '%'; }).join(', ') + ' da vida</small>' : '') + '</dd></div><div><dt>Tentativas por semana</dt><dd>' + b.semana + '</dd></div><div><dt>Soco</dt><dd>' + W.n(b.soco) + '</dd></div><div><dt>Golpe forte</dt><dd>' + W.n(b.forte) + '</dd></div><div><dt>Golpe em área</dt><dd>' + W.n(b.area) + '</dd></div><div><dt>Ouro por vitória</dt><dd>' + W.n(b.ouro) + '</dd></div></dl>' +
      dupla(b) +
      '<section class="painel vitorias"><div><h2>Suas vitórias</h2><p class="nota">No jogo, a conta fica na Central Z, aba Chefes. O que você marcar aqui fica só neste navegador.</p><div class="linha">' + contador(b) + '</div></div><div id="progresso">' + progresso(b) + '</div></section>' +
      '<h2>Quanto dano você precisa fazer</h2><div class="junto-luta"><label for="dps2">Seu dano por segundo</label><span class="campo num dps"><input id="dps2" type="text" inputmode="numeric" autocomplete="off" placeholder="se souber" value="' + (dps ? W.n(dps) : '') + '"></span></div><div id="grupo">' + tabelaGrupo(b) + '</div>' + medida(b) +
      '<p class="nota">A luta dura até ' + relogio(b.tempo) + '. A conta divide o dano por igual entre as pessoas' + (cura ? ' e não inclui a cura do chefe' : '') + '.' + (W.resiste(b) === null ? '' : W.resiste(b) ? ' O ' + esc(b.n) + ' ' + W.resTexto(W.resiste(b)) + ' do dano, então a magia tira menos do que a janela dela mostra.' : ' Ele não resiste: o dano da magia entra inteiro.') + '</p>' +
      (ajuda ? '<h2>Quem ele chama para ajudar</h2><ul class="elos">' + ajuda + '</ul>' : '') +
      (W.temElemento ? '<h2>Resistências</h2>' + W.res(b) : '') +
      '<h2>O que ele paga por vitória</h2><table class="tabela simples"><thead><tr><th>Prêmio</th><th class="n">Chance</th><th class="n largo">Um a cada</th></tr></thead><tbody>' +
      linhaPremio('<span class="fig"><img class="pix" src="' + W.icone('moeda') + '" alt=""></span>', W.n(b.ouro) + ' de ouro', 'Vencendo as ' + b.semana + ' tentativas: ' + W.n(b.ouro * b.semana) + ' por semana', '100%', 'toda vitória') +
      premioItem(b.frag_item, 'Só serve para forjar os itens dele', (LUTAS[b.id] && b.frag % 1 === 0 ? 'sempre ' : 'média de ') + W.dec(b.frag), '') +
      (b.frag_mr && b.frag_mr[0] ? premioItem(fragMuitoRaro(b.T), W.plural(b.frag_mr[0], 'fragmento', 'fragmentos') + ' por vez', chance(b.frag_mr[1] / 100), cada(b.frag_mr[1] / 100)) : '') +
      (b.frag_lend ? premioItem(D.oficina.lend[D.oficina.bandas[b.T]], 'Para subir peças até Lendário', 'média de ' + W.dec(b.frag_lend), '') : '') +
      (d.peca ? linhaPremio(pecaFig('body'), 'Peça de equipamento do tier ' + b.T, 'Raridade até ' + esc(b.ate), chance(d.peca), cada(d.peca)) : '') +
      acc.map(function (p) { return '<tr><td class="nome">' + W.liga.item(p.id, bonusDe(p)) + '</td><td class="n">' + chance(d.acc / acc.length) + '</td><td class="n largo">' + cada(d.acc / acc.length) + '</td></tr>'; }).join('') +
      (d.arma ? linhaPremio(pecaFig('weapon'), 'Arma do tier ' + b.T, 'Raridade até ' + esc(b.ate), chance(d.arma), cada(d.arma)) : '') +
      (d.mistico ? linhaPremio(pecaFig('body'), 'Peça Mística', b.dupla && b.m && b.dupla.m ? b.m + ' contra ' + esc(b.n) + '. ' + b.dupla.m + ' contra ' + esc(b.dupla.n) : 'A raridade mais alta', chance(d.mistico), cada(d.mistico)) : '') +
      (b.dupla && b.dupla.item ? premioItem(b.dupla.item, 'Item do Codex. Só na luta contra ' + esc(b.dupla.n), 'sempre 1', cada(1)) : '') +
      '</tbody></table><p class="nota">Ainda tem o efeito visual raro do ' + esc(b.n) + ((LUTAS[b.id] || {}).efeito ? ', a ' + esc(LUTAS[b.id].efeito) : '') + ', com 1 chance em ' + EFEITO + ' por vitória.</p>' +
      (custo ? '<h2>O que dá para forjar com os fragmentos dele</h2><div class="texto"><p>As ' + armas.length + ' armas dele só existem na forja. O acessório também pode cair na luta.' + (t ? ' Para usar, você precisa do nível ' + t.nv + '.' : '') + '</p></div><table class="tabela simples"><thead><tr><th>Item</th><th class="largo">Quem usa</th><th class="n">Fragmentos</th><th class="n largo">Vitórias, em média</th></tr></thead><tbody>' +
        acc.map(function (p) { return '<tr><td class="nome">' + W.liga.item(p.id, bonusDe(p)) + '</td><td class="largo">Todos</td>' + precisaFrag(custo[0]) + '</tr>'; }).join('') +
        armas.map(function (p) { var x = W.itens[p.id], q = linha(x.ln), eu = g && q.indexOf(g) >= 0; return '<tr' + (eu ? ' class="eu"' : '') + '><td class="nome">' + W.liga.item(p.id, eu ? 'Arma do seu guerreiro' : q.join(' e ')) + '</td><td class="largo">' + q.map(function (k) { return '<a href="guerreiros.html#' + W.slug(k) + '">' + esc(k) + '</a>'; }).join(' e ') + '</td>' + precisaFrag(custo[1]) + '</tr>'; }).join('') +
        '<tr><td class="nome"><span class="elo">' + pecaFig('body') + '<span>Uma peça do tier ' + b.T + ', já ' + esc(FEM[b.ate] || b.ate) + '<small>Você escolhe: capacete, armadura, calça ou bota</small></span></span></td><td class="largo">Todos</td>' + precisaFrag(custo[2]) + '</tr></tbody></table><p class="nota">A conta de vitórias usa a média de fragmentos por luta. Veja também a página da <a href="oficina.html">Oficina</a>.</p>' : '') +
      (mis.length ? '<h2>Missão deste chefe</h2><ul class="elos">' + mis.map(function (m) { return '<li><a class="elo" href="missoes.html#' + m.id + '"><span class="fig"><img class="pix" src="' + W.icone('diaria') + '" alt=""></span><span>' + esc(m.n) + '<small>' + (m.rec.ouro ? 'Paga ' + W.n(m.rec.ouro) + ' de ouro' : esc(m.d)) + '</small></span></a></li>'; }).join('') + '</ul>' : '') +
      '<div class="selos">' + W.selo('jogo') + W.selo('tela') + '</div>' +
      '<div class="vizinhos"><span>' + (ant ? liga(ant, 'Nível ' + ant.entra) : '') + '</span><span>' + (pro ? liga(pro, 'Nível ' + pro.entra) : '') + '</span></div>';
  }
  $('#ficha').addEventListener('input', function (e) { if (e.target.id !== 'dps2') return; dps = digitado(e.target.value); $('#dps').value = dps ? W.n(dps) : ''; $('#grupo').innerHTML = tabelaGrupo(W.chefes[aberto]); });

  resumo(); fila();
  W.rota({ lista: $('#lista'), ficha: $('#ficha'), abre: ficha, nome: function (id) { return W.chefes[id].n; }, depois: function (id) { aberto = id; }, naLista: function () { if (aberto) { aberto = null; numeros(); } } });
  W.aoMudarJogador(function () { resumo(); fila(); if (aberto) $('#ficha').innerHTML = ficha(aberto); });
})();
