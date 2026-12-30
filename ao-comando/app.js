/* Kit Conversa Difícil · app de celular (versão 4: dois apps separados).
   O mesmo código vira dois apps, cada um no seu endereço e com o seu nome, ícone e progresso:
     Briefing do Líder em /kit/ (config.js kit:"lider") e Ao Comando em /ao-comando/ (config.js kit:"ao-comando").
   Cada app mostra só o seu produto. Não há troca de kit nem ?kit=.
   Conteúdo: o kit aprovado (gerado por gerar_conteudo.py). Nada de texto de roteiro, teste ou cartão é escrito aqui;
   aqui ficam só os textos curtos de tela (apresentação, agenda, evolução, extras).
   Modo de teste (config.js modoTeste:true): conteúdo de conteudo.js / conteudo-ao-comando.js, qualquer e-mail entra,
   progresso só no aparelho.
   No site (modoTeste:false): o app chama a função "kit" com o seu kit; o texto vem do banco e só abre para quem comprou
   aquele produto; o progresso fica no aparelho e no banco. */
/* Toda vez que o app é aberto, começa na tela inicial (pedido do dono, 2026-12-28). */
if(location.hash&&location.hash!=="#/"){try{history.replaceState(null,"",location.pathname+location.search+"#/")}catch(e){location.hash="#/"}}

(function(){
"use strict";
try{history.scrollRestoration="manual"}catch(e){}
var K = null, CFG = window.KIT_CONFIG || {modoTeste:true};
/* qual app é este: o config.js de cada pasta diz; sem ele, o endereço (/ao-comando/) decide */
var KIT = CFG.kit || (/\/ao-comando(\/|$)/.test(location.pathname)?"ao-comando":"lider");
/* simulador do banco: só no computador (localhost), com ?simular=1 */
if(/^(localhost|127\.0\.0\.1)$/.test(location.hostname)&&/[?&]simular=1/.test(location.search))CFG={modoTeste:false,simular:true,kit:KIT};
/* link antigo da versão 3 (/kit/?kit=ao-comando): o Ao Comando agora mora no endereço dele */
if(KIT==="lider"&&!CFG.modoTeste&&/[?&]kit=ao-comando/.test(location.search)){location.replace("../ao-comando/");return}
var $ = function(s){return document.querySelector(s)};
var app = $("#app");
var esc = function(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};

/* ---------- textos de tela de cada app (o texto dos roteiros vem do banco). O visual é o mesmo. ---------- */
var TEXTOS={
  "lider":{nome:"Briefing do Líder",marca:'<span class="k">Briefing</span> do Líder',plano:"Os 30 dias do respeito",
    busca:"Qual é o problema? Ex.: atraso, fofoca, celular",lugar:"em particular, sentado, sem plateia",
    lembreteMissao:"Briefing do Líder. Leia o cartão de bolso antes. Em particular, sentado, sem plateia.",
    lembreteRetorno:"Briefing do Líder. Volte ao assunto: diga o ponto forte que viu e combine a próxima melhoria.",
    retornoHoje:"Volte ao assunto: diga o ponto forte que viu e combine a próxima melhoria.",
    retornoPergunta:"Quando você volta ao assunto com a pessoa?",retornoVence:"Hoje: volte ao assunto com a pessoa",
    fbAbre:"Sargento, aqui vai o meu debriefing do Briefing do Líder.",fbResp:" O respeito da equipe: ",fbPergunta:"Como está o respeito da equipe hoje?",
    semWhats:{13:1},planoLinks:{3:"segunda"},
    intro:[
      ["Bem-vindo ao Briefing do Líder","Aqui estão os roteiros para as conversas difíceis com a sua equipe: o que dizer, em que ordem e o que fazer depois."],
      ["Comece pela tela Hoje","Ela mostra a sua próxima missão, em um botão só. Faça o que ela pede e volte no dia seguinte."],
      ["Marque e acompanhe","Na Agenda você marca as reuniões com a equipe. Na Evolução você vê o que já fez e o seu nível subir, do 1 ao 5."]
    ],
    comPadrao:"A equipe",
    modelos:{
      diaria:{nome:"Alinhamento diário",assunto:"Alinhamento diário da equipe",com:"A equipe",rep:"diaria",hora:"08:30",dur:10,
        sub:"10 minutos, de segunda a sexta, em pé",pauta:["O que fizemos ontem","O que fazemos hoje","O que está travando e quem ajuda"]},
      individual:{nome:"Conversa individual",assunto:"Conversa individual",com:"",rep:"semanal",hora:"10:00",dur:30,
        sub:"30 minutos, uma vez por semana, com cada pessoa",pauta:["Como você está?","O que andou bem nesta semana","O que travou e como eu posso ajudar","O que combinamos para a próxima semana"]},
      mensal:{nome:"Reunião mensal de resultado",assunto:"Reunião mensal de resultado",com:"A equipe",rep:"mensal",hora:"09:00",dur:60,
        sub:"1 hora, uma vez por mês",pauta:["O número do mês contra a meta","O que funcionou e vamos repetir","O que não funcionou e o que muda","A meta e o foco do próximo mês","Quem faz o quê, até quando"]}
    }},
  "ao-comando":{nome:"Ao Comando",marca:'<span class="k">Ao</span> Comando',plano:"Os 30 dias de confiança",
    busca:"Qual é a conversa? Ex.: prioridade, erro, limite",
    dica:"Fale do seu jeito e use só o que servir. Chegue sempre com a proposta.",
    tempos:[
      {nome:"Fato",fases:[["Abertura","1ª fase · a abertura"],["Fato","2ª fase · o que está acontecendo"]]},
      {nome:"Posição",fases:[["Posição","O que você pensa, numa frase"]]},
      {nome:"Proposta",fases:[["Proposta","1ª fase · a solução que você traz"],["Confirmação","2ª fase · a confirmação"]]},
      {nome:"Compromisso",sub:"a prestação de contas",fases:[["Compromisso","O que você entrega e quando volta"]]}
    ],lugar:"a dois, com hora marcada",horaNota:"nunca no fim do expediente de sexta",
    lembreteMissao:"Ao Comando. Leia o cartão de bolso antes. A dois, com hora marcada.",
    lembreteRetorno:"Ao Comando. Volte ao chefe com o que foi combinado, por escrito.",
    retornoHoje:"Na data combinada, volte ao chefe com o que você prometeu.",
    retornoPergunta:"Quando você volta ao chefe com o retorno?",retornoVence:"Hoje: volte ao chefe com o retorno",
    fbAbre:"Sargento, aqui vai o meu debriefing do Ao Comando.",fbResp:" Com o meu chefe: ",fbPergunta:"Como está a relação com o seu chefe hoje?",
    semWhats:{20:1},planoLinks:{2:10,3:2,4:1},
    intro:[
      ["Bem-vindo ao Ao Comando","Aqui estão os roteiros para as conversas difíceis com o seu chefe: o que dizer, em que ordem e como chegar sempre com a proposta."],
      ["Comece pela tela Hoje","Ela mostra a sua próxima missão, em um botão só. Faça o que ela pede e volte no dia seguinte."],
      ["Marque e acompanhe","Na Agenda você marca as conversas com o chefe. Na Evolução você vê o que já fez e o seu nível subir, do 1 ao 5."]
    ],
    comPadrao:"Meu chefe",
    modelos:{
      contas:{nome:"Prestação de contas semanal",assunto:"Prestação de contas ao chefe",com:"Meu chefe",rep:"semanal",hora:"10:00",dur:15,roteiro:10,diaSemana:5,
        sub:"15 minutos, toda semana, antes de ele perguntar",pauta:["O que fiz","O que está em risco","O próximo passo"]},
      limites:{nome:"Revisão mensal dos limites",assunto:"Revisão dos limites combinados",com:"Meu chefe",rep:"mensal",hora:"10:00",dur:30,roteiro:1,
        sub:"30 minutos, uma vez por mês",pauta:["O que decidi sozinho neste mês","O que levei ao chefe e por quê","O que proponho passar para mim"]}
    }}
};
function TX(){return TEXTOS[KIT]}
function nRot(){return Object.keys(ROT).length}

/* ---------- dados prontos ---------- */
var ROT = {}, GRUPO_DE = {};
function usarConteudo(kit){
  K=kit;ROT={};GRUPO_DE={};INDICE=null;
  K.grupos.forEach(function(g,gi){g.roteiros.forEach(function(r){ROT[r.n]=r;GRUPO_DE[r.n]=gi})});
}
function passosDe(n){return ROT[n].campos.filter(function(c){return c.tipo==="passo"&&!c.pula})}
var NOMES_CORES={Vermelho:"vermelho",Amarelo:"amarelo",Verde:"verde"};

/* nome no topo, no título da aba e no ícone da tela do celular (cada app tem o seu manifest e o seu ícone) */
function marcaDoKit(){
  var t=TX(), m=$(".marca");if(m)m.innerHTML=t.marca;
  document.title=t.nome+" · Sargento Bittencourt";
  var ap=document.querySelector('meta[name="apple-mobile-web-app-title"]');if(ap)ap.setAttribute("content",t.nome);
}

/* ---------- guardar ---------- */
/* se o navegador não deixar guardar (aba anônima, página dentro de outra), o app segue funcionando e guarda só enquanto estiver aberto */
var MEM={},LS={
  getItem:function(k){try{return localStorage.getItem(k)}catch(e){return k in MEM?MEM[k]:null}},
  setItem:function(k,v){MEM[k]=String(v);try{localStorage.setItem(k,v)}catch(e){}},
  removeItem:function(k){delete MEM[k];try{localStorage.removeItem(k)}catch(e){}}
};
/* Os dois apps moram no mesmo site, então cada um guarda com o seu prefixo.
   O Briefing do Líder continua com o prefixo de sempre (kcd:), para ninguém perder o progresso. */
var PRE=KIT==="lider"?"kcd:":"kac:";
var SESSAO=PRE+"email", TOKEN=PRE+"token", GUARDADO=PRE+"kit";
function email(){return LS.getItem(SESSAO)}
function chave(){return PRE+"dados:"+(email()||"").toLowerCase()}
/* E = todo o progresso deste app (um registro por e-mail).
   No Briefing do Líder é o mesmo registro de sempre (o que a versão 3 guardou em E.kits fica lá, sem uso). */
var E;
function completar(){
  E.cartas=E.cartas||{};E.diasTreino=E.diasTreino||[];E.semanas=E.semanas||{};E.teste=E.teste||null;
  E.agenda=E.agenda||{reunioes:[],feitas:{}};E.agenda.reunioes=E.agenda.reunioes||[];E.agenda.feitas=E.agenda.feitas||{};
  E.debriefs=E.debriefs||[];
  /* o histórico dos testes (para o antes e depois) começa com o teste que já estava feito */
  if(!E.testes){E.testes=[];if(E.teste&&E.teste.resultados&&K)E.testes.push(resumoTeste(E.teste))}
  if(KIT==="lider")E.equipe=E.equipe||[];
  else{E.limites=E.limites||{sozinho:"",levo:"",alinhamentos:[]};E.limites.alinhamentos=E.limites.alinhamentos||[];E.relatorios=E.relatorios||{}}
}
function carregar(){
  try{E=JSON.parse(LS.getItem(chave()))}catch(e){E=null}
  /* Ao Comando: na primeira vez, traz o que a versão 3 guardou neste aparelho, dentro do registro do líder */
  if(!E&&KIT!=="lider"){try{var v3=JSON.parse(LS.getItem("kcd:dados:"+(email()||"").toLowerCase()));if(v3&&v3.kits&&v3.kits[KIT])E=v3.kits[KIT]}catch(e){}}
  E=E||{};completar();
}
var LIMITE=180000; /* o banco aceita até 200 mil bytes de progresso por kit; o app fica abaixo disso */
function compactar(){
  if(JSON.stringify(E).length<LIMITE)return;
  var f=E.agenda.feitas, ks=Object.keys(f).sort(function(a,b){return (f[a].em||"")<(f[b].em||"")?-1:1});
  ks.slice(0,Math.max(0,ks.length-400)).forEach(function(k){delete f[k]});
  if(E.debriefs.length>300)E.debriefs=E.debriefs.slice(0,300);
  if(E.testes.length>12)E.testes=[E.testes[0]].concat(E.testes.slice(-11));
  if(E.relatorios){var rs=Object.keys(E.relatorios).sort();rs.slice(0,Math.max(0,rs.length-26)).forEach(function(k){delete E.relatorios[k]})}
  if(E.sugestoesEnviadas&&E.sugestoesEnviadas.length>50)E.sugestoesEnviadas=E.sugestoesEnviadas.slice(-50);
  if(JSON.stringify(E).length>=LIMITE)aviso("Seu histórico está muito grande: as anotações mais antigas não vão para o banco");
}
function salvar(){E.atualizado=Date.now();compactar();LS.setItem(chave(),JSON.stringify(E));enviarProgresso()}

/* ---------- banco (só no site) ----------
   O app fala só com a função "kit" do Supabase (CFG.funcao), sempre dizendo qual é o seu kit.
   Ela confere se o e-mail comprou ESTE produto, devolve o texto dele e um passe (token) que vale 7 dias e se renova
   a cada uso. Nenhuma chave no app. */
function carregarScript(src){return new Promise(function(ok,erro){var s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=function(){erro(new Error("Não carregou "+src))};document.head.appendChild(s)})}
function chamar(acao,corpo,manter){
  corpo=corpo||{};corpo.acao=acao;corpo.kit=KIT;
  return fetch(CFG.funcao,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(corpo),keepalive:!!manter})
    .then(function(r){return r.json().catch(function(){return {}}).then(function(j){j.status=r.status;return j})});
}
var envioT=null;
function enviarProgresso(){
  if(CFG.modoTeste||!LS.getItem(TOKEN))return;
  clearTimeout(envioT);envioT=setTimeout(enviarJa,1200);
}
function enviarJa(){
  if(!envioT)return;clearTimeout(envioT);envioT=null;
  var t=LS.getItem(TOKEN);if(!t||!E)return;
  chamar("salvar",{token:t,dados:E},true).then(function(j){if(!j.ok)console.warn("progresso não foi ao banco:",j.status)},function(){});
}
document.addEventListener("visibilitychange",function(){if(document.visibilityState==="hidden")enviarJa()});
/* resposta de "entrar" ou "abrir": guarda o texto e junta o progresso do banco com o do aparelho */
function receberKit(j){
  var c=(j.kits&&j.kits[KIT])||j.conteudo;
  usarConteudo(c);LS.setItem(SESSAO,j.email);if(j.token)LS.setItem(TOKEN,j.token);
  LS.setItem(GUARDADO,JSON.stringify(c));
  carregar();
  var doBanco=j.progresso;
  if(doBanco&&(doBanco.atualizado||0)>(E.atualizado||0)){E=doBanco;completar();LS.setItem(chave(),JSON.stringify(E))}
  else if(E.atualizado)enviarProgresso();
}
/* o que ficou guardado no aparelho (só o texto deste app) */
function guardadoNoAparelho(){
  var g=null;try{g=JSON.parse(LS.getItem(GUARDADO))}catch(e){}
  if(g&&g.kits)g=g.kits[KIT]; /* formato da versão 3 */
  return g&&g.grupos?g:null;
}

/* ---------- datas ---------- */
function isoDe(d){return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2)}
function hoje(){return isoDe(new Date())}
function dataDe(iso){return new Date(iso+"T12:00:00")}
function somaDias(iso,n){var d=dataDe(iso);d.setDate(d.getDate()+n);return isoDe(d)}
function diasEntre(a,b){return Math.round((dataDe(b)-dataDe(a))/864e5)}
var DIAS=["domingo","segunda","terça","quarta","quinta","sexta","sábado"], DIAS_C=["dom","seg","ter","qua","qui","sex","sáb"];
var MESES=["janeiro","fevereiro","março","abril","maio","junho","julho","agosto","setembro","outubro","novembro","dezembro"];
function dataBR(iso){return iso?iso.split("-").reverse().slice(0,2).join("/"):""}
function dataCompleta(iso){return iso?iso.split("-").reverse().join("/"):""}
function diaLongo(iso){var d=dataDe(iso);return DIAS[d.getDay()]+", "+d.getDate()+" de "+MESES[d.getMonth()]}
function maiuscula(t){return t.charAt(0).toUpperCase()+t.slice(1)}
function segundaDe(iso){var d=dataDe(iso),w=(d.getDay()+6)%7;return somaDias(iso,-w)}
function horaAgora(){var d=new Date();return ("0"+d.getHours()).slice(-2)+":"+("0"+d.getMinutes()).slice(-2)}
function aviso(t){var a=$("#aviso");a.textContent=t;a.classList.add("on");clearTimeout(aviso.t);aviso.t=setTimeout(function(){a.classList.remove("on")},2200)}
function novoId(p){return p+Date.now().toString(36)+Math.random().toString(36).slice(2,6)}
function plural(n,s,p){return n+" "+(n===1?s:(p||s+"s"))}

/* ---------- moldura ---------- */
function tela(html,opc){
  opc=opc||{};
  document.body.classList.toggle("sem-abas",!!opc.semAbas);
  var b=document.querySelector(".barra");if(b)b.remove();
  app.innerHTML=html;
  if(typeof ligarLembretes==="function")ligarLembretes();
  if(opc.barra){var d=document.createElement("div");d.className="barra";d.innerHTML=opc.barra;document.body.appendChild(d)}
  document.querySelectorAll("#abas a").forEach(function(a){a.classList.toggle("ativa",a.dataset.aba===opc.aba)});
  if(!opc.manterRolagem)window.scrollTo(0,0);
}
function item(href,num,txt,dir,sub){
  return '<li><a class="item" href="'+href+'">'+(num!==""?'<span class="num">'+num+'</span>':"")+
    '<span class="txt">'+txt+(sub?'<small>'+sub+'</small>':"")+'</span>'+(dir||'<span class="seta">›</span>')+'</a></li>';
}
function escolha(sel,cb){app.querySelectorAll(sel+" button").forEach(function(b){b.onclick=function(){
  app.querySelectorAll(sel+" button").forEach(function(x){x.setAttribute("aria-pressed",x===b)});cb(b.dataset.v,b)}})}

/* ---------- entrar ---------- */
function telaEntrar(msg){
  $(".conta").hidden=true;marcaDoKit();
  tela('<div class="entrar"><div class="rot">'+esc(TX().nome)+'</div><h1>Entre com o e-mail da compra</h1>'+
    '<p class="mu">Use o mesmo e-mail que você usou na Hotmart para comprar o '+esc(TX().nome)+'.</p>'+
    (CFG.modoTeste?'<p class="peq mu">Versão de teste: qualquer e-mail entra, e o progresso fica só neste aparelho.</p>':"")+
    '<form id="fe"><input type="email" id="em" autocomplete="email" inputmode="email" placeholder="seu@email.com" required>'+
    '<div class="erro" id="er">'+(msg||"")+'</div><button class="btn">Entrar</button></form></div>',{semAbas:true});
  $("#fe").onsubmit=function(e){
    e.preventDefault();var v=$("#em").value.trim().toLowerCase();
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)){$("#er").textContent="Confira o e-mail.";return}
    if(!CFG.modoTeste)return entrarPeloBanco(v);
    LS.setItem(SESSAO,v);usarConteudo(kitDeTeste());carregar();location.hash="#/";rota();
  };
}
function entrarPeloBanco(v){
  var b=$("#fe .btn");b.disabled=true;b.textContent="Conferindo...";
  chamar("entrar",{email:v}).then(function(j){
    b.disabled=false;b.textContent="Entrar";
    if(j.ok){receberKit(j);location.hash="#/";rota();return}
    $("#er").innerHTML=mensagemErro(j);
  },function(){b.disabled=false;b.textContent="Entrar";$("#er").innerHTML="Não consegui conferir agora. Confira a internet e tente de novo."});
}
function mensagemErro(j){
  if(j.status===429)return "Muitas tentativas. Espere 1 hora e tente de novo. "+linkAjuda();
  if(j.status===403)return "O acesso deste e-mail ao "+esc(TX().nome)+" foi encerrado (compra reembolsada ou cancelada). "+linkAjuda();
  if(j.status===404)return "E-mail sem compra deste produto. Confira se é o mesmo e-mail que você usou na Hotmart para comprar o "+esc(TX().nome)+". "+linkAjuda();
  return "Não consegui conferir agora. Tente de novo em instantes. "+linkAjuda();
}
function linkAjuda(){return '<a href="https://wa.me/5569981279266?text='+encodeURIComponent("Sargento, comprei o "+TX().nome+" e não consigo entrar.")+'" target="_blank" rel="noopener" style="color:var(--gold2)">Falar no WhatsApp</a>'}
function sair(){
  enviarJa();
  var t=LS.getItem(TOKEN);if(t&&!CFG.modoTeste)chamar("sair",{token:t},true).catch(function(){});
  LS.removeItem(SESSAO);LS.removeItem(TOKEN);LS.removeItem(GUARDADO);E=null;K=null;
  location.hash="#/";rota();
}

/* ---------- apresentação: 3 telas curtas na primeira vez ---------- */
function irPara(h){if(location.hash===h)rota();else location.hash=h}
function fimIntro(){E.introVista=1;salvar();irPara("#/")}
function telaIntro(i){
  var I=TX().intro, p=I[i];if(!p)return fimIntro();
  tela('<div class="intro"><div class="pontos">'+I.map(function(x,k){return '<i class="'+(k===i?"on":"")+'"></i>'}).join("")+'</div>'+
    '<div class="rot">'+(i+1)+' de '+I.length+'</div><h1>'+esc(p[0])+'</h1><p class="mu">'+esc(p[1])+'</p></div>',
    {semAbas:true,barra:'<button class="btn sec" id="ipula" style="flex:0 0 34%">Pular</button><button class="btn" id="isegue">'+(i+1<I.length?"Continuar":"Começar")+'</button>'});
  $("#ipula").onclick=fimIntro;
  $("#isegue").onclick=function(){if(i+1<I.length)location.hash="#/intro/"+(i+1);else fimIntro()};
}

/* ---------- Hoje: a próxima missão, em um botão só ---------- */
function missaoPendente(){
  var t=E.teste;if(!t||!t.missao||!ROT[t.missao.n])return null;
  var feita=E.debriefs.some(function(d){return d.n===t.missao.n&&d.data>=t.feitoEm});
  return feita?null:t.missao;
}
function treinoDeHoje(){return filaHoje().length>0}
function reunioesDeHoje(){return ocorrencias(hoje(),hoje()).filter(function(o){return !avaliacao(o.r,o.iso)})}
function testeVence(){var u=E.testes[E.testes.length-1];return u?Math.max(0,30-diasEntre(u.em,hoje())):0}
/* a fila do dia, na ordem combinada com o dono:
   fazer o teste, a conversa marcada (no dia), treinar o cartão, o retorno que vence hoje, a reunião de hoje */
function filaDoDia(){
  var l=[], m=missaoPendente();
  if(!E.teste||!E.teste.missao)l.push({rot:"A sua próxima missão",tit:"Fazer o Teste de 2 minutos",sub:"Só com toques. Ele mostra a conversa que pesa mais e já marca a sua primeira missão.",href:"#/teste",btn:"Fazer o teste"});
  if(m){var mi=isoDoDia(m.dia), r=ROT[m.n];
    var ent={rot:"A conversa marcada",tit:r.n+" · "+r.titulo,sub:(m.dia?esc(m.dia):"")+(m.hora?" · "+esc(m.hora):"")+" · "+TX().lugar,href:"#/agora/"+r.n,btn:"Abrir o cartão da conversa",
      extra:'<a class="btn sec" href="#/debriefing/'+r.n+'">Já tive essa conversa</a>'};
    if(!mi||mi<=hoje())l.push(ent);else{ent.depois=1;ent.tit="Conversa marcada para "+DIAS[dataDe(mi).getDay()]+": "+r.titulo;l.push(ent)}}
  var fila=filaHoje();
  if(fila.length)l.push({rot:"Treino de hoje · 2 minutos",tit:"Treinar "+(fila.length>1?"os cartões":"o cartão")+" de hoje",sub:plural(fila.length,"carta")+" para lembrar o que dizer na hora H.",href:"#/treinar",btn:"Começar o treino"});
  retornosPendentes().forEach(function(d){l.push({rot:"Debriefing · retorno de hoje",tit:d.n+" · "+ROT[d.n].titulo+(nomePessoa(d.pessoa)?" · "+nomePessoa(d.pessoa):""),sub:TX().retornoHoje,href:"#/debriefings",btn:"Ver o meu debriefing"})});
  reunioesDeHoje().forEach(function(o){var passou=(o.r.hora||"23:59")<=horaAgora();
    l.push({rot:"Reunião de hoje"+(o.r.hora?" · "+o.r.hora:""),tit:o.r.assunto,sub:comQuem(o.r),href:"#/reuniao/"+o.r.id+"/"+o.iso,btn:passou?"Como foi?":"Ver a reunião e a pauta"})});
  return l;
}
function telaHoje(){
  var l=filaDoDia(), agora=l.filter(function(x){return !x.depois}), principal=agora[0], resto=l.filter(function(x){return x!==principal});
  var h='<div class="rot">Hoje · '+esc(diaLongo(hoje()))+'</div>';
  if(principal){
    h+='<div class="cartao destaque"><div class="rot">'+principal.rot+'</div><h2>'+esc(principal.tit)+'</h2><p class="mu">'+principal.sub+'</p>'+
      '<a class="btn" href="'+principal.href+'">'+principal.btn+'</a>'+(principal.extra?'<div class="btns" style="margin-bottom:0">'+principal.extra+'</div>':"")+'</div>';
  }else{
    h+='<div class="cartao destaque"><div class="rot">Missão do dia</div><h2>Missão do dia cumprida</h2><p class="mu">Nada pendente para hoje. Volte amanhã, ou marque a próxima reunião na Agenda.</p>'+
      '<a class="btn sec" href="#/agenda">Abrir a agenda</a></div>';
  }
  var extras=resto.map(function(x){return item(x.href,"",esc(x.tit),"",x.rot)});
  if(E.teste&&E.teste.missao&&E.testes.length&&!testeVence())extras.push(item("#/refazer","","Refazer o teste","","Já faz 30 dias: veja o que mudou"));
  if(KIT==="ao-comando"){
    var dw=new Date().getDay(), rel=E.relatorios[segundaDe(hoje())];
    if((dw===4||dw===5)&&!(rel&&rel.enviado))extras.push(item("#/relatorio","","Relatório da semana","","Preste contas antes de ele perguntar"));
  }
  if(extras.length)h+='<div class="rot" style="margin-top:4px">Também para hoje</div><ul class="lista">'+extras.join("")+'</ul>';
  var p=nivel();
  h+='<a class="cartao patente" href="#/evolucao" style="display:flex;text-decoration:none">'+insignia(p.i)+'<div><div class="rot" style="margin:0">Seu nível</div><b>'+p.nome+'</b>'+
    '<div class="progresso" style="margin:6px 0 4px"><b style="width:'+p.pct+'%"></b></div>'+
    (p.prox?'<div class="peq mu">'+plural(p.falta,"missão","missões")+' para o '+p.prox+'</div>':'<div class="peq mu">O nível mais alto</div>')+'</div><span class="seta">›</span></a>';
  var lis=[item("#/agora","","Vou ter uma conversa agora","","O cartão para ler em 1 minuto"),
    item("#/debriefings","","Meus debriefings","",resumoDebriefs())];
  if(KIT==="lider")lis.push(item("#/equipe","","Minha equipe","",E.equipe.filter(ativa).length?plural(E.equipe.filter(ativa).length,"pessoa"):"A ficha de cada pessoa, com as conversas e os retornos"));
  else{lis.push(item("#/limites","","Meus limites combinados","",ultimoAlinhamentoTxt()));
    lis.push(item("#/relatorio","","Relatório da semana","","A prestação de contas em 3 linhas, pronta para o WhatsApp"))}
  lis.push(item("#/briefing","","Briefing da missão","",E.briefingLido?"Como o kit funciona e o método":"Leia antes da primeira conversa"));
  h+='<ul class="lista">'+lis.join("")+'</ul>';
  if(!instalado()&&!E.semInstalar)h+='<div class="cartao"><div class="rot">Deixe o kit à mão</div><h2>Ponha na tela do celular</h2>'+
    '<p class="mu">Vira um ícone, como um aplicativo, e abre mesmo sem internet depois da primeira vez.</p>'+comoInstalar()+
    '<button class="btn sec" id="seminst" style="margin-top:8px">Agora não</button></div>';
  tela(h,{aba:"hoje"});
  ligarInstalar();
  var si=$("#seminst");if(si)si.onclick=function(){E.semInstalar=1;salvar();telaHoje()};
}

/* ---------- briefing ---------- */
function telaBriefing(){
  var idx=K.briefing.map(function(b,i){return '<li><a class="item" href="#/briefing/'+i+'"><span class="txt">'+esc(b.titulo)+'</span><span class="seta">›</span></a></li>'}).join("");
  tela('<a class="voltar" href="#/">‹ Hoje</a><h1>Briefing da missão</h1><ul class="lista">'+idx+'</ul>',{aba:"hoje"});
}
function telaBriefingParte(i){
  var b=K.briefing[i];if(!b)return telaBriefing();
  if(i===K.briefing.length-1&&!E.briefingLido){E.briefingLido=1;salvar()}
  var prox=K.briefing[i+1];
  tela('<a class="voltar" href="#/briefing">‹ Briefing da missão</a><h1>'+esc(b.titulo)+'</h1>'+(i===0?audioHtml("briefing","Boas-vindas do Sargento"):"")+'<div class="texto">'+b.html+'</div>'+
    '<div class="btns">'+(prox?'<a class="btn" href="#/briefing/'+(i+1)+'">'+esc(prox.titulo)+' ›</a>':(E.teste&&E.teste.missao?'<a class="btn" href="#/">Voltar para o Hoje</a>':'<a class="btn" href="#/teste">Fazer o Teste de 2 minutos</a>'))+'</div>',{aba:"hoje"});
}

/* ---------- roteiros: grupo -> problema -> roteiro ---------- */
function semAcento(t){return String(t).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")}
var INDICE=null;
function indice(){
  if(INDICE&&INDICE.k===K)return INDICE.l;
  var l=Object.keys(ROT).map(Number).sort(function(a,b){return a-b}).map(function(n){var r=ROT[n];
    return {n:n,tit:semAcento(r.titulo),tudo:semAcento(K.grupos[GRUPO_DE[n]].nome+" "+r.campos.map(function(c){return c.html.replace(/<[^>]+>/g," ")}).join(" "))}});
  INDICE={k:K,l:l};return l;
}
function buscar(q){
  var ps=semAcento(q).split(/\s+/).filter(function(p){return p.length>1});if(!ps.length)return [];
  return indice().map(function(x){var pt=0;ps.forEach(function(p){if(x.tit.indexOf(p)>=0)pt+=10;else if(x.tudo.indexOf(p)>=0)pt+=1;else pt-=100});return {n:x.n,pt:pt}})
    .filter(function(x){return x.pt>0}).sort(function(a,b){return b.pt-a.pt||a.n-b.n}).map(function(x){return x.n});
}
function telaGrupos(destino){
  destino=destino||"r";
  var t=destino==="agora"?"Qual conversa você vai ter?":(K.roteirosTitulo||"Os "+nRot()+" roteiros");
  var lis=K.grupos.map(function(g,gi){return item("#/g/"+gi+(destino==="agora"?"/agora":""),"",esc(g.nome),"",plural(g.roteiros.length,"roteiro"))}).join("");
  tela((destino==="agora"?'<a class="voltar" href="#/">‹ Hoje</a>':"")+'<h1>'+esc(t)+'</h1>'+(destino==="agora"?"":'<details class="ex"><summary>Como cada roteiro funciona</summary><div class="texto" style="margin-top:10px">'+K.roteirosIntro+'</div></details>')+
    '<div class="campo-f busca"><input id="busca" type="search" autocomplete="off" placeholder="'+esc(TX().busca)+'"></div><div id="resbusca"></div>'+
    '<div id="grupos"><p class="mu">Ou escolha o grupo.</p><ul class="lista">'+lis+'</ul></div>',{aba:destino==="agora"?"hoje":"roteiros"});
  var pre=destino==="agora"?"#/agora/":"#/r/";
  $("#busca").oninput=function(){
    var q=this.value.trim(),ns=buscar(q);
    $("#grupos").hidden=!!q;
    $("#resbusca").innerHTML=!q?"":(ns.length?'<ul class="lista">'+ns.map(function(n){return item(pre+n,n,esc(ROT[n].titulo),"",esc(K.grupos[GRUPO_DE[n]].nome))}).join("")+'</ul>'
      :'<p class="mu">Nada com essa palavra. Tente outra, ou escolha o grupo abaixo.</p>');
    if(q&&!ns.length)$("#grupos").hidden=false;
  };
}
function telaGrupo(gi,destino){
  var g=K.grupos[gi];if(!g)return telaGrupos();
  var pre=destino==="agora"?"#/agora/":"#/r/";
  var lis=g.roteiros.map(function(r){return item(pre+r.n,r.n,esc(r.titulo),seloCarta(r.n))}).join("");
  tela('<a class="voltar" href="'+(destino==="agora"?"#/agora":"#/roteiros")+'">‹ Grupos</a><div class="rot">'+esc(g.nome)+'</div><h1>Qual é o problema?</h1><ul class="lista">'+lis+'</ul>',{aba:destino==="agora"?"hoje":"roteiros"});
}
function seloCarta(n){
  var c=E.cartas[n];
  if(c&&c.dominada)return '<span class="selo ouro">Dominada</span>';
  return '<span class="seta">›</span>';
}
function campoHtml(c){
  return '<div class="campo '+c.tipo+(c.pula?" pula":"")+'"><div class="rot">'+esc(c.rotulo)+(c.extra?' <em>('+esc(c.extra)+')</em>':"")+'</div><div>'+c.html+'</div></div>';
}
function bolsoHtml(n){
  var c=K.cartoes[n];if(!c)return "";
  return '<div class="bolso">'+c.linhas.map(function(l){return '<div class="linha"><b>'+esc(l.rotulo)+'</b>'+l.html+'</div>'}).join("")+'</div>';
}
/* a conversa da pessoa: o que está em amarelo trocado pelo caso dela (E.preparo[n][texto do amarelo] = o que ela escreveu) */
function seu(n,html){
  var P=(E.preparo||{})[n];if(!P||!html)return html;
  return html.replace(/<mark class="pre">([^<]*)<\/mark>/g,function(m,t){var v=P[t];return v?'<mark class="pre seu">'+esc(v)+'</mark>':m});
}
function amarelos(n){
  var r=ROT[n],vistos={},lista=[];
  var htmls=r.campos.map(function(c){return c.html}).concat(K.cartoes[n]?K.cartoes[n].linhas.map(function(l){return l.html}):[]);
  htmls.forEach(function(h){
    var re=/<mark class="pre">([^<]*)<\/mark>/g,m;
    while((m=re.exec(h))){var t=m[1];if(vistos[t])continue;vistos[t]=1;
      var antes=h.slice(0,m.index).replace(/<[^>]+>/g,"").split(/[.!?:]\s/).pop().slice(-60);
      var depois=h.slice(m.index+m[0].length).replace(/<[^>]+>/g,"").split(/[.!?]\s/)[0].slice(0,40);
      lista.push({t:t,ctx:(antes.length>=60?"…":"")+esc(antes)+'<mark class="pre">'+t+'</mark>'+esc(depois)+(depois.length>=40?"…":"")})}
  });
  return lista;
}
function preparado(n){var P=(E.preparo||{})[n];return !!(P&&Object.keys(P).some(function(k){return P[k]}))}
function telaPreparar(n){
  var r=ROT[n];if(!r)return telaGrupos();
  var P=(E.preparo||{})[n]||{}, ks=amarelos(n);
  tela('<a class="voltar" href="#/r/'+n+'">‹ Roteiro '+n+'</a><div class="rot">Preparar a minha conversa</div><h1>'+esc(r.titulo)+'</h1>'+
    '<p class="mu">Troque cada parte em amarelo pelo seu caso: o nome, o fato, o horário. O que você deixar em branco continua como exemplo.</p>'+
    ks.map(function(k,i){return '<div class="campo-f"><label for="pk'+i+'"><span class="ctx">'+k.ctx+'</span></label><input id="pk'+i+'" data-i="'+i+'" autocomplete="off" placeholder="no lugar de: '+esc(k.t)+'" value="'+esc(P[k.t]||"")+'"></div>'}).join("")+
    '<div class="btns"><button class="btn" id="psalva">Salvar a minha conversa</button>'+(preparado(n)?'<button class="btn sec" id="plimpa">Voltar ao modelo</button>':"")+'</div>'+
    '<p class="peq mu">Fica guardado na sua conta, só para você.</p>',{aba:"roteiros"});
  $("#psalva").onclick=function(){
    var novo={};ks.forEach(function(k,i){var v=$("#pk"+i).value.trim();if(v)novo[k.t]=v});
    E.preparo=E.preparo||{};E.preparo[n]=novo;salvar();aviso("Conversa preparada");location.hash="#/r/"+n};
  var l=$("#plimpa");if(l)l.onclick=function(){if(!l.dataset.certo){l.dataset.certo=1;l.textContent="Toque de novo para voltar ao modelo";return}
    delete E.preparo[n];salvar();aviso("Voltou ao modelo");location.hash="#/r/"+n};
}
/* áudios: CFG.audios = {"briefing":"audios/briefing.mp3","1":"audios/01.mp3", ...}. Sem áudio, nada aparece. */
function audioHtml(chave,rotulo){
  var a=(CFG.audios||{})[chave];if(!a)return "";
  return '<div class="cartao audio"><div class="rot">'+esc(rotulo||"Ouça o Sargento")+'</div><audio controls preload="none" src="'+esc(a)+'"></audio></div>';
}
function DICA(){return '<p class="dica">O que está em <mark class="pre">amarelo</mark> é seu: troque pelo seu caso. '+(TX().dica||"Fale do seu jeito e use só o que servir. A história é opcional.")+'</p>'}
function temAmarelo(r){return r.campos.some(function(c){return c.html.indexOf('class="pre"')>=0})}
var TEMPOS_LIDER=[
  {nome:"Situação",fases:[["Abertura","1ª fase · pergunta ou abertura"],["Situação","2ª fase · a situação em si"],["História","3ª fase · a história"]]},
  {nome:"Missão",fases:[["Missão","O verbo e a frase"]]},
  {nome:"Execução",fases:[["Execução","1ª fase · a execução em si"],["Confirmação","2ª fase · a confirmação"]]},
  {nome:"Debriefing",sub:"o retorno",fases:[["Retorno","Quando você volta ao assunto"]]}
];
/* os 4 tempos de cada kit: o do líder é o de sempre; o Ao Comando usa Fato, Posição, Proposta e Compromisso */
function TEMPOS(){return TX().tempos||TEMPOS_LIDER}
function NO_TEMPO(rot){return TEMPOS().some(function(t){return t.fases.some(function(f){return f[0]===rot})})}
function faseHtml(c,titulo){
  return '<div class="campo'+(c.pula?" pula":"")+'"><div class="fase">'+esc(titulo||c.rotulo)+(c.extra&&c.rotulo!=="Retorno"?' <em>('+esc(c.extra)+')</em>':"")+'</div><div>'+c.html+'</div></div>';
}
function roteiroHtml(r){
  var antes=r.campos.filter(function(c){return !NO_TEMPO(c.rotulo)&&(c.tipo==="passo"||c.tipo==="antes")});
  var h=antes.length?'<div class="cartao texto"><div class="tempo-t">Antes de começar</div>'+antes.map(function(c){return faseHtml(c)}).join("")+'</div>':"";
  TEMPOS().forEach(function(t,ti){
    var fs=t.fases.map(function(f){var c=r.campos.filter(function(x){return x.rotulo===f[0]})[0];return c?faseHtml(c,f[1]):""}).join("");
    if(fs)h+='<div class="cartao texto tempo"><div class="tempo-t"><span>'+(ti+1)+'</span>'+t.nome+(t.sub?' <em>('+t.sub+')</em>':"")+'</div>'+fs+'</div>';
  });
  var resto=r.campos.filter(function(c){return c.tipo==="porque"||c.tipo==="evite"||c.tipo==="reacao"});
  if(resto.length)h+='<div class="cartao texto">'+resto.map(function(c){return faseHtml(c)}).join("")+'</div>';
  return h;
}
function telaRoteiro(n){
  var r=ROT[n];if(!r)return telaGrupos();
  E.lidos=E.lidos||{};if(!E.lidos[n]){E.lidos[n]=1;salvar()}
  var gi=GRUPO_DE[n];
  tela('<a class="voltar" href="#/g/'+gi+'">‹ '+esc(K.grupos[gi].nome)+'</a>'+
    '<div class="rot">Roteiro '+n+' de '+nRot()+'</div><h1>'+esc(r.titulo)+'</h1>'+audioHtml(String(n),"Ouça o Sargento neste roteiro")+
    (temAmarelo(r)?(preparado(n)?'<p class="dica">Esta é a <mark class="pre seu">sua conversa</mark>, já com o seu caso.</p>':DICA())+
      '<a class="btn sec" href="#/preparar/'+n+'" style="margin-bottom:14px">✎ '+(preparado(n)?"Editar a minha conversa":"Preparar a minha conversa")+'</a>':"")+
    (r.nota?'<div class="nota">'+r.nota+'</div>':"")+
    seu(n,roteiroHtml(r))+
    '<div class="cartao bolso-bloco"><div class="tempo-t">Cartão de bolso <em>(você pode treinar isso)</em></div>'+seu(n,bolsoHtml(n))+
    '<a class="btn" href="#/carta/'+n+'" style="margin-top:14px">Treinar este cartão</a></div>'+
    '<div class="btns"><a class="btn sec" href="#/agora/'+n+'">Vou ter essa conversa agora</a>'+
    '<a class="btn sec" href="#/marcar/roteiro/'+n+'">Marcar na agenda</a>'+
    (TX().semWhats[n]?"":'<a class="btn sec" href="#/whats/'+n+'">Enviar pelo WhatsApp</a>')+'<a class="btn sec" href="#/debriefing/'+n+'">Tive essa conversa · registrar o debriefing</a></div>'+
    '<div class="navr">'+(ROT[n-1]?'<a class="btn sec" href="#/r/'+(n-1)+'">‹ '+(n-1)+'</a>':'<span></span>')+(ROT[n+1]?'<a class="btn sec" href="#/r/'+(n+1)+'">'+(n+1)+' ›</a>':'<span></span>')+'</div>',
    {aba:"roteiros"});
}
/* antes da conversa real: a carta já virada */
function telaAgora(n){
  var r=ROT[n];if(!r)return telaGrupos("agora");
  tela('<a class="voltar" href="#/">‹ Hoje</a><div class="rot">Leia em 1 minuto</div><h1>'+n+' · '+esc(r.titulo)+'</h1>'+audioHtml(String(n),"Ouça antes de entrar na sala")+DICA()+
    (r.nota?'<div class="nota">'+r.nota+'</div>':"")+
    '<div class="cartao destaque">'+seu(n,bolsoHtml(n))+'</div>'+
    '<details class="ex"><summary>O roteiro inteiro</summary><div class="texto" style="margin-top:8px">'+seu(n,r.campos.map(campoHtml).join(""))+'</div></details>'+
    '<div class="btns">'+(temAmarelo(r)?'<a class="btn sec" href="#/preparar/'+n+'">✎ '+(preparado(n)?"Editar a minha conversa":"Preparar a minha conversa")+'</a>':"")+
    (TX().semWhats[n]?"":'<a class="btn sec" href="#/whats/'+n+'">Enviar pelo WhatsApp</a>')+'<a class="btn sec" href="#/debriefing/'+n+'">Tive essa conversa · registrar o debriefing</a></div>',
    {aba:"hoje"});
}

/* ---------- Enviar pelo WhatsApp: só as falas, na ordem, com o caso da pessoa ---------- */
/* sem "Enviar pelo WhatsApp" (conversa que é só pessoalmente): TEXTOS[kit].semWhats */
function textoWhats(n){
  var r=ROT[n],P=(E.preparo||{})[n]||{},partes=[];
  r.campos.forEach(function(c){
    if(c.tipo!=="passo"||c.rotulo==="Retorno")return;
    var h=c.html.replace(/<mark class="pre">([^<]*)<\/mark>/g,function(m,t){return P[t]?P[t]:"["+t+"]"}).replace(/<[^>]+>/g,"");
    var t=document.createElement("textarea");t.innerHTML=h;h=t.value;
    (h.match(/"[^"]+"/g)||[]).forEach(function(q){partes.push(q.slice(1,-1).trim())});
  });
  return partes.join("\n\n");
}
function copiar(v){(navigator.clipboard?navigator.clipboard.writeText(v):Promise.reject()).then(function(){aviso("Texto copiado")},function(){var t=document.createElement("textarea");t.value=v;document.body.appendChild(t);t.select();try{document.execCommand("copy")}catch(e){}t.remove();aviso("Texto copiado")})}
function telaWhats(n){
  var r=ROT[n];if(!r)return telaGrupos();
  var txt=textoWhats(n), falta=/\[[^\]]+\]/.test(txt);
  tela('<a class="voltar" href="#/r/'+n+'">‹ Roteiro '+n+'</a><div class="rot">Enviar pelo WhatsApp</div><h1>'+esc(r.titulo)+'</h1>'+
    '<p class="dica">Ao vivo funciona melhor: por mensagem, a pessoa lê sem o seu tom de voz. Se for mandar, a conversa já está pronta, só com as falas, na ordem do briefing.</p>'+
    (falta?'<p class="mu peq">O que está entre [colchetes] é do exemplo: troque pelo seu caso aqui no texto ou em "Preparar a minha conversa".</p>':"")+
    '<div class="campo-f"><label for="wtxt">A mensagem (você pode mudar o que quiser)</label><textarea id="wtxt" rows="14">'+esc(txt)+'</textarea></div>'+
    '<div class="btns"><button class="btn" id="wenvia">Abrir no WhatsApp</button><button class="btn sec" id="wcopia">Copiar o texto</button></div>'+
    '<p class="peq mu">O WhatsApp abre e você escolhe a pessoa. Depois, registre o debriefing.</p>',{aba:"roteiros"});
  $("#wenvia").onclick=function(){zapEscolher($("#wtxt").value)};
  $("#wcopia").onclick=function(){copiar($("#wtxt").value)};
}

/* ---------- Lembretes: pôr na agenda do celular (.ics, com repetição) ou no Google Agenda ---------- */
function isoDoDia(txt){ /* "amanhã 29/12" -> 2026-12-29 */
  var m=/(\d{2})\/(\d{2})/.exec(txt||"");if(!m)return null;
  var a=+hoje().slice(0,4), iso=a+"-"+m[2]+"-"+m[1];
  if(diasEntre(hoje(),iso)<-180)iso=(a+1)+"-"+m[2]+"-"+m[1];
  return iso;
}
var RRULE={diaria:"FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR",semanal:"FREQ=WEEKLY",mensal:"FREQ=MONTHLY"};
function limpaIcs(t){return String(t||"").replace(/[\\,;]/g," ").replace(/\r?\n/g," ")}
function lembreteLinks(titulo,iso,hora,detalhe,rep,dur,local){
  if(!iso)return null;
  var d=iso.replace(/-/g,""), h=/^(\d{1,2})(?:h|:)(\d{2})?/.exec(hora||""), ini, fim, g, ics, rr=RRULE[rep];
  function dois(x){return ("0"+x).slice(-2)}
  if(h){var hh=+h[1],mm=+(h[2]||0),f=Math.min(hh*60+mm+(dur||30),23*60+59);ini=d+"T"+dois(hh)+dois(mm)+"00";fim=d+"T"+dois(Math.floor(f/60))+dois(f%60)+"00";
    g=ini+"/"+fim;ics="DTSTART:"+ini+"\r\nDTEND:"+fim;}
  else{var am=somaDias(iso,1).replace(/-/g,"");g=d+"/"+am;ics="DTSTART;VALUE=DATE:"+d+"\r\nDTEND;VALUE=DATE:"+am;}
  if(rr){ /* feriados nacionais dos próximos 2 anos saem da repetição no arquivo do iPhone e do computador */
    var ex=[], hhmm=h?ini.slice(8):"";
    for(var a0=+iso.slice(0,4),a1=a0;a1<=a0+2;a1++){var fa=feriadosDoAno(a1);Object.keys(fa).forEach(function(k){if(!fa[k].facultativo&&k>iso)ex.push(k.replace(/-/g,"")+hhmm)})}
    if(ex.length)ics+="\r\nEXDATE"+(h?"":";VALUE=DATE")+":"+ex.sort().join(",");
  }
  var google="https://calendar.google.com/calendar/render?action=TEMPLATE&text="+encodeURIComponent(titulo)+"&dates="+g+"&details="+encodeURIComponent(detalhe||"")+(local?"&location="+encodeURIComponent(local):"")+(rr?"&recur="+encodeURIComponent("RRULE:"+rr):"");
  var cal="BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//"+limpaIcs(TX().nome)+"//PT\r\nBEGIN:VEVENT\r\nUID:"+d+"-"+Math.random().toString(36).slice(2)+"@sargentobittencourt\r\nDTSTAMP:"+hoje().replace(/-/g,"")+"T000000\r\n"+ics+
    (rr?"\r\nRRULE:"+rr:"")+"\r\nSUMMARY:"+limpaIcs(titulo)+"\r\nDESCRIPTION:"+limpaIcs(detalhe)+(local?"\r\nLOCATION:"+limpaIcs(local):"")+"\r\nBEGIN:VALARM\r\nTRIGGER:-PT30M\r\nACTION:DISPLAY\r\nDESCRIPTION:"+limpaIcs(titulo)+"\r\nEND:VALARM\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n";
  cal=cal.split("\r\n").map(function(l){var o=l.slice(0,73);for(l=l.slice(73);l;l=l.slice(72))o+="\r\n "+l.slice(0,72);return o}).join("\r\n");
  return {ics:"data:text/calendar;charset=utf-8,"+encodeURIComponent(cal),cal:cal,google:google};
}
/* "Pôr na agenda do celular": cada celular de um jeito.
   Android: o Google Agenda não abre arquivo .ics baixado, então vai direto pelo link do Google Agenda (abre o app já preenchido).
   iPhone: abre o arquivo do convite (sem baixar), e o iPhone mostra "Adicionar ao Calendário".
   Computador: baixa o arquivo .ics. */
var LEMBRETES={};
function ehAndroid(){return /android/i.test(navigator.userAgent||"")}
function ehIphone(){var u=navigator.userAgent||"";return /iphone|ipad|ipod/i.test(u)||(/macintosh/i.test(u)&&navigator.maxTouchPoints>1)}
function guardaLembrete(l){var k="l"+Math.random().toString(36).slice(2);LEMBRETES[k]=l;return k}
function abrirLembrete(k){
  var l=LEMBRETES[k];if(!l)return;
  if(ehAndroid()){window.open(l.google,"_blank","noopener");return}
  var arq=new Blob([l.cal],{type:"text/calendar;charset=utf-8"}), url=URL.createObjectURL(arq);
  if(ehIphone()){location.href=url}
  else{var a=document.createElement("a");a.href=url;a.download="reuniao.ics";document.body.appendChild(a);a.click();a.remove()}
  setTimeout(function(){URL.revokeObjectURL(url)},60000);
}
/* Mandar texto pelo WhatsApp escolhendo para quem: no celular, o endereço whatsapp://send abre a tela "Enviar para"
   (a pessoa escolhe ela mesma, o chefe ou alguém da equipe). O wa.me sem número, no celular, só abria o WhatsApp.
   Se o WhatsApp não abrir em 2 segundos, cai no wa.me. No computador, vai direto pelo wa.me (WhatsApp Web). */
function zapEscolher(texto){
  var t=encodeURIComponent(texto||"");
  if(ehAndroid()||ehIphone()){
    var saiu=false, marca=function(){if(document.hidden)saiu=true};
    document.addEventListener("visibilitychange",marca);
    location.href="whatsapp://send?text="+t;
    setTimeout(function(){document.removeEventListener("visibilitychange",marca);if(!saiu&&!document.hidden)location.href="https://api.whatsapp.com/send?text="+t},2000);
  }else window.open("https://wa.me/?text="+t,"_blank","noopener");
}
function ligarLembretes(){
  app.querySelectorAll("[data-lemb]").forEach(function(b){b.onclick=function(e){e.preventDefault();abrirLembrete(b.dataset.lemb)}});
  app.querySelectorAll("[data-zap]").forEach(function(b){b.onclick=function(e){e.preventDefault();zapEscolher(b.dataset.zap)}});
}
function lembrete(titulo,iso,hora,detalhe){
  var l=lembreteLinks(titulo,iso,hora,detalhe);if(!l)return "";
  return '<div class="lembrete"><span class="peq mu">Lembrete:</span> <a href="#" data-lemb="'+guardaLembrete(l)+'">Agenda do celular</a> · <a href="'+l.google+'" target="_blank" rel="noopener">Google Agenda</a></div>';
}
function lembreteMissao(t){
  var r=ROT[t.missao.n];
  return lembrete("Missão: conversa "+r.n+" · "+r.titulo,isoDoDia(t.missao.dia),t.missao.hora,TX().lembreteMissao);
}

/* ---------- Debriefing: a volta da missão ---------- */
var COMO=["Foi bem","Mais ou menos","Foi difícil"];
var RETORNO=[["em 3 dias",3],["em 1 semana",7],["em 2 semanas",14]];
function ativa(p){return !p.arquivada}
function pessoa(id){return id?E.equipe&&E.equipe.filter(function(p){return p.id===id})[0]:null}
function nomePessoa(id){var p=pessoa(id);return p?p.nome:""}
function chipsPessoas(id,sel,extraNinguem){
  var ps=(E.equipe||[]).filter(ativa);if(!ps.length)return "";
  return '<div class="chips" id="'+id+'">'+(extraNinguem?'<button type="button" data-v="" aria-pressed="'+(!sel)+'">'+extraNinguem+'</button>':"")+
    ps.map(function(p){return '<button type="button" data-v="'+p.id+'" aria-pressed="'+(p.id===sel)+'">'+esc(p.nome)+'</button>'}).join("")+'</div>';
}
function telaDebriefing(n,pid){
  var r=ROT[n];if(!r)return telaGrupos();
  var F={como:null,ret:7,pessoa:pessoa(pid)?pid:""};
  var temEquipe=KIT==="lider"&&(E.equipe||[]).filter(ativa).length;
  tela('<a class="voltar" href="'+(F.pessoa?"#/pessoa/"+F.pessoa:"#/r/"+n)+'">‹ Voltar</a><div class="rot">Debriefing · a volta da missão</div><h1>'+esc(r.titulo)+'</h1>'+
    '<p class="mu">Como na volta de uma missão: o que deu certo, o que ajustar e quando você volta ao assunto. Ninguém procura culpado.</p>'+
    (temEquipe?'<div class="pergunta-t">Com quem foi a conversa?</div>'+chipsPessoas("fpes",F.pessoa,"Ninguém da lista"):"")+
    '<div class="pergunta-t">Como foi a conversa?</div><div class="chips" id="fcomo">'+COMO.map(function(v){return '<button data-v="'+v+'" aria-pressed="false">'+v+'</button>'}).join("")+'</div>'+
    '<div class="campo-f"><label for="fforte">Ponto forte: o que deu certo e precisa se repetir</label><textarea id="fforte" rows="3"></textarea></div>'+
    '<div class="campo-f"><label for="fmelhor">Oportunidade de melhoria: o que ajustar na próxima</label><textarea id="fmelhor" rows="3"></textarea></div>'+
    '<div class="campo-f"><label for="fcomb">O que ficou combinado</label><input id="fcomb" autocomplete="off"></div>'+
    '<div class="pergunta-t">'+TX().retornoPergunta+'</div><div class="chips" id="fret">'+RETORNO.map(function(v){return '<button data-v="'+v[1]+'" aria-pressed="'+(v[1]===7)+'">'+v[0]+'</button>'}).join("")+'</div>'+
    '<div class="btns"><button class="btn" id="fsalva">Salvar o debriefing</button></div>',{aba:F.pessoa?"hoje":"roteiros"});
  escolha("#fpes",function(v){F.pessoa=v});
  escolha("#fcomo",function(v){F.como=v});
  escolha("#fret",function(v){F.ret=+v});
  $("#fsalva").onclick=function(){
    var d={n:n,data:hoje(),como:F.como,forte:$("#fforte").value.trim(),melhoria:$("#fmelhor").value.trim(),
      combinado:$("#fcomb").value.trim(),retorno:somaDias(hoje(),F.ret),feito:false};
    if(F.pessoa)d.pessoa=F.pessoa;
    E.debriefs.unshift(d);
    if(KIT==="ao-comando"&&n===1)alinhou(); /* roteiro 1 = alinhar os limites com o chefe */
    salvar();aviso("Debriefing salvo");location.hash=F.pessoa?"#/pessoa/"+F.pessoa:"#/debriefings"};
}
function retornosPendentes(){return E.debriefs.filter(function(d){return !d.feito&&d.retorno<=hoje()})}
function resumoDebriefs(){
  var ds=E.debriefs;if(!ds.length)return "Depois de cada conversa, o que deu certo e o que ajustar";
  var p=retornosPendentes().length;
  return plural(ds.length,"conversa registrada","conversas registradas")+(p?" · "+plural(p,"retorno")+" para fazer":"");
}
function debriefHtml(d,i){
  var r=ROT[d.n], vence=!d.feito&&d.retorno<=hoje(), np=nomePessoa(d.pessoa);
  return '<div class="cartao'+(vence?" destaque":"")+'"><div class="rot">'+dataBR(d.data)+(d.como?" · "+esc(d.como):"")+(np?" · com "+esc(np):"")+'</div><h2>'+d.n+' · '+esc(r?r.titulo:"")+'</h2>'+
    (d.forte?'<div class="campo"><div class="fase">Ponto forte</div><div>'+esc(d.forte)+'</div></div>':"")+
    (d.melhoria?'<div class="campo"><div class="fase">Oportunidade de melhoria</div><div>'+esc(d.melhoria)+'</div></div>':"")+
    (d.combinado?'<div class="campo"><div class="fase">Combinado</div><div>'+esc(d.combinado)+'</div></div>':"")+
    '<div class="campo"><div class="fase">Retorno</div><div>'+(d.feito?"Feito ✓":(vence?"<strong>"+TX().retornoVence+"</strong> (era "+dataBR(d.retorno)+")":"Marcado para "+dataBR(d.retorno)))+'</div></div>'+
    (d.feito?"":lembrete("Retorno: conversa "+d.n+" · "+(r?r.titulo:""),d.retorno,"",TX().lembreteRetorno)+
      '<button class="btn sec" data-feito="'+i+'" style="margin-top:10px">Fiz o retorno</button>')+'</div>';
}
function ligarFeito(volta){app.querySelectorAll("[data-feito]").forEach(function(b){b.onclick=function(){var d=E.debriefs[+b.dataset.feito];d.feito=true;d.feitoEm=hoje();salvar();aviso("Retorno feito");volta()}})}
function telaDebriefings(){
  var ds=E.debriefs;
  tela('<a class="voltar" href="#/">‹ Hoje</a><h1>Meus debriefings</h1>'+
    (ds.length?'<p class="mu">Cada conversa que você teve, com o ponto forte, a melhoria e o dia de voltar ao assunto.</p>'+ds.map(debriefHtml).join(""):
      '<p class="mu">Ainda não há conversa registrada. Depois de ter uma conversa, abra o roteiro e toque em "Tive essa conversa · registrar o debriefing".</p><a class="btn" href="#/roteiros">Ir para os roteiros</a>'),{aba:"hoje"});
  ligarFeito(telaDebriefings);
}

/* ---------- Teste de 2 minutos (feito a partir do Hoje; pode ser refeito a cada 30 dias) ---------- */
var T={};
function testeNovo(){T={passo:1,marcados:[],notas:{},horas:null,semanas:null,n:null,dia:null,hora:null}}
/* as etapas seguem os passos do texto: marcar, notas, cores, [horas], missão */
function etapas(){var n=K.teste.passos.length;return n>=5?["marcar","notas","cores","horas","missao"]:["marcar","notas","cores","missao"]}
function etapa(){return etapas()[T.passo-1]}
function sempreVermelho(i){return (K.teste.sempreVermelho||[]).indexOf(i)>=0}
function corDe(soma,i){
  if(i!==undefined&&sempreVermelho(i))return K.teste.cores[0];
  var c=K.teste.cores.filter(function(c){return soma>=c.de&&soma<=c.ate})[0];
  return c||K.teste.cores[K.teste.cores.length-1];
}
function resultados(){
  return T.marcados.map(function(i){var s=(T.notas[i]||[]).reduce(function(a,b){return a+(b||0)},0);return {i:i,soma:s}})
    .sort(function(a,b){return (sempreVermelho(b.i)?99:b.soma)-(sempreVermelho(a.i)?99:a.soma)});
}
/* o resumo de cada teste, para o antes e depois da Evolução */
function resumoTeste(t){
  var c={vermelho:0,amarelo:0,verde:0};
  (t.resultados||[]).forEach(function(x){var k=NOMES_CORES[corDe(x.soma,x.i).cor];if(k)c[k]++});
  return {em:t.feitoEm,vermelho:c.vermelho,amarelo:c.amarelo,verde:c.verde};
}
function legendaCores(){
  return K.teste.cores.map(function(c){var cl=NOMES_CORES[c.cor]||"";return '<div><span class="ponto '+cl+'"></span><b>'+c.de+' a '+c.ate+'</b> · '+esc(c.titulo)+'</div>'}).join("")+
    (K.teste.nota?'<div>'+K.teste.nota+'</div>':"");
}
function telaTeste(){
  if(!T.passo){
    if(E.teste&&E.teste.missao){location.hash="#/resultado";return}
    testeNovo();
  }
  var P=K.teste.passos, p=P[T.passo-1], h="", barra="", ok=true, et=etapa(), ultimo=T.passo===etapas().length;
  var topo='<a class="voltar" href="#/">‹ Hoje</a><div class="rot">'+esc(K.teste.titulo)+'</div><div class="progresso"><b style="width:'+(T.passo*100/etapas().length)+'%"></b></div><h2>Passo '+p.n+' · '+esc(p.titulo)+'</h2>';
  if(et==="marcar"){
    h='<p class="mu">'+esc(K.teste.subtitulo)+'</p><div class="lista">'+K.teste.itens.map(function(t,i){
      var on=T.marcados.indexOf(i)>=0;
      return '<button class="chk" data-i="'+i+'" aria-pressed="'+on+'"><span class="cx"></span><span>'+esc(t)+'</span></button>'}).join("")+'</div>'+
      '<details class="ex"><summary>Ver o exemplo preenchido</summary><div class="texto" style="margin-top:10px">'+K.teste.exemplo+'</div></details>';
    ok=T.marcados.length>0;
  }else if(et==="notas"){
    h=T.marcados.map(function(i){
      T.notas[i]=T.notas[i]||[0,0,0,0];
      return '<div class="cartao"><div class="rot">'+esc(K.teste.itens[i])+'</div>'+K.teste.perguntas.map(function(q,qi){
        return '<div class="pergunta-t">'+esc(q.p)+'</div><div class="ops">'+q.op.map(function(o,oi){
          return '<button data-i="'+i+'" data-q="'+qi+'" data-v="'+(oi+1)+'" aria-pressed="'+(T.notas[i][qi]===oi+1)+'">'+esc(o)+'<small>'+(oi+1)+' ponto'+(oi?"s":"")+'</small></button>'}).join("")+'</div>'}).join("")+'</div>'}).join("");
    ok=T.marcados.every(function(i){return T.notas[i]&&T.notas[i].every(function(v){return v>0})});
  }else if(et==="cores"){
    h='<div class="explica"><p>O número ao lado de cada item é a soma das 4 notas que você deu no passo anterior. Vai de 4 a 12: quanto maior, mais essa conversa pesa.</p><div class="legenda">'+
      legendaCores()+'</div></div>'+resultados().map(function(r){var c=corDe(r.soma,r.i),cl=NOMES_CORES[c.cor]||"";
      return '<div class="soma '+cl+'"><span class="n">'+r.soma+'</span><div><div><span class="selo '+cl+'">'+esc(c.cor)+' · '+esc(c.titulo)+'</span></div><div style="margin-top:6px">'+esc(K.teste.itens[r.i])+'</div>'+(c.texto?'<div class="peq mu">'+esc(c.texto)+'</div>':"")+'</div></div>'}).join("");
  }else if(et==="horas"){
    var top=resultados()[0];
    var total=(T.horas&&T.semanas)?T.horas*T.semanas:null;
    h='<p class="mu">'+esc(K.teste.itens[top.i])+'</p>'+
      '<div class="pergunta-t">Horas perdidas por semana com o problema (retrabalho, cobrir a falta, apagar incêndio)</div><div class="chips" data-campo="horas">'+[1,2,3,4,5,6,8,10].map(function(v){return '<button data-v="'+v+'" aria-pressed="'+(T.horas===v)+'">'+v+'</button>'}).join("")+'</div>'+
      '<div class="pergunta-t">Semanas que você está adiando</div><div class="chips" data-campo="semanas">'+[1,2,3,4,6,8,12,16,24,52].map(function(v){return '<button data-v="'+v+'" aria-pressed="'+(T.semanas===v)+'">'+v+'</button>'}).join("")+'</div>'+
      (total!==null?'<div class="horas">'+total+'</div><p style="text-align:center"><strong>'+(total===1?"hora":"horas")+' que você já pagou</strong></p>':"");
    ok=total!==null;
  }else{
    var top5=resultados()[0], opcoes=K.teste.liga[top5.i];
    if(T.n===null&&opcoes.length===1)T.n=opcoes[0];
    var dias=[],d=new Date();
    for(var k=0;k<7;k++){var dd=new Date(d);dd.setDate(d.getDate()+k);
      dias.push((k===0?"hoje":k===1?"amanhã":DIAS[dd.getDay()])+" "+("0"+dd.getDate()).slice(-2)+"/"+("0"+(dd.getMonth()+1)).slice(-2))}
    h='<p class="mu">A de nota mais alta: '+esc(K.teste.itens[top5.i])+'</p>'+
      '<div class="pergunta-t">A conversa: roteiro nº</div><div class="lista">'+opcoes.map(function(n){
        return '<button class="chk" data-n="'+n+'" aria-pressed="'+(T.n===n)+'"><span class="cx"></span><span>'+n+' · '+esc(ROT[n].titulo)+'</span></button>'}).join("")+'</div>'+
      '<div class="pergunta-t">O dia</div><div class="chips" data-campo="dia">'+dias.map(function(v){return '<button data-v="'+v+'" aria-pressed="'+(T.dia===v)+'">'+v+'</button>'}).join("")+'</div>'+
      '<div class="pergunta-t">O horário</div>'+(TX().horaNota?'<p class="mu">'+TX().horaNota+'</p>':"")+'<div class="chips" data-campo="hora">'+["8h","9h","10h","11h","14h","15h","16h","17h"].map(function(v){return '<button data-v="'+v+'" aria-pressed="'+(T.hora===v)+'">'+v+'</button>'}).join("")+'</div>'+
      '<div class="pergunta-t">O lugar</div><p class="mu">'+TX().lugar+'</p>';
    ok=!!(T.n&&T.dia&&T.hora);
  }
  barra=(T.passo>1?'<button class="btn sec" id="tv" style="flex:0 0 30%">Voltar</button>':"")+
    '<button class="btn" id="ta"'+(ok?"":" disabled")+'>'+(ultimo?"Abrir o roteiro":"Continuar")+'</button>';
  tela(topo+h,{aba:"hoje",semAbas:true,barra:barra,manterRolagem:true});
  ligarTeste();
}
function ligarTeste(){
  app.querySelectorAll(".chk[data-i]").forEach(function(b){b.onclick=function(){
    var i=+b.dataset.i,k=T.marcados.indexOf(i);if(k>=0)T.marcados.splice(k,1);else T.marcados.push(i);telaTeste()}});
  app.querySelectorAll(".ops button").forEach(function(b){b.onclick=function(){
    T.notas[+b.dataset.i][+b.dataset.q]=+b.dataset.v;telaTeste()}});
  app.querySelectorAll(".chips button").forEach(function(b){b.onclick=function(){
    var c=b.parentNode.dataset.campo,v=b.dataset.v;T[c]=(c==="horas"||c==="semanas")?+v:v;telaTeste()}});
  app.querySelectorAll(".chk[data-n]").forEach(function(b){b.onclick=function(){T.n=+b.dataset.n;telaTeste()}});
  var a=$("#ta"),v=$("#tv");
  if(v)v.onclick=function(){T.passo--;window.scrollTo(0,0);telaTeste()};
  if(a)a.onclick=function(){
    if(a.disabled)return;
    if(T.passo<etapas().length){T.passo++;window.scrollTo(0,0);telaTeste();return}
    var res=resultados();
    E.teste={feitoEm:hoje(),marcados:T.marcados.slice(),notas:T.notas,resultados:res,
      horas:T.horas,semanas:T.semanas,missao:{n:T.n,dia:T.dia,hora:T.hora},
      roteiros:res.map(function(r){return K.teste.liga[r.i]}).reduce(function(a,b){return a.concat(b)},[])};
    var rs=resumoTeste(E.teste), u=E.testes[E.testes.length-1];
    if(u&&u.em===rs.em&&E.testes.length>1)E.testes[E.testes.length-1]=rs;else E.testes.push(rs); /* refeito no mesmo dia: vale o último */
    salvar();T={};aviso("Missão marcada");location.hash="#/resultado";
  };
}
function telaTesteFeito(){
  var t=E.teste;if(!t||!t.missao){location.hash="#/teste";return}
  var r=ROT[t.missao.n];
  var lis=t.resultados.map(function(x){var c=corDe(x.soma,x.i),cl=NOMES_CORES[c.cor]||"";
    var rots=(K.teste.liga[x.i]||[]).map(function(n){return '<a class="item" href="#/r/'+n+'" style="min-height:48px;margin-top:8px"><span class="num">'+n+'</span><span class="txt">'+esc(ROT[n].titulo)+'</span><span class="seta">›</span></a>'}).join("");
    return '<div class="soma '+cl+'" style="display:block"><div style="display:flex;gap:12px;align-items:center"><span class="n">'+x.soma+'</span><div><span class="selo '+cl+'">'+esc(c.cor)+' · '+esc(c.titulo)+'</span><div style="margin-top:6px">'+esc(K.teste.itens[x.i])+'</div></div></div>'+rots+'</div>'}).join("");
  var legenda='<div class="explica"><p>O número é a soma das 4 notas: de 4 a 12. Quanto maior, mais a conversa pesa e mais cedo ela precisa acontecer.</p><div class="legenda">'+
    legendaCores()+'</div></div>';
  var falta=testeVence();
  tela('<a class="voltar" href="#/">‹ Hoje</a><div class="rot">'+esc(K.teste.titulo)+' · feito em '+dataCompleta(t.feitoEm)+'</div><h1>Resultado do meu teste</h1>'+
    '<div class="cartao destaque"><div class="rot">A sua missão</div><h2>'+r.n+' · '+esc(r.titulo)+'</h2>'+
    '<p class="mu">'+esc(t.missao.dia||"")+(t.missao.hora?" · "+esc(t.missao.hora):"")+' · '+TX().lugar+'</p>'+
    '<div class="btns"><a class="btn" href="#/r/'+r.n+'">Abrir o roteiro '+r.n+'</a><a class="btn sec" href="#/treino">Treinar os meus cartões</a></div>'+lembreteMissao(t)+'</div>'+
    (t.horas?'<div class="cartao"><div class="horas">'+(t.horas*t.semanas)+'</div><p style="text-align:center;margin:0"><strong>'+(t.horas*t.semanas===1?"hora":"horas")+' que você já pagou</strong> adiando a conversa</p></div>':"")+
    '<h2 style="margin-top:22px">Os roteiros para você treinar</h2><p class="mu">Na ordem do que pesa mais. Toque no roteiro para abrir.</p>'+legenda+lis+
    '<div class="btns"><a class="btn sec" href="#/refazer">↻ Refazer o teste</a></div>'+
    '<p class="peq mu">'+(falta?"O ideal é refazer a cada 30 dias: o próximo em "+plural(falta,"dia")+". Na Evolução você compara o primeiro com o último.":"Já faz 30 dias: refaça e compare na Evolução.")+'</p>',{aba:"hoje"});
}

/* ---------- Treino dos cartões ---------- */
var INTERVALO=[1,2,4,7,14];
function filaHoje(){
  var h=hoje(), marcadas=(E.teste&&E.teste.roteiros)||[];
  var todas=Object.keys(ROT).map(Number);
  var vencidas=todas.filter(function(n){var c=E.cartas[n];return c&&c.volta<=h});
  var novas=todas.filter(function(n){return !E.cartas[n]});
  function ordem(a,b){
    var ma=marcadas.indexOf(a),mb=marcadas.indexOf(b);ma=ma<0?99:ma;mb=mb<0?99:mb;
    if(ma!==mb)return ma-mb;
    var ca=(E.cartas[a]||{}).caixa||0,cb=(E.cartas[b]||{}).caixa||0;return ca-cb||a-b;
  }
  vencidas.sort(ordem);novas.sort(ordem);
  if(E.treinoDia===h)return (E.filaDia||[]).filter(function(n){return !(E.cartas[n]&&E.cartas[n].ultimo===h)});
  return vencidas.concat(novas).slice(0,3);
}
function comecarTreino(){var fila=filaHoje();if(!fila.length){location.hash="#/treino";return}
  E.treinoDia=hoje();E.filaDia=fila;salvar();location.hash="#/carta/"+fila[0]+"/treino"}
function telaTreino(){
  var fila=filaHoje(), dom=dominadas();
  var marcadas=(E.teste&&E.teste.roteiros)||[];
  var monte=K.grupos.map(function(g){return '<section class="tema-bloco"><h2 class="tema-nome">'+esc(g.nome)+'</h2><ul class="lista">'+
    g.roteiros.map(function(r){var c=E.cartas[r.n];
      var sub=c?(c.dominada?"":"Volta "+(c.volta<=hoje()?"hoje":"em "+dataBR(c.volta))):(marcadas.indexOf(r.n)>=0?"Do seu teste":"");
      return item("#/carta/"+r.n,r.n,esc(r.titulo),seloCarta(r.n),sub)}).join("")+'</ul></section>'}).join("");
  tela('<h1>Treino dos cartões</h1>'+
    '<div class="cartao destaque"><div class="rot">Treino de hoje · 2 minutos</div>'+
    (fila.length?'<p>'+plural(fila.length,"carta")+': '+fila.join(", ")+'</p><button class="btn" id="comeca">Começar</button>'
      :'<p>Treino de hoje feito. Amanhã tem mais.</p>')+
    '<p class="peq mu" style="margin:12px 0 0">Cartas dominadas: '+dom+' de '+nRot()+' · dias de treino: '+E.diasTreino.length+' · seguidos: '+diasSeguidos()+'</p></div>'+
    '<p class="mu">Ou escolha uma carta do monte.</p>'+monte,{aba:"treino"});
  var b=$("#comeca");if(b)b.onclick=comecarTreino;
}
var C={};
function telaCarta(n,modo){
  var r=ROT[n];if(!r)return telaTreino();
  if(C.n!==n){C={n:n,i:-1,notas:[]}}
  var ps=passosDe(n), antes=r.campos.filter(function(c){return c.tipo==="antes"});
  var barras='<div class="passos">'+ps.map(function(p,k){var v=C.notas[k];return '<i class="'+(v===2?"ok":v===1?"meio":v===0?"nao":k===C.i?"vez":"")+'"></i>'}).join("")+'</div>';
  var h='<a class="voltar" href="'+(modo?"#/treino":"#/r/"+n)+'">‹ Sair do treino</a>'+barras+'<div class="carta">'+
    '<div class="rot">'+esc(K.grupos[GRUPO_DE[n]].nome)+' · carta '+n+'</div><div class="problema">'+esc(r.titulo)+'</div>';
  var barra="";
  if(C.i<0){
    h+=(r.nota?'<div class="nota">'+r.nota+'</div>':"")+antes.map(function(c){return '<p class="mu"><strong>'+esc(c.rotulo)+':</strong> '+seu(n,c.html)+'</p>'}).join("")+
      '<div class="pergunta">Qual é o primeiro passo?</div><p class="mu peq">Pense ou fale em voz alta. Depois vire.</p></div>';
    barra='<button class="btn" id="virar">Virar</button>';
  }else if(C.i<ps.length){
    for(var k=0;k<=C.i;k++){var p=ps[k];
      h+='<div class="revelado'+(k===C.i?" virar":"")+'"><div class="rot"><span>'+(k+1)+' · '+esc(p.rotulo)+(p.extra?' ('+esc(p.extra)+')':"")+'</span></div><div>'+seu(n,p.html)+'</div></div>'}
    var aval=C.notas.length>C.i;
    if(aval&&C.i+1<ps.length){h+='<div class="escondido">E agora, '+artigo(ps[C.i+1].rotulo)+'?</div>';barra='<button class="btn" id="virar">Virar</button>'}
    else if(!aval){barra='<div class="aval"><button class="ok" data-v="2">Lembrei</button><button class="meio" data-v="1">Quase</button><button class="nao" data-v="0">Não lembrei</button></div>'}
    h+='</div>';
  }
  if(C.i>=ps.length){return fimCarta(n,modo,ps)}
  tela(h,{semAbas:true,barra:barra,aba:"treino",manterRolagem:C.i>=0});
  if(C.i>=0){var ult=app.querySelectorAll(".revelado");var el=ult[ult.length-1];if(el)el.scrollIntoView({block:"center",behavior:"smooth"})}
  var v=$("#virar");if(v)v.onclick=function(){C.i++;telaCarta(n,modo)};
  document.querySelectorAll(".aval button").forEach(function(b){b.onclick=function(){
    C.notas[C.i]=+b.dataset.v;
    if(C.i+1>=ps.length){C.i++}
    telaCarta(n,modo)}});
}
function artigo(rot){
  var fem=/^(Situação|História|Missão|Execução|Confirmação|Abertura|Posição|Proposta)$/.test(rot);
  var masc=/^(Retorno|Fato|Compromisso)$/.test(rot);
  return fem?"a "+rot:masc?"o "+rot:rot;
}
function fimCarta(n,modo,ps){
  var r=ROT[n], lembrou=C.notas.filter(function(v){return v===2}).length, tudo=lembrou===ps.length, algumNao=C.notas.indexOf(0)>=0;
  if(!C.gravado){
    var c=E.cartas[n]||{caixa:0,seguidos:0,vezes:0,naoLembrei:0};
    c.vezes++;if(algumNao)c.naoLembrei++;
    if(tudo){c.caixa=Math.min(c.caixa+1,INTERVALO.length-1);c.seguidos++}
    else{c.seguidos=0;if(algumNao)c.caixa=0}
    c.dominada=c.dominada||c.seguidos>=3;
    c.ultimo=hoje();c.volta=somaDias(hoje(),algumNao?1:INTERVALO[c.caixa]);
    E.cartas[n]=c;if(E.diasTreino.indexOf(hoje())<0)E.diasTreino.push(hoje());
    salvar();C.gravado=true;
  }
  var resto=modo?filaHoje().filter(function(x){return x!==n}):[];
  var barra=resto.length?'<a class="btn" href="#/carta/'+resto[0]+'/treino">Próxima carta</a>':'<a class="btn" href="'+(modo?"#/":"#/treino")+'">'+(modo?"Treino de hoje feito":"Voltar ao monte")+'</a>';
  tela('<div class="rot">Carta '+n+'</div><h1>Lembrou '+lembrou+' de '+ps.length+' passos</h1>'+
    (E.cartas[n].dominada?'<p><span class="selo ouro">Carta dominada</span></p>':'<p class="mu">Acertando os '+ps.length+' passos em 3 treinos seguidos, a carta fica dominada.</p>')+
    '<div class="cartao texto"><div class="problema" style="font:600 22px/1.2 var(--tit);margin-bottom:8px">'+esc(r.titulo)+'</div>'+r.campos.filter(function(c){return c.tipo!=="antes"}).map(campoHtml).join("")+'</div>',
    {semAbas:true,barra:barra,aba:"treino"});
  C={};
}

/* ---------- Os 30 dias (dentro da Evolução) ---------- */
function diaDo30(){return Math.min(30,diasEntre(E.inicio30,hoje())+1)}
function semanaAtual(){return E.inicio30?Math.min(4,Math.floor((diaDo30()-1)/7)+1):0}
function telaPlano(){
  var P=K.plano, sem=semanaAtual();
  var lis=P.semanas.map(function(s){var f=!!E.semanas[s.n];
    var extra=s.n===1?'<a class="peq" href="#/teste" style="color:var(--gold2)">Fazer o teste</a> · ':"";
    var lk=TX().planoLinks[s.n], rn=lk==="segunda"?(E.teste&&E.teste.roteiros&&E.teste.roteiros[1]):lk;
    if(rn&&ROT[rn])extra='<a class="peq" href="#/r/'+rn+'" style="color:var(--gold2)">Abrir o roteiro '+rn+'</a> · ';
    return '<div class="semana'+(s.n===sem?" atual":"")+(f?" feita":"")+'"><span class="sn">'+s.n+'</span><div><div class="rot">Semana '+s.n+(s.n===sem?" · agora":"")+'</div><div>'+s.html+'</div>'+
      (E.inicio30?'<div class="acao">'+extra+'<button data-s="'+s.n+'">'+(f?"Cumprida ✓":"Marcar como cumprida")+'</button></div>':"")+'</div></div>'}).join("");
  tela('<a class="voltar" href="#/evolucao">‹ Evolução</a><h1>'+esc(K.planoTitulo||TX().plano)+'</h1><div class="texto">'+P.intro+'</div>'+
    (E.inicio30?'<div class="cartao"><div class="rot">Você está no</div><div class="dia30">Dia '+diaDo30()+' <span class="mu" style="font-size:20px">de 30</span></div></div>'
      :'<div class="btns"><button class="btn" id="comeca30">Começar os 30 dias hoje</button></div>')+
    lis+'<div class="texto">'+P.fecho+'</div>'+blocoFeedback(),{aba:"evolucao"});
  ligarFeedback();
  var b=$("#comeca30");if(b)b.onclick=function(){E.inicio30=hoje();salvar();telaPlano()};
  app.querySelectorAll(".semana button").forEach(function(x){x.onclick=function(){var s=x.dataset.s;E.semanas[s]=!E.semanas[s];salvar();telaPlano()}});
}

/* debriefing do líder para o Sargento, só com toques */
var ZAP="5569981279266", ZAP_TXT="(69) 98127-9266";
var RESPEITO=["Melhorou muito","Melhorou um pouco","Ainda está igual"];
function blocoFeedback(){
  var F=E.feedback=E.feedback||{};
  var lidos=Object.keys(E.lidos||{}).map(Number).filter(function(n){return ROT[n]}).sort(function(a,b){return a-b});
  var conv=lidos.length?lidos:Object.keys(ROT).map(Number);
  var msg=TX().fbAbre+
    (F.respeito?TX().fbResp+F.respeito.toLowerCase()+".":"")+
    (F.conversa&&ROT[F.conversa]?" A conversa que mais ajudou: "+F.conversa+" · "+ROT[F.conversa].titulo+".":"");
  return '<div class="cartao" id="fb"><h2>Me conte como foi</h2><p class="mu">Escolha as respostas e envie para o Sargento pelo WhatsApp.</p>'+
    '<div class="pergunta-t">'+TX().fbPergunta+'</div><div class="chips" data-fb="respeito">'+
    RESPEITO.map(function(v){return '<button data-v="'+v+'" aria-pressed="'+(F.respeito===v)+'">'+v+'</button>'}).join("")+'</div>'+
    '<div class="pergunta-t">Qual conversa mais ajudou?</div><div class="lista">'+
    conv.map(function(n){return '<button class="chk" data-fbn="'+n+'" aria-pressed="'+(F.conversa===n)+'"><span class="cx"></span><span>'+n+' · '+esc(ROT[n].titulo)+'</span></button>'}).join("")+'</div>'+
    '<a class="btn" href="https://wa.me/'+ZAP+'?text='+encodeURIComponent(msg)+'" target="_blank" rel="noopener">Enviar pelo WhatsApp</a>'+
    '<p class="peq mu" style="margin-top:10px">WhatsApp do Sargento: '+ZAP_TXT+'</p></div>';
}
function ligarFeedback(){
  app.querySelectorAll("[data-fb] button").forEach(function(b){b.onclick=function(){E.feedback.respeito=b.dataset.v;salvar();telaPlano();$("#fb").scrollIntoView()}});
  app.querySelectorAll("[data-fbn]").forEach(function(b){b.onclick=function(){E.feedback.conversa=+b.dataset.fbn;salvar();telaPlano();$("#fb").scrollIntoView()}});
}

/* ---------- Agenda: reuniões com repetição, visão do dia, da semana e do mês ---------- */
var REP=[["nao","Não repete"],["diaria","Diária (seg a sex)"],["semanal","Semanal"],["mensal","Mensal"]];
function repNome(v){var x=REP.filter(function(r){return r[0]===v})[0];return x?x[1]:""}
function reuniao(id){return E.agenda.reunioes.filter(function(r){return r.id===id})[0]}
function comQuem(r){var n=nomePessoa(r.pessoa);return n?"com "+n:(r.com?"com "+r.com:"")}
/* Feriados nacionais (calculados para qualquer ano: fixos + os que dependem da Páscoa).
   Feriado: a reunião que se repete não acontece nesse dia. Ponto facultativo (Carnaval, Quarta de Cinzas, Corpus Christi): só aparece o aviso. */
var FERIADOS_FIXOS={"01-01":"Confraternização Universal","04-21":"Tiradentes","05-01":"Dia do Trabalho","09-07":"Independência do Brasil",
  "10-12":"Nossa Senhora Aparecida","11-02":"Finados","11-15":"Proclamação da República","11-20":"Dia da Consciência Negra","12-25":"Natal"};
var FER_CACHE={};
function pascoa(a){var b=a%19,c=Math.floor(a/100),d=a%100,e=Math.floor(c/4),f=c%4,g=Math.floor((c+8)/25),h=Math.floor((c-g+1)/3),
  i=(19*b+c-e-h+15)%30,k=Math.floor(d/4),l=d%4,m=(32+2*f+2*k-i-l)%7,n=Math.floor((b+11*i+22*m)/451),mes=Math.floor((i+m-7*n+114)/31),dia=((i+m-7*n+114)%31)+1;
  return a+"-"+("0"+mes).slice(-2)+"-"+("0"+dia).slice(-2)}
function feriadosDoAno(a){
  if(FER_CACHE[a])return FER_CACHE[a];
  var f={};Object.keys(FERIADOS_FIXOS).forEach(function(k){f[a+"-"+k]={nome:FERIADOS_FIXOS[k],facultativo:false}});
  var p=pascoa(a);
  f[somaDias(p,-48)]={nome:"Carnaval (ponto facultativo)",facultativo:true};
  f[somaDias(p,-47)]={nome:"Carnaval (ponto facultativo)",facultativo:true};
  f[somaDias(p,-46)]={nome:"Quarta-feira de Cinzas (ponto facultativo até 14h)",facultativo:true};
  f[somaDias(p,-2)]={nome:"Sexta-feira Santa",facultativo:false};
  f[somaDias(p,60)]={nome:"Corpus Christi (ponto facultativo)",facultativo:true};
  return FER_CACHE[a]=f;
}
function feriado(iso){return feriadosDoAno(+iso.slice(0,4))[iso]||null}
function ehFeriado(iso){var f=feriado(iso);return !!(f&&!f.facultativo)}
function ocorreEm(r,iso){
  if(iso<r.dia)return false;
  if(r.removidaEm&&iso>=r.removidaEm)return false;
  if(r.rep!=="nao"&&iso!==r.dia&&ehFeriado(iso))return false;
  var d=dataDe(iso), o=dataDe(r.dia);
  if(r.rep==="diaria")return d.getDay()>=1&&d.getDay()<=5;
  if(r.rep==="semanal")return d.getDay()===o.getDay();
  if(r.rep==="mensal")return d.getDate()===o.getDate();
  return iso===r.dia;
}
function ocorrencias(de,ate){
  var l=[];for(var iso=de;iso<=ate;iso=somaDias(iso,1))E.agenda.reunioes.forEach(function(r){if(ocorreEm(r,iso))l.push({r:r,iso:iso})});
  return l.sort(function(a,b){return a.iso<b.iso?-1:a.iso>b.iso?1:(a.r.hora||"")<(b.r.hora||"")?-1:1});
}
function proximaOcorrencia(r){for(var iso=hoje(),k=0;k<400;k++,iso=somaDias(iso,1))if(ocorreEm(r,iso))return iso;return null}
function avaliacao(r,iso){return E.agenda.feitas[r.id+"|"+iso]}
var COMO_FOI=[["boa","Boa"],["media","Média"],["ruim","Ruim"]];
function comoFoiNome(v){var x=COMO_FOI.filter(function(c){return c[0]===v})[0];return x?x[1]:""}
var AG={vista:null,dia:null};
function telaAgenda(){
  AG.vista=AG.vista||LS.getItem(PRE+"vistaAgenda")||"semana";AG.dia=AG.dia||hoje();
  var v=AG.vista, h='<h1>Agenda</h1><div class="chips" id="agv">'+[["dia","Dia"],["semana","Semana"],["mes","Mês"]].map(function(x){return '<button data-v="'+x[0]+'" aria-pressed="'+(v===x[0])+'">'+x[1]+'</button>'}).join("")+'</div>';
  var rotulo, corpo="";
  if(v==="dia"){
    rotulo=maiuscula(diaLongo(AG.dia));
    var os=ocorrencias(AG.dia,AG.dia), fd=feriado(AG.dia);
    corpo=(fd?'<p class="feriado-t">'+(fd.facultativo?"":"Feriado: ")+esc(fd.nome)+(fd.facultativo?"":". As reuniões que se repetem não acontecem hoje.")+'</p>':"")+(os.length?'<ul class="lista">'+os.map(itemOcorrencia).join("")+'</ul>':'<p class="mu">Nada marcado neste dia.</p>');
  }else if(v==="semana"){
    var s=segundaDe(AG.dia), fim=somaDias(s,6);
    rotulo=dataBR(s)+" a "+dataBR(fim);
    for(var iso=s;iso<=fim;iso=somaDias(iso,1)){var o=ocorrencias(iso,iso), fs=feriado(iso);
      corpo+='<div class="rot agdia'+(iso===hoje()?" hoje":"")+'">'+maiuscula(DIAS[dataDe(iso).getDay()])+' '+dataBR(iso)+(iso===hoje()?" · hoje":"")+'</div>'+
        (fs?'<p class="feriado-t">'+(fs.facultativo?"":"Feriado: ")+esc(fs.nome)+'</p>':"")+
        (o.length?'<ul class="lista">'+o.map(itemOcorrencia).join("")+'</ul>':'<p class="peq mu" style="margin:0 0 10px">Livre</p>')}
  }else{
    var d=dataDe(AG.dia), ini=isoDe(new Date(d.getFullYear(),d.getMonth(),1)), ult=isoDe(new Date(d.getFullYear(),d.getMonth()+1,0));
    rotulo=maiuscula(MESES[d.getMonth()])+" de "+d.getFullYear();
    var g0=segundaDe(ini), marcados={};ocorrencias(ini,ult).forEach(function(o){marcados[o.iso]=(marcados[o.iso]||0)+1});
    corpo='<div class="mes">'+["seg","ter","qua","qui","sex","sáb","dom"].map(function(x){return '<span class="cab">'+x+'</span>'}).join("");
    for(var c=g0;c<=ult||dataDe(c).getDay()!==1;c=somaDias(c,1)){
      var fm=feriado(c);
      corpo+='<button data-dia="'+c+'" class="'+(c<ini||c>ult?"fora":"")+(c===hoje()?" hoje":"")+(fm?(fm.facultativo?" facult":" feriado"):"")+'" aria-label="'+diaLongo(c)+(fm?", "+esc(fm.nome):"")+(marcados[c]?", "+plural(marcados[c],"reunião","reuniões"):"")+'"'+(fm?' title="'+esc(fm.nome)+'"':"")+'>'+dataDe(c).getDate()+(marcados[c]?'<i></i>':"")+'</button>'}
    var fl=Object.keys(feriadosDoAno(d.getFullYear())).filter(function(k){return k>=ini&&k<=ult}).sort();
    corpo+='</div><p class="peq mu">Toque num dia para ver as reuniões.'+(fl.length?' Dia em vermelho é feriado nacional: a reunião que se repete não acontece nele.':"")+'</p>'+
      (fl.length?'<ul class="feriados-mes">'+fl.map(function(k){return '<li><b>'+dataBR(k)+'</b> '+esc(feriado(k).nome)+'</li>'}).join("")+'</ul>':"");
  }
  h+='<div class="agnav"><button id="agant" aria-label="Anterior">‹</button><b>'+esc(rotulo)+'</b><button id="agprox" aria-label="Próximo">›</button></div>'+
    (AG.dia!==hoje()?'<button class="btn sec" id="aghoje" style="min-height:44px;margin-bottom:12px">Voltar para hoje</button>':"")+corpo+
    '<div class="btns"><a class="btn" href="#/marcar'+(v==="dia"?"/dia/"+AG.dia:"")+'">Marcar reunião</a></div>'+
    '<h2 style="margin-top:22px">Modelos prontos</h2><p class="mu">Toque e a reunião já vem preenchida. Você ajusta o dia e a hora.</p>'+
    Object.keys(TX().modelos).map(function(k){var m=TX().modelos[k];
      return '<div class="cartao"><h3 style="margin:0 0 4px">'+esc(m.nome)+'</h3><p class="mu peq">'+esc(m.sub)+(m.roteiro&&ROT[m.roteiro]?" · roteiro "+m.roteiro:"")+'</p>'+
        '<p class="peq" style="margin:0 0 10px">Pauta: '+m.pauta.map(esc).join(" · ")+'</p><a class="btn sec" href="#/marcar/modelo/'+k+'">Usar este modelo</a></div>'}).join("");
  tela(h,{aba:"agenda"});
  escolha("#agv",function(x){AG.vista=x;LS.setItem(PRE+"vistaAgenda",x);telaAgenda()});
  function anda(n){var d=dataDe(AG.dia);if(v==="dia")AG.dia=somaDias(AG.dia,n);else if(v==="semana")AG.dia=somaDias(AG.dia,7*n);else AG.dia=isoDe(new Date(d.getFullYear(),d.getMonth()+n,1));telaAgenda()}
  $("#agant").onclick=function(){anda(-1)};$("#agprox").onclick=function(){anda(1)};
  var hj=$("#aghoje");if(hj)hj.onclick=function(){AG.dia=hoje();telaAgenda()};
  app.querySelectorAll(".mes button").forEach(function(b){b.onclick=function(){AG.dia=b.dataset.dia;AG.vista="dia";telaAgenda()}});
}
function itemOcorrencia(o){
  var a=avaliacao(o.r,o.iso), sel=a?'<span class="selo '+(a.como==="boa"?"verde":a.como==="ruim"?"vermelho":"amarelo")+'">'+comoFoiNome(a.como)+'</span>':"";
  return item("#/reuniao/"+o.r.id+"/"+o.iso,o.r.hora||"",esc(o.r.assunto),sel,esc([comQuem(o.r),o.r.local||"",o.r.rep!=="nao"?repNome(o.r.rep):""].filter(Boolean).join(" · ")));
}
/* marcar ou editar: #/marcar, #/marcar/modelo/<k>[/<pessoa>], #/marcar/roteiro/<n>, #/marcar/dia/<iso>, #/editar/<id> */
function telaMarcar(tipo,val,extra){
  var r, novo=tipo!=="editar";
  if(!novo){r=reuniao(val);if(!r)return telaAgenda()}
  else{
    var m=tipo==="modelo"?TX().modelos[val]:null;
    r={id:novoId("r"),assunto:m?m.assunto:"",com:m?m.com:TX().comPadrao,pessoa:null,dia:tipo==="dia"&&val?val:hoje(),hora:m?m.hora:"10:00",rep:m?m.rep:"nao",
      roteiro:m&&m.roteiro?m.roteiro:(tipo==="roteiro"?+val:null),modelo:m?val:null,dur:m?m.dur:30};
    if(m&&m.diaSemana!==undefined){var d=hoje();while(dataDe(d).getDay()!==m.diaSemana)d=somaDias(d,1);r.dia=d}
    if(m&&m.rep==="diaria"){var d2=hoje();while(dataDe(d2).getDay()===0||dataDe(d2).getDay()===6)d2=somaDias(d2,1);r.dia=d2}
    if(m&&m.rep!=="nao")for(var k=0;k<10&&ehFeriado(r.dia);k++){ /* modelo que se repete não começa num feriado */
      if(m.rep==="diaria"){r.dia=somaDias(r.dia,1);while(dataDe(r.dia).getDay()===0||dataDe(r.dia).getDay()===6)r.dia=somaDias(r.dia,1)}
      else if(m.rep==="mensal")r.dia=isoDe(new Date(dataDe(r.dia).getFullYear(),dataDe(r.dia).getMonth()+1,dataDe(r.dia).getDate()));
      else r.dia=somaDias(r.dia,7)}
    if(tipo==="roteiro"&&ROT[val])r.assunto=ROT[val].titulo;
    if(extra&&pessoa(extra)){r.pessoa=extra;r.com=""}
  }
  var F=JSON.parse(JSON.stringify(r));
  var rots=Object.keys(ROT).map(Number).sort(function(a,b){return a-b});
  var temEquipe=KIT==="lider"&&(E.equipe||[]).filter(ativa).length;
  tela('<a class="voltar" href="'+(novo?"#/agenda":"#/reuniao/"+r.id+"/"+(proximaOcorrencia(r)||r.dia))+'">‹ Voltar</a><h1>'+(novo?"Marcar reunião":"Editar reunião")+'</h1>'+
    (F.modelo?'<p class="mu">Modelo: '+esc(TX().modelos[F.modelo].nome)+'. A pauta aparece na reunião.</p>':"")+
    '<div class="campo-f"><label for="mass">Assunto</label><input id="mass" autocomplete="off" value="'+esc(F.assunto)+'" placeholder="Ex.: alinhar a escala de janeiro"></div>'+
    (temEquipe?'<div class="pergunta-t">Com quem</div>'+chipsPessoas("mpes",F.pessoa,"Outra pessoa ou grupo"):"")+
    '<div class="campo-f" id="mcomf"'+(F.pessoa?" hidden":"")+'><label for="mcom">'+(temEquipe?"Ou escreva com quem":"Com quem")+'</label><input id="mcom" autocomplete="off" value="'+esc(F.com||"")+'"></div>'+
    '<div class="campo-f"><label for="mlocal">Local (opcional)</label><input id="mlocal" autocomplete="off" maxlength="120" value="'+esc(F.local||"")+'" placeholder="Ex.: sala do gerente, Google Meet ou o link"></div>'+
    '<div class="duas"><div class="campo-f"><label for="mdia">Dia</label><input id="mdia" type="date" value="'+F.dia+'"></div>'+
    '<div class="campo-f"><label for="mhora">Hora</label><input id="mhora" type="time" value="'+esc(F.hora)+'"></div></div>'+
    '<div class="pergunta-t">Repetição</div><div class="chips" id="mrep">'+REP.map(function(x){return '<button type="button" data-v="'+x[0]+'" aria-pressed="'+(F.rep===x[0])+'">'+x[1]+'</button>'}).join("")+'</div>'+
    '<div class="campo-f"><label for="mrot">Roteiro ligado (opcional)</label><select id="mrot"><option value="">Nenhum</option>'+
      rots.map(function(n){return '<option value="'+n+'"'+(F.roteiro===n?" selected":"")+'>'+n+' · '+esc(ROT[n].titulo)+'</option>'}).join("")+'</select></div>'+
    '<div class="erro" id="merro"></div>'+
    '<div class="btns"><button class="btn" id="msalva">'+(novo?"Marcar":"Salvar")+'</button>'+(novo?"":'<button class="btn sec" id="mtira">Tirar da agenda</button>')+'</div>',{aba:"agenda"});
  escolha("#mpes",function(v){F.pessoa=v||null;$("#mcomf").hidden=!!v});
  escolha("#mrep",function(v){F.rep=v});
  $("#msalva").onclick=function(){
    F.assunto=$("#mass").value.trim();F.com=F.pessoa?"":$("#mcom").value.trim();F.local=$("#mlocal").value.trim().slice(0,120);F.dia=$("#mdia").value;F.hora=$("#mhora").value;F.roteiro=+$("#mrot").value||null;
    if(!F.assunto){$("#merro").textContent="Escreva o assunto.";return}
    if(!/^\d{4}-\d{2}-\d{2}$/.test(F.dia)){$("#merro").textContent="Escolha o dia.";return}
    if(novo){F.criado=hoje();E.agenda.reunioes.push(F)}else Object.assign(r,F);
    salvar();aviso(novo?"Reunião marcada":"Reunião salva");
    AG.dia=F.dia;location.hash="#/reuniao/"+F.id+"/"+(ocorreEm(F,F.dia)?F.dia:(proximaOcorrencia(F)||F.dia));
  };
  var t=$("#mtira");if(t)t.onclick=function(){
    if(!t.dataset.certo){t.dataset.certo=1;t.textContent=r.rep==="nao"?"Toque de novo para tirar":"Toque de novo: as próximas saem, o histórico fica";return}
    r.removidaEm=r.rep==="nao"?r.dia:hoje();salvar();aviso("Tirada da agenda");location.hash="#/agenda"};
}
function telaReuniao(id,iso){
  var r=reuniao(id);if(!r)return telaAgenda();
  iso=iso||proximaOcorrencia(r)||r.dia;
  var m=r.modelo?TX().modelos[r.modelo]:null, a=avaliacao(r,iso), F={como:a?a.como:null};
  var lk=lembreteLinks(r.assunto+(comQuem(r)?" ("+comQuem(r)+")":""),iso,r.hora,(m?"Pauta: "+m.pauta.join(". ")+". ":"")+TX().nome+".",r.rep,r.dur,r.local);
  var passou=iso<hoje()||(iso===hoje()&&(r.hora||"00:00")<=horaAgora());
  /* lembrete pelo WhatsApp: abre o WhatsApp com o texto pronto e a pessoa escolhe para quem manda (ela mesma ou alguém da equipe) */
  var zapLemb="Lembrete: "+r.assunto+(comQuem(r)?" ("+comQuem(r)+")":"")+"\n"+maiuscula(diaLongo(iso))+(r.hora?" às "+r.hora:"")+
    (r.rep!=="nao"?" · "+repNome(r.rep).toLowerCase():"")+(r.dur?" · "+r.dur+" minutos":"")+
    (r.local?"\nLocal: "+r.local:"")+
    (m?"\n\nPauta:\n"+m.pauta.map(function(p,i){return (i+1)+". "+p}).join("\n"):"");
  tela('<a class="voltar" href="#/agenda">‹ Agenda</a><div class="rot">'+esc(diaLongo(iso))+(r.hora?" · "+esc(r.hora):"")+'</div><h1>'+esc(r.assunto)+'</h1>'+
    '<p class="mu">'+esc([comQuem(r),repNome(r.rep),r.dur?r.dur+" minutos":""].filter(Boolean).join(" · "))+'</p>'+
    (r.local?'<p class="local-r">Local: '+(/^https?:\/\//i.test(r.local)?'<a href="'+esc(r.local)+'" target="_blank" rel="noopener">'+esc(r.local)+'</a>':esc(r.local))+'</p>':"")+
    (m?'<div class="cartao"><div class="tempo-t">Pauta</div><ol class="pauta">'+m.pauta.map(function(p){return '<li>'+esc(p)+'</li>'}).join("")+'</ol></div>':"")+
    (r.roteiro&&ROT[r.roteiro]?'<div class="cartao"><div class="rot">Roteiro ligado</div><h2>'+r.roteiro+' · '+esc(ROT[r.roteiro].titulo)+'</h2><div class="btns" style="margin-bottom:0"><a class="btn sec" href="#/agora/'+r.roteiro+'">Ler o cartão em 1 minuto</a><a class="btn sec" href="#/r/'+r.roteiro+'">Abrir o roteiro</a></div></div>':"")+
    (r.modelo==="contas"?'<a class="btn sec" href="#/relatorio" style="margin-bottom:14px">Montar o relatório da semana</a>':"")+
    (r.modelo==="limites"?'<a class="btn sec" href="#/limites" style="margin-bottom:14px">Ver os meus limites combinados</a>':"")+
    '<div class="cartao" id="comofoi"><h2>Como foi?</h2>'+(passou||a?
      '<div class="chips" id="cfoi">'+COMO_FOI.map(function(c){return '<button data-v="'+c[0]+'" aria-pressed="'+(F.como===c[0])+'">'+c[1]+'</button>'}).join("")+'</div>'+
      '<div class="campo-f"><label for="cnota">Uma nota curta (opcional)</label><input id="cnota" autocomplete="off" maxlength="200" value="'+esc(a&&a.nota||"")+'"></div>'+
      '<button class="btn" id="csalva">'+(a?"Salvar de novo":"Salvar")+'</button>'
      :'<p class="mu" style="margin:0">Depois da reunião, volte aqui e responda em dois toques.</p>')+'</div>'+
    (lk?'<div class="cartao"><div class="rot">Lembrete no celular</div><p class="mu peq">Põe a reunião na agenda do celular'+(r.rep!=="nao"?", já com a repetição":"")+', com aviso 30 minutos antes.</p>'+
      '<div class="btns" style="margin-bottom:0"><a class="btn sec" href="#" data-lemb="'+guardaLembrete(lk)+'">Pôr na agenda do celular</a><a class="btn sec" href="'+lk.google+'" target="_blank" rel="noopener">Google Agenda</a>'+
        '<a class="btn sec" href="#" data-zap="'+esc(zapLemb)+'">Lembrete pelo WhatsApp</a></div>'+
      '<p class="peq mu" style="margin:8px 0 0">Pelo WhatsApp, a mensagem vai pronta: mande para você mesmo ou para quem vai estar na reunião.</p>'+
      '<p class="peq mu" style="margin:8px 0 0">No Android, abre o Google Agenda já preenchido: é só tocar em Salvar. No iPhone, toque em "Adicionar ao Calendário". Não precisa cadastrar nada no app.</p></div>':"")+
    '<div class="btns"><a class="btn sec" href="#/editar/'+r.id+'">Editar a reunião</a></div>',{aba:"agenda"});
  escolha("#cfoi",function(v){F.como=v});
  var s=$("#csalva");if(s)s.onclick=function(){
    if(!F.como){aviso("Escolha: boa, média ou ruim");return}
    E.agenda.feitas[r.id+"|"+iso]={como:F.como,nota:$("#cnota").value.trim().slice(0,200),em:hoje()};
    if(KIT==="ao-comando"&&r.modelo==="limites")alinhou();
    salvar();aviso("Anotado");telaReuniao(id,iso)};
}

/* ---------- Briefing do Líder · Minha equipe ---------- */
function telaEquipe(){
  if(KIT!=="lider")return telaHoje();
  var ps=E.equipe.filter(ativa);
  tela('<a class="voltar" href="#/">‹ Hoje</a><h1>Minha equipe</h1><p class="mu">A ficha de cada pessoa: as conversas, os debriefings, os retornos e as reuniões. Use o nome ou um apelido. Fica só na sua conta.</p>'+
    (ps.length?'<ul class="lista">'+ps.map(function(p){var ds=E.debriefs.filter(function(d){return d.pessoa===p.id}), pend=ds.filter(function(d){return !d.feito&&d.retorno<=hoje()}).length;
      return item("#/pessoa/"+p.id,"",esc(p.nome),pend?'<span class="selo ouro">Retorno hoje</span>':"",plural(ds.length,"conversa"))}).join("")+'</ul>':"")+
    '<form id="fpn" class="campo-f"><label for="pnome">Pôr alguém na equipe</label><input id="pnome" autocomplete="off" maxlength="40" placeholder="Nome ou apelido"><div class="erro" id="perro"></div><button class="btn" style="margin-top:8px">Pôr na equipe</button></form>',{aba:"hoje"});
  $("#fpn").onsubmit=function(e){e.preventDefault();var v=$("#pnome").value.trim();if(!v){$("#perro").textContent="Escreva o nome ou um apelido.";return}
    E.equipe.push({id:novoId("p"),nome:v,criado:hoje()});salvar();aviso("Na equipe");telaEquipe()};
}
function telaPessoa(id){
  var p=pessoa(id);if(!p||KIT!=="lider")return telaEquipe();
  var ds=E.debriefs.map(function(d,i){return {d:d,i:i}}).filter(function(x){return x.d.pessoa===id});
  var rs=E.agenda.reunioes.filter(function(r){return r.pessoa===id&&!(r.removidaEm&&r.removidaEm<=hoje())});
  var hist=Object.keys(E.agenda.feitas).filter(function(k){var r=reuniao(k.split("|")[0]);return r&&r.pessoa===id}).sort().reverse();
  tela('<a class="voltar" href="#/equipe">‹ Minha equipe</a><h1>'+esc(p.nome)+'</h1>'+
    '<div class="prog"><div><b>'+ds.length+'</b><span>'+(ds.length===1?"conversa":"conversas")+'</span></div><div><b>'+ds.filter(function(x){return !x.d.feito}).length+'</b><span>retornos em aberto</span></div></div>'+
    '<div class="btns"><a class="btn" href="#/conversa/'+id+'">Registrar uma conversa</a><a class="btn sec" href="#/marcar/modelo/individual/'+id+'">Marcar conversa individual</a></div>'+
    (rs.length?'<h2>Reuniões</h2><ul class="lista">'+rs.map(function(r){var px=proximaOcorrencia(r);return item("#/reuniao/"+r.id+"/"+(px||r.dia),"",esc(r.assunto),"",esc((px?"Próxima: "+DIAS[dataDe(px).getDay()]+" "+dataBR(px):"Sem próxima data")+(r.hora?" · "+r.hora:"")+" · "+repNome(r.rep)))}).join("")+'</ul>':"")+
    (hist.length?'<h2>Como foram as reuniões</h2><ul class="lista">'+hist.slice(0,10).map(function(k){var a=E.agenda.feitas[k],r=reuniao(k.split("|")[0]);
      return item("#/reuniao/"+r.id+"/"+k.split("|")[1],"",esc(r.assunto)+" · "+dataBR(k.split("|")[1]),'<span class="selo">'+comoFoiNome(a.como)+'</span>',esc(a.nota||""))}).join("")+'</ul>':"")+
    '<h2>Conversas e debriefings</h2>'+(ds.length?ds.map(function(x){return debriefHtml(x.d,x.i)}).join(""):'<p class="mu">Ainda não há conversa registrada com '+esc(p.nome)+'.</p>')+
    '<details class="ex"><summary>Mudar o nome ou tirar da equipe</summary><div class="campo-f"><input id="pren" maxlength="40" value="'+esc(p.nome)+'"></div>'+
    '<div class="btns"><button class="btn sec" id="psalvan">Salvar o nome</button><button class="btn sec" id="ptira">Tirar da equipe</button></div><p class="peq mu">Quem sai da equipe continua no histórico das conversas.</p></details>',{aba:"hoje"});
  ligarFeito(function(){telaPessoa(id)});
  $("#psalvan").onclick=function(){var v=$("#pren").value.trim();if(v){p.nome=v;salvar();aviso("Nome salvo");telaPessoa(id)}};
  var t=$("#ptira");t.onclick=function(){if(!t.dataset.certo){t.dataset.certo=1;t.textContent="Toque de novo para tirar";return}p.arquivada=hoje();salvar();aviso("Fora da equipe");location.hash="#/equipe"};
}
function telaEscolherRoteiro(pid){
  var p=pessoa(pid);if(!p)return telaEquipe();
  tela('<a class="voltar" href="#/pessoa/'+pid+'">‹ '+esc(p.nome)+'</a><h1>Qual foi a conversa?</h1>'+
    K.grupos.map(function(g){return '<div class="rot" style="margin-top:14px">'+esc(g.nome)+'</div><ul class="lista">'+
      g.roteiros.map(function(r){return item("#/debriefing/"+r.n+"/"+pid,r.n,esc(r.titulo))}).join("")+'</ul>'}).join(""),{aba:"hoje"});
}

/* ---------- Ao Comando · Meus limites combinados ---------- */
function alinhou(){var L=E.limites;if(L.alinhamentos.indexOf(hoje())<0)L.alinhamentos.push(hoje());L.data=hoje()}
function ultimoAlinhamentoTxt(){var d=E.limites&&E.limites.data;if(!d)return "Ainda não alinhou com o chefe";var n=diasEntre(d,hoje());return "Último alinhamento: "+dataCompleta(d)+(n?" (há "+plural(n,"dia")+")":" (hoje)")}
function linhas(t){return String(t||"").split(/\r?\n/).map(function(x){return x.trim()}).filter(Boolean)}
function telaLimites(){
  if(KIT!=="ao-comando")return telaHoje();
  var L=E.limites, venc=L.data&&diasEntre(L.data,hoje())>=30;
  tela('<a class="voltar" href="#/">‹ Hoje</a><h1>Meus limites combinados</h1>'+
    '<p class="mu">O que você decide sozinho e o que leva ao chefe. Combine com ele no roteiro 1 e reveja uma vez por mês.</p>'+
    '<div class="cartao'+(venc||!L.data?" destaque":"")+'"><div class="rot">Alinhamento com o chefe</div><h2>'+esc(ultimoAlinhamentoTxt())+'</h2>'+
      (venc?'<p class="mu">Já passou um mês: hora de rever os limites.</p>':"")+
      '<div class="btns" style="margin-bottom:0">'+(ROT[1]?'<a class="btn sec" href="#/agora/1">Ler o cartão do roteiro 1</a>':"")+'<button class="btn sec" id="lalinhou">Alinhei hoje com o chefe</button>'+
      '<a class="btn sec" href="#/marcar/modelo/limites">Marcar a revisão mensal</a></div></div>'+
    '<div class="campo-f"><label for="lsoz">O que eu decido sozinho e depois informo</label><textarea id="lsoz" rows="5" placeholder="Um por linha. Ex.: troca de horário na escala da semana">'+esc(L.sozinho||"")+'</textarea></div>'+
    '<div class="campo-f"><label for="llevo">O que eu levo ao chefe, já com a proposta</label><textarea id="llevo" rows="5" placeholder="Um por linha. Ex.: gasto acima de R$ 500">'+esc(L.levo||"")+'</textarea></div>'+
    '<div class="btns"><button class="btn" id="lsalva">Salvar os limites</button></div>'+
    (L.alinhamentos.length?'<p class="peq mu">Alinhamentos: '+L.alinhamentos.slice(-6).map(dataBR).join(" · ")+'</p>':""),{aba:"hoje"});
  $("#lsalva").onclick=function(){L.sozinho=$("#lsoz").value.trim();L.levo=$("#llevo").value.trim();L.editado=hoje();salvar();aviso("Limites salvos")};
  $("#lalinhou").onclick=function(){L.sozinho=$("#lsoz").value.trim();L.levo=$("#llevo").value.trim();alinhou();salvar();aviso("Alinhamento anotado");telaLimites()};
}

/* ---------- Ao Comando · Relatório da semana: a prestação de contas em 3 linhas ---------- */
function telaRelatorio(){
  if(KIT!=="ao-comando")return telaHoje();
  var seg=segundaDe(hoje()), sex=somaDias(seg,4), R0=E.relatorios[seg];
  var ds=E.debriefs.filter(function(d){return d.data>=seg}), comb=ds.map(function(d){return d.combinado}).filter(Boolean);
  var pend=E.debriefs.filter(function(d){return !d.feito&&d.retorno<=somaDias(seg,6)}).map(function(d){return d.combinado||ROT[d.n]&&ROT[d.n].titulo}).filter(Boolean);
  var prox=ocorrencias(hoje(),somaDias(hoje(),14)).filter(function(o){return o.iso>hoje()||(o.r.hora||"")>horaAgora()})[0];
  var base={fiz:comb.length?comb.join("; "):"[o que você entregou nesta semana, com número]",
    risco:pend.length?"está pendente: "+pend.join("; "):"[o que pode atrasar e por quê, ou: nada em risco]",
    proximo:prox?prox.r.assunto+", "+DIAS[dataDe(prox.iso).getDay()]+" "+dataBR(prox.iso)+(prox.r.hora?" às "+prox.r.hora:""):"[o que você entrega e quando volta a falar]"};
  var F=R0||base;
  function texto(){return "Resumo da semana ("+dataBR(seg)+" a "+dataBR(sex)+")\nO que fiz: "+$("#rfiz").value.trim()+"\nO que está em risco: "+$("#rrisco").value.trim()+"\nPróximo passo: "+$("#rprox").value.trim()}
  function guarda(enviado){E.relatorios[seg]={fiz:$("#rfiz").value.trim(),risco:$("#rrisco").value.trim(),proximo:$("#rprox").value.trim(),enviado:enviado||(R0&&R0.enviado)||null};salvar()}
  tela('<a class="voltar" href="#/">‹ Hoje</a><div class="rot">Semana de '+dataBR(seg)+' a '+dataBR(sex)+'</div><h1>Relatório da semana</h1>'+
    '<p class="mu">A prestação de contas em 3 linhas, para mandar ao chefe antes de ele perguntar. O app já preencheu o que sabe. Complete e ajuste antes de enviar.</p>'+
    (R0&&R0.enviado?'<p><span class="selo ouro">Enviado em '+dataBR(R0.enviado)+'</span></p>':"")+
    '<div class="campo-f"><label for="rfiz">O que fiz</label><textarea id="rfiz" rows="3">'+esc(F.fiz)+'</textarea></div>'+
    '<div class="campo-f"><label for="rrisco">O que está em risco</label><textarea id="rrisco" rows="2">'+esc(F.risco)+'</textarea></div>'+
    '<div class="campo-f"><label for="rprox">Próximo passo</label><textarea id="rprox" rows="2">'+esc(F.proximo)+'</textarea></div>'+
    '<p class="peq mu" id="rfalta"></p>'+
    '<div class="btns"><button class="btn" id="renvia">Abrir no WhatsApp</button><button class="btn sec" id="rcopia">Copiar o texto</button><button class="btn sec" id="rguarda">Guardar para depois</button></div>'+
    '<p class="peq mu">O WhatsApp abre e você escolhe o seu chefe. '+(ROT[10]?'Antes, se quiser, leia o <a href="#/agora/10" style="color:var(--gold2)">cartão do roteiro 10</a>.':"")+'</p>',{aba:"hoje"});
  function confere(){var t=texto();$("#rfalta").textContent=/\[[^\]]+\]/.test(t)?"O que está entre [colchetes] é para você completar.":"";return t}
  app.querySelectorAll("textarea").forEach(function(t){t.oninput=confere});confere();
  $("#renvia").onclick=function(){var t=confere();guarda(hoje());zapEscolher(t);aviso("Relatório anotado como enviado")};
  $("#rcopia").onclick=function(){copiar(confere());guarda()};
  $("#rguarda").onclick=function(){guarda();aviso("Guardado")};
}

/* ---------- Evolução: o painel ---------- */
/* Nível (1 a 5, pedido do dono em 2026-12-29): sobe por missões cumpridas. Cada coisa feita conta 1 missão (veja contarMissoes). */
var NIVEIS=[["Nível 1",0],["Nível 2",3],["Nível 3",10],["Nível 4",25],["Nível 5",50]];
function dominadas(){return Object.keys(E.cartas).filter(function(n){return E.cartas[n].dominada&&ROT[n]}).length}
function reunioesAvaliadas(){return Object.keys(E.agenda.feitas).length}
function retornosFeitos(){return E.debriefs.filter(function(d){return d.feito}).length}
function contarMissoes(){
  var n=E.testes.length+E.debriefs.length+retornosFeitos()+reunioesAvaliadas()+E.diasTreino.length+
    Object.keys(E.semanas).filter(function(s){return E.semanas[s]}).length+dominadas();
  if(KIT==="ao-comando")n+=E.limites.alinhamentos.length+Object.keys(E.relatorios).filter(function(k){return E.relatorios[k].enviado}).length;
  return n;
}
function nivel(){
  var m=contarMissoes(), i=0;NIVEIS.forEach(function(p,k){if(m>=p[1])i=k});
  var prox=NIVEIS[i+1];
  return {i:i,nome:NIVEIS[i][0],missoes:m,prox:prox&&prox[0],falta:prox?prox[1]-m:0,
    pct:prox?Math.round((m-NIVEIS[i][1])*100/(prox[1]-NIVEIS[i][1])):100};
}
/* o selo do nível: o número dentro do círculo, com o anel dourado preenchido até o nível */
function insignia(i){
  var c=2*Math.PI*20, f=(i+1)/NIVEIS.length;
  return '<svg class="insignia" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="23" fill="#22251f"/>'+
    '<circle cx="24" cy="24" r="20" fill="none" stroke="#34372f" stroke-width="3"/>'+
    '<circle cx="24" cy="24" r="20" fill="none" stroke="#c8a24a" stroke-width="3" stroke-linecap="round" stroke-dasharray="'+(c*f).toFixed(1)+' '+c.toFixed(1)+'" transform="rotate(-90 24 24)"/>'+
    '<text x="24" y="31" text-anchor="middle" font-family="Oswald,Arial Narrow,sans-serif" font-weight="700" font-size="20" fill="#e0bd66">'+(i+1)+'</text></svg>';
}
function diasSeguidos(){
  var ds={};E.diasTreino.forEach(function(d){ds[d]=1});
  var d=ds[hoje()]?hoje():somaDias(hoje(),-1), n=0;
  while(ds[d]){n++;d=somaDias(d,-1)}
  return n;
}
function coresHtml(t){return '<div class="cores"><span><i class="ponto vermelho"></i>'+t.vermelho+'</span><span><i class="ponto amarelo"></i>'+t.amarelo+'</span><span><i class="ponto verde"></i>'+t.verde+'</span></div>'}
function telaEvolucao(){
  var p=nivel(), ret=E.debriefs.filter(function(d){return !d.feito}).length, falta=testeVence();
  var fs=E.agenda.feitas, ult30=Object.keys(fs).filter(function(k){return k.split("|")[1]>=somaDias(hoje(),-30)}), cf={boa:0,media:0,ruim:0};
  ult30.forEach(function(k){cf[fs[k].como]=(cf[fs[k].como]||0)+1});
  var h='<h1>Evolução</h1>'+
    '<div class="cartao destaque"><div class="patente">'+insignia(p.i)+'<div><div class="rot" style="margin:0">Seu nível</div><b>'+p.nome+'</b><div class="peq mu">'+plural(p.missoes,"missão cumprida","missões cumpridas")+'</div></div></div>'+
    '<div class="progresso" style="margin:14px 0 6px"><b style="width:'+p.pct+'%"></b></div>'+
    '<p class="peq mu" style="margin:0">'+(p.prox?"Faltam "+plural(p.falta,"missão","missões")+" para o "+p.prox+".":"Você chegou ao nível mais alto.")+'</p>'+
    '<div class="degraus">'+NIVEIS.map(function(x,k){return '<span class="'+(k<=p.i?"on":"")+'">'+x[0]+'<small>'+x[1]+'</small></span>'}).join("")+'</div>'+
    '<details class="ex" style="margin:12px 0 0;background:var(--bg3)"><summary>Como o nível sobe</summary><p class="peq" style="margin:10px 0 0">Cada coisa feita no app conta 1 missão: o teste, cada conversa registrada, cada retorno feito, cada reunião com o "Como foi?" respondido, cada dia de treino, cada semana dos 30 dias cumprida'+
      (KIT==="ao-comando"?", cada cartão dominado, cada alinhamento dos limites com o chefe e cada relatório da semana enviado":" e cada cartão dominado")+'. Você começa no Nível 1. Nível 2 com 3 missões, Nível 3 com 10, Nível 4 com 25 e Nível 5 com 50.</p></details></div>'+
    '<h2>Seus números</h2><div class="prog">'+
      '<div><b>'+E.debriefs.length+'</b><span>'+(E.debriefs.length===1?"conversa registrada":"conversas registradas")+'</span></div>'+
      '<div><b>'+retornosFeitos()+' <small class="mu" style="font-size:15px">/ '+ret+' em aberto</small></b><span>retornos feitos</span></div>'+
      '<div><b>'+dominadas()+'</b><span>de '+nRot()+' cartões dominados</span></div>'+
      '<div><b>'+diasSeguidos()+'</b><span>'+(diasSeguidos()===1?"dia seguido":"dias seguidos")+' de treino</span></div>'+
      '<div><b>'+reunioesAvaliadas()+'</b><span>'+(reunioesAvaliadas()===1?"reunião avaliada":"reuniões avaliadas")+'</span></div>'+
      (KIT==="lider"?'<div><b>'+E.equipe.filter(ativa).length+'</b><span>pessoas na equipe</span></div>':'<div><b style="font-size:18px">'+(E.limites.data?dataBR(E.limites.data):"Ainda não")+'</b><span>último alinhamento dos limites</span></div>')+
    '</div>';
  /* antes e depois */
  var t0=E.testes[0], t1=E.testes[E.testes.length-1];
  h+='<h2>Antes e depois</h2><div class="cartao">';
  if(!t0)h+='<p class="mu">Faça o Teste de 2 minutos. Daqui a 30 dias, refaça e veja aqui quantos itens saíram do vermelho.</p><a class="btn" href="#/teste">Fazer o teste</a>';
  else{
    h+='<div class="antesdepois"><div><div class="rot">Primeiro teste · '+dataBR(t0.em)+'</div>'+coresHtml(t0)+'</div>'+
      (E.testes.length>1?'<div><div class="rot">Último teste · '+dataBR(t1.em)+'</div>'+coresHtml(t1)+'</div>':'<div><div class="rot">Último teste</div><p class="peq mu" style="margin:0">Refaça para comparar.</p></div>')+'</div>';
    if(E.testes.length>1){var dv=t0.vermelho-t1.vermelho;h+='<p class="peq" style="margin:12px 0 0">'+(dv>0?plural(dv,"item saiu","itens saíram")+" do vermelho.":dv<0?plural(-dv,"item entrou","itens entraram")+" no vermelho. Volte aos roteiros do resultado.":"O vermelho ficou igual. Siga com os roteiros do resultado.")+'</p>'}
    h+='<div class="btns" style="margin-bottom:0">'+(falta?'<p class="peq mu" style="margin:0">Próximo teste em '+plural(falta,"dia")+'.</p><a class="btn sec" href="#/resultado">Ver o resultado do último teste</a>':'<a class="btn" href="#/refazer">Refazer o teste agora</a>')+'</div>';
  }
  h+='</div>';
  /* reuniões */
  if(reunioesAvaliadas())h+='<h2>Reuniões nos últimos 30 dias</h2><div class="cartao"><div class="cores"><span><i class="ponto verde"></i>'+plural(cf.boa,"boa")+'</span><span><i class="ponto amarelo"></i>'+plural(cf.media,"média")+'</span><span><i class="ponto vermelho"></i>'+plural(cf.ruim,"ruim","ruins")+'</span></div></div>';
  /* os 30 dias */
  var sem=semanaAtual(), feitas=K.plano.semanas.filter(function(s){return E.semanas[s.n]}).length;
  h+='<h2>'+esc(K.planoTitulo||TX().plano)+'</h2><div class="cartao">'+
    (E.inicio30?'<div class="rot">Dia '+diaDo30()+' de 30 · semana '+sem+' · '+feitas+' de '+K.plano.semanas.length+' cumpridas</div>':'<div class="rot">Ainda não começou</div>')+
    '<div class="semanas4">'+K.plano.semanas.map(function(s){return '<span class="'+(E.semanas[s.n]?"feita":"")+(s.n===sem?" atual":"")+'">'+s.n+'</span>'}).join("")+'</div>'+
    (sem&&K.plano.semanas[sem-1]?'<p class="peq" style="margin:10px 0 0">'+K.plano.semanas[sem-1].html.replace(/<\/?p>/g,"")+'</p>':"")+
    '<a class="btn '+(E.inicio30?"sec":"")+'" href="#/plano" style="margin-top:12px">'+(E.inicio30?"Abrir os 30 dias":"Ver e começar os 30 dias")+'</a></div>';
  tela(h,{aba:"evolucao"});
}

/* ---------- Melhorias: sugestão sobre o app, direto no WhatsApp do Sargento ---------- */
var TIPOS_SUG=[["erro","Algo que não funcionou"],["ideia","Ideia de melhoria"],["elogio","Elogio"]];
function textoSugestao(S){var t=TIPOS_SUG.filter(function(x){return x[0]===S.tipo})[0];
  return "Sugestão para o app "+TX().nome+(t?" ("+t[1].toLowerCase()+")":"")+": "+(S.texto||"").trim()}
function telaMelhorias(){
  var S=E.sugestao=E.sugestao||{tipo:null,texto:""}, env=E.sugestoesEnviadas||[];
  tela('<h1>Melhorias</h1><p class="mu">O app está sendo feito com quem usa. Conte o que não funcionou, o que faltou ou o que ajudou. A mensagem vai direto para o WhatsApp do Sargento.</p>'+
    '<div class="pergunta-t">Sobre o quê? (opcional)</div><div class="chips" id="stipo">'+TIPOS_SUG.map(function(x){return '<button data-v="'+x[0]+'" aria-pressed="'+(S.tipo===x[0])+'">'+x[1]+'</button>'}).join("")+'</div>'+
    '<div class="campo-f"><label for="stxt">O que podemos melhorar no app?</label><textarea id="stxt" rows="6" maxlength="1500" placeholder="Escreva do seu jeito. Fica guardado aqui até você enviar.">'+esc(S.texto)+'</textarea></div>'+
    '<div class="erro" id="serro"></div>'+
    '<div class="btns"><a class="btn" id="senvia" href="#" target="_blank" rel="noopener">Enviar no WhatsApp do Sargento</a>'+
    '<a class="btn sec" href="https://wa.me/'+ZAP+'" target="_blank" rel="noopener">Falar com o Sargento no WhatsApp</a></div>'+
    '<p class="peq mu">WhatsApp do Sargento: '+ZAP_TXT+'</p>'+
    (env.length?'<p class="peq mu">'+plural(env.length,"sugestão enviada","sugestões enviadas")+'. A última em '+dataBR(env[env.length-1].em)+'. Obrigado.</p>':""),{aba:"melhorias"});
  var a=$("#senvia"), t=$("#stxt"), gt=null;
  function liga(){a.href="https://wa.me/"+ZAP+"?text="+encodeURIComponent(textoSugestao(S))}
  liga();
  escolha("#stipo",function(v,b){S.tipo=S.tipo===v?null:v;if(!S.tipo)b.setAttribute("aria-pressed","false");liga();salvar()});
  t.oninput=function(){S.texto=t.value;$("#serro").textContent="";liga();clearTimeout(gt);gt=setTimeout(salvar,600)};
  a.onclick=function(e){
    if(!(S.texto||"").trim()){e.preventDefault();$("#serro").textContent="Escreva a sua sugestão antes de enviar.";t.focus();return}
    liga();E.sugestoesEnviadas=env.concat([{em:hoje(),tipo:S.tipo||null}]);E.sugestao={tipo:null,texto:""};salvar();
    setTimeout(function(){aviso("Obrigado pela sugestão");if(location.hash==="#/melhorias")telaMelhorias()},400);
  };
}

/* ---------- conta ---------- */
function telaConta(){
  tela('<h1>Conta</h1><div class="cartao"><div class="rot">Entrou com</div><p>'+esc(email())+'</p></div>'+
    '<div class="btns"><button class="btn sec" id="sair">Sair</button><a class="btn sec" href="#/intro/0">Ver de novo como o app funciona</a>'+
    (CFG.modoTeste?'<button class="btn sec" id="zera">Apagar o progresso deste teste</button>':"")+'</div>'+
    '<div class="cartao"><div class="rot">Na tela do celular</div>'+(instalado()?'<p class="mu">O app já está instalado neste aparelho.</p>':comoInstalar())+'</div>'+
    '<p class="peq mu">'+esc(TX().nome)+' · Sargento Bittencourt</p>',{aba:""});
  ligarInstalar();
  $("#sair").onclick=sair;
  var z=$("#zera");if(z)z.onclick=function(){if(!z.dataset.certo){z.dataset.certo=1;z.textContent="Toque de novo para apagar";return}LS.removeItem(chave());E=null;carregar();aviso("Progresso apagado");location.hash="#/"};
}

/* ---------- rotas ---------- */
var pronto=false;
function rota(){
  if(!pronto)return;
  $("#faixa-teste").hidden=!CFG.modoTeste;
  $(".conta").hidden=!(email()&&K);
  if(!email()||!K)return telaEntrar();
  if(!E)carregar();
  var p=(location.hash.replace(/^#\/?/,"")||"").split("/");
  var a=p[0], b=p[1], c=p[2], d=p[3];
  if(a!=="teste"&&T.passo&&!(E.teste&&E.teste.missao))T={};
  if(a!=="carta")C={};
  if(a===""&&!E.introVista)return telaIntro(0);
  switch(a){
    case "": return telaHoje();
    case "intro": return telaIntro(+b||0);
    case "briefing": return b!==undefined?telaBriefingParte(+b):telaBriefing();
    case "roteiros": return telaGrupos();
    case "g": return telaGrupo(+b,c);
    case "r": return telaRoteiro(+b);
    case "agora": return b?telaAgora(+b):telaGrupos("agora");
    case "teste": return telaTeste();
    case "resultado": return telaTesteFeito();
    case "preparar": return telaPreparar(+b);
    case "debriefing": return telaDebriefing(+b,c);
    case "debriefings": return telaDebriefings();
    case "whats": return telaWhats(+b);
    case "refazer": testeNovo();history.replaceState(null,"",location.pathname+location.search+"#/teste");return telaTeste();
    case "treino": return telaTreino();
    case "treinar": return comecarTreino();
    case "carta": return telaCarta(+b,c==="treino");
    case "plano": return telaPlano();
    case "evolucao": return telaEvolucao();
    case "agenda": return telaAgenda();
    case "marcar": return telaMarcar(b||"",c,d);
    case "editar": return telaMarcar("editar",b);
    case "reuniao": return telaReuniao(b,c);
    case "equipe": return telaEquipe();
    case "pessoa": return telaPessoa(b);
    case "conversa": return telaEscolherRoteiro(b);
    case "limites": return telaLimites();
    case "relatorio": return telaRelatorio();
    case "melhorias": return telaMelhorias();
    case "conta": return telaConta();
    default: return telaHoje();
  }
}
window.addEventListener("hashchange",rota);

/* ---------- começo ---------- */
/* telas guardadas no aparelho (só no site); cada app tem o seu sw.js, na sua pasta */
if("serviceWorker" in navigator&&!CFG.modoTeste&&location.protocol==="https:"){
  window.addEventListener("load",function(){navigator.serviceWorker.register("sw.js").catch(function(){})});
}
/* instalar na tela do celular */
var pedidoInstalar=null;
window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();pedidoInstalar=e;if(pronto&&E&&(location.hash==="#/"||!location.hash))rota()});
window.addEventListener("appinstalled",function(){pedidoInstalar=null;aviso("Pronto: o app está na sua tela")});
function instalado(){return (window.matchMedia&&matchMedia("(display-mode: standalone)").matches)||navigator.standalone===true}
function comoInstalar(){
  if(pedidoInstalar)return '<button class="btn" id="instala">Pôr na tela do celular</button>';
  if(/iPhone|iPad|iPod/i.test(navigator.userAgent))return '<p class="mu">No Safari, toque em <b>Compartilhar</b> (o quadrado com a seta para cima) e depois em <b>Adicionar à Tela de Início</b>.</p>';
  return '<p class="mu">No Chrome, toque nos <b>3 pontinhos</b> (⋮) no canto de cima e depois em <b>Adicionar à tela inicial</b> ou <b>Instalar app</b>.</p>';
}
function ligarInstalar(){var b=$("#instala");if(b)b.onclick=function(){pedidoInstalar.prompt();pedidoInstalar.userChoice.then(function(){pedidoInstalar=null;rota()})}}

/* modo de teste: o texto vem de conteudo.js (Briefing do Líder) ou conteudo-ao-comando.js (Ao Comando) */
function kitDeTeste(){return KIT==="lider"?(window.KIT||(window.KITS||{}).lider):(window.KITS||{})[KIT]}
function iniciar(){
  marcaDoKit();
  if(CFG.modoTeste){
    if(kitDeTeste()){usarConteudo(kitDeTeste());pronto=true;return rota()} /* versão de uma página só (link de teste) */
    return carregarScript(KIT==="lider"?"conteudo.js":"conteudo-ao-comando.js").then(function(){usarConteudo(kitDeTeste());pronto=true;rota()},
      function(){tela('<div class="entrar"><h1>Não achei o texto do kit</h1><p class="mu">Rode python gerar_conteudo.py --kit '+KIT+' --local.</p></div>',{semAbas:true})});
  }
  if(CFG.simular)CFG.funcao="/functions/v1/kit";
  var t=LS.getItem(TOKEN), emprestado=false;
  /* Ao Comando: quem usava a versão 3 (dentro do /kit/) entra sem digitar de novo, com um passe novo só deste app */
  if(!t&&KIT!=="lider"&&LS.getItem("kcd:token")){t=LS.getItem("kcd:token");emprestado=true}
  if(!t){pronto=true;return rota()}
  tela('<p class="mu" style="margin-top:20vh;text-align:center">Abrindo o '+esc(TX().nome)+'...</p>',{semAbas:true});
  chamar("abrir",{token:t,novoPasse:emprestado}).then(function(j){
    pronto=true;
    if(j.ok){if(emprestado&&!j.token)j.token=t;receberKit(j);return rota()}
    if(emprestado)return telaEntrar();
    if(j.status===401||j.status===403||j.status===404){
      LS.removeItem(TOKEN);LS.removeItem(SESSAO);LS.removeItem(GUARDADO);
      return telaEntrar(j.status===401?"Entre de novo com o e-mail da compra.":mensagemErro(j));
    }
    tela('<div class="entrar"><h1>Não consegui abrir o '+esc(TX().nome)+'</h1><p class="mu">Confira a internet e tente de novo.</p><button class="btn" onclick="location.reload()">Tentar de novo</button></div>',{semAbas:true});
  },function(){
    /* sem internet: abre com a última versão guardada neste aparelho */
    var g=guardadoNoAparelho();
    if(g&&email()){usarConteudo(g);carregar();pronto=true;rota();aviso("Sem internet: abrindo a versão guardada");return}
    pronto=true;
    tela('<div class="entrar"><h1>Sem internet</h1><p class="mu">Na primeira vez, o app precisa de internet para abrir. Confira a conexão e tente de novo.</p><button class="btn" onclick="location.reload()">Tentar de novo</button></div>',{semAbas:true});
  });
}
iniciar();
})();
