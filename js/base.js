/* Base da Wiki: menu, busca geral, nível do jogador, tabelas e ligações entre bicho, item e caçada.
   Cada página carrega dados/dados.js, este arquivo e o arquivo dela em js/paginas/. */
(function () {
  'use strict';
  var JOGO = 'https://legendsofki.com/';          // endereço do jogo (botão Jogar). Mudou de endereço? Troque só aqui
  var D = window.WIKI;
  var W = window.W = { d: D };
  var semImg = {}; (D.sem_img || []).forEach(function (p) { semImg[p] = 1; });

  /* ---------- páginas do site ---------- */
  W.paginas = [
    ['Comece aqui', [
      ['index', 'Início', 'menu', 'Escolha seu nível e veja onde caçar'],
      ['guia', 'Guia de iniciante', 'jornal', 'Os primeiros passos, do nível 1 ao Reborn'],
      ['guerreiros', 'Guerreiros', 'personagem', 'Os 8 personagens e todas as transformações']]],
    ['Subir de nível', [
      ['cacadas', 'Caçadas', 'cacadas', 'As caçadas, com XP, ouro, perigo e o que cai'],
      ['bonus-xp', 'Bônus de XP', 'vip', 'Todas as fontes de XP extra e a conta certa'],
      ['magias', 'Magias', '*magias/genki-dama', 'Ataques, curas e o desenho da área de cada um'],
      ['reborn', 'Reborn', 'reborn', 'O que juntar para renascer, passo a passo']]],
    ['Enciclopédia', [
      ['bestiario', 'Bestiário', 'cyclopedia', 'Vida, dano, velocidade e onde achar cada bicho'],
      ['itens', 'Itens', 'inventario', 'Para que serve, quanto vale e quem derruba'],
      ['chefes', 'Chefes', 'ranking', 'Como é cada luta e o que ela paga']]],
    ['Coleção', [
      ['codex', 'Codex', 'centralz', 'Os itens de cada página, com o seu progresso'],
      ['missoes', 'Missões', 'diaria', 'Missões e conquistas, com os prêmios']]],
    ['Equipamento e cidade', [
      ['oficina', 'Oficina', 'forja', 'Montar, evoluir, melhorar e desmontar peças'],
      ['imbuements', 'Imbuements', 'imbuements', 'Bônus para arma, armadura e capacete, e os materiais'],
      ['cidade', 'Cidade', 'guilda', 'O que pegar de graça todo dia, casas e guilda']]]
  ];

  /* ---------- texto e número ---------- */
  var nf = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });
  W.n = function (v) { return v === null || v === undefined ? '–' : nf.format(v); };
  W.dec = function (v, casas) { return Number(v).toLocaleString('pt-BR', { maximumFractionDigits: casas === undefined ? 2 : casas }); };
  W.curto = function (v) { return v >= 1e6 ? W.dec(v / 1e6, v >= 1e7 ? 1 : 2) + ' mi' : v >= 1e4 ? W.dec(v / 1e3, 1) + ' mil' : W.n(v); };
  W.pct = function (v) { return v >= 1 ? W.dec(v, 2) + '%' : v >= .001 ? W.dec(v, 3) + '%' : W.dec(v, 5) + '%'; };
  function vezes(v) { return 100 / v < 10 ? W.dec(100 / v, 1) : W.n(100 / v); }
  W.umEm = function (v) { return v >= 100 ? 'sempre' : '1 em ' + vezes(v); };
  W.cada = function (v) { return v >= 100 ? 'todo abate' : vezes(v) + ' abates'; };          // chance em % -> "um a cada"
  W.esc = function (t) { return String(t === null || t === undefined ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  W.sem = function (t) { return String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); };
  W.slug = function (t) { return W.sem(t).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); };
  W.plural = function (n, um, varios) { return W.n(n) + ' ' + (n === 1 ? um : varios); };
  W.$ = function (s, r) { return (r || document).querySelector(s); };
  W.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = W.esc;

  /* ---------- guardado só no navegador do jogador ---------- */
  var memoria = {};                                              // navegador com armazenamento bloqueado: vale até trocar de página
  W.ler = function (k, padrao) {
    try {
      var v = Object.prototype.hasOwnProperty.call(memoria, k) ? memoria[k] : localStorage.getItem('wikiki:' + k);
      v = v === null ? padrao : JSON.parse(v);
      if (v === null || (padrao && typeof padrao === 'object' && (typeof v !== 'object' || Array.isArray(v) !== Array.isArray(padrao)))) return padrao;      // lixo guardado não quebra a página
      return v;
    } catch (e) { return padrao; }
  };
  W.guardar = function (k, v) {
    var vazio = v === null || v === undefined;
    try { if (vazio) localStorage.removeItem('wikiki:' + k); else localStorage.setItem('wikiki:' + k, JSON.stringify(v)); delete memoria[k]; return true; } catch (e) { memoria[k] = vazio ? null : JSON.stringify(v); return false; }
  };
  W.NIVEL_MAX = 1000;
  W.nivel = function () { var n = Math.round(+W.ler('nivel', null)); return n >= 1 ? Math.min(W.NIVEL_MAX, n) : null; };
  W.setNivel = function (n) { n = n ? Math.max(1, Math.min(W.NIVEL_MAX, Math.round(+n) || 1)) : null; W.guardar('nivel', n); avisa(); return n; };
  W.guerreiro = function () { var g = W.ler('guerreiro', null); return D.guerreiros[g] ? g : null; };
  W.setGuerreiro = function (g) { W.guardar('guerreiro', g); avisa(); };
  function avisa() { document.dispatchEvent(new CustomEvent('wiki:jogador')); }
  W.aoMudarJogador = function (f) { document.addEventListener('wiki:jogador', f); };

  /* ---------- índices ---------- */
  function mapa(l) { var m = Object.create(null); l.forEach(function (x) { m[x.id] = x; }); return m; }
  W.itens = mapa(D.itens); W.bichos = mapa(D.bichos); W.cacadas = mapa(D.cacadas); W.chefes = mapa(D.chefes);
  D.cacadas.sort(function (a, b) { return a.nv - b.nv || a.n.localeCompare(b.n); });
  /* resistência a todo dano, em %: 20 = de cada 1.000 de dano, entram 800. null = o jogo não publicou */
  W.resiste = function (x) { return x.res ? x.res.tudo || 0 : null; };
  W.danoPara = function (x) { return x.hp / (1 - Math.min(99, W.resiste(x) || 0) / 100); };
  W.resTexto = function (v) { return v === null ? 'não sabemos' : v > 0 ? 'resiste a ' + W.dec(v, 1) + '%' : v < 0 ? 'leva ' + W.dec(-v, 1) + '% a mais' : 'não resiste'; };
  W.resCacada = function (h) { var l = h.mon.map(function (b) { return W.resiste(W.bichos[b]); }).filter(function (v) { return v !== null; }); return l.length ? [Math.min.apply(null, l), Math.max.apply(null, l)] : null; };
  D.cacadas.forEach(function (h) {
    h.mon.forEach(function (b) { var x = W.bichos[b]; (x.cacs = x.cacs || []).push(h.id); if (x.cac === undefined) x.cac = h.id; });      // cac = a mais fraca em que ele aparece
    var vistos = {}; h.codex = [];
    h.mon.forEach(function (b) { h.lm[b].forEach(function (l) { var x = W.itens[l[0]]; if (x && x.cx && !vistos[l[0]]) { vistos[l[0]] = 1; h.codex.push(l[0]); } }); });
    h.dano = h.mon.reduce(function (s, b) { return s + W.danoPara(W.bichos[b]); }, 0) / h.mon.length;      // quanto dano pede cada abate, com a resistência
    h.eficiencia = h.xp / h.dano * 1000;
  });
  var cai = null;
  /* onde cai um item: [{h: caçada, media: itens por abate na caçada inteira, quem: [{b: bicho, ch: chance %, max}]}], a melhor primeiro */
  W.ondeCai = function (id) {
    if (!cai) {
      cai = {};
      D.cacadas.forEach(function (h) {
        h.mon.forEach(function (b) {
          h.lm[b].forEach(function (l) {
            var lista = cai[l[0]] || (cai[l[0]] = []), u = lista[lista.length - 1];
            if (!u || u.h !== h) lista.push(u = { h: h, media: 0, quem: [] });
            u.media += l[1] / 100 * (1 + l[2]) / 2 / h.mon.length;
            u.quem.push({ b: W.bichos[b], ch: l[1], max: l[2] });
          });
        });
      });
      Object.keys(cai).forEach(function (k) { cai[k].sort(function (a, b) { return (Math.abs(b.media - a.media) > 1e-9 ? b.media - a.media : a.h.nv - b.h.nv); }); });
    }
    return cai[id] || [];
  };

  /* ---------- progresso do jogador (só neste navegador) ----------
     'codex' = { id do item: quantos já juntou, 50 = entregue }, 'chefes' = { id do chefe: vitórias }, 'bestiario' = { id do bicho: abates }, 'reborn' = { id do item: quantos tem na mochila } */
  var CHAVES = ['nivel', 'guerreiro', 'codex', 'chefes', 'bestiario', 'reborn', 'missoes', 'xp'];
  W.MARCOS_BICHO = D.regras.bestiario.fases; W.MARCOS_CHEFE = D.regras.chefe.marcos;
  W.codexPede = {}; W.codexPag = {}; D.codex.forEach(function (p) { W.codexPag[p.T] = p; p.itens.forEach(function (t) { W.codexPede[t[0]] = t[1]; }); });      // id do item -> quantos o Codex pede
  /* 'página 3' ou, na parte extra (p.x = XP por item, por fora do teto), 'Caçadas novas' */
  W.cxNome = function (T) { var p = W.codexPag[T]; return p && p.x ? p.n : 'página ' + T; };
  W.codexExtra = Math.round(D.codex.reduce(function (s, p) { return s + (p.x ? p.x * p.itens.length : 0); }, 0) * 10) / 10;
  W.codexTeto = Math.round((D.codex_bonus.xp_teto + W.codexExtra) * 10) / 10;
  W.bonus = function () {                                        // quanto o progresso guardado dá de XP e de poder, em %
    var cb = D.codex_bonus, c = W.ler('codex', {}), r = { codex: { xp: 0, poder: 0, itens: 0, paginas: 0, extra: 0 }, chefes: { xp: 0, poder: 0 }, bestiario: { xp: 0, poder: 0 } };
    D.codex.forEach(function (p) {
      var i = p.T - 1, q = p.itens.filter(function (t) { return c[t[0]] >= t[1]; }).length;
      r.codex.itens += q; if (p.x) { r.codex.extra += q * p.x; return; }
      r.codex.xp += q * cb.xp_tarefa[i]; r.codex.poder += q * cb.por_tarefa;
      if (q === p.itens.length) { r.codex.paginas++; r.codex.xp += cb.xp_pagina[i]; r.codex.poder += cb.por_pagina; }
    });
    r.codex.xp = Math.round((Math.min(cb.xp_teto, r.codex.xp) + r.codex.extra) * 10) / 10; r.codex.poder = Math.min(cb.teto, Math.round(r.codex.poder * 10) / 10);
    var v = W.ler('chefes', {}); D.chefes.forEach(function (b) { var n = v[b.id] || 0; var m = W.MARCOS_CHEFE; r.chefes.xp += (n >= m[0]) + (n >= m[1]); r.chefes.poder += +(n >= m[2]); });
    var k = W.ler('bestiario', {}); D.bichos.forEach(function (b) { var n = k[b.id] || 0; r.bestiario.xp += +(n >= W.MARCOS_BICHO[1]); r.bestiario.poder += +(n >= W.MARCOS_BICHO[2]); });
    r.bestiario.xp = Math.min(D.regras.bestiario.teto_xp, r.bestiario.xp); r.bestiario.poder = Math.min(D.regras.bestiario.teto_poder, r.bestiario.poder);
    return r;
  };
  W.exporta = function () { var o = {}; CHAVES.forEach(function (k) { var v = W.ler(k, null); if (v !== null) o[k] = v; }); return JSON.stringify(o); };
  /* o texto colado pode vir de outra pessoa: só passam número, sim/não e palavra simples */
  function limpo(k, v) {
    if (k === 'nivel') return v > 0 ? Math.max(1, Math.min(W.NIVEL_MAX, Math.round(+v))) : null;
    if (k === 'guerreiro') return Object.prototype.hasOwnProperty.call(D.guerreiros, v) ? v : null;
    if (!v || typeof v !== 'object' || Array.isArray(v)) return null;
    var r = {};
    Object.keys(v).slice(0, 2000).forEach(function (c) {
      var x = v[c]; if (!/^[\w-]{1,60}$/.test(c) || c === '__proto__') return;
      if (typeof x === 'number' && isFinite(x)) r[c] = Math.max(0, x); else if (typeof x === 'boolean') r[c] = x;
      else if (typeof x === 'string' && /^[\w-]{0,40}$/.test(x)) r[c] = x;
    });
    return r;
  }
  W.importa = function (texto) { try { var o = JSON.parse(texto); if (!o || typeof o !== 'object' || Array.isArray(o)) return false; var n = 0; CHAVES.forEach(function (k) { if (Object.prototype.hasOwnProperty.call(o, k)) { var v = limpo(k, o[k]); if (v !== null) { W.guardar(k, v); n++; } } }); avisa(); return n > 0; } catch (e) { return false; } };

  /* ---------- figuras e ligações ---------- */
  W.img = function (caminho, px, alt) {
    var e = '<span class="fig' + (semImg[caminho] ? ' sem' : '') + '"' + (px ? ' style="--px:' + px + 'px"' : '') + '>';
    return e + (semImg[caminho] ? '' : '<img class="pix" loading="lazy" src="img/' + caminho + '" alt="' + esc(alt || '') + '">') + '</span>';
  };
  W.icone = function (nome) { return nome.charAt(0) === '*' ? 'img/' + nome.slice(1) + '.png' : 'img/icones/' + nome + '.png'; };
  W.itemImg = function (id, px) { return W.img('itens/' + W.itens[id].s + '.png', px || 34); };
  W.bichoImg = function (id, px) { return W.img('looks/' + W.bichos[id].look + '.png', px || 46); };
  W.chefeImg = function (id, px) { return '<span class="fig chefe"' + (px ? ' style="--px:' + px + 'px"' : '') + '><img loading="lazy" src="img/chefes/' + W.chefes[id].arte + '.png" alt=""></span>'; };
  function elo(url, fig, nome, sub) { return '<a class="elo" href="' + url + '">' + (fig || '') + '<span>' + esc(nome) + (sub ? '<small>' + sub + '</small>' : '') + '</span></a>'; }
  /* W.liga.x(id, texto de baixo opcional em HTML, tamanho da figura) */
  W.liga = {
    item: function (id, sub, px) { var x = W.itens[id]; return x ? elo('itens.html#' + id, W.itemImg(id, px), x.n, sub) : ''; },
    bicho: function (id, sub, px) { var x = W.bichos[id]; return x ? elo('bestiario.html#' + id, W.bichoImg(id, px), x.n, sub) : ''; },
    cacada: function (id, sub, px) { var x = W.cacadas[id]; return x ? elo('cacadas.html#' + id, '<span class="dupla">' + x.mon.slice(0, 3).map(function (b) { return W.bichoImg(b, px); }).join('') + '</span>', x.n, sub === undefined ? 'Nível ' + x.nv : sub) : ''; },
    chefe: function (id, sub, px) { var x = W.chefes[id]; return x ? elo('chefes.html#' + id, W.chefeImg(id, px || 46), x.n, sub) : ''; }
  };
  /* ---------- resistências ----------
     só aparecem quando o jogo publica o campo "res" dos bichos. { elemento: % }: positivo = recebe menos dano, negativo = recebe mais, 100 = imune */
  var ELEM = { tudo: ['Todo dano', '#e3cfae'], fisico: ['Físico', '#e3cfae'], fogo: ['Fogo', '#ff8a4a'], gelo: ['Gelo', '#7fd4ff'], terra: ['Terra', '#8fd06a'], energia: ['Energia', '#c9a2ff'], sagrado: ['Sagrado', '#ffe27a'], morte: ['Morte', '#a996b8'], veneno: ['Veneno', '#6fcf6f'],
    afogamento: ['Afogamento', '#5aa0e6'], 'dreno-de-vida': ['Dreno de vida', '#ff6f7d'], 'dreno-de-ki': ['Dreno de ki', '#6db8ff'] };
  W.elemento = function (k) { return Object.prototype.hasOwnProperty.call(ELEM, k) ? ELEM[k][0] : (k.charAt(0).toUpperCase() + k.slice(1)).replace(/-/g, ' '); };
  W.temRes = D.bichos.concat(D.chefes).some(function (x) { return x.res; });
  W.temElemento = D.bichos.concat(D.chefes).some(function (x) { return Object.keys(x.res || {}).some(function (k) { return k !== 'tudo'; }); });      // hoje o jogo publica um número só, para todo dano
  W.maiusc = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
  /* o bônus de um grau de Imbuement em cada peça: "arma +8%, armadura e capacete +4%" */
  W.imbueBonus = function (k) {
    var por = {}, l = []; D.imbuements.efeitos.forEach(function (e) { por[e.p] = e.graus[k].pct; });
    Object.keys(por).forEach(function (p) { var x = l.filter(function (y) { return y[1] === por[p]; })[0]; if (x) x[0].push(p); else l.push([[p], por[p]]); });
    return l.map(function (x) { return x[0].join(' e ') + ' +' + x[1] + '%'; }).join(', ');
  };
  /* a resistência acompanha o nível: [{ pct, de, ate }], ou null se um dia isso deixar de ser verdade */
  W.faixasRes = (function () {
    var m = {}; if (!W.temRes || W.temElemento) return null;
    D.cacadas.forEach(function (h) { h.mon.forEach(function (b) { var v = W.resiste(W.bichos[b]); if (v === null) return; var f = m[v] = m[v] || { pct: v, de: h.nv, ate: h.nv }; f.de = Math.min(f.de, h.nv); f.ate = Math.max(f.ate, h.nv); }); });
    var l = Object.keys(m).map(function (k) { return m[k]; }).sort(function (a, b) { return a.de - b.de; });
    return l.length > 1 && l.every(function (f, i) { return !i || (f.de > l[i - 1].ate && f.pct > l[i - 1].pct); }) ? l : null;
  })();
  W.faixasResHTML = function () {
    return !W.faixasRes ? '' : '<table class="tabela simples faixas-res"><thead><tr><th>Nível da caçada</th><th class="n">Resistência</th><th class="n">Um golpe de 1.000 tira</th></tr></thead><tbody>' + W.faixasRes.map(function (f, i, l) {
      return '<tr><td>' + (!i ? 'Até ' + f.ate : i === l.length - 1 ? f.de + ' ou mais' : f.de + ' a ' + f.ate) + '</td><td class="n"><b>' + W.dec(f.pct, 1) + '%</b></td><td class="n">' + W.n(1000 - f.pct * 10) + '</td></tr>';
    }).join('') + '</tbody></table>';
  };
  W.res = function (x) {                                          // a lista de um bicho, a fraqueza primeiro
    var r = x.res; if (!r) return '<p class="suave">Ainda não sabemos as resistências dele.</p>';
    var ks = Object.keys(r).sort(function (a, b) { return r[a] - r[b]; }); if (!ks.length) return '<p class="suave">Recebe o dano normal de tudo.</p>';
    return '<ul class="res">' + ks.map(function (k) {
      return '<li class="' + (r[k] < 0 ? 'fraco' : 'forte') + '" style="--el:' + (Object.prototype.hasOwnProperty.call(ELEM, k) ? ELEM[k][1] : '#98a0b2') + '"><b>' + esc(W.elemento(k)) + '</b> ' + (r[k] >= 100 ? 'imune' : W.dec(Math.abs(r[k]), 1) + '% ' + (r[k] < 0 ? 'mais dano' : 'menos dano')) + '</li>';
    }).join('') + '</ul>';
  };
  W.SELOS = { jogo: 'Dados do jogo', tela: 'Lido na tela do jogo em ' + D.meta.lido, testado: 'Testado no jogo em ' + D.meta.lido, medido: 'Medido por jogador' };
  W.selo = function (t) { return '<span class="selo ' + t + '">' + W.SELOS[t] + '</span>'; };

  /* ---------- tabela com ordem, filtro e "mostrar mais" ----------
     W.tabela(elemento, { linhas, colunas: [{ t: título, f: função(linha) -> HTML, o: função(linha) -> valor para ordenar, n: número?, largo: some no celular?, desc: começa do maior? }],
                          ordem: índice da coluna, desc, por: quantas por vez, classe: função(linha), antes: função(linha, anterior, ordenação) -> HTML de uma linha extra, vazio })
     devolve { filtra(função), linhas() } */
  W.tabela = function (el, c) {
    var ord = c.ordem === undefined ? -1 : c.ordem, desc = !!c.desc, filtro = null, por = c.por || 60, ver = por, atuais = [];
    function monta() {
      atuais = filtro ? c.linhas.filter(filtro) : c.linhas.slice();
      var col = c.colunas[ord];
      if (col && col.o) atuais = atuais.map(function (x, i) { return [col.o(x), i, x]; }).sort(function (a, b) {
        var va = a[0], vb = b[0]; if (va === null || va === undefined) return vb === null || vb === undefined ? a[1] - b[1] : 1; if (vb === null || vb === undefined) return -1;
        var r = typeof va === 'string' ? va.localeCompare(vb, 'pt-BR') : va - vb; return (desc ? -r : r) || a[1] - b[1];
      }).map(function (t) { return t[2]; });
      desenha();
    }
    function desenha() {
      if (c.conta) c.conta(atuais.length);
      if (!atuais.length) { el.innerHTML = '<div class="vazio">' + (c.vazio || 'Nada com esses filtros. Tire um deles e tente de novo.') + '</div>'; return; }
      var h = '<table class="tabela"><thead><tr>' + c.colunas.map(function (k, i) {
        var cl = (k.n ? 'n ' : '') + (k.largo ? 'largo ' : '') + (k.c || '');
        return '<th scope="col"' + (cl.trim() ? ' class="' + cl.trim() + '"' : '') + (i === ord ? ' aria-sort="' + (desc ? 'descending' : 'ascending') + '"' : '') + '>' + (k.o ? '<button type="button" data-o="' + i + '"' + (k.dica ? ' title="' + esc(k.dica) + '"' : '') + '>' + k.t + '</button>' : k.t) + '</th>';
      }).join('') + '</tr></thead><tbody>';
      atuais.slice(0, ver).forEach(function (x, i) {
        if (c.antes) { var a = c.antes(x, atuais[i - 1], { coluna: ord, desc: desc }); if (a) h += '<tr class="aqui"><td colspan="' + c.colunas.length + '"><div>' + a + '</div></td></tr>'; }
        var cl = c.classe ? c.classe(x) : '';
        h += '<tr' + (cl ? ' class="' + cl + '"' : '') + '>' + c.colunas.map(function (k, j) { var q = (k.n ? 'n ' : '') + (k.largo ? 'largo ' : '') + (k.c || (j === 0 ? 'nome' : '')); return '<td' + (q.trim() ? ' class="' + q.trim() + '"' : '') + '>' + k.f(x) + '</td>'; }).join('') + '</tr>';
      });
      h += '</tbody></table>' + (atuais.length > ver ? '<div class="mais"><button type="button" class="btn" data-mais>Mostrar mais ' + Math.min(por, atuais.length - ver) + ' de ' + W.n(atuais.length - ver) + '</button></div>' : '');
      el.innerHTML = h;
    }
    el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-o]');
      if (b) { var i = +b.dataset.o; if (i === ord) desc = !desc; else { ord = i; desc = !!c.colunas[i].desc; } ver = por; monta(); var f = el.querySelector('[data-o="' + i + '"]'); if (f) f.focus(); return; }
      if (e.target.closest('[data-mais]')) { ver += por; desenha(); }
    });
    monta();
    return { filtra: function (f) { filtro = f; ver = por; monta(); }, redesenha: desenha, linhas: function () { return atuais; } };
  };

  /* ---------- lista ou ficha, pela parte do endereço depois do # ----------
     W.rota({ lista: elemento, ficha: elemento, abre: função(id) -> HTML ou null, nome: função(id), titulo, depois: função(id) }) */
  W.hash = function () { try { return decodeURIComponent(location.hash.slice(1)); } catch (e) { return ''; } };
  W.rota = function (c) {
    var y = 0, base = document.title, daLista = '';
    function vai(primeira) {
      var id = W.hash();
      if (id in {}) id = '';                                     // #constructor e parecidos não são ficha
      var h = id ? c.abre(id) : null;
      if (h) {
        if (!c.lista.hidden) y = scrollY;
        c.lista.hidden = true; c.ficha.hidden = false; c.ficha.innerHTML = h; document.title = c.nome(id) + ' · Wiki do Legends of Ki';
        if (c.depois) c.depois(id);
        scrollTo(0, 0);
      } else {
        var vinha = !c.ficha.hidden; c.ficha.hidden = true; c.ficha.innerHTML = ''; c.lista.hidden = false; document.title = base;
        if (vinha && !primeira) scrollTo(0, y);
        var mesma = vinha && !primeira && id === daLista; daLista = id;      // voltou para a mesma lista: fica onde estava
        if (c.naLista && !mesma) c.naLista(id);
      }
    }
    addEventListener('hashchange', function () { vai(false); });
    vai(true);
  };
  /* caçadas medidas por jogador (fixo.json, medidas), da que rende mais XP para a que rende menos. xph = XP por hora sem nenhum bônus */
  W.medidas = function () {
    var m = D.medidas || {};
    return (m.cacadas || []).filter(function (x) { return W.cacadas[x.id]; }).map(function (x) {
      var h = W.cacadas[x.id], a = x.por_minuto[0], b = x.por_minuto[1];
      return { h: h, de: a, ate: b, vida: x.vida, curta: !!x.curta, golpe: !!x.um_golpe, reborn: x.reborn || m.reborn, xph: h.xp * (a + b) / 2 * 60, ritmo: a === b ? String(a) : a + ' a ' + b };
    }).sort(function (p, q) { return q.xph - p.xph; });
  };
  /* a medida no ritmo Insano (fixo.json, medidas.insano). O XP dela e com os bonus da lista, por isso fica fora da tabela das outras */
  W.insano = function (aqui) {
    var m = D.medidas || {}, x = m.insano, h = x && W.cacadas[x.id]; if (!h) return '';
    return 'Num teste ' + (aqui ? 'aqui' : 'em <a href="cacadas.html#' + h.id + '">' + esc(h.n) + '</a>') + ', um ' + m.guerreiro + ' no Reborn ' + x.reborn + ', do nível ' + x.de + ' ao ' + x.ate + ', fez <b>' + W.dec(x.xph / 1e6, 1) + ' milhões de XP por hora</b> no Insano, em ' + x.min + ' minutos. Ele estava com ' + x.com.join(', ').replace(/, ([^,]*)$/, ' e $1') + '. A vida nunca ficou abaixo de ' + x.vida + '%.' +
      (x.suprema ? ' Depois, nos níveis ' + x.suprema.de + ' e ' + x.suprema.ate + ', com a ' + x.suprema.n + ' (+' + x.suprema.pct + '%), foram <b>' + W.dec(x.suprema.xph / 1e6, 1) + ' milhões por hora</b>, numa medida de ' + W.dec(x.suprema.min, 1) + ' minutos.' : '');
  };
  /* as medidas depois do nivel 400, com a magia forte (fixo.json, medidas.forte), da que rende mais XP para a que rende menos. base = a mesma conta sem nenhum bônus */
  W.forte = function () {
    var f = (D.medidas || {}).forte; if (!f) return null;
    var l = f.cacadas.filter(function (x) { return W.cacadas[x.id]; }).map(function (x) { var h = W.cacadas[x.id]; return { h: h, pm: x.por_minuto, xph: x.xph, ouro: x.ouro, vida: x.vida, min: x.min, base: h.xp * x.por_minuto * 60 }; }).sort(function (p, q) { return q.xph - p.xph; });
    return l.length ? { f: f, l: l, com: f.com.join(', ').replace(/, ([^,]*)$/, ' e $1') } : null;
  };
  /* as medidas do nivel 600 ao 800 (fixo.json, medidas.alto), na mesma ordem */
  W.alto = function () {
    var f = (D.medidas || {}).alto; if (!f) return null;
    var l = f.cacadas.filter(function (x) { return W.cacadas[x.id]; }).map(function (x) { return { h: W.cacadas[x.id], pm: x.por_minuto, xph: x.xph, ouro: x.moedas, vida: x.vida, min: x.min, reborn: x.reborn, modo: x.modo || 'Insano', curta: !!x.curta }; }).sort(function (p, q) { return q.xph - p.xph; });
    return l.length > 1 ? { f: f, l: l, com: f.com.join(', ').replace(/, ([^,]*)$/, ' e $1') } : null;
  };
  /* 140 -> '2 h 20 min' */
  W.duracao = function (m) { var h = Math.floor(m / 60), r = Math.round(m % 60); return (h ? h + ' h' + (r ? ' ' : '') : '') + (r || !h ? r + ' min' : ''); };
  /* o nome de um passo do Reborn; o último é o Ultra God */
  W.passo = function (n) { var p = D.reborn.passos.filter(function (x) { return x.n === n; })[0]; return p && p.ug ? 'Ultra God' : n === 1 ? 'Renascer' : 'Reborn ' + n; };
  /* item do Codex que só vem do parceiro de um chefe: devolve { b: o chefe, d: a dupla } */
  W.dupla = function (id) { var x = W.itens[id], b = x && x.dup && W.chefes[x.dup]; return b && b.dupla ? { b: b, d: b.dupla } : null; };
  W.nomeChefe = function (b) { return b.n + (b.dupla ? ' e ' + b.dupla.n : ''); };
  W.volta = function (texto) { return '<a class="volta" href="#">' + esc(texto) + '</a>'; };

  W.aviso = function (t) {
    var a = W.$('.aviso'); if (a) a.remove();
    a = document.createElement('div'); a.className = 'aviso'; a.setAttribute('role', 'status'); a.textContent = t; document.body.appendChild(a);
    setTimeout(function () { a.remove(); }, 2600);
  };

  /* ---------- topo, menu e rodapé ---------- */
  var aqui = document.body.dataset.pagina || 'index';
  function molda() {
    var main = W.$('main'), topo = document.createElement('header'), lado = document.createElement('nav'), mold = document.createElement('div'), pe = document.createElement('footer');
    topo.className = 'topo';
    topo.innerHTML = '<button type="button" class="menu-bt" aria-label="Abrir o menu" aria-expanded="false" aria-controls="menu"><i></i></button>' +
      '<a class="marca" href="index.html"><img src="img/arte/logo_barra.png" alt="Legends of Ki" width="195" height="38"><span>Wiki</span></a>' +
      '<button type="button" class="busca-bt" aria-label="Buscar na Wiki"><span class="lupa"></span><span>Buscar bicho, item, caçada…</span><kbd>/</kbd></button>' +
      '<button type="button" class="chip-nivel" aria-expanded="false" aria-haspopup="dialog"></button>' +
      '<a class="btn ouro" href="' + JOGO + '">Jogar</a>';
    lado.className = 'lado'; lado.id = 'menu'; lado.setAttribute('aria-label', 'Páginas da Wiki');
    lado.innerHTML = W.paginas.map(function (g) { return '<h2>' + g[0] + '</h2>' + g[1].map(function (p) { return '<a href="' + p[0] + '.html"' + (p[0] === aqui ? ' aria-current="page"' : '') + '><img class="pix" src="' + W.icone(p[2]) + '" alt="">' + p[1] + '</a>'; }).join(''); }).join('') + '<a class="btn ouro jogar" href="' + JOGO + '">Jogar</a>';
    pe.className = 'rodape';
    pe.innerHTML = '<p>Dados do jogo de ' + D.meta.gerado + '. O jogo está em beta e os números podem mudar.</p>' +
      '<p>Jogo de fã, sem fins lucrativos. Dragon Ball © Akira Toriyama / Bird Studio / Shueisha / Toei Animation. Projeto não oficial, sem afiliação nem aprovação dos donos dos direitos.</p>';
    mold.className = 'moldura';
    main.id = main.id || 'principal'; main.tabIndex = -1;
    document.body.insertBefore(topo, main); document.body.insertBefore(mold, main); mold.appendChild(lado); mold.appendChild(main); main.appendChild(pe);
    var pular = document.createElement('a'); pular.className = 'pular'; pular.href = '#'; pular.textContent = 'Ir para o conteúdo';
    pular.onclick = function (e) { e.preventDefault(); main.focus(); }; document.body.insertBefore(pular, topo);
    chip(); W.aoMudarJogador(chip);

    var mb = W.$('.menu-bt');
    function menu(abre) {
      document.body.classList.toggle('menu-aberto', abre); mb.setAttribute('aria-expanded', abre); mb.setAttribute('aria-label', abre ? 'Fechar o menu' : 'Abrir o menu');
      var c = W.$('.cortina'); if (c) c.remove();
      if (abre) { c = document.createElement('div'); c.className = 'cortina'; c.onclick = function () { menu(false); }; document.body.appendChild(c); var a = W.$('a[aria-current]', lado) || W.$('a', lado); if (a) a.focus(); }
    }
    mb.onclick = function () { menu(!document.body.classList.contains('menu-aberto')); };
    lado.addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });
    W.$('.busca-bt').onclick = abreBusca;
    W.$('.chip-nivel').onclick = function () { W.$('.nivel-pop') ? fechaNivel() : W.abreNivel(); };
    document.addEventListener('keydown', function (e) {
      var digitando = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
      if ((e.key === '/' && !digitando) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) { e.preventDefault(); abreBusca(); }
      if (e.key === 'Escape') { if (W.$('.busca-geral')) fechaBusca(); else if (W.$('.nivel-pop')) { fechaNivel(); W.$('.chip-nivel').focus(); } else if (document.body.classList.contains('menu-aberto')) { menu(false); mb.focus(); } }
    });
  }
  function chip() {
    var n = W.nivel(), g = W.guerreiro(), c = W.$('.chip-nivel'); if (!c) return;
    c.innerHTML = '<img ' + (g ? '' : 'class="pix" ') + 'src="' + (g ? 'img/arte/retrato_' + W.slug(g) + '.png' : W.icone('personagem')) + '" alt="">' + (n ? '<span><span class="rot">Nível </span><b>' + n + '</b></span>' : '<span>Seu nível</span>');
    c.setAttribute('aria-label', (n ? 'Seu nível: ' + n : 'Dizer o seu nível') + (g ? ', ' + g : ''));
  }
  W.classesHtml = function (sel) {
    return Object.keys(D.guerreiros).map(function (g) { return '<button type="button" class="classe-bt" data-g="' + g + '" style="--cor:' + D.guerreiros[g].cor + '" aria-pressed="' + (g === sel) + '"><img src="img/arte/retrato_' + W.slug(g) + '.png" alt="">' + g + '</button>'; }).join('');
  };
  W.abreNivel = function () {
    fechaNivel();
    var p = document.createElement('div'); p.className = 'nivel-pop'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Seu nível e guerreiro');
    p.innerHTML = '<label for="np-n">Seu nível</label><div class="campo num"><input id="np-n" type="number" inputmode="numeric" min="1" max="' + W.NIVEL_MAX + '" value="' + (W.nivel() || '') + '" placeholder="ex.: 80" style="width:100%"></div>' +
      '<label>Seu guerreiro</label><div class="classes">' + W.classesHtml(W.guerreiro()) + '</div><p>Fica guardado só neste navegador. A Wiki usa para mostrar o que vale para você.</p>';
    document.body.appendChild(p); W.$('.chip-nivel').setAttribute('aria-expanded', 'true');
    var i = W.$('#np-n'); i.focus(); i.select();
    i.oninput = function () { W.setNivel(i.value); };
    i.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); fechaNivel(); W.$('.chip-nivel').focus(); } };
    p.addEventListener('click', function (e) { var b = e.target.closest('[data-g]'); if (!b) return; var g = b.dataset.g === W.guerreiro() ? null : b.dataset.g; W.setGuerreiro(g); W.$$('.classe-bt', p).forEach(function (x) { x.setAttribute('aria-pressed', x.dataset.g === g); }); });
    setTimeout(function () { document.addEventListener('pointerdown', foraNivel); }, 0);
  };
  function foraNivel(e) { if (!e.target.closest('.nivel-pop, .chip-nivel')) fechaNivel(); }
  function fechaNivel() { var p = W.$('.nivel-pop'); if (p) p.remove(); document.removeEventListener('pointerdown', foraNivel); var c = W.$('.chip-nivel'); if (c) c.setAttribute('aria-expanded', 'false'); }

  /* ---------- busca geral ---------- */
  var indice = null, antesDaBusca = null;
  function indexa() {
    if (indice) return indice;
    indice = [];
    var poe = function (grupo, nome, url, fig, sub, extra) { indice.push({ g: grupo, n: nome, u: url, f: fig, s: sub, k: W.sem(nome), x: W.sem(extra || '') }); };
    W.paginas.forEach(function (g) { g[1].forEach(function (p) { poe('Páginas', p[1], p[0] + '.html', '<span class="fig"><img class="pix" src="' + W.icone(p[2]) + '" alt=""></span>', '', p[3]); }); });
    [['Bênçãos e morte', 'guia.html#morte', 'bless', 'morrer blessing kibito perda xp'], ['Stamina', 'guia.html#stamina', 'cacadas', 'energia 24 horas recuperar'], ['Barra de ações', 'guia.html#barra', 'personagem', 'condição cura'],
      ['Caçar em grupo', 'guia.html#grupo', 'party', 'time profissão'], ['Faixas de 1 hora (Bands)', 'itens.html#faixas', 'comercio', 'band anel karin ouro fragmento velocidade dano'], ['Liga Z', 'cidade.html#liga', 'liga', 'pvp luta temporada coins medalha troféu ranking'], ['Ultra God', 'reborn.html#10', 'reborn', 'nível 800 depois do reborn 9'], ['Chefes em dupla', 'chefes.html', 'ranking', 'champa furie cell golden freeza buutenks evil janemba parceiro'], ['Poções da barra', 'itens.html#pocoes', '*itens/' + D.pocoes[0].cid, 'poção vida ki senzu'], ['O que vender', 'itens.html#vender', 'moeda', 'ouro npc loot leilão depot'],
      ['Qual caçada rende mais XP', 'cacadas.html#ritmo', 'cacadas', 'melhor mapa por hora abates por minuto upar subir nível'],
      ['Onde caçar depois do nível 400', 'cacadas.html#ritmo-400', 'cacadas', 'explosion insano xp por hora melhor caçada turles'], ['Caçadas novas do Codex', 'codex.html#p13', 'centralz', 'extra xp por item pilaf uranai bardock piratas cooler universo 6'], ['Trocar material por Essência', 'oficina.html#trocas', 'forja', 'casca de ovo atadura frasco selo cetro lasca arena essência incomum rara'], ['Onde caçar do nível 600 ao 800', 'cacadas.html#ritmo-600', 'cacadas', 'insano xp por hora ouro por hora melhor caçada elite espacial gamma 1 space soldier granolah'], ['Barra do nível 400', 'magias.html#barra-400', 'personagem', 'explosion ki surge poção condição insano'],
      ['Qual barra de magias usar', 'magias.html#qual-barra', 'personagem', 'conjunto bicho forte muita vida abates por minuto condição'],
      ['Conta VIP e poção de XP', 'bonus-xp.html', 'vip', 'poção dragon coins'], ['Conquistas', 'missoes.html#conquistas', 'diaria', 'título pontos missão'], ['Quem é quem na cidade', 'cidade.html#moradores', 'guilda', 'npc mapa'],
      ['Torneios', 'cidade.html#torneio', 'ranking', 'locutor arena'], ['Treino', 'cidade.html#treino', 'personagem', 'popo habilidade'], ['Casas', 'cidade.html#casas', 'centralz', 'aluguel leilão'], ['Guilda', 'cidade.html#guilda', 'guilda', 'yamcha pontos'],
      ['Mochilas e bonecos', 'cidade.html#mochilas', 'inventario', 'cosméticos visual'], ['Forja do +6 ao +10', 'oficina.html#forja', 'forja', 'melhorar arma'], ['Desmontar peça', 'oficina.html#desmontar', 'forja', 'pergaminho risco'], ['Subir de novo depois do Reborn', 'reborn.html#volta', 'reborn', 'renascer nível 1 rápido caminho'], ['O que fica depois do Reborn', 'reborn.html#fica', 'reborn', 'perde apaga renascer codex bestiário habilidade equipamento']
    ].forEach(function (a) { poe('Assuntos', a[0], a[1], '<span class="fig"><img class="pix" src="' + W.icone(a[2]) + '" alt=""></span>', '', a[3]); });
    D.cacadas.forEach(function (h) { poe('Caçadas', h.n, 'cacadas.html#' + h.id, W.bichoImg(h.mon[0], 34), 'Nível ' + h.nv, h.reg); });
    D.bichos.forEach(function (b) { poe('Bichos', b.n, 'bestiario.html#' + b.id, W.bichoImg(b.id, 34), 'Nível ' + b.nv); });
    D.chefes.forEach(function (b) { poe('Chefes', b.n, 'chefes.html#' + b.id, W.chefeImg(b.id, 34), 'Entra no nível ' + b.entra);
      if (b.dupla) poe('Chefes', b.dupla.n, 'chefes.html#' + b.id, W.img('looks/' + b.dupla.look + '.png', 34), 'Faz dupla com ' + b.n + ', nível ' + b.entra); });
    D.itens.forEach(function (x) { poe('Itens', x.n, 'itens.html#' + x.id, W.itemImg(x.id, 34), x.cx ? 'Codex, ' + W.cxNome(x.cx) : x.c, x.c); });
    Object.keys(D.magias).forEach(function (g) { D.magias[g].forEach(function (m) { poe('Magias', m.n, 'magias.html#' + m.id, W.img('magias/' + m.id + '.png', 34), g + ', nível ' + m.nv); }); });
    var comLista = {}; Object.keys(D.magias).forEach(function (g) { D.magias[g].forEach(function (m) { comLista[m.id] = 1; }); });
    Object.keys(D.areas).forEach(function (a) { if (!comLista[a]) poe('Magias', D.areas[a].n, 'magias.html#' + a, W.img('magias/' + a + '.png', 34), 'Desenho da área'); });
    Object.keys(D.guerreiros).forEach(function (g) { poe('Guerreiros', g, 'guerreiros.html#' + W.slug(g), '<span class="fig"><img src="img/arte/retrato_' + W.slug(g) + '.png" alt=""></span>', D.guerreiros[g].papel); });
    D.missoes.forEach(function (m) { poe('Missões', m.n, 'missoes.html#' + m.id, '<span class="fig"><img class="pix" src="' + W.icone('diaria') + '" alt=""></span>', m.g, m.d); });
    return indice;
  }
  W.busca = function (q) {
    var ps = W.sem(q).split(/\s+/).filter(Boolean); if (!ps.length) return [];
    return indexa().map(function (x) {
      var p = 0;
      for (var i = 0; i < ps.length; i++) { var a = x.k.indexOf(ps[i]); if (a === 0) p += 4; else if (a > 0) p += /[^a-z0-9]/.test(x.k.charAt(a - 1)) ? 3 : 1; else if (x.x.indexOf(ps[i]) >= 0) p += .4; else return null; }
      if (x.k === ps.join(' ')) p += 10;
      return [p, x];
    }).filter(Boolean).sort(function (a, b) { return b[0] - a[0] || a[1].n.length - b[1].n.length; }).map(function (t) { return t[1]; });
  };
  function abreBusca() {
    if (W.$('.busca-geral')) return; antesDaBusca = document.activeElement;
    var b = document.createElement('div'); b.className = 'busca-geral'; b.setAttribute('role', 'dialog'); b.setAttribute('aria-modal', 'true'); b.setAttribute('aria-label', 'Busca geral');
    b.innerHTML = '<div class="caixa"><div class="campo"><span class="lupa"></span><input type="search" placeholder="Buscar bicho, item, caçada, magia…" aria-label="O que você procura" autocomplete="off" spellcheck="false"><button type="button">Fechar</button></div><div class="lista"></div></div>';
    document.body.appendChild(b); document.body.style.overflow = 'hidden';
    var i = W.$('input', b), l = W.$('.lista', b), sel = -1;
    function mostra() {
      var r = W.busca(i.value), grupos = {}, ordem = [];
      if (!i.value.trim()) { l.innerHTML = '<p class="nada">Digite um nome. Pode ser só um pedaço, com ou sem acento.</p>'; sel = -1; return; }
      if (!r.length) { l.innerHTML = '<p class="nada">Nada com esse nome. Confira a escrita: os nomes seguem o jogo, e muitos estão em inglês.</p>'; sel = -1; return; }
      r.forEach(function (x) { if (!grupos[x.g]) { grupos[x.g] = []; ordem.push(x.g); } if (grupos[x.g].length < 8) grupos[x.g].push(x); });
      l.innerHTML = ordem.map(function (g) { return '<h3>' + g + '</h3>' + grupos[g].map(function (x) { return '<a href="' + x.u + '">' + x.f + '<span>' + esc(x.n) + '</span>' + (x.s ? '<small>' + esc(x.s) + '</small>' : '') + '</a>'; }).join(''); }).join('');
      sel = 0; marca();
    }
    function marca() { W.$$('a', l).forEach(function (a, n) { a.setAttribute('aria-selected', n === sel); if (n === sel) a.scrollIntoView({ block: 'nearest' }); }); }
    i.oninput = mostra;
    i.onkeydown = function (e) {
      var as = W.$$('a', l); if (!as.length) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); sel = (sel + 1) % as.length; marca(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); sel = (sel + as.length - 1) % as.length; marca(); }
      if (e.key === 'Enter') { e.preventDefault(); (as[sel] || as[0]).click(); }
    };
    b.addEventListener('click', function (e) { if (e.target === b || e.target.closest('.campo button') || e.target.closest('.lista a')) fechaBusca(); });
    b.addEventListener('keydown', function (e) { if (e.key !== 'Tab') return; var f = W.$$('input, button, a', b), u = f[f.length - 1]; if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); u.focus(); } else if (!e.shiftKey && document.activeElement === u) { e.preventDefault(); f[0].focus(); } });
    mostra(); i.focus();
  }
  function fechaBusca() { var b = W.$('.busca-geral'); if (!b) return; b.remove(); document.body.style.overflow = ''; if (antesDaBusca && antesDaBusca.focus) antesDaBusca.focus(); }
  W.abreBusca = abreBusca;

  /* figura que faltar some sem deixar o quadrado quebrado */
  document.addEventListener('error', function (e) { if (e.target.tagName === 'IMG') { e.target.style.visibility = 'hidden'; if (e.target.parentNode.classList && e.target.parentNode.classList.contains('fig')) e.target.parentNode.classList.add('sem'); } }, true);

  molda();
})();
