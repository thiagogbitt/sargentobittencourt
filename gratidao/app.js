/* Diário da Gratidão Antecipada · app (versão 2, 2026-12-31: entrada sem código, pedido do dono)
   As gratidões ficam SÓ neste aparelho (localStorage, chave "dga:dados:<e-mail>"). Nada delas vai para o servidor.
   Entrada: nome, e-mail, WhatsApp e o aceite "Uso pessoal e intransferível", guardados no aparelho ("dga:cadastro").
   Com enviarCadastro:true no config.js, o cadastro também vai para a função "gratidao" (lead). Hoje: desligado.
   No computador, ?simular=1 em localhost liga o envio para a função de verdade com o banco de mentira. */
(function () {
  'use strict';

  var CFG = window.DIARIO_CONFIG || { versaoTeste: true, enviarCadastro: false };
  if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]simular=1/.test(location.search)) {
    CFG = { versaoTeste: true, simular: true, enviarCadastro: true, funcao: location.origin + '/functions/v1/gratidao', whatsappAjuda: CFG.whatsappAjuda };
  }
  var LS = window.localStorage;
  var K_SESSAO = 'dga:sessao', K_CADASTRO = 'dga:cadastro', K_PENDENTE = 'dga:cadastro-pendente';
  var PREFIXO = 'Meu Deus, eu te agradeço por ';
  var ATALHOS = ['ter conquistado', 'estar 100% curado de', 'ter passado em', 'ter quitado', 'ter comprado', 'ter alcançado',
    'ter restaurado', 'ter vencido', 'ter aprendido', 'ter recebido', 'estar recebendo', 'ter realizado', 'estar fazendo', 'ter sido reconhecido'];
  // exemplos por área da vida: o toque põe só a frase no campo, para a pessoa editar
  var EXEMPLOS = [
    ['Fé', [
      'ter lido a Bíblia inteira em {ano}',
      'ter orado todos os dias com a minha família']],
    ['Saúde e cura', [
      'estar 100% curado da ansiedade',
      'estar 100% curado da dor nas costas',
      'ter recebido o resultado limpo dos meus exames']],
    ['Família e casamento', [
      'ter um casamento restaurado e em paz',
      'ter jantado com a minha família toda semana']],
    ['Filhos', [
      'ver os meus filhos andando com Deus',
      'ter passado uma hora por semana a sós com cada filho']],
    ['Finanças e dívidas', [
      'ter quitado o meu carro',
      'estar livre de todas as dívidas',
      'ter guardado a minha reserva de seis meses']],
    ['Trabalho e negócio', [
      'ter dobrado o faturamento da minha empresa',
      'ter sido promovido no trabalho']],
    ['Estudos e provas', [
      'ter passado no concurso da PM',
      'ter passado no vestibular de Medicina',
      'ter terminado a minha faculdade']],
    ['Casa', [
      'ter comprado a minha casa própria',
      'ter reformado a cozinha da minha casa']],
    ['Hábitos e corpo', [
      'ter perdido 10 quilos',
      'ter corrido a minha primeira meia maratona',
      'ter largado o cigarro de vez']],
    ['Viagem', [
      'ter viajado com a minha família para a praia',
      'ter conhecido Israel']],
    ['Ministério e servir', [
      'ter servido no ministério da minha igreja o ano todo',
      'ter ajudado uma família necessitada todo mês']]
  ];
  var RE_PREFIXO = /^\s*meu deus,?\s*eu te agrade[cç]o por\s*/i;

  var app = document.getElementById('app');
  var topo = document.getElementById('topo');
  var abas = document.getElementById('abas');
  var sessao = ler(K_SESSAO);
  var estado = null;
  var bolso = null; // {ids: [...], i: 0}
  var pedidoInstalar = null;

  // de onde veio (ex.: ?origem=presente-2026), para o cadastro
  var origemLink = (/[?&]origem=([\w-]{1,40})/.exec(location.search) || [])[1];
  if (origemLink) try { sessionStorage.setItem('dga:origem', origemLink); } catch (e) {}

  if (CFG.versaoTeste) {
    var faixa = document.getElementById('faixa-teste');
    faixa.hidden = false;
    faixa.textContent = CFG.simular ? 'Simulação no computador · cadastro vai para o banco de mentira' : 'Versão de teste';
  }

  // ---------------- utilidades ----------------
  function ler(k) { try { return JSON.parse(LS.getItem(k)); } catch (e) { return null; } }
  function gravar(k, v) {
    try { LS.setItem(k, JSON.stringify(v)); return true; }
    catch (e) { avisar('Não deu para guardar neste aparelho. Faça uma cópia de segurança.'); return false; }
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function pad(n) { return String(n).padStart(2, '0'); }
  function hojeISO() { var d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function soData(iso) { var p = String(iso).slice(0, 10).split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function diasDesde(iso) {
    if (!iso) return null;
    var d = iso.length > 10 ? new Date(iso) : soData(iso);
    var a = new Date(); a.setHours(0, 0, 0, 0); d = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    return Math.round((a - d) / 864e5);
  }
  function quando(iso) {
    var n = diasDesde(iso);
    if (n === null) return '';
    return n <= 0 ? 'hoje' : n === 1 ? 'ontem' : 'há ' + n + ' dias';
  }
  function dataBR(iso) {
    if (!iso) return '';
    var d = iso.length > 10 ? new Date(iso) : soData(iso);
    return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear();
  }
  function novoId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function primeiroNome(n) { return String(n || '').split(' ')[0]; }
  function avisar(t) {
    var a = document.getElementById('aviso');
    a.textContent = t; a.classList.add('ver');
    clearTimeout(avisar.t); avisar.t = setTimeout(function () { a.classList.remove('ver'); }, 3200);
  }
  // o texto com o começo "Meu Deus, eu te agradeço por" em dourado
  function frase(t) {
    var m = RE_PREFIXO.exec(t || '');
    if (!m) return esc(t);
    return '<span class="k">' + esc(m[0].trim()) + '</span> ' + esc(t.slice(m[0].length));
  }

  // ---------------- estado (no aparelho) ----------------
  function chaveDados() { return 'dga:dados:' + sessao.email; }
  function anoPadrao() { var d = new Date(); return d.getMonth() === 11 ? d.getFullYear() + 1 : d.getFullYear(); }
  function carregar() {
    estado = ler(chaveDados());
    if (!estado || !Array.isArray(estado.gratidoes)) {
      estado = { v: 1, anoAtual: anoPadrao(), gratidoes: [], releituras: [], ultimaCopia: null, copiaAdiada: null, mudouEm: null, ultimaPassagem: null };
    }
  }
  function salvar() { estado.mudouEm = new Date().toISOString(); gravar(chaveDados(), estado); }
  function achar(id) { for (var i = 0; i < estado.gratidoes.length; i++) if (estado.gratidoes[i].id === id) return estado.gratidoes[i]; return null; }
  function doAno(ano) { return estado.gratidoes.filter(function (g) { return g.ano === ano; }); }
  function abertas(ano) { return doAno(ano || estado.anoAtual).filter(function (g) { return !g.conquistada && !g.levadaPara; }); }
  function conquistadas(ano) {
    return estado.gratidoes.filter(function (g) { return g.conquistada && (!ano || g.ano === ano); })
      .sort(function (a, b) { return a.conquistada.data < b.conquistada.data ? -1 : 1; });
  }
  function ultimaReleitura() { return estado.releituras.length ? estado.releituras[estado.releituras.length - 1] : null; }
  function precisaCopia() {
    if (!estado.gratidoes.length) return false;
    if (estado.copiaAdiada && diasDesde(estado.copiaAdiada) < 7) return false;
    if (!estado.ultimaCopia) { // sem cópia: avisa a partir do 3º dia da primeira gratidão (no 1º dia fica só a linha das boas-vindas)
      var primeira = estado.gratidoes.reduce(function (m, g) { return !m || g.criada < m ? g.criada : m; }, null);
      return diasDesde(primeira) >= 3;
    }
    return estado.mudouEm > estado.ultimaCopia && diasDesde(estado.ultimaCopia) >= 14;
  }

  // ---------------- cadastro (lead) ----------------
  // O cadastro fica neste aparelho. Com enviarCadastro:true no config.js, também vai para a função "gratidao" (lead).
  // Se não houver internet, fica marcado como pendente e vai na próxima vez que o app abrir com conexão.
  function enviarCadastroPendente() {
    if (!CFG.enviarCadastro || !CFG.funcao) return;
    var c = ler(K_PENDENTE); if (!c) return;
    fetch(CFG.funcao, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(c) })
      .then(function (r) { if (r.ok || r.status === 400) LS.removeItem(K_PENDENTE); }, function () {});
  }

  // ---------------- moldura ----------------
  function moldura(comAbas, aba) {
    var logado = !!sessao;
    topo.hidden = !logado;
    abas.hidden = !comAbas;
    document.body.classList.toggle('sem-abas', !comAbas);
    document.body.classList.remove('modo-bolso');
    if (logado) document.getElementById('marca').innerHTML = 'Diário de <span class="k">' + esc(sessao.nome) + '</span>';
    Array.prototype.forEach.call(abas.querySelectorAll('a'), function (a) { a.classList.toggle('ativa', a.getAttribute('data-aba') === aba); });
  }
  function pintar(html, comAbas, aba) {
    moldura(comAbas, aba);
    app.innerHTML = html;
    window.scrollTo(0, 0);
  }

  // ---------------- prazo das inscrições (config.js cadastroAte) ----------------
  // Conferido pelo relógio do aparelho (não há servidor). Quem já tem cadastro neste aparelho segue usando para sempre.
  // No computador, ?agora=AAAA-MM-DDTHH:MM:SSZ em localhost simula a data, para testar.
  var simAgora = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && (/[?&]agora=([0-9TZ:.\-]+)/.exec(location.search) || [])[1];
  function agoraMs() { var s = simAgora && Date.parse(simAgora); return s || Date.now(); }
  function prazoMs() { var p = CFG.cadastroAte && Date.parse(CFG.cadastroAte); return p || null; }
  function inscricoesAbertas() { var p = prazoMs(); return !p || agoraMs() < p; }
  function diaDoPrazo() { // último minuto do prazo, no horário de Brasília (UTC-3, sem horário de verão)
    var d = new Date(prazoMs() - 60e3 - 3 * 3600e3);
    return { dia: pad(d.getUTCDate()) + '/' + pad(d.getUTCMonth() + 1), ano: d.getUTCFullYear(), hora: pad(d.getUTCHours()) + 'h' + pad(d.getUTCMinutes()) };
  }
  function linhaPrazo() {
    if (!prazoMs()) return '';
    var p = diaDoPrazo(), h = new Date(agoraMs() - 3 * 3600e3);
    var hoje = pad(h.getUTCDate()) + '/' + pad(h.getUTCMonth() + 1) === p.dia && h.getUTCFullYear() === p.ano;
    return '<p class="prazo">Inscrições abertas só até ' + (hoje ? 'hoje, ' : '') + p.dia + ', às ' + p.hora + '.</p>';
  }
  // quem usava a versão 1 tem a sessão e não tem o cadastro: o cadastro nasce da sessão, para não perder o acesso
  if (sessao && !ler(K_CADASTRO)) gravar(K_CADASTRO, { nome: sessao.nome, email: sessao.email, whatsapp: '', aceite_em: sessao.aceite_em || new Date().toISOString(), origem: 'versao-1' });

  function telaFechada(msg) {
    moldura(false);
    var p = diaDoPrazo();
    app.innerHTML = '<div class="entrada"><img class="selo-app" src="icone.svg" alt="" width="72" height="72">' +
      '<h1>Diário da Gratidão <span class="k">Antecipada</span></h1>' +
      (msg ? '<p class="alerta">' + esc(msg) + '</p>' : '') +
      '<p class="fechado">As inscrições do Diário da Gratidão Antecipada encerraram em ' + p.dia + '/' + p.ano + '. Ele foi um presente para quem participou do Desafio ' + p.ano + '.</p>' +
      '<div class="btns"><a class="btn whats" href="https://wa.me/' + esc(CFG.whatsappAjuda || '') + '" target="_blank" rel="noopener">Falar com o Sargento no WhatsApp</a></div>' +
      '<h2>Já tenho o diário</h2><p class="peq mu">Trocou de celular? Traga a sua cópia de segurança (o arquivo .json que você salvou) e o seu diário volta, com o seu nome e as suas gratidões.</p>' +
      '<div class="btns"><label class="btn sec arquivo">Trazer a minha cópia de segurança<input type="file" accept="application/json,.json" id="restaurar" hidden></label></div></div>';
  }
  // depois do prazo, quem já se cadastrou neste aparelho e saiu: volta com um toque, sem formulário
  function telaVoltar(c) {
    moldura(false);
    app.innerHTML = '<div class="entrada"><img class="selo-app" src="icone.svg" alt="" width="72" height="72">' +
      '<h1>Diário da Gratidão <span class="k">Antecipada</span></h1>' +
      '<p>Este celular guarda o diário de <b>' + esc(c.nome) + '</b> (' + esc(c.email) + ').</p>' +
      '<div class="btns"><button class="btn" data-a="voltar-diario">Abrir o meu diário</button></div></div>';
  }
  function lerCopia(texto) {
    var c; try { c = JSON.parse(texto); } catch (e) { return null; }
    if (!c || c.app !== 'diario-da-gratidao-antecipada' || !c.dados || !Array.isArray(c.dados.gratidoes)) return null;
    var cad = c.cadastro || { nome: c.nome, email: c.email, whatsapp: '', aceite_em: null };
    cad.email = String(cad.email || '').trim().toLowerCase(); cad.nome = String(cad.nome || '').trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(cad.email) || cad.nome.length < 2) return null; // cópia sem cadastro não abre
    c.cad = cad; return c;
  }
  function juntarCopia(c) { // junta as gratidões da cópia com as deste aparelho; nada daqui se perde
    var novas = 0, trocadas = 0;
    c.dados.gratidoes.forEach(function (x) {
      if (!x || !x.id || typeof x.texto !== 'string') return;
      delete x.trava;
      var g = achar(x.id);
      if (!g) { estado.gratidoes.push(x); novas++; }
      else if ((x.editada || '') > (g.editada || '')) { estado.gratidoes[estado.gratidoes.indexOf(g)] = x; trocadas++; }
    });
    var rel = {}; estado.releituras.concat(c.dados.releituras || []).forEach(function (d) { rel[d] = 1; });
    estado.releituras = Object.keys(rel).sort();
    if (c.dados.anoAtual > estado.anoAtual) estado.anoAtual = c.dados.anoAtual;
    if (c.dados.ultimaCopia && (!estado.ultimaCopia || c.dados.ultimaCopia > estado.ultimaCopia)) estado.ultimaCopia = c.dados.ultimaCopia;
    salvar();
    return { novas: novas, trocadas: trocadas };
  }
  function restaurar(input) {
    var f = input.files && input.files[0]; if (!f) return;
    var r = new FileReader();
    r.onload = function () {
      var c = lerCopia(r.result); input.value = '';
      if (!c) return telaFechada('Esse arquivo não é uma cópia de segurança do Diário da Gratidão com o seu cadastro.');
      if (!confirm('Abrir o diário de ' + c.cad.nome + ' (' + c.cad.email + ') neste celular?')) return;
      var cad = { nome: c.cad.nome, email: c.cad.email, whatsapp: String(c.cad.whatsapp || '').replace(/\D/g, ''), aceite_em: c.cad.aceite_em || c.exportado || new Date().toISOString(), origem: 'copia' };
      gravar(K_CADASTRO, cad);
      sessao = { email: cad.email, nome: cad.nome, aceite_em: cad.aceite_em, entrouEm: new Date().toISOString() };
      gravar(K_SESSAO, sessao);
      carregar();
      var n = juntarCopia(c);
      avisar('Seu diário voltou: ' + estado.gratidoes.length + (estado.gratidoes.length === 1 ? ' gratidão.' : ' gratidões.'));
      location.hash = '#/'; rota();
    };
    r.readAsText(f);
  }

  // ---------------- entrada (sem código: só a pessoa, no aparelho) ----------------
  function telaEntrada(msg) {
    var ult = ler(K_CADASTRO) || {};
    if (!inscricoesAbertas()) return ult.email && ult.nome ? telaVoltar(ult) : telaFechada();
    moldura(false);
    app.innerHTML = '<div class="entrada"><img class="selo-app" src="icone.svg" alt="" width="72" height="72">' +
      '<h1>Diário da Gratidão <span class="k">Antecipada</span></h1>' +
      (msg ? '<p class="alerta">' + esc(msg) + '</p>' : '') +
      '<p>Escreva hoje o que você vai conquistar em ' + anoPadrao() + ', como se já tivesse acontecido. Releia toda semana. Marque cada vitória.</p>' +
      linhaPrazo() +
      '<form id="f-entrada" novalidate>' +
      '<label class="rot" for="nome">Seu nome</label><input id="nome" name="nome" autocomplete="name" maxlength="80" required placeholder="Como quer ser chamado" value="' + esc(ult.nome || '') + '">' +
      '<label class="rot" for="email">Seu e-mail</label><input id="email" name="email" type="email" inputmode="email" autocomplete="email" required placeholder="voce@email.com" value="' + esc(ult.email || '') + '">' +
      '<label class="rot" for="whats">WhatsApp, com DDD</label><input id="whats" name="whats" type="tel" inputmode="tel" autocomplete="tel" required placeholder="(69) 99999-9999" value="' + esc(ult.whatsapp || '') + '">' +
      '<label class="aceite"><input type="checkbox" id="aceite"' + (ult.aceite_em ? ' checked' : '') + '> <span><b>Uso pessoal e intransferível.</b> Este diário é só meu. Não passo o acesso para ninguém.</span></label>' +
      '<button class="btn" type="submit">Abrir o meu diário</button></form>' +
      '<p class="peq mu">Suas gratidões ficam só neste celular. Nem o Sargento lê.</p>' +
      '<p class="peq mu centro">Precisa de ajuda? <a href="https://wa.me/' + esc(CFG.whatsappAjuda || '') + '" target="_blank" rel="noopener">Fale com o Sargento no WhatsApp</a></p></div>';
  }
  function entrar(f) {
    var nome = f.nome.value.replace(/\s+/g, ' ').trim(), email = f.email.value.trim().toLowerCase(), whats = f.whats.value.replace(/\D/g, '');
    var erro = nome.length < 2 ? 'Escreva o seu nome.' : !/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(email) ? 'Confira o e-mail.'
      : whats.length < 10 ? 'Confira o WhatsApp, com DDD.' : !f.querySelector('#aceite').checked ? 'Marque a linha "Uso pessoal e intransferível" para abrir o diário.' : '';
    if (erro) return avisar(erro);
    var ant = ler(K_CADASTRO), agora = new Date().toISOString();
    if (!inscricoesAbertas() && !(ant && ant.email === email)) return telaFechada();
    var aceite = ant && ant.email === email && ant.aceite_em ? ant.aceite_em : agora;
    var origem = ''; try { origem = sessionStorage.getItem('dga:origem') || ''; } catch (e) {}
    gravar(K_CADASTRO, { nome: nome, email: email, whatsapp: whats, aceite_em: aceite, origem: origem });
    gravar(K_PENDENTE, { acao: 'cadastro', nome: nome, email: email, whatsapp: whats, aceite: true, aceite_em: aceite, origem: origem });
    sessao = { email: email, nome: nome, aceite_em: aceite, entrouEm: agora };
    gravar(K_SESSAO, sessao);
    enviarCadastroPendente();
    carregar();
    location.hash = estado.gratidoes.length ? '#/' : '#/boas-vindas';
    rota();
  }
  function sair() {
    LS.removeItem(K_SESSAO);
    sessao = null; estado = null;
    location.hash = '#/';
    telaEntrada('Você saiu. Suas gratidões continuam guardadas neste celular e voltam quando você entrar com o mesmo e-mail.');
  }

  // ---------------- pôr o app na tela do celular ----------------
  function instalado() {
    return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
  }
  function aparelho() {
    var ua = navigator.userAgent || '';
    var ios = /iphone|ipad|ipod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
    if (ios) return /CriOS|FxiOS|EdgiOS|OPiOS|GSA\/|Instagram|FBAN|FBAV|WhatsApp/i.test(ua) ? 'iphone-fora' : 'iphone';
    return 'android';
  }
  function blocoInstalar(naConta) {
    if (instalado()) return naConta ? '<h2>Na tela do celular</h2><p class="peq">O diário já está na tela do seu celular. Depois de aberto uma vez, ele funciona sem internet.</p>' : '';
    var ap = aparelho(), ios = ap !== 'android';
    var passoAndroid = '<div class="so" data-so="android"' + (ios ? ' hidden' : '') + '>' +
      '<button class="btn" data-a="instalar" id="btn-instalar"' + (pedidoInstalar ? '' : ' hidden') + '>Instalar agora</button>' +
      '<p class="peq mu so-tit">No Android, pelo Chrome:</p><ol class="passos">' +
      '<li>Toque nos <b>três pontinhos</b>, no canto de cima.</li>' +
      '<li>Toque em <b>"Instalar app"</b> ou <b>"Adicionar à tela inicial"</b>.</li>' +
      '<li>Confirme. O ícone do Diário aparece na tela do celular.</li></ol>' +
      '<button class="link" data-a="ver-so" data-v="iphone">Ver o passo do iPhone</button></div>';
    var passoIphone = '<div class="so" data-so="iphone"' + (ios ? '' : ' hidden') + '>' +
      (ap === 'iphone-fora' ? '<p class="alerta">Abra este link no <b>Safari</b>. No iPhone, só o Safari põe o app na tela de início. Copie o endereço e cole no Safari.</p>' : '') +
      '<p class="peq mu so-tit">No iPhone, pelo Safari:</p><ol class="passos">' +
      '<li>Toque em <b>Compartilhar</b>, o quadrado com a seta para cima, embaixo da tela.</li>' +
      '<li>Role e toque em <b>"Adicionar à Tela de Início"</b>.</li>' +
      '<li>Toque em <b>Adicionar</b>. O ícone do Diário aparece na tela do celular.</li></ol>' +
      '<button class="link" data-a="ver-so" data-v="android">Ver o passo do Android</button></div>';
    return '<div class="cartao instalar" id="bloco-instalar"><h2>Coloque o Diário na tela do seu celular</h2>' +
      '<p class="peq">Assim ele abre com um toque, como um aplicativo, e funciona sem internet.</p>' +
      passoAndroid + passoIphone + '</div>';
  }

  // ---------------- telas ----------------
  function telaBoasVindas() {
    pintar('<div class="boas-vindas"><h1>Bem-vindo, <span class="k">' + esc(primeiroNome(sessao.nome)) + '</span>.</h1>' +
      '<p class="explica">Escreva aqui o que você vai conquistar em <b>' + estado.anoAtual + '</b>, como se já tivesse acontecido. Agradeça hoje pelo que ainda vai viver.</p>' +
      '<ol class="passos">' +
      '<li><b>Escreva hoje, como se já tivesse acontecido.</b> "Meu Deus, eu te agradeço por ter conquistado..."</li>' +
      '<li><b>Foque na frase, não no como.</b> O como é de Deus. Se você já sabe o caminho, pode escrever; se não sabe, só agradeça.</li>' +
      '<li><b>Releia toda semana</b> na Gratidão do bolso, devagar, sentindo como se já tivesse acontecido.</li>' +
      '<li><b>Marque cada vitória.</b> No fim do ano, o que ficou para trás vai com você para o ano seguinte.</li>' +
      '</ol>' +
      '<p class="cartao peq">Suas gratidões ficam só neste celular. Nem o Sargento lê. Faça uma cópia de segurança de vez em quando (em Conta).</p>' +
      '<div class="btns"><a class="btn" href="#/nova">Escrever minha primeira gratidão</a></div>' + blocoInstalar(false) + '</div>', false);
  }

  function telaDiario() {
    var ano = estado.anoAtual, lista = abertas(ano), feitas = conquistadas(ano);
    var h = '<h1>Minhas gratidões de <span class="k">' + ano + '</span></h1>' +
      '<p class="explica curta">O que você vai conquistar em ' + ano + ', escrito como se já tivesse acontecido.</p>';
    if (precisaCopia()) {
      h += '<div class="cartao aviso-copia"><p><b>Faça uma cópia de segurança.</b> Suas gratidões moram só neste celular. Se ele quebrar ou for trocado, a cópia traz tudo de volta.</p>' +
        '<div class="lado"><button class="btn peq-btn" data-a="exportar">Fazer cópia agora</button><button class="btn sec peq-btn" data-a="adiar-copia">Depois</button></div></div>';
    }
    if (lista.length) {
      var ult = ultimaReleitura(), n = ult ? diasDesde(ult) : null;
      h += '<a class="cartao bolso-chamada' + (n === null || n >= 7 ? ' vencida' : '') + '" href="#/bolso">' +
        '<span class="rot">Gratidão do bolso</span>' +
        '<b>' + (ult ? 'Última releitura ' + quando(ult) : 'Você ainda não releu') + '</b>' +
        '<span class="peq mu">' + (n === null || n >= 7 ? 'Hora de reler, com calma, uma por uma.' : 'Releia toda semana.') + '</span>' +
        '<span class="btn">Reler agora</span></a>';
    }
    if (!lista.length && !feitas.length) {
      h += '<div class="vazio"><p>Seu diário de ' + ano + ' está em branco.</p><p class="mu">Comece por uma. A mais importante.</p></div>';
    }
    if (lista.length) {
      h += '<ul class="lista">' + lista.map(function (g) {
        return '<li><a class="item" href="#/g/' + g.id + '"><span class="txt"><span class="corta">' + frase(g.texto) + '</span>' +
          (g.veioDe ? '<small>Veio de ' + g.veioDe + '</small>' : '') + '</span><span class="seta">›</span></a></li>';
      }).join('') + '</ul>';
    } else if (feitas.length) {
      h += '<div class="vazio"><p>Tudo de ' + ano + ' conquistado. Glória a Deus.</p><p class="mu">Escreva a próxima.</p></div>';
    }
    h += '<div class="btns"><a class="btn" href="#/nova">Escrever uma gratidão</a></div>';
    if (estado.gratidoes.length) h += blocoWhats();
    if (feitas.length) h += '<a class="link-vitorias" href="#/vitorias">✅ ' + feitas.length + (feitas.length === 1 ? ' conquistada' : ' conquistadas') + ' em ' + ano + ' · ver a parede das vitórias</a>';
    pintar(h, true, 'diario');
  }

  function telaEditor(g) {
    var nova = !g;
    var texto = g ? g.texto : PREFIXO;
    var h = '<a class="voltar" href="#/">‹ Voltar</a><h1>Minhas gratidões de ' + estado.anoAtual + '</h1>' +
      '<div class="explica"><p><b>O segredo da conquista é sentir como se já tivesse acontecido.</b></p>' +
      '<p>Feche os olhos e crie na sua imaginação: o que você vê, o que você conquistou, o que você ouviu das pessoas. Sinta a alegria de já ter vivido isso.</p>' +
      '<p>Lembre: o seu inconsciente não diferencia o que é real do que é imaginado. Quando você sente como real, ele passa a trabalhar para isso.</p>' +
      '<p class="versiculo">"Tudo o que pedirdes em oração, crede que o recebestes, e será assim convosco." <span>Marcos 11:24</span></p></div>';
    if (g && g.conquistada) {
      h += '<div class="cartao conquista"><span class="rot">✅ Conquistada em ' + dataBR(g.conquistada.data) + '</span>' +
        (g.conquistada.como ? '<p>' + esc(g.conquistada.como) + '</p>' : '') + '</div>';
    }
    h += '<form id="f-gratidao" novalidate>' +
      '<label class="rot" for="texto">Escreva como se já tivesse acontecido</label>' +
      '<div class="atalhos" role="group" aria-label="Começos prontos">' + ATALHOS.map(function (a) {
        return '<button type="button" class="chip" data-a="atalho" data-v="' + esc(a) + '">' + esc(a) + '</button>';
      }).join('') + '</div>' +
      '<textarea id="texto" rows="4" maxlength="600" required>' + esc(texto) + '</textarea>' +
      '<p class="dica">Com detalhe: o quê, quanto, quando. "...por ter quitado o carro em agosto de ' + estado.anoAtual + '."</p>' +
      '<button class="btn" type="submit">' + (nova ? 'Guardar no meu diário' : 'Guardar') + '</button>' +
      '<div class="exemplos"><p class="rot">Precisa de ideia? Toque num exemplo e troque pelo seu caso</p>' +
      EXEMPLOS.map(function (area, i) {
        return '<details' + (i === 0 && nova ? ' open' : '') + '><summary>' + esc(area[0]) + '</summary>' + area[1].map(function (e, j) {
          return '<button type="button" class="exemplo" data-a="exemplo" data-v="' + i + '.' + j + '"><span class="k">Meu Deus, eu te agradeço por</span> ' + esc(anoEm(e)) + '</button>';
        }).join('') + '</details>';
      }).join('') + '</div>' +
      '<details class="caminho"' + (g && g.missao ? ' open' : '') + '><summary>Se você já sabe o caminho, escreva aqui (opcional)</summary>' +
      '<textarea id="missao" rows="2" maxlength="400" aria-label="O caminho (opcional)" placeholder="Ex.: estudar duas horas por dia">' + esc(g ? g.missao : '') + '</textarea>' +
      '<p class="dica">Não sabe? Tudo bem. O como é de Deus. Só agradeça, que durante a jornada vai ficar claro.</p></details></form>';
    if (g) {
      h += '<div class="btns">' +
        (g.conquistada ? '<button class="btn sec" data-a="desmarcar">Desmarcar a conquista</button>'
          : g.levadaPara ? '' : '<a class="btn sec ouro-borda" href="#/g/' + g.id + '/conquistar">✅ Já conquistei</a>') +
        '<button class="btn sec" data-a="apagar">Tirar do diário</button></div>';
    }
    pintar(h, false);
    var t = document.getElementById('texto');
    if (nova) { t.focus(); t.setSelectionRange(t.value.length, t.value.length); }
    app.setAttribute('data-gid', g ? g.id : '');
  }

  function anoEm(t) { return t.replace('{ano}', estado.anoAtual); }
  function usarExemplo(v) {
    var p = String(v).split('.'), e = EXEMPLOS[+p[0]] && EXEMPLOS[+p[0]][1][+p[1]]; if (!e) return;
    var t = document.getElementById('texto');
    var resto = t.value.replace(RE_PREFIXO, '').trim();
    if (resto && !confirm('Trocar o que você escreveu por este exemplo?')) return;
    t.value = PREFIXO + anoEm(e);
    t.scrollIntoView({ block: 'center', behavior: 'smooth' });
    t.focus({ preventScroll: true }); t.setSelectionRange(t.value.length, t.value.length);
    avisar('Exemplo no campo. Agora troque pelo seu caso.');
  }
  function aplicarAtalho(a) {
    var t = document.getElementById('texto');
    var v = t.value, m = RE_PREFIXO.exec(v);
    var resto = m ? v.slice(m[0].length) : v.trim();
    ATALHOS.forEach(function (x) { if (resto.toLowerCase().indexOf(x) === 0) resto = resto.slice(x.length); });
    resto = resto.replace(/^\s+/, '');
    t.value = PREFIXO + a + ' ' + resto;
    var pos = (PREFIXO + a + ' ').length;
    t.focus(); t.setSelectionRange(pos, pos);
  }

  function guardarGratidao(f) {
    var texto = f.texto.value.replace(/\s+/g, ' ').trim();
    var resto = texto.replace(RE_PREFIXO, '').trim();
    if (resto.length < 3) { avisar('Complete a gratidão: pelo que você agradece?'); return f.texto.focus(); }
    var id = app.getAttribute('data-gid'), g = id && achar(id), agora = new Date().toISOString();
    if (!g) {
      g = { id: novoId(), ano: estado.anoAtual, texto: texto, missao: '', criada: agora, editada: agora, conquistada: null, levadaPara: null, veioDe: null };
      estado.gratidoes.push(g);
    }
    g.texto = texto; g.missao = f.missao.value.trim(); g.editada = agora; // a "trava" antiga, se houver, fica guardada e não aparece
    salvar();
    avisar('Guardada. Quando terminar, mande o PDF para você no WhatsApp.');
    location.hash = '#/';
  }

  function telaConquistar(g) {
    pintar('<a class="voltar" href="#/g/' + g.id + '">‹ Voltar</a><h1>✅ Conquistado</h1>' +
      '<blockquote class="citacao">' + frase(g.texto) + '</blockquote>' +
      '<form id="f-conquista" novalidate>' +
      '<label class="rot" for="data">Quando aconteceu</label><input id="data" type="date" value="' + hojeISO() + '" max="' + hojeISO() + '" required>' +
      '<label class="rot" for="como">Como aconteceu</label>' +
      '<textarea id="como" rows="4" maxlength="800" placeholder="Conte em poucas linhas. Daqui a um ano você vai querer lembrar."></textarea>' +
      '<button class="btn" type="submit">Pôr na parede das vitórias</button></form>', false);
    app.setAttribute('data-gid', g.id);
  }

  // ---- gratidão do bolso: uma por vez, em tela cheia ----
  function telaBolso() {
    var lista = abertas();
    if (!bolso) bolso = { ids: lista.map(function (g) { return g.id; }), i: 0 };
    moldura(false); document.body.classList.add('modo-bolso');
    window.scrollTo(0, 0);
    if (!bolso.ids.length) {
      app.innerHTML = '<div class="bolso"><div class="bolso-topo"><a href="#/" class="fechar" data-a="fechar-bolso">Fechar</a></div>' +
        '<div class="bolso-meio"><p class="frase-grande">Nada para reler agora.</p><p class="mu">' +
        (conquistadas(estado.anoAtual).length ? 'Tudo o que você escreveu já foi conquistado. Escreva a próxima.' : 'Escreva sua primeira gratidão e volte aqui.') +
        '</p></div><div class="bolso-acoes"><a class="btn" href="#/nova" data-a="fechar-bolso">Escrever uma gratidão</a></div></div>';
      return;
    }
    if (bolso.i >= bolso.ids.length) return telaBolsoFim();
    var g = achar(bolso.ids[bolso.i]);
    if (!g) { bolso.ids.splice(bolso.i, 1); return telaBolso(); }
    app.innerHTML = '<div class="bolso" id="bolso">' +
      '<div class="bolso-topo"><a href="#/" class="fechar" data-a="fechar-bolso">Fechar</a><span class="mu">' + (bolso.i + 1) + ' de ' + bolso.ids.length + '</span></div>' +
      '<div class="bolso-barra"><span style="width:' + Math.round((bolso.i + 1) / bolso.ids.length * 100) + '%"></span></div>' +
      '<div class="bolso-meio"><p class="frase-grande">' + frase(g.texto) + '</p>' +
      (g.missao ? '<p class="bolso-caminho">' + esc(g.missao) + '</p>' : '') +
      '</div><div class="bolso-acoes">' +
      '<button class="btn sec" data-a="bolso-volta"' + (bolso.i ? '' : ' disabled') + '>Voltar</button>' +
      '<button class="btn" data-a="bolso-segue">' + (bolso.i + 1 === bolso.ids.length ? 'Terminar' : 'Próxima') + '</button></div>' +
      '<a class="bolso-conquistei" href="#/g/' + g.id + '/conquistar" data-a="fechar-bolso">✅ Esta eu já conquistei</a></div>';
  }
  function telaBolsoFim() {
    var hoje = hojeISO();
    if (estado.releituras[estado.releituras.length - 1] !== hoje) { estado.releituras.push(hoje); salvar(); }
    var h = '<div class="bolso"><div class="bolso-topo"><a href="#/" class="fechar" data-a="fechar-bolso">Fechar</a></div>' +
      '<div class="bolso-meio fim"><p class="frase-grande"><span class="k">Obrigado, meu Deus,</span> por tudo isso. Já está feito.</p>' +
      '<p class="mu">Você releu ' + (bolso.ids.length === 1 ? 'a sua gratidão' : 'as ' + bolso.ids.length + ' gratidões') + '. Volte na semana que vem e leia de novo, devagar, sentindo como se já tivesse acontecido.</p>';
    h += '</div><div class="bolso-acoes"><a class="btn" href="#/" data-a="fechar-bolso">Amém</a></div></div>';
    app.innerHTML = h;
  }

  function telaVitorias() {
    var todas = conquistadas(), anos = {};
    todas.forEach(function (g) { (anos[g.ano] = anos[g.ano] || []).push(g); });
    var h = '<h1>Parede das <span class="k">vitórias</span></h1>';
    if (!todas.length) {
      h += '<div class="vazio"><p>Sua parede está esperando a primeira vitória.</p><p class="mu">Quando uma gratidão virar realidade, abra ela e toque em "Já conquistei".</p></div>';
    }
    Object.keys(anos).sort().reverse().forEach(function (a) {
      h += '<h2 class="ano-tit">' + a + ' · ' + anos[a].length + (anos[a].length === 1 ? ' conquistada' : ' conquistadas') + '</h2><div class="parede">' +
        anos[a].map(function (g) {
          return '<a class="vitoria" href="#/g/' + g.id + '"><span class="data">✅ ' + dataBR(g.conquistada.data) + '</span>' +
            '<span class="vtxt">' + frase(g.texto) + '</span>' +
            (g.conquistada.como ? '<span class="como">' + esc(g.conquistada.como) + '</span>' : '') + '</a>';
        }).join('') + '</div>';
    });
    pintar(h, true, 'vitorias');
  }

  function telaAno(anoPedido) {
    var anoAtual = estado.anoAtual;
    var anos = {}; estado.gratidoes.forEach(function (g) { anos[g.ano] = 1; }); anos[anoAtual] = 1;
    var lista = Object.keys(anos).map(Number).sort();
    var ano = anoPedido && anos[anoPedido] ? anoPedido : anoAtual;
    var todas = doAno(ano), feitas = conquistadas(ano), pend = abertas(ano), levadas = todas.filter(function (g) { return g.levadaPara; });
    var h = '<h1>Meu ano em <span class="k">gratidão</span></h1>';
    if (lista.length > 1) h += '<div class="anos">' + lista.map(function (a) { return '<a class="chip' + (a === ano ? ' ativa' : '') + '" href="#/ano/' + a + '">' + a + '</a>'; }).join('') + '</div>';
    h += '<div class="placar"><b>' + feitas.length + '</b><span>de ' + todas.length + (todas.length === 1 ? ' gratidão' : ' gratidões') + ' de ' + ano + ' conquistadas</span></div>';
    if (feitas.length) {
      h += '<h2>O que Deus fez em ' + ano + '</h2><ul class="linha-tempo">' + feitas.map(function (g) {
        return '<li><span class="data">' + dataBR(g.conquistada.data).slice(0, 5) + '</span><span>' + esc(g.texto.replace(RE_PREFIXO, '')) + '</span></li>';
      }).join('') + '</ul>';
    }
    if (levadas.length) {
      h += '<h2>Levadas para ' + (ano + 1) + '</h2><ul class="lista-simples">' + levadas.map(function (g) { return '<li>' + esc(g.texto.replace(RE_PREFIXO, '')) + '</li>'; }).join('') + '</ul>';
    }
    if (ano === anoAtual) {
      h += '<h2>Levar para ' + (ano + 1) + '</h2>';
      if (pend.length) {
        h += '<p class="mu">O que ficou para trás não morreu. Marque o que vai com você para o ano que vem.</p><form id="f-levar">' +
          pend.map(function (g) {
            return '<label class="opcao"><input type="checkbox" name="g" value="' + g.id + '" checked><span>' + esc(g.texto.replace(RE_PREFIXO, '')) + '</span></label>';
          }).join('') +
          '<button class="btn" type="submit">Levar as marcadas para ' + (ano + 1) + '</button></form>';
      } else {
        h += '<p class="mu">Nada ficou para trás em ' + ano + '.</p><div class="btns"><button class="btn sec" data-a="levar-nada">Começar ' + (ano + 1) + '</button></div>';
      }
      h += '<p class="peq mu">Depois de levar, o diário passa a mostrar ' + (ano + 1) + '. O que é de ' + ano + ' fica guardado aqui.</p>';
    }
    var up = estado.ultimaPassagem;
    if (up && up.para === anoAtual) {
      h += '<div class="btns"><button class="btn sec" data-a="desfazer-passagem">Desfazer a passagem para ' + up.para + ' (voltar a ' + up.de + ')</button></div>';
    }
    pintar(h, true, 'ano');
  }

  function levar(ids) {
    var de = estado.anoAtual, para = de + 1, agora = new Date().toISOString(), novos = [];
    ids.forEach(function (id) {
      var g = achar(id); if (!g || g.conquistada || g.levadaPara) return;
      g.levadaPara = para;
      var n = { id: novoId(), ano: para, texto: g.texto, missao: g.missao, criada: agora, editada: agora, conquistada: null, levadaPara: null, veioDe: de, origem: g.id };
      estado.gratidoes.push(n); novos.push(n.id);
    });
    estado.anoAtual = para;
    estado.ultimaPassagem = { de: de, para: para, ids: novos, quando: agora };
    salvar();
    avisar(novos.length ? novos.length + (novos.length === 1 ? ' gratidão foi' : ' gratidões foram') + ' com você para ' + para + '.' : 'Bem-vindo a ' + para + '.');
    location.hash = '#/';
  }
  function desfazerPassagem() {
    var up = estado.ultimaPassagem; if (!up) return;
    var tocadas = up.ids.map(achar).filter(function (g) { return g && (g.conquistada || g.editada !== up.quando); });
    if (tocadas.length && !confirm('Você já mexeu em ' + tocadas.length + ' gratidão(ões) de ' + up.para + '. Desfazer mesmo assim? As mudanças nelas se perdem.')) return;
    estado.gratidoes = estado.gratidoes.filter(function (g) { return up.ids.indexOf(g.id) < 0; });
    estado.gratidoes.forEach(function (g) { if (g.ano === up.de && g.levadaPara === up.para) g.levadaPara = null; });
    estado.anoAtual = up.de; estado.ultimaPassagem = null;
    salvar(); avisar('Voltou para ' + up.de + '.'); location.hash = '#/ano'; rota();
  }

  function telaConta() {
    var h = '<h1>Conta</h1><div class="cartao"><p class="nome-conta">' + esc(sessao.nome) + '</p><p class="mu">' + esc(sessao.email) + '</p>' +
      '<p class="peq"><b>Uso pessoal e intransferível.</b>' + (sessao.aceite_em ? ' Você aceitou em ' + dataBR(sessao.aceite_em) + '.' : '') +
      ' Este diário é só seu.</p></div>' +
      '<h2>Cópia de segurança</h2><p>Suas gratidões moram só neste celular. Nem o Sargento lê. Se trocar de celular ou apagar o app, só a cópia traz tudo de volta.</p>' +
      '<p class="peq mu">' + (estado.ultimaCopia ? 'Última cópia ' + quando(estado.ultimaCopia) + ' (' + dataBR(estado.ultimaCopia) + ').' : 'Você ainda não fez nenhuma cópia.') +
      ' Guarde o arquivo no Google Drive, no e-mail ou no WhatsApp para você mesmo.</p>' +
      '<div class="btns"><button class="btn" data-a="exportar">Fazer cópia agora</button>' +
      '<label class="btn sec arquivo">Trazer uma cópia para este celular<input type="file" accept="application/json,.json" id="importar" hidden></label></div>' +
      '<h2>Meu diário em PDF</h2><p class="mu">A lista de ' + estado.anoAtual + ' com o seu nome, para imprimir ou deixar no celular.</p>' +
      '<div class="btns"><button class="btn whats" data-a="whats-pdf">Enviar o PDF pelo WhatsApp</button><button class="btn sec" data-a="pdf">Baixar o PDF</button></div>' +
      blocoInstalar(true) +
      '<h2>Como funciona</h2><p class="peq">Escreva como se já tivesse acontecido. Releia toda semana na Gratidão do bolso, devagar, sentindo como se já tivesse acontecido. Quando acontecer, marque e conte como foi. No fim do ano, em Meu ano, leve para o ano seguinte o que ficou para trás.</p>' +
      '<div class="btns"><button class="btn sec" data-a="sair">Sair deste aparelho</button></div>' +
      '<p class="peq mu">Ao sair, suas gratidões continuam guardadas neste celular e voltam quando você entrar de novo com o mesmo e-mail.</p>' +
      (CFG.versaoTeste ? '<div class="btns"><button class="btn sec" data-a="zerar">Teste: apagar tudo deste aparelho</button></div>' : '');
    pintar(h, false);
  }

  // ---------------- cópia de segurança ----------------
  function nomeArquivo(ext) {
    var n = (sessao.nome || 'diario').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    return 'diario-da-gratidao-' + n + '-' + hojeISO() + '.' + ext;
  }
  function baixar(blob, nome) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = nome;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }
  function exportar() {
    var dados = JSON.parse(JSON.stringify(estado));
    dados.gratidoes.forEach(function (g) { delete g.trava; });
    delete dados.missaoSemana;
    var cad = ler(K_CADASTRO) || {};
    var copia = { app: 'diario-da-gratidao-antecipada', versao: 3, email: sessao.email, nome: sessao.nome, exportado: new Date().toISOString(),
      cadastro: { nome: sessao.nome, email: sessao.email, whatsapp: cad.email === sessao.email ? cad.whatsapp || '' : '', aceite_em: sessao.aceite_em || cad.aceite_em || null },
      dados: dados };
    baixar(new Blob([JSON.stringify(copia, null, 1)], { type: 'application/json' }), nomeArquivo('json'));
    estado.ultimaCopia = new Date().toISOString(); estado.copiaAdiada = null;
    gravar(chaveDados(), estado);
    avisar('Cópia feita. Guarde o arquivo num lugar seguro.');
    rota();
  }
  function importar(input) {
    var f = input.files && input.files[0]; if (!f) return;
    var r = new FileReader();
    r.onload = function () {
      var c = lerCopia(r.result); input.value = '';
      if (!c) return avisar('Esse arquivo não é uma cópia do Diário da Gratidão.');
      if (c.cad.email !== sessao.email) return alert('Esta cópia é de outra conta (' + c.cad.email + '). O diário é pessoal: entre com o e-mail dono da cópia.');
      if (!confirm('Trazer a cópia de ' + dataBR(c.exportado) + ' para este celular? Nada daqui se perde.')) return;
      var n = juntarCopia(c);
      avisar('Cópia trazida: ' + n.novas + ' nova(s) e ' + n.trocadas + ' atualizada(s).');
      location.hash = '#/'; rota();
    };
    r.readAsText(f);
  }

  // ---------------- PDF pelo WhatsApp ----------------
  // No celular: abre o compartilhamento do aparelho com o arquivo (a pessoa escolhe o WhatsApp e manda para si mesma).
  // Se o aparelho não aceitar arquivo no compartilhamento: baixa o PDF e mostra como mandar.
  function blocoWhats() {
    return '<div class="cartao bolso-pdf"><span class="rot">Leve no bolso</span>' +
      '<p>Mande o PDF para <b>você mesmo</b> no WhatsApp e tenha a sua gratidão do bolso sempre à mão.</p>' +
      '<button class="btn whats" data-a="whats-pdf">Enviar o PDF pelo WhatsApp</button></div>';
  }
  function meuWhats() {
    var c = ler(K_CADASTRO), n = c && c.email === sessao.email ? String(c.whatsapp || '') : '';
    return n.length === 10 || n.length === 11 ? '55' + n : n;
  }
  function enviarPdfWhats() {
    if (!estado.gratidoes.length) return avisar('Escreva uma gratidão antes de enviar o PDF.');
    var bytes = pdfDiario(), nome = nomeArquivo('pdf'), arq = null;
    try { arq = new File([bytes], nome, { type: 'application/pdf' }); } catch (e) {}
    if (arq && navigator.canShare && navigator.share && navigator.canShare({ files: [arq] })) {
      navigator.share({ files: [arq], title: 'Diário da Gratidão Antecipada', text: 'Minha gratidão do bolso de ' + estado.anoAtual + '.' })
        .then(function () { avisar('Pronto. Sua gratidão está no bolso.'); },
          function (e) { if (!e || e.name !== 'AbortError') baixarEAjudar(bytes, nome); });
      return;
    }
    baixarEAjudar(bytes, nome);
  }
  function baixarEAjudar(bytes, nome) {
    baixar(new Blob([bytes], { type: 'application/pdf' }), nome);
    var velho = document.getElementById('ajuda-whats'); if (velho) velho.remove();
    var w = meuWhats();
    var d = document.createElement('div');
    d.id = 'ajuda-whats'; d.className = 'folha'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Como mandar o PDF pelo WhatsApp');
    d.innerHTML = '<div class="folha-caixa"><h2>O PDF foi baixado</h2><p>Para mandar para você mesmo no WhatsApp:</p><ol class="passos">' +
      '<li>Abra a conversa com você mesmo' + (w ? ' (o botão abaixo abre)' : ': no WhatsApp, toque em nova conversa e escolha o seu nome, marcado "Você"') + '.</li>' +
      '<li>Toque no clipe ou no <b>+</b> e em <b>Documento</b>.</li>' +
      '<li>Escolha o arquivo <b>' + esc(nome) + '</b>, na pasta Downloads, e envie.</li></ol>' +
      '<div class="btns">' + (w ? '<a class="btn whats" href="https://wa.me/' + esc(w) + '?text=' + encodeURIComponent('Meu Diário da Gratidão Antecipada de ' + estado.anoAtual) + '" target="_blank" rel="noopener">Abrir a conversa comigo no WhatsApp</a>' : '') +
      '<button class="btn sec" data-a="fechar-ajuda">Entendi</button></div></div>';
    app.appendChild(d);
  }

  // ---------------- PDF (feito aqui no aparelho, sem internet e sem biblioteca) ----------------
  var LARG = [278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278, 556, 556, 556, 556, 556, 556, 556, 556, 556, 556,
    278, 278, 584, 584, 584, 556, 1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778, 667, 778, 722, 667, 611, 722,
    667, 944, 667, 667, 611, 278, 278, 278, 469, 556, 333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556, 556, 556,
    333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584];
  var ESPECIAIS = { '\u201c': 0x93, '\u201d': 0x94, '\u2018': 0x91, '\u2019': 0x92, '\u2026': 0x85, '\u2022': 0x95, '\u20ac': 0x80 };
  function paraWin(s) { // texto -> bytes WinAnsi (um caractere por byte)
    var out = '';
    String(s || '').normalize('NFC').replace(/[\u2013\u2014]/g, '-').split('').forEach(function (ch) {
      var c = ch.charCodeAt(0);
      if (c >= 32 && c < 127) out += ch;
      else if (c >= 160 && c <= 255) out += ch;
      else if (ESPECIAIS[ch]) out += String.fromCharCode(ESPECIAIS[ch]);
      else if (c === 10 || c === 9) out += ' ';
    });
    return out;
  }
  function largura(s, tam, negrito) {
    var w = 0;
    for (var i = 0; i < s.length; i++) {
      var b = s[i].normalize('NFD').charCodeAt(0);
      w += (b >= 32 && b <= 126 ? LARG[b - 32] : 556) * (negrito ? 1.07 : 1);
    }
    return w * tam / 1000;
  }
  function quebrar(s, tam, negrito, max) {
    var linhas = [], atual = '';
    s.split(' ').forEach(function (p) {
      var tenta = atual ? atual + ' ' + p : p;
      if (largura(tenta, tam, negrito) <= max || !atual) atual = tenta; else { linhas.push(atual); atual = p; }
    });
    if (atual) linhas.push(atual);
    return linhas;
  }
  function pdfDiario() {
    var W = 595, H = 842, M = 54, paginas = [], cs = '', y = 0;
    function novaPagina() { if (cs) paginas.push(cs); cs = ''; y = H - M; }
    function str(s) { return '(' + s.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)') + ')'; }
    function escrever(texto, o) {
      o = o || {};
      var tam = o.tam || 11, neg = !!o.neg, rec = o.rec || 0, lh = tam * 1.4;
      var linhas = quebrar(paraWin(texto), tam, neg, W - 2 * M - rec);
      linhas.forEach(function (l) {
        if (y - lh < M + 20) novaPagina();
        y -= lh;
        cs += 'BT ' + (o.cor || '0.1 0.1 0.1') + ' rg /' + (neg ? 'F2' : 'F1') + ' ' + tam + ' Tf ' + (M + rec).toFixed(1) + ' ' + y.toFixed(1) + ' Td ' + str(l) + ' Tj ET\n';
      });
      y -= o.depois || 0;
    }
    function filete() { if (y < M + 40) novaPagina(); y -= 8; cs += '0.78 0.64 0.29 RG 1.2 w ' + M + ' ' + y + ' m ' + (W - M) + ' ' + y + ' l S\n'; y -= 10; }
    var ano = estado.anoAtual, pend = abertas(ano), feitas = conquistadas(ano);
    var levadas = doAno(ano).filter(function (g) { return g.levadaPara; });
    var CINZA = '0.4 0.4 0.4', OURO = '0.6 0.46 0.12', VERDE = '0.25 0.45 0.15';
    novaPagina();
    escrever('Diário da Gratidão Antecipada', { tam: 22, neg: true });
    escrever('de ' + sessao.nome, { tam: 16, neg: true, cor: OURO, depois: 4 });
    escrever(ano + ' · baixado em ' + dataBR(hojeISO()) + ' · ' + pend.length + ' a conquistar · ' + feitas.length + ' conquistadas', { tam: 10, cor: CINZA });
    filete();
    if (pend.length) {
      escrever('Minhas gratidões de ' + ano, { tam: 14, neg: true, depois: 6 });
      pend.forEach(function (g, i) {
        escrever((i + 1) + '. ' + g.texto, { tam: 12, depois: 2 });
        if (g.missao) escrever('O caminho: ' + g.missao, { tam: 10, cor: CINZA, rec: 16 });
        y -= 10;
      });
    }
    if (feitas.length) {
      filete();
      escrever('Parede das vitórias', { tam: 14, neg: true, depois: 6 });
      feitas.forEach(function (g) {
        escrever('Conquistada em ' + dataBR(g.conquistada.data), { tam: 10, neg: true, cor: VERDE });
        escrever(g.texto, { tam: 12, depois: 2 });
        if (g.conquistada.como) escrever('Como aconteceu: ' + g.conquistada.como, { tam: 10, cor: CINZA, rec: 16 });
        y -= 10;
      });
    }
    if (levadas.length) {
      filete();
      escrever('Levadas para ' + (ano + 1), { tam: 14, neg: true, depois: 6 });
      levadas.forEach(function (g) { escrever('- ' + g.texto.replace(RE_PREFIXO, ''), { tam: 11, depois: 4 }); });
    }
    filete();
    escrever('Leia toda semana, devagar. Agradeça como se já tivesse acontecido.', { tam: 11, neg: true, cor: OURO });
    paginas.push(cs);

    // rodapé com o nome em todas as páginas
    var total = paginas.length;
    paginas = paginas.map(function (c, i) {
      return c + 'BT 0.5 0.5 0.5 rg /F1 8 Tf ' + M + ' 30 Td ' + str(paraWin('Diário da Gratidão Antecipada de ' + sessao.nome + ' · uso pessoal e intransferível · página ' + (i + 1) + ' de ' + total)) + ' Tj ET\n';
    });

    var objs = [];
    objs[1] = '<< /Type /Catalog /Pages 2 0 R >>';
    objs[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>';
    objs[4] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>';
    objs[5] = '<< /Title ' + str(paraWin('Diário da Gratidão Antecipada de ' + sessao.nome)) + ' /Producer (Sargento Bittencourt) >>';
    var kids = [];
    paginas.forEach(function (c) {
      var n = objs.length;
      objs[n] = '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + W + ' ' + H + '] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ' + (n + 1) + ' 0 R >>';
      objs[n + 1] = '<< /Length ' + c.length + ' >>\nstream\n' + c + 'endstream';
      kids.push(n + ' 0 R');
    });
    objs[2] = '<< /Type /Pages /Kids [' + kids.join(' ') + '] /Count ' + kids.length + ' >>';
    var out = '%PDF-1.4\n%\xe2\xe3\xcf\xd3\n', pos = [];
    for (var i = 1; i < objs.length; i++) { pos[i] = out.length; out += i + ' 0 obj\n' + objs[i] + '\nendobj\n'; }
    var xref = out.length;
    out += 'xref\n0 ' + objs.length + '\n0000000000 65535 f \n';
    for (i = 1; i < objs.length; i++) out += String(pos[i]).padStart(10, '0') + ' 00000 n \n';
    out += 'trailer\n<< /Size ' + objs.length + ' /Root 1 0 R /Info 5 0 R >>\nstartxref\n' + xref + '\n%%EOF\n';
    var bytes = new Uint8Array(out.length);
    for (i = 0; i < out.length; i++) bytes[i] = out.charCodeAt(i) & 255;
    return bytes;
  }

  // ---------------- rotas ----------------
  function rota() {
    if (!sessao) return telaEntrada();
    if (!estado) carregar();
    var h = location.hash.replace(/^#\/?/, '');
    var p = h.split('/');
    if (p[0] !== 'bolso') bolso = null;
    if (h === '' ) return telaDiario();
    if (p[0] === 'boas-vindas') return telaBoasVindas();
    if (p[0] === 'nova') return telaEditor(null);
    if (p[0] === 'g') {
      var g = achar(p[1]);
      if (!g) { location.hash = '#/'; return; }
      if (p[2] === 'conquistar') return g.conquistada ? telaEditor(g) : telaConquistar(g);
      return telaEditor(g);
    }
    if (p[0] === 'bolso') return telaBolso();
    if (p[0] === 'vitorias') return telaVitorias();
    if (p[0] === 'ano') return telaAno(p[1] ? Number(p[1]) : null);
    if (p[0] === 'conta') return telaConta();
    location.hash = '#/';
  }

  // ---------------- eventos ----------------
  app.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var f = ev.target;
    if (f.id === 'f-entrada') return entrar(f);
    if (f.id === 'f-gratidao') return guardarGratidao(f);
    if (f.id === 'f-conquista') {
      var g = achar(app.getAttribute('data-gid')); if (!g) return;
      var data = f.data.value || hojeISO();
      if (data > hojeISO()) return avisar('A data não pode ser no futuro.');
      g.conquistada = { data: data, como: f.como.value.trim(), marcada: new Date().toISOString() };
      g.editada = new Date().toISOString();
      salvar();
      avisar('Glória a Deus! Mais uma na parede das vitórias.');
      location.hash = '#/vitorias';
    }
    if (f.id === 'f-levar') {
      var ids = Array.prototype.map.call(f.querySelectorAll('input[name=g]:checked'), function (i) { return i.value; });
      var para = estado.anoAtual + 1;
      if (!confirm(ids.length ? 'Levar ' + ids.length + (ids.length === 1 ? ' gratidão' : ' gratidões') + ' para ' + para + ' e começar o diário de ' + para + '?' : 'Começar ' + para + ' sem levar nenhuma?')) return;
      levar(ids);
    }
  });

  app.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-a]'); if (!b) return;
    var a = b.getAttribute('data-a');
    if (a === 'atalho') return aplicarAtalho(b.getAttribute('data-v'));
    if (a === 'voltar-diario') {
      var c = ler(K_CADASTRO); if (!c) return telaEntrada();
      sessao = { email: c.email, nome: c.nome, aceite_em: c.aceite_em, entrouEm: new Date().toISOString() };
      gravar(K_SESSAO, sessao); carregar(); location.hash = '#/'; return rota();
    }
    if (a === 'exportar') return exportar();
    if (a === 'adiar-copia') { estado.copiaAdiada = new Date().toISOString(); gravar(chaveDados(), estado); return rota(); }
    if (a === 'pdf') {
      if (!estado.gratidoes.length) return avisar('Escreva uma gratidão antes de baixar o PDF.');
      baixar(new Blob([pdfDiario()], { type: 'application/pdf' }), nomeArquivo('pdf'));
      return avisar('PDF baixado.');
    }
    if (a === 'whats-pdf') return enviarPdfWhats();
    if (a === 'fechar-ajuda') { var aj = document.getElementById('ajuda-whats'); if (aj) aj.remove(); return; }
    if (a === 'exemplo') return usarExemplo(b.getAttribute('data-v'));
    if (a === 'instalar' && pedidoInstalar) {
      pedidoInstalar.prompt();
      pedidoInstalar.userChoice.then(function (r) { if (r && r.outcome === 'accepted') avisar('Pronto. O Diário está na tela do seu celular.'); }, function () {});
      pedidoInstalar = null; b.hidden = true; return;
    }
    if (a === 'ver-so') {
      Array.prototype.forEach.call(app.querySelectorAll('.so'), function (x) { x.hidden = x.getAttribute('data-so') !== b.getAttribute('data-v'); });
      return;
    }
    if (a === 'sair') { if (confirm('Sair deste aparelho? Suas gratidões continuam guardadas aqui.')) sair(); return; }
    if (a === 'zerar') {
      if (!confirm('Apagar todas as gratidões e o cadastro deste aparelho?')) return;
      LS.removeItem(chaveDados()); LS.removeItem(K_CADASTRO); LS.removeItem(K_PENDENTE); LS.removeItem('dga:teste:contas');
      LS.removeItem(K_SESSAO); sessao = null; estado = null; location.hash = '#/'; return telaEntrada('Teste zerado.');
    }
    if (a === 'apagar') {
      var g = achar(app.getAttribute('data-gid'));
      if (g && confirm('Tirar esta gratidão do diário? Ela some deste celular.')) {
        estado.gratidoes.splice(estado.gratidoes.indexOf(g), 1); salvar(); avisar('Gratidão tirada do diário.'); location.hash = '#/';
      }
      return;
    }
    if (a === 'desmarcar') {
      var d = achar(app.getAttribute('data-gid'));
      if (d && confirm('Desmarcar a conquista? Ela volta para a lista do ano.')) { d.conquistada = null; d.editada = new Date().toISOString(); salvar(); rota(); }
      return;
    }
    if (a === 'bolso-segue') { bolso.i++; return telaBolso(); }
    if (a === 'bolso-volta') { if (bolso.i) bolso.i--; return telaBolso(); }
    if (a === 'fechar-bolso') { bolso = null; return; }
    if (a === 'levar-nada') { if (confirm('Começar o diário de ' + (estado.anoAtual + 1) + '?')) levar([]); return; }
    if (a === 'desfazer-passagem') return desfazerPassagem();
  });
  app.addEventListener('change', function (ev) { if (ev.target.id === 'importar') importar(ev.target); if (ev.target.id === 'restaurar') restaurar(ev.target); });

  // no bolso: deslizar o dedo e as setas do teclado
  var toque = null;
  app.addEventListener('touchstart', function (e) { if (bolso && e.touches.length === 1) toque = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }, { passive: true });
  app.addEventListener('touchend', function (e) {
    if (!toque || !bolso || bolso.i >= bolso.ids.length) return;
    var dx = e.changedTouches[0].clientX - toque.x, dy = e.changedTouches[0].clientY - toque.y; toque = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) { if (dx < 0) bolso.i++; else if (bolso.i) bolso.i--; telaBolso(); }
  });
  document.addEventListener('keydown', function (e) {
    if (!bolso || bolso.i >= bolso.ids.length || /INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
    if (e.key === 'ArrowRight') { bolso.i++; telaBolso(); }
    if (e.key === 'ArrowLeft' && bolso.i) { bolso.i--; telaBolso(); }
  });

  window.addEventListener('hashchange', rota);
  window.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault(); pedidoInstalar = e;
    var bt = document.getElementById('btn-instalar'); if (bt) bt.hidden = false;
  });
  window.addEventListener('appinstalled', function () { var bl = document.getElementById('bloco-instalar'); if (bl) bl.remove(); pedidoInstalar = null; });
  window.addEventListener('storage', function (e) { if (e.key === K_SESSAO && !e.newValue && sessao) sair(); });

  if ('serviceWorker' in navigator && (location.protocol === 'https:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname))) {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  }

  rota();
  enviarCadastroPendente();
})();
