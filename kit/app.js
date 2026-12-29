/* Kit Conversa Difícil · app de celular. Um app, dois kits com o mesmo visual: Briefing do Líder e Ao Comando.
   Cada pessoa vê só o kit que comprou (a função "kit" só devolve esses); quem comprou os dois troca na tela inicial.
   Conteúdo: o kit aprovado (gerado por gerar_conteudo.py). Nada de texto do kit é escrito aqui.
   Modo de teste (config.js modoTeste:true): conteúdo de conteudo.js, qualquer e-mail entra, progresso só no aparelho.
   No site (modoTeste:false): entra com o código de 6 números que chega no e-mail da compra (Supabase Auth);
   o texto vem do banco e só abre para comprador ativo; o progresso fica no aparelho e no banco. */
/* Toda vez que o app é aberto, começa na tela inicial (pedido do dono, 2026-12-28). */
if(location.hash&&location.hash!=="#/"){try{history.replaceState(null,"",location.pathname+location.search+"#/")}catch(e){location.hash="#/"}}

(function(){
"use strict";
var K = null, CFG = window.KIT_CONFIG || {modoTeste:true};
/* simulador do banco: só no computador (localhost), com ?simular=1 */
if(/^(localhost|127\.0\.0\.1)$/.test(location.hostname)&&/[?&]simular=1/.test(location.search))CFG={modoTeste:false,simular:true};
var $ = function(s){return document.querySelector(s)};
var app = $("#app");
var esc = function(s){return String(s).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})};

/* ---------- os kits ----------
   Só textos de tela de cada kit (o texto dos roteiros vem do banco). O visual é o mesmo. */
var TEXTOS={
  "lider":{nome:"Briefing do Líder",marca:'<span class="k">Briefing</span> do Líder',plano:"Os 30 dias do respeito",
    busca:"Qual é o problema? Ex.: atraso, fofoca, celular",lugar:"em particular, sentado, sem plateia",
    lembreteMissao:"Briefing do Líder. Leia o cartão de bolso antes. Em particular, sentado, sem plateia.",
    lembreteRetorno:"Briefing do Líder. Volte ao assunto: diga o ponto forte que viu e combine a próxima melhoria.",
    retornoHoje:"Volte ao assunto: diga o ponto forte que viu e combine a próxima melhoria.",
    retornoPergunta:"Quando você volta ao assunto com a pessoa?",retornoVence:"Hoje: volte ao assunto com a pessoa",
    fbAbre:"Sargento, aqui vai o meu debriefing do Briefing do Líder.",fbResp:" O respeito da equipe: ",fbPergunta:"Como está o respeito da equipe hoje?",
    semWhats:{13:1},planoLinks:{3:"segunda"}},
  "ao-comando":{nome:"Ao Comando",marca:'<span class="k">Ao</span> Comando',plano:"Os 30 dias para ser visto",
    busca:"Qual é a conversa? Ex.: aumento, folga, feedback",lugar:"a dois, com hora marcada",horaNota:"nunca no fim do expediente de sexta",
    lembreteMissao:"Ao Comando. Leia o cartão de bolso antes. A dois, com hora marcada.",
    lembreteRetorno:"Ao Comando. Volte ao chefe com o que foi combinado, por escrito.",
    retornoHoje:"Na data combinada, volte ao chefe com o que você prometeu.",
    retornoPergunta:"Quando você volta ao chefe com o retorno?",retornoVence:"Hoje: volte ao chefe com o retorno",
    fbAbre:"Sargento, aqui vai o meu debriefing do Ao Comando.",fbResp:" Com o meu chefe: ",fbPergunta:"Como está a relação com o seu chefe hoje?",
    semWhats:{19:1,20:1},planoLinks:{3:10,4:"segunda"}}
};
var ORDEM_KITS=["lider","ao-comando"];
var KITS={}, ATUAL="lider", KIT_ESCOLHA="kcd:kitAtual";
function TX(){return TEXTOS[ATUAL]||TEXTOS.lider}
function kitsDisponiveis(){return ORDEM_KITS.filter(function(k){return KITS[k]})}
/* o link de acesso da Hotmart do Ao Comando pode trazer ?kit=ao-comando: a tela de entrada já mostra o nome certo */
var KIT_DO_LINK=(/[?&]kit=([a-z-]+)/.exec(location.search)||[])[1];
function usarKits(mapa){
  KITS={};ORDEM_KITS.forEach(function(k){if(mapa&&mapa[k])KITS[k]=mapa[k]});
  var ks=kitsDisponiveis(), pref=LS.getItem(KIT_ESCOLHA)||KIT_DO_LINK;
  ATUAL=ks.indexOf(pref)>=0?pref:ks[0];
  usarConteudo(KITS[ATUAL]);
  marcaDoKit();
}
function trocarKit(k){
  if(!KITS[k]||k===ATUAL)return;
  ATUAL=k;LS.setItem(KIT_ESCOLHA,k);usarConteudo(KITS[k]);T={};C={};escolherE();marcaDoKit();
  location.hash="#/";rota();aviso(TX().nome);
}
/* nome no topo, no título da aba e no ícone da tela do celular */
function marcaDoKit(semKit){
  var t=semKit?(TEXTOS[KIT_DO_LINK]||TEXTOS.lider):TX();
  var m=$(".marca");if(m)m.innerHTML=t.marca;
  document.title=t.nome+" · Sargento Bittencourt";
  var ap=document.querySelector('meta[name="apple-mobile-web-app-title"]');if(ap)ap.setAttribute("content",t.nome);
  /* quem só tem o Ao Comando instala com o nome dele; quem tem o Briefing do Líder continua com o de sempre */
  var so=semKit?(KIT_DO_LINK==="ao-comando"):(!KITS.lider&&!!KITS["ao-comando"]);
  var mf=document.querySelector('link[rel="manifest"]');if(mf)mf.setAttribute("href",so?"manifest-ao-comando.json":"manifest.json");
}
function nRot(){return Object.keys(ROT).length}

/* ---------- dados prontos ---------- */
var ROT = {}, GRUPO_DE = {};
function usarConteudo(kit){
  K=kit;ROT={};GRUPO_DE={};INDICE=null;
  K.grupos.forEach(function(g,gi){g.roteiros.forEach(function(r){ROT[r.n]=r;GRUPO_DE[r.n]=gi})});
}
function passosDe(n){return ROT[n].campos.filter(function(c){return c.tipo==="passo"&&!c.pula})}
var NOMES_CORES={Vermelho:"vermelho",Amarelo:"amarelo",Verde:"verde"};

/* ---------- guardar ---------- */
/* se o navegador não deixar guardar (aba anônima, página dentro de outra), o app segue funcionando e guarda só enquanto estiver aberto */
var MEM={},LS={
  getItem:function(k){try{return localStorage.getItem(k)}catch(e){return k in MEM?MEM[k]:null}},
  setItem:function(k,v){MEM[k]=String(v);try{localStorage.setItem(k,v)}catch(e){}},
  removeItem:function(k){delete MEM[k];try{localStorage.removeItem(k)}catch(e){}}
};
var SESSAO="kcd:email";
function email(){return LS.getItem(SESSAO)}
function chave(){return "kcd:dados:"+(email()||"").toLowerCase()}
/* R = todo o progresso da pessoa (um registro por e-mail, como sempre foi).
   O do Briefing do Líder fica na raiz (igual ao que já está salvo); o dos outros kits fica em R.kits[<kit>].
   E = o progresso do kit aberto agora: as telas usam só E. */
var R, E;
function completar(){E.cartas=E.cartas||{};E.diasTreino=E.diasTreino||[];E.semanas=E.semanas||{};E.teste=E.teste||null}
function escolherE(){
  if(!R)R={};
  if(ATUAL==="lider")E=R;
  else{R.kits=R.kits||{};E=R.kits[ATUAL]=R.kits[ATUAL]||{}}
  completar();
}
function carregar(){
  try{R=JSON.parse(LS.getItem(chave()))||{}}catch(e){R={}}
  escolherE();
}
function salvar(){R.atualizado=Date.now();LS.setItem(chave(),JSON.stringify(R));enviarProgresso()}

/* ---------- banco (só no site) ----------
   O app fala só com a função "kit" do Supabase (CFG.funcao). Ela confere o e-mail na lista de compradores,
   devolve o texto do kit e um passe (token) que vale 7 dias e se renova a cada uso. Nenhuma chave no app. */
var TOKEN="kcd:token";
function carregarScript(src){return new Promise(function(ok,erro){var s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=function(){erro(new Error("Não carregou "+src))};document.head.appendChild(s)})}
function chamar(acao,corpo,manter){
  corpo=corpo||{};corpo.acao=acao;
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
  var t=LS.getItem(TOKEN);if(!t||!R)return;
  chamar("salvar",{token:t,dados:R},true).then(function(j){if(!j.ok)console.warn("progresso não foi ao banco:",j.erro||j.status)},function(){});
}
document.addEventListener("visibilitychange",function(){if(document.visibilityState==="hidden")enviarJa()});
/* resposta de "entrar" ou "abrir": guarda o texto e junta o progresso do banco com o do aparelho */
var GUARDADO="kcd:kit";
function kitsDaResposta(j){return j.kits||(j.conteudo?{lider:j.conteudo}:{})}
function receberKit(j){
  var mapa=kitsDaResposta(j);
  usarKits(mapa);LS.setItem(SESSAO,j.email);if(j.token)LS.setItem(TOKEN,j.token);
  LS.setItem(GUARDADO,JSON.stringify({kits:mapa}));
  carregar();
  var doBanco=j.progresso;
  if(doBanco&&(doBanco.atualizado||0)>(R.atualizado||0)){R=doBanco;escolherE();LS.setItem(chave(),JSON.stringify(R))}
  else if(R.atualizado)enviarProgresso();
}
/* o que ficou guardado no aparelho: {kits:{...}} (versão nova) ou o texto do líder sozinho (versão de antes) */
function guardadoNoAparelho(){
  var g=null;try{g=JSON.parse(LS.getItem(GUARDADO))}catch(e){}
  if(!g)return null;
  return g.kits?g.kits:(g.grupos?{lider:g}:null);
}
function hoje(){var d=new Date();return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2)}
function somaDias(iso,n){var d=new Date(iso+"T12:00:00");d.setDate(d.getDate()+n);return d.toISOString().slice(0,10)}
function diasEntre(a,b){return Math.round((new Date(b+"T12:00:00")-new Date(a+"T12:00:00"))/864e5)}
function aviso(t){var a=$("#aviso");a.textContent=t;a.classList.add("on");clearTimeout(aviso.t);aviso.t=setTimeout(function(){a.classList.remove("on")},2200)}

/* ---------- moldura ---------- */
function tela(html,opc){
  opc=opc||{};
  document.body.classList.toggle("sem-abas",!!opc.semAbas);
  var b=document.querySelector(".barra");if(b)b.remove();
  app.innerHTML=html;
  if(opc.barra){var d=document.createElement("div");d.className="barra";d.innerHTML=opc.barra;document.body.appendChild(d)}
  document.querySelectorAll("#abas a").forEach(function(a){a.classList.toggle("ativa",a.dataset.aba===opc.aba)});
  var at=document.querySelector('#abas a[data-aba="teste"]');if(at&&E){var feito=!!(E.teste&&E.teste.missao);at.textContent=feito?"Resultado":"Teste";at.setAttribute("href",feito?"#/resultado":"#/teste")}
  if(!opc.manterRolagem)window.scrollTo(0,0);
}
function item(href,num,txt,dir,sub){
  return '<li><a class="item" href="'+href+'">'+(num!==""?'<span class="num">'+num+'</span>':"")+
    '<span class="txt">'+txt+(sub?'<small>'+sub+'</small>':"")+'</span>'+(dir||'<span class="seta">›</span>')+'</a></li>';
}

/* ---------- entrar ---------- */
function telaEntrar(msg){
  $(".conta").hidden=true;marcaDoKit(true);
  var nomeEntrada=(TEXTOS[KIT_DO_LINK]||TEXTOS.lider).nome;
  tela('<div class="entrar"><div class="rot">'+esc(nomeEntrada)+'</div><h1>Entre com o e-mail da compra</h1>'+
    '<p class="mu">Use o mesmo e-mail que você usou na Hotmart.</p>'+
    (CFG.modoTeste?'<p class="peq mu">Versão de teste: qualquer e-mail entra, e o progresso fica só neste aparelho.</p>'+
      '<div class="pergunta-t">Entrar como quem comprou</div><div class="chips" id="tkits">'+
      [["os-dois","Os dois"],["lider","Só o Briefing do Líder"],["ao-comando","Só o Ao Comando"]].map(function(o){
        return '<button type="button" data-v="'+o[0]+'" aria-pressed="'+((LS.getItem("kcd:testeKits")||"os-dois")===o[0])+'">'+o[1]+'</button>'}).join("")+'</div>':"")+
    '<form id="fe"><input type="email" id="em" autocomplete="email" inputmode="email" placeholder="seu@email.com" required>'+
    '<div class="erro" id="er">'+(msg||"")+'</div><button class="btn">Entrar</button></form></div>',{semAbas:true});
  app.querySelectorAll("#tkits button").forEach(function(b){b.onclick=function(){LS.setItem("kcd:testeKits",b.dataset.v);
    app.querySelectorAll("#tkits button").forEach(function(x){x.setAttribute("aria-pressed",x===b)})}});
  $("#fe").onsubmit=function(e){
    e.preventDefault();var v=$("#em").value.trim().toLowerCase();
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)){$("#er").textContent="Confira o e-mail.";return}
    if(!CFG.modoTeste)return entrarPeloBanco(v);
    LS.setItem(SESSAO,v);usarKits(kitsDeTeste());carregar();location.hash="#/";rota();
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
  if(j.status===403)return "O acesso deste e-mail foi encerrado (compra reembolsada ou cancelada). "+linkAjuda();
  if(j.status===404)return "Não encontrei uma compra com esse e-mail. Use o mesmo e-mail da compra na Hotmart. "+linkAjuda();
  return "Não consegui conferir agora. Tente de novo em instantes. "+linkAjuda();
}
function linkAjuda(){return '<a href="https://wa.me/5569981279266?text='+encodeURIComponent("Sargento, comprei o "+(K?TX():(TEXTOS[KIT_DO_LINK]||TEXTOS.lider)).nome+" e não consigo entrar.")+'" target="_blank" rel="noopener" style="color:var(--gold2)">Falar no WhatsApp</a>'}
function sair(){
  enviarJa();
  var t=LS.getItem(TOKEN);if(t&&!CFG.modoTeste)chamar("sair",{token:t},true).catch(function(){});
  LS.removeItem(SESSAO);LS.removeItem(TOKEN);LS.removeItem(GUARDADO);LS.removeItem(KIT_ESCOLHA);E=null;R=null;K=null;
  location.hash="#/";rota();
}

/* ---------- início ---------- */
/* quem comprou os dois kits troca aqui (mesmos botões de escolha do resto do app) */
function trocaKitHtml(){
  var ks=kitsDisponiveis();if(ks.length<2)return "";
  return '<div class="cartao"><div class="rot">Seus kits</div><div class="chips" id="trocakit">'+ks.map(function(k){
    return '<button data-k="'+k+'" aria-pressed="'+(k===ATUAL)+'">'+esc(TEXTOS[k].nome)+'</button>'}).join("")+'</div></div>';
}
function ligarTrocaKit(){app.querySelectorAll("#trocakit button").forEach(function(b){b.onclick=function(){trocarKit(b.dataset.k)}})}
function telaInicio(){
  var t=E.teste;
  /* o briefing fica sempre em primeiro lugar (pedido do dono, 2026-12-28) */
  var topo='<div class="cartao destaque"><div class="rot">Passo 1 · comece sempre por aqui</div><h2>Briefing da missão</h2>'+
    '<p class="mu">Como o aplicativo funciona e o método que está em todos os roteiros.</p>'+
    '<a class="btn" href="#/briefing/0">'+(E.briefingLido?"Rever o briefing":"Ler o briefing")+'</a></div>';
  var missao;
  if(t&&t.missao){
    var r=ROT[t.missao.n];
    missao='<div class="cartao"><div class="rot">Passo 2 · a sua primeira missão</div><h2>'+r.n+' · '+esc(r.titulo)+'</h2>'+
      '<p class="mu">'+esc(t.missao.dia||"")+(t.missao.hora?" · "+esc(t.missao.hora):"")+' · '+TX().lugar+'</p>'+
      '<div class="btns"><a class="btn" href="#/agora/'+r.n+'">Vou ter essa conversa agora</a><a class="btn sec" href="#/resultado">Ver o resultado do meu teste</a><a class="btn sec" href="#/refazer">↻ Refazer o teste</a></div>'+lembreteMissao(t)+'</div>';
  }else{
    missao='<div class="cartao"><div class="rot">Passo 2</div><h2>'+esc(K.teste.subtitulo)+'</h2>'+
      '<p class="mu">O Teste de 2 minutos mostra a conversa que pesa mais. No fim, o resultado já traz os roteiros para você treinar.</p>'+
      '<a class="btn" href="#/teste">Fazer o teste</a></div>';
  }
  var pend=retornosPendentes();
  if(pend.length){var d0=pend[0];missao+='<div class="cartao destaque"><div class="rot">Debriefing · retorno de hoje</div><h2>'+d0.n+' · '+esc(ROT[d0.n].titulo)+'</h2><p class="mu">'+TX().retornoHoje+'</p><a class="btn" href="#/debriefings">Ver o meu debriefing</a></div>'}
  missao=trocaKitHtml()+topo+missao;
  var lidos=Object.keys(E.lidos||{}).filter(function(n){return ROT[n]}).length;
  var dom=Object.keys(E.cartas).filter(function(n){return E.cartas[n].dominada}).length;
  var regs=(E.debriefs||[]).length;
  missao+='<div class="prog"><div><b>'+lidos+'</b><span>de '+nRot()+' roteiros lidos</span></div><div><b>'+dom+'</b><span>de '+nRot()+' cartões dominados</span></div>'+
    '<div><b>'+regs+'</b><span>conversa'+(regs===1?"":"s")+' registrada'+(regs===1?"":"s")+'</span></div><div><b>'+(E.inicio30?diaDo30():0)+'</b><span>de 30 dias</span></div></div>';
  if(!instalado()&&!R.semInstalar&&!E.semInstalar)missao+='<div class="cartao"><div class="rot">Deixe o kit à mão</div><h2>Ponha na tela do celular</h2>'+
    '<p class="mu">Vira um ícone, como um aplicativo, e abre mesmo sem internet depois da primeira vez.</p>'+comoInstalar()+
    '<button class="btn sec" id="seminst" style="margin-top:8px">Agora não</button></div>';
  var fila=filaHoje();
  tela(missao+
    '<ul class="lista">'+
    item("#/roteiros","","Os "+nRot()+" roteiros","","Escolha o grupo e o problema")+
    item("#/treino","","Treino dos cartões","",fila.length?fila.length+" carta"+(fila.length>1?"s":"")+" para hoje":"Treino de hoje feito")+
    item("#/plano","",esc(K.planoTitulo||TX().plano),"",E.inicio30?"Dia "+diaDo30()+" de 30":"Ainda não começou")+
    item("#/debriefings","","Meus debriefings","",resumoDebriefs())+
    item("#/agora","","Vou ter uma conversa agora","","O cartão para ler em 1 minuto")+
    '</ul>',{aba:"inicio"});
  ligarInstalar();ligarTrocaKit();
  var si=$("#seminst");if(si)si.onclick=function(){R.semInstalar=1;salvar();telaInicio()};
}

/* ---------- briefing ---------- */
function telaBriefing(){
  var idx=K.briefing.map(function(b,i){return '<li><a class="item" href="#/briefing/'+i+'"><span class="txt">'+esc(b.titulo)+'</span><span class="seta">›</span></a></li>'}).join("");
  tela('<a class="voltar" href="#/">‹ Início</a><h1>Briefing da missão</h1><ul class="lista">'+idx+'</ul>',{aba:"inicio"});
}
function telaBriefingParte(i){
  var b=K.briefing[i];if(!b)return telaBriefing();
  if(i===K.briefing.length-1&&!E.briefingLido){E.briefingLido=1;salvar()}
  var prox=K.briefing[i+1];
  tela('<a class="voltar" href="#/briefing">‹ Briefing da missão</a><h1>'+esc(b.titulo)+'</h1>'+(i===0?audioHtml("briefing","Boas-vindas do Sargento"):"")+'<div class="texto">'+b.html+'</div>'+
    '<div class="btns">'+(prox?'<a class="btn" href="#/briefing/'+(i+1)+'">'+esc(prox.titulo)+' ›</a>':(E.teste&&E.teste.missao?'<a class="btn" href="#/roteiros">Ir para os roteiros</a>':'<a class="btn" href="#/teste">Fazer o Teste de 2 minutos</a>'))+'</div>',{aba:"inicio"});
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
  var t=destino==="agora"?"Qual conversa você vai ter?":"Os "+nRot()+" roteiros";
  var lis=K.grupos.map(function(g,gi){return item("#/g/"+gi+(destino==="agora"?"/agora":""),"",esc(g.nome),"",g.roteiros.length+" roteiro"+(g.roteiros.length>1?"s":""))}).join("");
  tela('<a class="voltar" href="#/">‹ Início</a><h1>'+t+'</h1>'+(destino==="agora"?"":'<details class="ex"><summary>Como cada roteiro funciona</summary><div class="texto" style="margin-top:10px">'+K.roteirosIntro+'</div></details>')+
    '<div class="campo-f busca"><input id="busca" type="search" autocomplete="off" placeholder="'+esc(TX().busca)+'"></div><div id="resbusca"></div>'+
    '<div id="grupos"><p class="mu">Ou escolha o grupo.</p><ul class="lista">'+lis+'</ul></div>',{aba:destino==="agora"?"inicio":"roteiros"});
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
  tela('<a class="voltar" href="'+(destino==="agora"?"#/agora":"#/roteiros")+'">‹ Grupos</a><div class="rot">'+esc(g.nome)+'</div><h1>Qual é o problema?</h1><ul class="lista">'+lis+'</ul>',{aba:destino==="agora"?"inicio":"roteiros"});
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
var DICA='<p class="dica">O que está em <mark class="pre">amarelo</mark> é seu: troque pelo seu caso. Fale do seu jeito e use só o que servir. A história é opcional.</p>';
function temAmarelo(r){return r.campos.some(function(c){return c.html.indexOf('class="pre"')>=0})}
var TEMPOS=[
  {nome:"Situação",fases:[["Abertura","1ª fase · pergunta ou abertura"],["Situação","2ª fase · a situação em si"],["História","3ª fase · a história"]]},
  {nome:"Missão",fases:[["Missão","O verbo e a frase"]]},
  {nome:"Execução",fases:[["Execução","1ª fase · a execução em si"],["Confirmação","2ª fase · a confirmação"]]},
  {nome:"Debriefing",sub:"o retorno",fases:[["Retorno","Quando você volta ao assunto"]]}
];
var NO_TEMPO={};TEMPOS.forEach(function(t){t.fases.forEach(function(f){NO_TEMPO[f[0]]=1})});
function faseHtml(c,titulo){
  return '<div class="campo'+(c.pula?" pula":"")+'"><div class="fase">'+esc(titulo||c.rotulo)+(c.extra&&c.rotulo!=="Retorno"?' <em>('+esc(c.extra)+')</em>':"")+'</div><div>'+c.html+'</div></div>';
}
function roteiroHtml(r){
  var antes=r.campos.filter(function(c){return !NO_TEMPO[c.rotulo]&&(c.tipo==="passo"||c.tipo==="antes")});
  var h=antes.length?'<div class="cartao texto"><div class="tempo-t">Antes de começar</div>'+antes.map(function(c){return faseHtml(c)}).join("")+'</div>':"";
  TEMPOS.forEach(function(t,ti){
    var fs=t.fases.map(function(f){var c=r.campos.filter(function(x){return x.rotulo===f[0]})[0];return c?faseHtml(c,f[1]):""}).join("");
    if(fs)h+='<div class="cartao texto tempo"><div class="tempo-t"><span>'+(ti+1)+'</span>'+t.nome+(t.sub?' <em>('+t.sub+')</em>':"")+'</div>'+fs+'</div>';
  });
  var resto=r.campos.filter(function(c){return c.tipo==="porque"||c.tipo==="evite"||c.tipo==="reacao"});
  if(resto.length)h+='<div class="cartao texto">'+resto.map(function(c){return faseHtml(c)}).join("")+'</div>';
  return h;
}
function telaRoteiro(n){
  var r=ROT[n];if(!r)return telaGrupos();
  E.lidos=E.lidos||{};E.lidos[n]=1;salvar();
  var gi=GRUPO_DE[n];
  tela('<a class="voltar" href="#/g/'+gi+'">‹ '+esc(K.grupos[gi].nome)+'</a>'+
    '<div class="rot">Roteiro '+n+' de '+nRot()+'</div><h1>'+esc(r.titulo)+'</h1>'+audioHtml(String(n),"Ouça o Sargento neste roteiro")+
    (temAmarelo(r)?(preparado(n)?'<p class="dica">Esta é a <mark class="pre seu">sua conversa</mark>, já com o seu caso.</p>':DICA)+
      '<a class="btn sec" href="#/preparar/'+n+'" style="margin-bottom:14px">✎ '+(preparado(n)?"Editar a minha conversa":"Preparar a minha conversa")+'</a>':"")+
    (r.nota?'<div class="nota">'+r.nota+'</div>':"")+
    seu(n,roteiroHtml(r))+
    '<div class="cartao bolso-bloco"><div class="tempo-t">Cartão de bolso <em>(você pode treinar isso)</em></div>'+seu(n,bolsoHtml(n))+
    '<a class="btn" href="#/carta/'+n+'" style="margin-top:14px">Treinar este cartão</a></div>'+
    '<div class="btns"><a class="btn sec" href="#/agora/'+n+'">Vou ter essa conversa agora</a>'+(TX().semWhats[n]?"":'<a class="btn sec" href="#/whats/'+n+'">Enviar pelo WhatsApp</a>')+'<a class="btn sec" href="#/debriefing/'+n+'">Tive essa conversa · registrar o debriefing</a></div>'+
    '<div class="navr">'+(ROT[n-1]?'<a class="btn sec" href="#/r/'+(n-1)+'">‹ '+(n-1)+'</a>':'<span></span>')+(ROT[n+1]?'<a class="btn sec" href="#/r/'+(n+1)+'">'+(n+1)+' ›</a>':'<span></span>')+'</div>',
    {aba:"roteiros"});
}
/* antes da conversa real: a carta já virada */
function telaAgora(n){
  var r=ROT[n];if(!r)return telaGrupos("agora");
  tela('<a class="voltar" href="#/g/'+GRUPO_DE[n]+'/agora">‹ Voltar</a><div class="rot">Leia em 1 minuto</div><h1>'+n+' · '+esc(r.titulo)+'</h1>'+audioHtml(String(n),"Ouça antes de entrar na sala")+DICA+
    (r.nota?'<div class="nota">'+r.nota+'</div>':"")+
    '<div class="cartao destaque">'+seu(n,bolsoHtml(n))+'</div>'+
    '<details class="ex"><summary>O roteiro inteiro</summary><div class="texto" style="margin-top:8px">'+seu(n,r.campos.map(campoHtml).join(""))+'</div></details>'+
    '<div class="btns">'+(temAmarelo(r)?'<a class="btn sec" href="#/preparar/'+n+'">✎ '+(preparado(n)?"Editar a minha conversa":"Preparar a minha conversa")+'</a>':"")+
    (TX().semWhats[n]?"":'<a class="btn sec" href="#/whats/'+n+'">Enviar pelo WhatsApp</a>')+'<a class="btn sec" href="#/debriefing/'+n+'">Tive essa conversa · registrar o debriefing</a></div>',
    {aba:"inicio"});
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
function telaWhats(n){
  var r=ROT[n];if(!r)return telaGrupos();
  var txt=textoWhats(n), falta=/\[[^\]]+\]/.test(txt);
  tela('<a class="voltar" href="#/r/'+n+'">‹ Roteiro '+n+'</a><div class="rot">Enviar pelo WhatsApp</div><h1>'+esc(r.titulo)+'</h1>'+
    '<p class="dica">Ao vivo funciona melhor: por mensagem, a pessoa lê sem o seu tom de voz. Se for mandar, a conversa já está pronta, só com as falas, na ordem do briefing.</p>'+
    (falta?'<p class="mu peq">O que está entre [colchetes] é do exemplo: troque pelo seu caso aqui no texto ou em "Preparar a minha conversa".</p>':"")+
    '<div class="campo-f"><label for="wtxt">A mensagem (você pode mudar o que quiser)</label><textarea id="wtxt" rows="14">'+esc(txt)+'</textarea></div>'+
    '<div class="btns"><button class="btn" id="wenvia">Abrir no WhatsApp</button><button class="btn sec" id="wcopia">Copiar o texto</button></div>'+
    '<p class="peq mu">O WhatsApp abre e você escolhe a pessoa. Depois, registre o debriefing.</p>',{aba:"roteiros"});
  $("#wenvia").onclick=function(){window.open("https://wa.me/?text="+encodeURIComponent($("#wtxt").value),"_blank")};
  $("#wcopia").onclick=function(){var v=$("#wtxt").value;(navigator.clipboard?navigator.clipboard.writeText(v):Promise.reject()).then(function(){aviso("Texto copiado")},function(){$("#wtxt").select();document.execCommand("copy");aviso("Texto copiado")})};
}

/* ---------- Lembretes: pôr na agenda do celular ou no Google Agenda ---------- */
function isoDoDia(txt){ /* "amanhã 29/12" -> 2026-12-29 */
  var m=/(\d{2})\/(\d{2})/.exec(txt||"");if(!m)return null;
  var a=+hoje().slice(0,4), iso=a+"-"+m[2]+"-"+m[1];
  if(diasEntre(hoje(),iso)<-180)iso=(a+1)+"-"+m[2]+"-"+m[1];
  return iso;
}
function lembrete(titulo,iso,hora,detalhe){
  if(!iso)return "";
  var d=iso.replace(/-/g,""), h=/^(\d{1,2})h(\d{2})?/.exec(hora||""), ini, fim, g, ics;
  function dois(x){return ("0"+x).slice(-2)}
  if(h){var hh=+h[1],mm=+(h[2]||0),f=hh*60+mm+30;ini=d+"T"+dois(hh)+dois(mm)+"00";fim=d+"T"+dois(Math.floor(f/60))+dois(f%60)+"00";
    g=ini+"/"+fim;ics="DTSTART:"+ini+"\r\nDTEND:"+fim;}
  else{var am=somaDias(iso,1).replace(/-/g,"");g=d+"/"+am;ics="DTSTART;VALUE=DATE:"+d+"\r\nDTEND;VALUE=DATE:"+am;}
  var google="https://calendar.google.com/calendar/render?action=TEMPLATE&text="+encodeURIComponent(titulo)+"&dates="+g+"&details="+encodeURIComponent(detalhe||"");
  var cal="BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Briefing do Lider//PT\r\nBEGIN:VEVENT\r\nUID:"+d+"-"+Math.random().toString(36).slice(2)+"@briefingdolider\r\nDTSTAMP:"+hoje().replace(/-/g,"")+"T000000\r\n"+ics+
    "\r\nSUMMARY:"+titulo.replace(/[,;]/g," ")+"\r\nDESCRIPTION:"+(detalhe||"").replace(/[,;]/g," ")+"\r\nBEGIN:VALARM\r\nTRIGGER:-PT30M\r\nACTION:DISPLAY\r\nDESCRIPTION:"+titulo.replace(/[,;]/g," ")+"\r\nEND:VALARM\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n";
  return '<div class="lembrete"><span class="peq mu">Lembrete:</span> <a href="data:text/calendar;charset=utf-8,'+encodeURIComponent(cal)+'" download="lembrete.ics">Agenda do celular</a> · <a href="'+google+'" target="_blank" rel="noopener">Google Agenda</a></div>';
}
function lembreteMissao(t){
  var r=ROT[t.missao.n];
  return lembrete("Missão: conversa "+r.n+" · "+r.titulo,isoDoDia(t.missao.dia),t.missao.hora,TX().lembreteMissao);
}

/* ---------- Debriefing: a volta da missão ---------- */
var COMO=["Foi bem","Mais ou menos","Foi difícil"];
var RETORNO=[["em 3 dias",3],["em 1 semana",7],["em 2 semanas",14]];
function dataBR(iso){return iso?iso.split("-").reverse().slice(0,2).join("/"):""}
function telaDebriefing(n){
  var r=ROT[n];if(!r)return telaGrupos();
  var F={como:null,ret:7};
  tela('<a class="voltar" href="#/r/'+n+'">‹ Roteiro '+n+'</a><div class="rot">Debriefing · a volta da missão</div><h1>'+esc(r.titulo)+'</h1>'+
    '<p class="mu">Como na volta de uma missão: o que deu certo, o que ajustar e quando você volta ao assunto. Ninguém procura culpado.</p>'+
    '<div class="pergunta-t">Como foi a conversa?</div><div class="chips" id="fcomo">'+COMO.map(function(v){return '<button data-v="'+v+'" aria-pressed="false">'+v+'</button>'}).join("")+'</div>'+
    '<div class="campo-f"><label for="fforte">Ponto forte: o que deu certo e precisa se repetir</label><textarea id="fforte" rows="3"></textarea></div>'+
    '<div class="campo-f"><label for="fmelhor">Oportunidade de melhoria: o que ajustar na próxima</label><textarea id="fmelhor" rows="3"></textarea></div>'+
    '<div class="campo-f"><label for="fcomb">O que ficou combinado</label><input id="fcomb" autocomplete="off"></div>'+
    '<div class="pergunta-t">'+TX().retornoPergunta+'</div><div class="chips" id="fret">'+RETORNO.map(function(v){return '<button data-v="'+v[1]+'" aria-pressed="'+(v[1]===7)+'">'+v[0]+'</button>'}).join("")+'</div>'+
    '<div class="btns"><button class="btn" id="fsalva">Salvar o debriefing</button></div>',{aba:"inicio"});
  app.querySelectorAll("#fcomo button").forEach(function(b){b.onclick=function(){F.como=b.dataset.v;app.querySelectorAll("#fcomo button").forEach(function(x){x.setAttribute("aria-pressed",x===b)})}});
  app.querySelectorAll("#fret button").forEach(function(b){b.onclick=function(){F.ret=+b.dataset.v;app.querySelectorAll("#fret button").forEach(function(x){x.setAttribute("aria-pressed",x===b)})}});
  $("#fsalva").onclick=function(){
    E.debriefs=E.debriefs||[];
    E.debriefs.unshift({n:n,data:hoje(),como:F.como,forte:$("#fforte").value.trim(),melhoria:$("#fmelhor").value.trim(),
      combinado:$("#fcomb").value.trim(),retorno:somaDias(hoje(),F.ret),feito:false});
    salvar();aviso("Debriefing salvo");location.hash="#/debriefings"};
}
function retornosPendentes(){return (E.debriefs||[]).filter(function(d){return !d.feito&&d.retorno<=hoje()})}
function resumoDebriefs(){
  var ds=E.debriefs||[];if(!ds.length)return "Depois de cada conversa, o que deu certo e o que ajustar";
  var p=retornosPendentes().length;
  return ds.length+" conversa"+(ds.length>1?"s":"")+" registrada"+(ds.length>1?"s":"")+(p?" · "+p+" retorno"+(p>1?"s":"")+" para fazer":"");
}
function telaDebriefings(){
  var ds=E.debriefs||[];
  var lis=ds.map(function(d,i){var r=ROT[d.n];var vence=!d.feito&&d.retorno<=hoje();
    return '<div class="cartao'+(vence?" destaque":"")+'"><div class="rot">'+dataBR(d.data)+(d.como?" · "+esc(d.como):"")+'</div><h2>'+d.n+' · '+esc(r?r.titulo:"")+'</h2>'+
      (d.forte?'<div class="campo"><div class="fase">Ponto forte</div><div>'+esc(d.forte)+'</div></div>':"")+
      (d.melhoria?'<div class="campo"><div class="fase">Oportunidade de melhoria</div><div>'+esc(d.melhoria)+'</div></div>':"")+
      (d.combinado?'<div class="campo"><div class="fase">Combinado</div><div>'+esc(d.combinado)+'</div></div>':"")+
      '<div class="campo"><div class="fase">Retorno</div><div>'+(d.feito?"Feito ✓":(vence?"<strong>"+TX().retornoVence+"</strong> (era "+dataBR(d.retorno)+")":"Marcado para "+dataBR(d.retorno)))+'</div></div>'+
      (d.feito?"":lembrete("Retorno: conversa "+d.n+" · "+(r?r.titulo:""),d.retorno,"",TX().lembreteRetorno)+
        '<button class="btn sec" data-feito="'+i+'" style="margin-top:10px">Fiz o retorno</button>')+'</div>'}).join("");
  tela('<a class="voltar" href="#/">‹ Início</a><h1>Meus debriefings</h1>'+
    (ds.length?'<p class="mu">Cada conversa que você teve, com o ponto forte, a melhoria e o dia de voltar ao assunto.</p>'+lis:
      '<p class="mu">Ainda não há conversa registrada. Depois de ter uma conversa, abra o roteiro e toque em "Tive essa conversa · registrar o debriefing".</p><a class="btn" href="#/roteiros">Ir para os roteiros</a>'),{aba:"inicio"});
  app.querySelectorAll("[data-feito]").forEach(function(b){b.onclick=function(){E.debriefs[+b.dataset.feito].feito=true;salvar();aviso("Retorno feito");telaDebriefings()}});
}

/* ---------- Teste de 2 minutos ---------- */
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
  var topo='<a class="voltar" href="#/">‹ Início</a><div class="rot">'+esc(K.teste.titulo)+'</div><div class="progresso"><b style="width:'+(T.passo*100/etapas().length)+'%"></b></div><h2>Passo '+p.n+' · '+esc(p.titulo)+'</h2>';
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
    var dias=[],d=new Date();var nomes=["domingo","segunda","terça","quarta","quinta","sexta","sábado"];
    for(var k=0;k<7;k++){var dd=new Date(d);dd.setDate(d.getDate()+k);
      dias.push((k===0?"hoje":k===1?"amanhã":nomes[dd.getDay()])+" "+("0"+dd.getDate()).slice(-2)+"/"+("0"+(dd.getMonth()+1)).slice(-2))}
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
  tela(topo+h,{aba:"teste",semAbas:true,barra:barra,manterRolagem:true});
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
  tela('<a class="voltar" href="#/">‹ Início</a><div class="rot">'+esc(K.teste.titulo)+' · feito em '+t.feitoEm.split("-").reverse().join("/")+'</div><h1>Resultado do meu teste</h1>'+
    '<a class="btn sec" href="#/refazer" style="margin:0 0 14px">↻ Refazer o teste</a>'+
    '<div class="cartao destaque"><div class="rot">A sua primeira missão</div><h2>'+r.n+' · '+esc(r.titulo)+'</h2>'+
    '<p class="mu">'+esc(t.missao.dia||"")+(t.missao.hora?" · "+esc(t.missao.hora):"")+' · '+TX().lugar+'</p>'+
    '<div class="btns"><a class="btn" href="#/r/'+r.n+'">Abrir o roteiro '+r.n+'</a><a class="btn sec" href="#/treino">Treinar os meus cartões</a></div>'+lembreteMissao(t)+'</div>'+
    (t.horas?'<div class="cartao"><div class="horas">'+(t.horas*t.semanas)+'</div><p style="text-align:center;margin:0"><strong>'+(t.horas*t.semanas===1?"hora":"horas")+' que você já pagou</strong> adiando a conversa</p></div>':"")+
    '<h2 style="margin-top:22px">Os roteiros para você treinar</h2><p class="mu">Na ordem do que pesa mais. Toque no roteiro para abrir.</p>'+legenda+lis+
    '<div class="btns"><a class="btn sec" href="#/refazer">↻ Refazer o teste</a></div>',{aba:"teste"});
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
function telaTreino(){
  var fila=filaHoje(), dom=Object.keys(E.cartas).filter(function(n){return E.cartas[n].dominada}).length;
  var marcadas=(E.teste&&E.teste.roteiros)||[];
  var monte=K.grupos.map(function(g){return '<div class="rot" style="margin-top:18px">'+esc(g.nome)+'</div><ul class="lista">'+
    g.roteiros.map(function(r){var c=E.cartas[r.n];
      var sub=c?(c.dominada?"":"Volta "+(c.volta<=hoje()?"hoje":"em "+c.volta.split("-").reverse().slice(0,2).join("/"))):(marcadas.indexOf(r.n)>=0?"Do seu teste":"");
      return item("#/carta/"+r.n,r.n,esc(r.titulo),seloCarta(r.n),sub)}).join("")+'</ul>'}).join("");
  tela('<h1>Treino dos cartões</h1>'+
    '<div class="cartao destaque"><div class="rot">Treino de hoje · 2 minutos</div>'+
    (fila.length?'<p>'+fila.length+' carta'+(fila.length>1?"s":"")+': '+fila.map(function(n){return n}).join(", ")+'</p><button class="btn" id="comeca">Começar</button>'
      :'<p>Treino de hoje feito. Amanhã tem mais.</p>')+
    '<p class="peq mu" style="margin:12px 0 0">Cartas dominadas: '+dom+' de '+nRot()+' · dias de treino: '+E.diasTreino.length+'</p></div>'+
    '<p class="mu">Ou escolha uma carta do monte.</p>'+monte,{aba:"treino"});
  var b=$("#comeca");if(b)b.onclick=function(){E.treinoDia=hoje();E.filaDia=fila;salvar();location.hash="#/carta/"+fila[0]+"/treino"};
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
  var fem=/^(Situação|História|Missão|Execução|Confirmação|Abertura)$/.test(rot);
  var masc=/^(Retorno)$/.test(rot);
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
  var barra=resto.length?'<a class="btn" href="#/carta/'+resto[0]+'/treino">Próxima carta</a>':'<a class="btn" href="#/treino">'+(modo?"Treino de hoje feito":"Voltar ao monte")+'</a>';
  tela('<div class="rot">Carta '+n+'</div><h1>Lembrou '+lembrou+' de '+ps.length+' passos</h1>'+
    (E.cartas[n].dominada?'<p><span class="selo ouro">Carta dominada</span></p>':'<p class="mu">Acertando os '+ps.length+' passos em 3 treinos seguidos, a carta fica dominada.</p>')+
    '<div class="cartao texto"><div class="problema" style="font:600 22px/1.2 var(--tit);margin-bottom:8px">'+esc(r.titulo)+'</div>'+r.campos.filter(function(c){return c.tipo!=="antes"}).map(campoHtml).join("")+'</div>',
    {semAbas:true,barra:barra,aba:"treino"});
  C={};
}

/* ---------- Os 30 dias ---------- */
function diaDo30(){return Math.min(30,diasEntre(E.inicio30,hoje())+1)}
function telaPlano(){
  var P=K.plano, sem=E.inicio30?Math.min(4,Math.floor((diaDo30()-1)/7)+1):0;
  var lis=P.semanas.map(function(s){var f=!!E.semanas[s.n];
    var extra=s.n===1?'<a class="peq" href="#/teste" style="color:var(--gold2)">Fazer o teste</a> · ':"";
    var lk=TX().planoLinks[s.n], rn=lk==="segunda"?(E.teste&&E.teste.roteiros&&E.teste.roteiros[1]):lk;
    if(rn&&ROT[rn])extra='<a class="peq" href="#/r/'+rn+'" style="color:var(--gold2)">Abrir o roteiro '+rn+'</a> · ';
    return '<div class="semana'+(s.n===sem?" atual":"")+(f?" feita":"")+'"><span class="sn">'+s.n+'</span><div><div class="rot">Semana '+s.n+(s.n===sem?" · agora":"")+'</div><div>'+s.html+'</div>'+
      (E.inicio30?'<div class="acao">'+extra+'<button data-s="'+s.n+'">'+(f?"Cumprida":"Marcar como cumprida")+'</button></div>':"")+'</div></div>'}).join("");
  tela('<h1>'+esc(K.planoTitulo||TX().plano)+'</h1><div class="texto">'+P.intro+'</div>'+
    (E.inicio30?'<div class="cartao"><div class="rot">Você está no</div><div class="dia30">Dia '+diaDo30()+' <span class="mu" style="font-size:20px">de 30</span></div></div>'
      :'<div class="btns"><button class="btn" id="comeca30">Começar os 30 dias hoje</button></div>')+
    lis+'<div class="texto">'+P.fecho+'</div>'+blocoFeedback(),{aba:"plano"});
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
    (F.conversa?" A conversa que mais ajudou: "+F.conversa+" · "+ROT[F.conversa].titulo+".":"");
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

/* ---------- conta ---------- */
function telaConta(){
  tela('<h1>Conta</h1><div class="cartao"><div class="rot">Entrou com</div><p>'+esc(email())+'</p></div>'+trocaKitHtml()+
    '<div class="btns"><button class="btn sec" id="sair">Sair</button>'+
    (CFG.modoTeste?'<button class="btn sec" id="zera">Apagar o progresso deste teste</button>':"")+'</div>'+
    '<div class="cartao"><div class="rot">Na tela do celular</div>'+(instalado()?'<p class="mu">O kit já está instalado neste aparelho.</p>':comoInstalar())+'</div>'+
    '<p class="peq mu">'+kitsDisponiveis().map(function(k){return esc(TEXTOS[k].nome)}).join(" · ")+' · Sargento Bittencourt</p>',{aba:""});
  ligarInstalar();ligarTrocaKit();
  $("#sair").onclick=sair;
  var z=$("#zera");if(z)z.onclick=function(){if(!z.dataset.certo){z.dataset.certo=1;z.textContent="Toque de novo para apagar";return}LS.removeItem(chave());carregar();aviso("Progresso apagado");location.hash="#/"};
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
  var a=p[0], b=p[1], c=p[2];
  if(a!=="teste"&&T.passo&&!(E.teste&&E.teste.missao))T={};
  if(a!=="carta")C={};
  switch(a){
    case "": return telaInicio();
    case "briefing": return b!==undefined?telaBriefingParte(+b):telaBriefing();
    case "roteiros": return telaGrupos();
    case "g": return telaGrupo(+b,c);
    case "r": return telaRoteiro(+b);
    case "agora": return b?telaAgora(+b):telaGrupos("agora");
    case "teste": return telaTeste();
    case "resultado": return telaTesteFeito();
    case "preparar": return telaPreparar(+b);
    case "debriefing": return telaDebriefing(+b);
    case "debriefings": return telaDebriefings();
    case "whats": return telaWhats(+b);
    case "refazer": testeNovo();history.replaceState(null,"",location.pathname+location.search+"#/teste");return telaTeste();
    case "treino": return telaTreino();
    case "carta": return telaCarta(+b,c==="treino");
    case "plano": return telaPlano();
    case "conta": return telaConta();
    default: return telaInicio();
  }
}
window.addEventListener("hashchange",rota);

/* ---------- começo ---------- */
/* telas guardadas no aparelho (só no site) */
if("serviceWorker" in navigator&&!CFG.modoTeste&&location.protocol==="https:"){
  window.addEventListener("load",function(){navigator.serviceWorker.register("sw.js").catch(function(){})});
}
/* instalar na tela do celular */
var pedidoInstalar=null;
window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();pedidoInstalar=e;if(pronto&&E&&(location.hash==="#/"||!location.hash))rota()});
window.addEventListener("appinstalled",function(){pedidoInstalar=null;aviso("Pronto: o kit está na sua tela")});
function instalado(){return (window.matchMedia&&matchMedia("(display-mode: standalone)").matches)||navigator.standalone===true}
function comoInstalar(){
  if(pedidoInstalar)return '<button class="btn" id="instala">Pôr na tela do celular</button>';
  if(/iPhone|iPad|iPod/i.test(navigator.userAgent))return '<p class="mu">No Safari, toque em <b>Compartilhar</b> (o quadrado com a seta para cima) e depois em <b>Adicionar à Tela de Início</b>.</p>';
  return '<p class="mu">No Chrome, toque nos <b>3 pontinhos</b> (⋮) no canto de cima e depois em <b>Adicionar à tela inicial</b> ou <b>Instalar app</b>.</p>';
}
function ligarInstalar(){var b=$("#instala");if(b)b.onclick=function(){pedidoInstalar.prompt();pedidoInstalar.userChoice.then(function(){pedidoInstalar=null;rota()})}}

/* modo de teste: os kits vêm de conteudo.js e conteudo-ao-comando.js; o botão da entrada escolhe qual "compra" simular */
function kitsDeTeste(){
  var todos=window.KITS||{lider:window.KIT}, q=LS.getItem("kcd:testeKits")||"os-dois", m={};
  ORDEM_KITS.forEach(function(k){if(todos[k]&&(q==="os-dois"||q===k))m[k]=todos[k]});
  if(!Object.keys(m).length)m=todos;
  return m;
}
function iniciar(){
  if(CFG.modoTeste){
    if(window.KITS||window.KIT){usarKits(kitsDeTeste());pronto=true;return rota()} /* versão de uma página só (link de teste) */
    return carregarScript("conteudo.js").then(function(){
      return carregarScript("conteudo-ao-comando.js").catch(function(){});
    }).then(function(){usarKits(kitsDeTeste());pronto=true;rota()},
      function(){tela('<div class="entrar"><h1>Não achei o conteudo.js</h1><p class="mu">Rode python gerar_conteudo.py --local.</p></div>',{semAbas:true})});
  }
  if(CFG.simular)CFG.funcao="/functions/v1/kit";
  var t=LS.getItem(TOKEN);
  if(!t){pronto=true;return rota()}
  tela('<p class="mu" style="margin-top:20vh;text-align:center">Abrindo o kit...</p>',{semAbas:true});
  chamar("abrir",{token:t}).then(function(j){
    pronto=true;
    if(j.ok){receberKit(j);return rota()}
    if(j.status===401||j.status===403||j.status===404){
      LS.removeItem(TOKEN);LS.removeItem(SESSAO);LS.removeItem(GUARDADO);
      return telaEntrar(j.status===403?"O acesso deste e-mail foi encerrado (compra reembolsada ou cancelada). "+linkAjuda():"Entre de novo com o e-mail da compra.");
    }
    tela('<div class="entrar"><h1>Não consegui abrir o kit</h1><p class="mu">Confira a internet e tente de novo.</p><button class="btn" onclick="location.reload()">Tentar de novo</button></div>',{semAbas:true});
  },function(){
    /* sem internet: abre com a última versão guardada neste aparelho */
    var g=guardadoNoAparelho();
    if(g&&email()){usarKits(g);carregar();pronto=true;rota();aviso("Sem internet: abrindo a versão guardada");return}
    tela('<div class="entrar"><h1>Sem internet</h1><p class="mu">O kit precisa de internet para abrir. Confira a conexão e tente de novo.</p><button class="btn" onclick="location.reload()">Tentar de novo</button></div>',{semAbas:true});
  });
}
iniciar();
})();
