/* Oficina: calculadora de fragmentos, conjuntos por tier, itens da forja e risco de desmontar */
(function () {
  'use strict';
  var W = window.W, D = W.d, $ = W.$, esc = W.esc, O = D.oficina;
  var RAR = O.custo.map(function (c) { return c[0]; }), LEND = RAR.indexOf('Lendário'), MIST = RAR.indexOf('Místico'), CUSTO = {}, MULT = {};
  O.custo.forEach(function (c) { CUSTO[c[0]] = c[1]; }); O.raridade.forEach(function (r) { MULT[r[0]] = r[1]; });
  var PARTES = [['head', 'Capacete'], ['body', 'Armadura'], ['legs', 'Pernas'], ['feet', 'Botas'], ['weapon', 'Arma'], ['shield', 'Escudo'], ['necklace', 'Amuleto'], ['ring', 'Anel']];
  var CONJUNTO = ['head', 'body', 'legs', 'feet', 'weapon'];

  /* BANDAS: qual Fragmento Lendário (A, B, C ou D) serve em cada tier. SOLTA: por vitória no chefe, mr = [Fragmentos Muito raros, chance em %] e lend = Fragmentos Lendários em média */
  var BANDAS = O.bandas, SOLTA = {};
  D.chefes.forEach(function (b) { SOLTA[b.id] = { mr: b.frag_mr, lend: b.frag_lend }; });

  var LINHAS = {}; Object.keys(D.guerreiros).forEach(function (g) { var l = D.guerreiros[g].linha; (LINHAS[l] = LINHAS[l] || []).push(g); });
  var FRAG = {}; D.itens.forEach(function (x) { if (x.c === 'Fragmentos') FRAG[x.t + '|' + x.r] = x; });
  function tier(T) { return D.tiers.filter(function (t) { return t.T === T; })[0]; }
  function tierDoNivel(n) { var r = 1; D.tiers.forEach(function (t) { if (n >= t.nv) r = t.T; }); return r; }
  function linhaDoJogador() { var g = W.guerreiro(); return g ? D.guerreiros[g].linha : null; }
  function pecas(T, sl, ln) { return D.itens.filter(function (x) { return x.sl === sl && x.t === T && !x.ch && (!x.ln || x.ln === ln); }); }
  function frags(rar, sl) { return Math.max(1, Math.round(CUSTO[rar] * O.peso[sl])); }
  function maxRar(T) { return BANDAS[T] ? MIST : LEND - 1; }
  function lista(l) { return l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' e ' + l[l.length - 1]; }
  function tiersDaBanda(b) { var l = Object.keys(BANDAS).filter(function (t) { return BANDAS[t] === b; }).map(Number); return l.length > 1 ? 'os tiers ' + l[0] + (l.length > 2 ? ' a ' : ' e ') + l[l.length - 1] : 'todas as peças do tier ' + l[0]; }
  function chance(id, h) { var o = W.ondeCai(id).filter(function (x) { return x.h === h; })[0]; return o ? o.media : 0; }

  var S = { T: tierDoNivel(W.nivel() || 1), ln: linhaDoJogador() || Object.keys(LINHAS)[0], sl: 'body', r: 2, mexeu: false };

  /* ---------- escolhas ---------- */
  W.$$('[data-tier]').forEach(function (s) {
    s.innerHTML = D.tiers.map(function (t) { return '<option value="' + t.T + '">Tier ' + t.T + ', ' + esc(t.fam) + ' (nível ' + t.nv + ')</option>'; }).join('');
    s.onchange = function () { S.T = +this.value; S.mexeu = true; tudo(); };
  });
  $('#linha').innerHTML = Object.keys(LINHAS).map(function (l) { return '<option value="' + esc(l) + '">' + esc(l) + ' (' + lista(LINHAS[l]) + ')</option>'; }).join('');
  $('#linha').onchange = function () { S.ln = this.value; tudo(); };
  $('#linhas').innerHTML = Object.keys(LINHAS).map(function (l) { return '<button type="button" class="chip" data-l="' + esc(l) + '">' + esc(l) + '<small>' + lista(LINHAS[l]) + '</small></button>'; }).join('');
  $('#linhas').onclick = function (e) { var b = e.target.closest('[data-l]'); if (b) { S.ln = b.dataset.l; tudo(); } };
  $('#partes').onclick = function (e) { var b = e.target.closest('[data-s]'); if (b && !b.disabled) { S.sl = b.dataset.s; marca(); calcula(); } };
  $('#raridades').onclick = function (e) { var b = e.target.closest('[data-r]'); if (b && !b.disabled) { S.r = +b.dataset.r; marca(); calcula(); } };
  function escolhas() {
    var semEscudo = S.ln === 'Atirador';
    if (semEscudo && S.sl === 'shield') S.sl = 'weapon';
    $('#partes').innerHTML = PARTES.map(function (p) {
      var x = pecas(S.T, p[0], S.ln)[0], nao = p[0] === 'shield' && semEscudo;
      return '<button type="button" class="quadro" data-s="' + p[0] + '"' + (nao ? ' disabled title="Atirador não usa escudo"' : '') + '>' + (x ? W.itemImg(x.id, 34) : '') + p[1] + '</button>';
    }).join('') + '<button type="button" class="quadro" data-s="tudo"><span class="dupla">' + ['body', 'weapon'].map(function (s) { var x = pecas(S.T, s, S.ln)[0]; return x ? W.itemImg(x.id, 34) : ''; }).join('') + '</span>As 5 do conjunto</button>';
    if (S.r > maxRar(S.T)) S.r = maxRar(S.T);
    $('#raridades').innerHTML = RAR.map(function (r, i) { return '<button type="button" class="chip" data-r="' + i + '"' + (i > maxRar(S.T) ? ' disabled title="Peças dos tiers 1 a ' + (Math.min.apply(null, Object.keys(BANDAS).map(Number)) - 1) + ' chegam só até ' + RAR[LEND - 1] + '"' : '') + '><i class="cor-r r' + i + '"></i>' + esc(r) + '</button>'; }).join('');
    W.$$('[data-tier]').forEach(function (s) { s.value = S.T; }); $('#linha').value = S.ln;
    marca();
  }
  function marca() {
    W.$$('#partes [data-s]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.s === S.sl); });
    W.$$('#raridades [data-r]').forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.r === S.r); });
    W.$$('#linhas [data-l]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.l === S.ln); });
  }

  function cacadasDoTier(T) {                                          // as que mais soltam o fragmento mais raro primeiro; depois, a de bicho com menos vida
    var fs = RAR.map(function (r) { return FRAG[T + '|' + r]; }).filter(Boolean), raro = fs[fs.length - 1], topo = (W.ondeCai(raro.id)[0] || {}).media;
    return W.ondeCai(fs[0].id).map(function (o) { return { h: o.h, raro: topo ? chance(raro.id, o.h) / topo : 1 }; })
      .sort(function (a, b) { return Math.round(b.raro * 20) - Math.round(a.raro * 20) || a.h.hp - b.h.hp || a.h.nv - b.h.nv; });
  }

  /* ---------- calculadora ---------- */
  function vitorias(T, rar, q) {                                       // chefes que soltam este fragmento: [[chefe, vitórias na média]]. Os que servem para o mesmo tier soltam a mesma quantidade
    return D.chefes.map(function (b) {
      var s = SOLTA[b.id] || {}, m = rar === 'Muito raro' && b.T === T && s.mr ? s.mr[0] * s.mr[1] / 100 : rar === 'Lendário' && BANDAS[b.T] === BANDAS[T] && s.lend ? s.lend : 0;
      return m ? [b, Math.ceil(q / m)] : null;
    }).filter(Boolean);
  }
  function calcula() {
    var T = S.T, t = tier(T), sls = S.sl === 'tudo' ? CONJUNTO : [S.sl], alvo = RAR[S.r], linhas = [], maior = 0, qual = '', n = W.nivel();
    var xs = S.sl === 'tudo' ? CONJUNTO.map(function (s) { return pecas(T, s, S.ln)[0]; }).filter(Boolean) : pecas(T, S.sl, S.ln);
    for (var i = 0; i <= S.r; i++) {
      var r = RAR[i], q = i === MIST ? CUSTO[r] * sls.length : sls.reduce(function (s, sl) { return s + frags(r, sl); }, 0), f = FRAG[T + '|' + r];
      var nome = '', quanto = '', acao = i === 0 ? 'Para montar a Comum' : i === MIST ? 'Para fundir em Místico' : 'Para subir para ' + r;
      if (f) {
        var o = W.ondeCai(f.id)[0], ab = o ? Math.ceil(q / o.media) : 0; if (ab > maior) { maior = ab; qual = r; }
        nome = W.liga.item(f.id, acao); quanto = ab ? W.n(ab) + ' abates' : '';
      } else nome = W.liga.item(O.lend[BANDAS[T]], acao);
      var v = vitorias(T, i >= LEND ? 'Lendário' : r, q);
      if (v.length) quanto += (quanto ? '<br>ou ' : '') + W.plural(v[0][1], 'vitória', 'vitórias') + (v.length > 1 ? ' somando ' : ' no ') + lista(v.map(function (c) { return '<a href="chefes.html#' + c[0].id + '">' + esc(c[0].n) + '</a>'; }));
      else if (!f) quanto = 'Só de chefe';
      linhas.push('<tr><td class="nome">' + nome + '<span class="mini">' + quanto + '</span></td><td class="n"><span class="qtd">' + W.n(q) + '</span></td><td class="n largo">' + quanto + '</td></tr>');
    }
    var valor = xs[0] && S.sl !== 'tudo' ? (xs[0].at ? 'ataque ' + xs[0].at : xs[0].ar ? 'armadura ' + xs[0].ar : xs[0].de ? 'defesa ' + xs[0].de : '') : '';
    var titulo = S.sl === 'tudo' ? 'Conjunto ' + esc(t.fam) + ' de ' + esc(S.ln) : xs.map(function (x) { return '<a href="itens.html#' + x.id + '">' + esc(x.n) + '</a>'; }).join(' ou ');
    var h = '<div class="alvo">' + xs.slice(0, S.sl === 'tudo' ? 1 : 2).map(function (x) { return W.itemImg(x.id, 52); }).join('') + '<div><h2>' + titulo + '</h2><p><b class="r' + S.r + '">' + esc(alvo) + '</b>, nível ' + t.nv + (valor ? ', ' + valor + (S.r ? ' × ' + W.dec(MULT[alvo]) : '') : '') + '</p></div></div>';
    h += '<table class="tabela"><thead><tr><th>Fragmento</th><th class="n">Juntar</th><th class="n largo">Em média</th></tr></thead><tbody>' + linhas.join('') + '</tbody></table>';
    var fim = [];
    if (S.r > 0 && maior) fim.push('Os fragmentos caem juntos. Enquanto você junta os de raridade <b>' + esc(qual) + '</b>, os outros vêm no caminho.');
    var onde = '<p>Cace em:</p><ul class="elos">' + cacadasDoTier(T).slice(0, 3).map(function (x) { return '<li>' + W.liga.cacada(x.h.id, undefined, 38) + '</li>'; }).join('') + '</ul>';
    var gasta = [];
    if (S.r > 0) gasta.push('alguns degraus pedem <b>peças sobrando do tier ' + T + '</b>, que são destruídas (a janela Evoluir mostra quantas)');
    if (S.r >= LEND) gasta.push('subir para Lendário gasta <b>itens do Codex da <a href="codex.html#p' + T + '">página ' + T + '</a></b>, à sua escolha');
    if (S.r === MIST) gasta.push('fundir pede <b>3 materiais iguais de <a href="imbuements.html">Imbuement Powerful</a></b>' + (sls.length > 1 ? ' em cada peça' : ''));
    if (gasta.length) fim.push('Fora os fragmentos: ' + gasta.join('; ') + '.');
    if (S.r >= LEND) fim.push('O Fragmento Lendário (' + BANDAS[T] + ') é o mesmo para ' + tiersDaBanda(BANDAS[T]) + '. Bicho comum não solta.');
    if (n && t.nv > n) fim.push('Você ainda não veste esta peça: ' + (t.nv - n === 1 ? 'falta ' : 'faltam ') + W.plural(t.nv - n, 'nível', 'níveis') + '.');
    h += '<div class="fecho">' + onde + (fim.length ? fim.map(function (p) { return '<p>' + p + '</p>'; }).join('') : '<p>Montar pede só os fragmentos. A peça sai Comum e +0.</p>') + '</div><div class="selos">' + W.selo('jogo') + W.selo('tela') + '</div>';
    $('#resultado').innerHTML = h;
  }

  /* ---------- onde caçar ---------- */
  var verTodas = false;
  function cacar() {
    var T = S.T, fs = RAR.map(function (r) { return FRAG[T + '|' + r]; }).filter(Boolean), melhor = {}, hs = cacadasDoTier(T);
    fs.forEach(function (f) { var o = W.ondeCai(f.id)[0]; melhor[f.id] = o ? o.media : 0; });
    var menos = hs.some(function (x) { return x.raro < .97; }), corte = verTodas ? hs.length : 9;
    var mis = [], poc = D.guilda.pocoes.filter(function (p) { return p.id === 'frag'; })[0];
    D.missoes.forEach(function (m) { (m.rec.frag || []).forEach(function (f) { if (f[0] === T) mis.push('<a href="missoes.html#' + m.id + '">' + esc(m.n) + '</a> (' + f[2] + ' ' + esc(f[1] === 'Comum' ? 'Comuns' : f[1] === 'Incomum' ? 'Incomuns' : f[1] === 'Raro' ? 'Raros' : f[1]) + ')'); }); });
    var h = '<div class="texto"><p>Fragmento do tier ' + T + ' cai nas caçadas do tier ' + T + ' e só serve para peça do tier ' + T + '. ' +
      (menos ? 'As primeiras da lista são as que mais soltam. Entre elas a chance é igual, então vá na que você derruba mais rápido.' : 'A chance é igual em todas. Vá na que você derruba mais rápido.') + '</p></div>' +
      '<ul class="elos">' + hs.slice(0, corte).map(function (x) {
        var q = Math.round((1 - x.raro) * 100);
        return '<li>' + W.liga.cacada(x.h.id, 'Nível ' + x.h.nv + ', ' + W.curto(x.h.hp) + ' de vida' + (q > 2 ? '<br>' + (x.raro ? 'Raro e Muito raro caem ' + q + '% menos' : chance(fs[fs.length - 2].id, x.h) ? 'Não solta Muito raro' : 'Não solta Raro nem Muito raro') : ''), 38) + '</li>';
      }).join('') + '</ul>' + (hs.length > corte ? '<p><button type="button" class="btn fino" data-todas>Mostrar as outras ' + (hs.length - corte) + '</button></p>' : '');
    h += '<h3>A chance de cada fragmento por abate</h3><ul class="elos">' + fs.map(function (f) { return '<li>' + W.liga.item(f.id, melhor[f.id] ? W.pct(melhor[f.id] * 100) + ', ' + W.umEm(melhor[f.id] * 100) : 'Não cai de bicho') + '</li>'; }).join('') + '</ul>';
    h += '<h3>Outros jeitos de conseguir fragmento</h3><div class="texto"><ul>' +
      (mis.length ? '<li>Missões que dão fragmento do tier ' + T + ': ' + lista(mis) + '.</li>' : '') +
      '<li>Codex: com a página ' + T + ' completa, dá para trocar itens que sobraram e ouro por Fragmento Raro ou Muito raro do tier ' + T + '. Tem limite por semana.</li>' +
      (poc ? '<li>Guilda: ' + esc(poc.nome) + ', por ' + poc.pts + ' pontos.</li>' : '') + '<li>Desmontar uma peça Comum devolve metade dos fragmentos, sem risco.</li></ul></div><div class="selos">' + W.selo('jogo') + W.selo('tela') + '</div>';
    $('#cacar').innerHTML = h;
  }
  $('#cacar').onclick = function (e) { if (e.target.closest('[data-todas]')) { verTodas = true; cacar(); } };

  /* ---------- passo a passo ---------- */
  var ultRar = RAR[LEND - 1];
  $('#lista-passos').innerHTML = [
    ['Junte os fragmentos', 'Eles caem nas caçadas do mesmo tier da peça. A calculadora, no alto da página, diz quantos.'],
    ['Monte a peça Comum', 'Na Oficina, aba Receitas. Você monta só as peças da linha do seu guerreiro. Amuleto e anel servem para todos, e escudo só não serve para o Atirador.'],
    ['Evolua a raridade', 'Tire a peça do corpo e use Evoluir. Cada degrau pede fragmentos da raridade nova, e alguns pedem também peças sobrando do mesmo tier, que são destruídas. De Incomum para cima a peça ganha bônus sorteados.'],
    ['Suba para Lendário', 'Só do tier ' + Object.keys(BANDAS)[0] + ' em diante. As peças dos tiers de baixo param em ' + ultRar + '. Este degrau gasta itens do <a href="codex.html">Codex</a> da página do mesmo número do tier, então entregue os seus antes.'],
    ['Funda em Místico', 'A peça Lendária vira Mística e nunca falha. Pede ' + CUSTO['Místico'] + ' Fragmentos Lendários e 3 materiais iguais de <a href="imbuements.html">Imbuement Powerful</a>.'],
    ['Melhore de +1 a +10', 'Até o +5 nunca falha: gasta ouro e 1 cópia Comum da mesma peça. Do +6 em diante gasta ouro e itens do Codex e pode falhar. Se falhar, a peça não quebra nem desce, e a próxima tentativa ganha 2% de chance.'],
    ['Transfira antes de trocar de peça', 'Achou uma peça melhor? Passe a forja para ela. Tem de ser da mesma raridade e do mesmo tipo, do mesmo tier ou um acima. A antiga fica +0. Custa ouro.'],
    ['Trave as que você quer guardar', 'Peça travada não vende, não desmonta e não entra como peça sobrando na evolução. Peça com <a href="imbuements.html">Imbuement</a> também não é gasta na forja nem na evolução.']
  ].map(function (p) { return '<li><h3>' + p[0] + '</h3><p>' + p[1] + '</p></li>'; }).join('');

  /* ---------- conjuntos ---------- */
  var somaComum = CONJUNTO.reduce(function (s, sl) { return s + frags(RAR[0], sl); }, 0);
  $('#conj-texto').innerHTML = '<p>O conjunto são 5 peças da mesma equipe: capacete, armadura, pernas, botas e arma. O bônus de conjunto aparece com 2, 3 e 5 peças vestidas.</p><p><b>Cada tier é uma equipe diferente.</b> Se você trocar só algumas peças, fica sem o bônus das 5 até completar o conjunto novo.</p><p>Montar as 5 na Comum pede ' + somaComum + ' Fragmentos Comuns, em qualquer tier.</p>';
  $('#conj-mult').textContent = 'A raridade multiplica: ' + lista(O.raridade.slice(1).map(function (r) { return r[0] + ' × ' + W.dec(r[1]); })) + '.';
  function conjuntos() {
    var n = W.nivel(), meu = n ? tierDoNivel(n) : 0;
    $('#conj').innerHTML = '<table class="tabela conjuntos"><thead><tr><th>Tier</th>' + CONJUNTO.map(function (s) { return '<th>' + PARTES.filter(function (p) { return p[0] === s; })[0][1] + '</th>'; }).join('') + '<th class="n largo">Armadura somada</th><th class="n largo">Preço na loja</th></tr></thead><tbody>' + D.tiers.map(function (t) {
      var ps = CONJUNTO.map(function (s) { return pecas(t.T, s, S.ln)[0]; }), falta = ps.some(function (x) { return !x || !x.p; }), soma = ps.reduce(function (s, x) { return s + ((x && x.p) || 0); }, 0), arm = ps.reduce(function (s, x) { return s + ((x && x.ar) || 0); }, 0), preco = falta ? 'Só na Oficina' : W.n(soma);
      return (t.T === meu ? '<tr class="aqui"><td colspan="8"><div>No nível ' + n + ' você veste até este</div></td></tr>' : '') + '<tr><td class="tier"><b>' + t.T + ', ' + esc(t.fam) + '</b><small>Nível ' + t.nv + '</small><span class="mini">' + (falta ? 'Só na Oficina' : W.curto(soma)) + '</span></td>' + ps.map(function (x) {
        return '<td>' + (x ? '<a class="peca" href="itens.html#' + x.id + '" title="' + esc(x.n) + '" aria-label="' + esc(x.n) + ', ' + (x.at ? 'ataque ' + x.at : 'armadura ' + x.ar) + '">' + W.itemImg(x.id, 36) + (x.at || x.ar || '') + '</a>' : '–') + '</td>';
      }).join('') + '<td class="n largo">' + W.n(arm) + '</td><td class="n largo">' + (falta ? '<span class="suave">' + preco + '</span>' : preco) + '</td></tr>';
    }).join('') + '</tbody></table>';
    /* o exemplo medido, do fixo.json: um conjunto melhorado contra o do tier seguinte, Comum e +0 */
    var e = O.exemplo, da = function (T) { return CONJUNTO.reduce(function (s, sl) { var x = pecas(T, sl, S.ln)[0]; return s + ((x && x.ar) || 0); }, 0); };
    $('#conj-troca').innerHTML = e && tier(e.T + 1) && da(e.T + 1) ? '<b>O tier novo nem sempre protege mais.</b> Um conjunto ' + esc(tier(e.T).fam) + ' todo no +' + e.mais + ', com ' + esc(e.como) + ', somou <b>' + e.soma + '</b> de armadura no jogo. O ' + esc(tier(e.T + 1).fam) + ' Comum, sem forja, soma ' + da(e.T + 1) + '. Compare a soma antes de trocar.' : '';
    $('#conj-troca').hidden = !$('#conj-troca').innerHTML;
  }

  /* ---------- itens da forja: vêm do texto "uso" de cada item ---------- */
  var FORJA = {};
  D.itens.forEach(function (x) { (x.uso || []).forEach(function (u) {
    var m = /^Forja (.+) das peças do tier (\d+): (\d+) por tentativa/.exec(u); if (!m) return;
    var o = { x: x, q: {} }; m[1].split(',').forEach(function (k) { o.q[parseInt(k.replace(/\D/g, ''), 10)] = +m[3]; });
    (FORJA[m[2]] = FORJA[m[2]] || []).push(o);
  }); });
  function forja() {
    var l = (FORJA[S.T] || []).slice(), c = W.ler('codex', {}), ks = [];
    l.forEach(function (o) { Object.keys(o.q).forEach(function (k) { if (ks.indexOf(+k) < 0) ks.push(+k); }); }); ks.sort(function (a, b) { return a - b; });
    if (!l.length) { $('#forja-tabela').innerHTML = '<div class="vazio">Os arquivos do jogo não mostram itens de forja para este tier.</div>'; return; }
    var tot = function (o) { return ks.reduce(function (s, k) { return s + (o.q[k] || 0); }, 0); };
    l.sort(function (a, b) { return tot(b) - tot(a) || a.x.n.localeCompare(b.x.n); });
    $('#forja-tabela').innerHTML = '<table class="tabela forja"><thead><tr><th>Item do Codex</th>' + ks.map(function (k) { return '<th class="n">+' + k + '</th>'; }).join('') + '<th class="n largo">Os 5 sem falhar</th></tr></thead><tbody>' + l.map(function (o) {
      var h = W.ondeCai(o.x.id)[0], du = W.dupla(o.x.id), tem = +(c[o.x.id]) || 0;
      return '<tr><td class="nome">' + W.liga.item(o.x.id, (h ? 'Cai em ' + esc(h.h.n) : du ? 'Do chefe ' + esc(du.d.n) + ', 1 por vitória' : '') + (tem >= W.codexPede[o.x.id] ? '. Já entregue no Codex' : tem ? '. Você marcou ' + tem + ' de ' + W.codexPede[o.x.id] : '')) + '</td>' + ks.map(function (k) { return o.q[k] ? '<td class="n">' + o.q[k] + '</td>' : '<td class="n vazia">–</td>'; }).join('') + '<td class="n largo"><b class="ouro">' + tot(o) + '</b></td></tr>';
    }).join('') + '</tbody></table><div class="dica cuidado">O <a href="codex.html#p' + S.T + '">Codex</a> pede ' + D.codex[0].itens[0][1] + ' de cada um destes itens. Entregue lá primeiro e forje com o que sobrar.</div>';
  }

  /* ---------- desmontar ---------- */
  function riscos() {
    var i = Math.floor((S.T - 1) / 3), rs = Object.keys(O.desmontar).filter(function (r) { return RAR.indexOf(r) <= maxRar(S.T); });
    $('#riscos').innerHTML = rs.map(function (r) {
      var c = O.desmontar[r][i], b = function (v, cl, nome) { return v ? '<span class="' + cl + '" style="flex:' + v + '" title="' + nome + '">' + v + '%</span>' : ''; };
      return '<li><b class="r' + RAR.indexOf(r) + '">' + esc(r) + '</b><div class="risco" role="img" aria-label="' + esc(r) + ': ' + c[0] + '% de sair o Pergaminho, ' + c[1] + '% de sobrar fragmentos, ' + c[2] + '% de perder tudo">' + b(c[0], 'sai', 'Sai o Pergaminho') + b(c[1], 'sobra', 'Sobra metade dos fragmentos') + b(c[2], 'perde', 'Perde tudo') + '</div></li>';
    }).join('');
    $('#desm-depois').innerHTML = '<div class="texto"><p>O preço sai do valor base do tier, que no tier ' + S.T + ' é <b>' + W.n(O.base[S.T - 1]) + ' de ouro</b>. A mesma base entra no preço de extrair bônus e de usar o pergaminho. A janela mostra o valor final antes de você confirmar.</p></div>';
  }
  $('#desm-texto').innerHTML = '<p>Desmontar é uma aposta: a peça é destruída nos três casos e o ouro é pago. O prêmio é o <b>Pergaminho</b>, que monta uma peça do mesmo tipo e tier, já na raridade dele, para o guerreiro de quem usar. Para montar, você ainda gasta os Fragmentos Comuns da peça e ouro. Ela sai +0 e com bônus novos. Dá para vender o Pergaminho.</p><p>Peça Comum não tem risco: devolve metade dos fragmentos. Mística não desmonta. Se a peça tem forja, transfira antes, porque o + se perde.</p>';

  var essencias = D.itens.filter(function (x) { return /^Essência /.test(x.n); }), pergs = D.itens.filter(function (x) { return /^Pergaminho /.test(x.n); });
  $('#bonus-texto').innerHTML = '<ul><li><b>Sortear bônus</b> troca os bônus da peça por outros. Custa ouro, e você escolhe se fica com os novos ou com os atuais. Dá para travar os que você gosta, mas cada trava encarece e um bônus sempre fica livre.</li>' +
    '<li><b>Extrair</b> passa um bônus para outra peça da mesma raridade, no lugar de um que ela já tem. Gasta 1 Essência da raridade e ouro. A peça que doa continua sua, mas perde aquela vaga de bônus para sempre: sortear não devolve.</li>' +
    '<li>A Essência se cria em Receitas, com fragmentos de qualquer tier. Chefes também soltam de vez em quando.</li></ul>';
  $('#essencias').innerHTML = essencias.concat(pergs).map(function (x) { return '<li>' + W.liga.item(x.id) + '</li>'; }).join('');
  $('#trocas-texto').innerHTML = '<p>Estes materiais só servem para isto. Junte a quantidade e troque por 1 Essência, na aba Receitas.</p>';
  $('#trocas-tabela').innerHTML = '<table class="tabela simples"><thead><tr><th>Material</th><th class="n">Junte</th><th class="largo">Onde cai</th><th class="n largo">Em média</th><th>Vira 1</th></tr></thead><tbody>' + O.trocas.slice().map(function (t) { return { t: t, o: W.ondeCai(t[0])[0] }; }).sort(function (a, b) { return (a.o ? a.o.h.nv : 0) - (b.o ? b.o.h.nv : 0); }).map(function (k) {
    var t = k.t, o = k.o, ab = o ? W.n(Math.ceil(t[1] / o.media)) + ' abates' : '';
    return '<tr><td class="nome">' + W.liga.item(t[0]) + (o ? '<span class="mini">' + ab + ' em <a href="cacadas.html#' + o.h.id + '">' + esc(o.h.n) + '</a>, nível ' + o.h.nv + '</span>' : '') + '</td><td class="n">' + t[1] + '</td><td class="largo">' + (o ? W.liga.cacada(o.h.id, 'Nível ' + o.h.nv, 34) : '') + '</td><td class="n largo">' + ab + '</td><td><a href="itens.html#' + t[2] + '">' + esc(W.itens[t[2]].n) + '</a></td></tr>';
  }).join('') + '</tbody></table>';

  /* ---------- peças de chefe ---------- */
  $('#chefe-tabela').innerHTML = '<table class="tabela"><thead><tr><th>Chefe</th><th class="n largo">Fragmentos por vitória</th><th class="n">Acessório</th><th class="n">Arma</th><th class="n">Peça do tier</th></tr></thead><tbody>' + D.chefes.map(function (b) {
    var c = O.chefe[b.ate]; if (!c) return '';
    return '<tr><td class="nome">' + W.liga.chefe(b.id, 'Peça sai ' + ({ Raro: 'Rara', 'Muito raro': 'Muito rara', 'Lendário': 'Lendária' }[b.ate] || esc(b.ate)) + ', tier ' + b.T) + '<span class="mini">' + W.dec(b.frag) + ' fragmentos por vitória</span></td><td class="n largo">' + W.dec(b.frag) + '</td>' + c.map(function (v) { return '<td class="n"><b>' + v + '</b><br><small class="suave">' + W.n(Math.ceil(v / b.frag)) + ' vitórias</small></td>'; }).join('') + '</tr>';
  }).join('') + '</tbody></table><p class="nota">Vitórias na média, contando só os fragmentos. O chefe também pode soltar o prêmio direto.</p>';

  W.$$('[data-selos]').forEach(function (d) { d.innerHTML = d.dataset.selos.split(' ').map(W.selo).join(''); });
  function tudo() { verTodas = false; escolhas(); calcula(); cacar(); conjuntos(); forja(); riscos(); }
  W.aoMudarJogador(function () { if (!S.mexeu && W.nivel()) S.T = tierDoNivel(W.nivel()); var l = linhaDoJogador(); if (l) S.ln = l; tudo(); });
  tudo();
})();
