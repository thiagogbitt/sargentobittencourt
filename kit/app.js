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
        sub:"1 hora, uma vez por mês",pauta:["O número do mês contra a meta","O que funcionou e vamos repetir","O que não funcionou e o que muda","A meta e o foco do próximo mês","Quem faz o quê, até quando"]},
      /* 2027-01-02 (pedido do dono): mais modelos comuns de reunião, para escolher na hora de marcar */
      feedback:{nome:"Feedback individual",assunto:"Feedback individual",com:"",rep:"nao",hora:"10:00",dur:30,
        sub:"30 minutos, a dois",pauta:["Como você está?","O que você fez bem desde a última conversa","Um ponto para a gente ajustar juntos","O que você precisa de mim","O que combinamos e até quando"]},
      meta:{nome:"Alinhamento de meta",assunto:"Alinhamento da meta",com:"A equipe",rep:"nao",hora:"09:00",dur:30,
        sub:"30 minutos, com a equipe",pauta:["Onde estamos contra a meta","O que está ajudando","O que está travando","O que cada um faz nesta semana","Quando a gente volta a olhar o número"]},
      novato:{nome:"Funcionário novo",assunto:"Integração do funcionário novo",com:"",rep:"nao",hora:"09:00",dur:45,
        sub:"45 minutos, no primeiro dia",pauta:["Boas-vindas e apresentação do time","Como o nosso time trabalha","O que se espera nos primeiros 30 dias","Quem procurar para cada dúvida","Como você está se sentindo até aqui"]},
      crise:{nome:"Crise ou problema",assunto:"Reunião de crise",com:"A equipe",rep:"nao",hora:"10:00",dur:30,
        sub:"30 minutos, assim que der",pauta:["O que aconteceu, só os fatos","O que já foi feito","O que fazemos agora e quem faz","Como avisamos quem precisa saber","Quando a gente se fala de novo"]},
      retro:{nome:"Retrospectiva do mês",assunto:"Retrospectiva do mês",com:"A equipe",rep:"mensal",hora:"16:00",dur:45,
        sub:"45 minutos, uma vez por mês",pauta:["O que deu certo e vamos repetir","O que não deu certo","O que a gente aprendeu","Uma coisa para mudar no próximo mês","Quem se destacou e merece o reconhecimento"]},
      plano:{nome:"Planejamento da semana",assunto:"Planejamento da semana",com:"A equipe",rep:"semanal",hora:"08:30",dur:20,diaSemana:1,
        sub:"20 minutos, toda segunda",pauta:["As 3 prioridades da semana","Quem faz o quê","O que pode atrasar e como a gente evita","Quem precisa de ajuda"]}
    },
    curtos:{diaria:"Diária",individual:"Semanal 1:1",mensal:"Mensal",feedback:"Feedback individual",meta:"Alinhamento de meta",novato:"Funcionário novo",crise:"Crise ou problema",retro:"Retrospectiva do mês",plano:"Planejamento da semana"},
    introPassos:[["Descubra","O Teste de 2 minutos mostra qual conversa está pesando mais na sua equipe."],["Prepare","Abra o roteiro, troque o amarelo pelo seu caso e leia o resumo antes de entrar na sala."],["Volte","Depois da conversa, conte como foi. O app marca o retorno e te lembra no dia."]],
    introEx:{n:1,ele:"Não é culpa minha, é o ônibus que atrasa.",naoI:0},
    introTempos:[["Situação","Abra a porta e diga o fato, sem opinião."],["Missão","Um verbo e uma frase que fala do time."],["Execução","Perguntas para vocês acharem a saída juntos."],["Retorno","Dias depois, você volta ao assunto."]]
    },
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
      ["Bem-vindo ao app Ao Comando","Aqui estão os roteiros para as conversas difíceis com o seu chefe: o que dizer, em que ordem e como chegar sempre com a proposta."],
      ["Comece pela tela Hoje","Ela mostra a sua próxima missão, em um botão só. Faça o que ela pede e volte no dia seguinte."],
      ["Marque e acompanhe","Na Agenda você marca as conversas com o chefe. Na Evolução você vê o que já fez e o seu nível subir, do 1 ao 5."]
    ],
    comPadrao:"Meu chefe",
    modelos:{
      contas:{nome:"Prestação de contas semanal",assunto:"Prestação de contas ao chefe",com:"Meu chefe",rep:"semanal",hora:"10:00",dur:15,roteiro:10,diaSemana:5,
        sub:"15 minutos, toda semana, antes de ele perguntar",pauta:["O que fiz","O que está em risco","O próximo passo"]},
      limites:{nome:"Revisão mensal dos limites",assunto:"Revisão dos limites combinados",com:"Meu chefe",rep:"mensal",hora:"10:00",dur:30,roteiro:1,
        sub:"30 minutos, uma vez por mês",pauta:["O que decidi sozinho neste mês","O que levei ao chefe e por quê","O que proponho passar para mim"]}
    },
    curtos:{contas:"Prestação de contas",limites:"Revisão dos limites"},
    introPassos:[["Descubra","O Teste de 2 minutos mostra qual conversa com o seu chefe está pesando mais."],["Prepare","Abra o roteiro, troque o amarelo pelo seu caso e chegue sempre com a proposta."],["Volte","Depois da conversa, conte como foi. O app marca o retorno e te lembra no dia."]],
    introEx:{n:1,ele:"Agora não dá, estou sem tempo.",naoI:1},
    introTempos:[["Fato","Abra a porta e diga o que está acontecendo, sem reclamar."],["Posição","O que você pensa, numa frase."],["Proposta","A solução que você traz, pronta para ele dizer sim."],["Compromisso","O que você entrega e quando volta a falar."]]
    }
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
  var t=TX(), m=$(".marca");if(m)m.innerHTML=t.marca+(KIT==="lider"?'<span class="selo3c" aria-hidden="true"><i class="c0"></i><i class="c1"></i><i class="c2"></i>3C</span>':"");
  document.title=t.nome+" · Sargento Bittencourt";
  var ap=document.querySelector('meta[name="apple-mobile-web-app-title"]');if(ap)ap.setAttribute("content",t.nome);
  /* a 2ª aba: a Equipe no Briefing do Líder; o Chefe (limites e relatório) no Ao Comando */
  var a2=document.querySelector('#abas [data-aba="equipe"]');
  if(a2&&KIT!=="lider"){a2.href="#/chefe";var s=a2.querySelector("span");if(s)s.textContent="Chefe"}
}
/* como o app chama a pessoa (pedido do dono, 2027-01-02) e as iniciais do círculo da Conta */
function nomeL(){return (E&&E.nome)||(KIT==="lider"?"líder":"")}
function iniciais(t){t=String(t||"").trim();if(!t)return "·";var p=t.split(/[\s@._-]+/).filter(Boolean);return ((p[0]||"").charAt(0)+((p[1]||"").charAt(0)||"")).toUpperCase()}
function saudacao(){var h=new Date().getHours();return h<12?"Bom dia":h<18?"Boa tarde":"Boa noite"}
function ola(){var n=E&&E.nome;return saudacao()+(n?", "+n:"")+"."}
var IC={
  play:'<svg viewBox="0 0 24 24"><path d="M7 5l12 7-12 7z"/></svg>',
  cal:'<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
  zap:'<svg viewBox="0 0 24 24"><path d="M4 20l1.5-4A8 8 0 1 1 8 18.5z"/></svg>',
  ok:'<svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg>',
  card:'<svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="3"/><path d="M9 8h6M9 12h6"/></svg>',
  pes:'<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="3.5"/><path d="M5 20c0-3.9 3.1-7 7-7s7 3.1 7 7"/></svg>',
  mais:'<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  lapis:'<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
  lupa:'<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
  info:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
  zapCheio:'<svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.3-.5 0-1 .2-3.2-.7-2.7-1.1-4.4-3.9-4.5-4-.1-.2-1.1-1.5-1.1-2.8 0-1.3.7-2 1-2.3.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.2z"/></svg>'
};
function atalho(href,ic,txt){return '<a class="atalho" href="'+href+'">'+IC[ic]+esc(txt)+'</a>'}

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
  E.agenda.atas=E.agenda.atas||{}; /* versão 5: a pauta marcada, as notas e os combinados de cada reunião ("id|dia") */
  E.debriefs=E.debriefs||[];
  /* o histórico dos testes (para o antes e depois) começa com o teste que já estava feito */
  if(!E.testes){E.testes=[];if(E.teste&&E.teste.resultados&&K)E.testes.push(resumoTeste(E.teste))}
  if(KIT==="lider"){E.equipe=E.equipe||[];E.planos3c=E.planos3c||[]}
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
  var at=Object.keys(E.agenda.atas).sort(function(a,b){return a.split("|")[1]<b.split("|")[1]?-1:1});
  at.slice(0,Math.max(0,at.length-300)).forEach(function(k){delete E.agenda.atas[k]});
  if(E.debriefs.length>300)E.debriefs=E.debriefs.slice(0,300);
  if(E.testes.length>12)E.testes=[E.testes[0]].concat(E.testes.slice(-11));
  if(E.relatorios){var rs=Object.keys(E.relatorios).sort();rs.slice(0,Math.max(0,rs.length-26)).forEach(function(k){delete E.relatorios[k]})}
  if(E.planos3c&&E.planos3c.length>80)E.planos3c=E.planos3c.slice(0,80);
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
  /* Plano 3C: a função nova manda "modulos" (vazio para quem não comprou); a antiga não manda, e fica o que estava guardado */
  if(KIT==="lider")usar3c(j.modulos?j.modulos["plano-3c"]:guardado3());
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
  var av=$(".conta");if(av&&E)av.textContent=iniciais(E.nome||email());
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
  LS.removeItem(SESSAO);LS.removeItem(TOKEN);LS.removeItem(GUARDADO);LS.removeItem(PRE+"3c-teste");usar3c(null);E=null;K=null;
  location.hash="#/";rota();
}

/* ---------- primeiro acesso (versão 5, prévia aprovada pelo dono em 2027-01-02) ----------
   boas-vindas, como você quer ser chamado, os 3 passos, como ler um roteiro, o segredo do kit,
   a equipe (só no Briefing do Líder) e o Teste de 2 minutos. Depois, o Hoje mostra os Primeiros passos. */
function irPara(h){if(location.hash===h)rota();else location.hash=h}
function fimIntro(destino){E.introVista=1;salvar();irPara(destino||"#/")}
var ESCUDO='<img class="escudo" src="icone.svg" alt="">';
function INTRO(){return KIT==="lider"?["boas","nome","passos","ler","segredo","equipe","teste"]:["boas","nome","passos","ler","segredo","teste"]}
function balaoH(t){return '<div class="balao">"'+t+'"</div>'}
function bisuH(t,rot){return '<div class="bisu">'+IC.info+'<span><b>'+(rot||"Bisu")+':</b> '+t+'</span></div>'}
function eleH(t){return '<div class="ele">"'+t+'"</div>'}
/* o exemplo do primeiro acesso vem do próprio kit (roteiro 1), que só chega depois do login: nenhuma fala do kit fica no código público */
function exemploIntro(){var e=TX().introEx||{}, r=ROT[e.n||1], falas=function(rot){var c=r&&r.campos.filter(function(x){return x.rotulo===rot||x.tipo===rot})[0];return c?separar(c.html).filter(function(p){return p.f!==undefined}).map(function(p){return p.f.replace(/<[^>]+>/g,"")}):[]};
  var fa=falas("Abertura"), na=falas("evite");
  return {fala:fa[0]||"Podemos conversar um minuto?",ele:e.ele||"",nao:na[e.naoI||0]||na[0]||""}}
function telaIntro(i){
  var I=INTRO(), et=I[i], t=TX(), ex=exemploIntro();if(!et)return fimIntro();
  var pts='<div class="pontos">'+I.map(function(x,k){return '<i class="'+(k<=i?"on":"")+'"></i>'}).join("")+'</div>', h="", seg="Continuar", pula=false;
  if(et==="boas"){pula=true;seg="Começar";
    h=ESCUDO+'<div class="rot" style="margin-top:18px">'+(KIT==="lider"?"Bem-vindo ao ":"Bem-vindo ao app ")+esc(t.nome)+'</div><h1 style="font-size:31px">A sua primeira conversa difícil fica pronta hoje.</h1>'+
      '<p class="mu">Você não precisa ler tudo. O app te leva passo a passo: qual conversa ter, o que falar e o que fazer depois.</p>'+
      '<p class="mu peq" style="margin-top:14px">Sargento Bittencourt, veterano das Forças Especiais e empresário</p>'}
  else if(et==="nome"){
    h='<div class="rot">Antes de tudo</div><h1>Como você quer ser chamado?</h1><p class="mu">É assim que o app vai falar com você todo dia. Dá para mudar depois, na Conta.</p>'+
      '<input class="inp" id="nomeIn" maxlength="30" autocomplete="given-name" placeholder="Seu nome ou apelido" value="'+esc(E.nome||"")+'">'+
      '<div class="chips" id="nomeSug" style="margin-top:10px">'+(KIT==="lider"?["Chefe","Líder","Gerente"]:["Chefe"]).map(function(n){return '<button type="button" data-v="'+n+'" aria-pressed="'+(E.nome===n)+'">'+n+'</button>'}).join("")+'</div>'+
      '<div class="cartao" style="margin-top:16px"><div class="rot">Vai aparecer assim</div><h2 id="nomeVer" style="margin:0">'+esc(saudacao()+", "+(E.nome||"…")+".")+'</h2></div>'}
  else if(et==="passos"){
    h='<div class="rot">Como o app funciona</div><h1>3 passos para cada conversa</h1>'+
      t.introPassos.map(function(x,k){return '<div class="cartao n3"><b>'+(k+1)+'</b><div><strong>'+x[0]+'</strong><p>'+x[1]+'</p></div></div>'}).join("")+
      '<p class="dica">Cada passo feito conta uma missão, e o seu nível sobe do 1 ao 5.</p>'}
  else if(et==="ler"){seg="Entendi";
    h='<div class="rot">Como ler um roteiro</div><h1>Só o dourado sai da sua boca</h1>'+
      '<div class="fase">O que você fala</div>'+balaoH(ex.fala)+
      '<div class="fase" style="margin-top:14px">O que '+(KIT==="lider"?"ele":"o chefe")+' pode dizer</div>'+eleH(ex.ele)+
      '<div class="fase" style="margin-top:14px">Bisu do Sargento</div>'+bisuH("dica para você. Não se fala em voz alta.")+
      '<div class="fase" style="margin-top:14px">Não fale</div><div class="nao" style="margin-top:0"><p style="margin:0">"'+ex.nao+'"</p></div>'+
      '<p class="dica">O que está em <mark class="pre">amarelo</mark> você troca pelo seu caso: o nome, o dia, o número.</p>'}
  else if(et==="segredo"){
    h='<div class="rot">O segredo do kit</div><h1>Não é para decorar. É para pegar a sequência.</h1>'+
      '<p class="mu">Fale do seu jeito. Se você fala "tu", fale "tu". O que importa é a ordem da conversa, não as palavras exatas. Use só o que servir: a história, por exemplo, é opcional.</p>'+
      '<div class="cartao"><div class="rot">Os 4 tempos de toda conversa</div>'+t.introTempos.map(function(x,k){return '<div class="passo"><div class="rot">'+(k+1)+' · '+x[0]+'</div><p class="mu">'+x[1]+'</p></div>'}).join("")+'</div>'+
      '<div class="cartao n3"><b style="font-size:0">'+IC.card.replace("<svg",'<svg style="width:20px;height:20px;stroke:#e6c572;fill:none;stroke-width:1.7"')+'</b><div><strong>Os cartões de bolso</strong><p>Cada roteiro vira um cartão. Em 2 minutos por dia, você treina a sequência até ela sair natural, sem papel na mão e sem parecer ensaiado.</p></div></div>'+
      '<div class="cartao destaque"><p class="fala" style="margin:0">Depois que você pegar a sequência, vai conduzir qualquer conversa difícil, até as que não estão no app.</p></div>'}
  else if(et==="equipe"){var ps=E.equipe.filter(ativa);seg=ps.length?"Continuar":"Fazer isso depois";
    h='<div class="rot">A sua equipe</div><h1>Quem você lidera?</h1><p class="mu">Ponha 2 ou 3 pessoas agora. Cada uma ganha uma ficha com as conversas, os combinados e os retornos. Use o nome ou um apelido: fica só na sua conta.</p>'+
      '<form id="eqf" class="linha-f"><input class="inp" id="eqn" maxlength="40" autocomplete="off" placeholder="Nome ou apelido"><button class="btn mini">Pôr</button></form>'+
      '<div class="chips" style="margin-top:12px">'+ps.map(function(p){return '<button type="button" aria-pressed="true">'+esc(p.nome)+'</button>'}).join("")+'</div>'}
  else if(et==="teste"){seg="Fazer o teste agora";pula=true;
    h='<div class="rot">Tudo pronto</div><h1>Agora, o Teste de 2 minutos</h1><p class="mu">Só com toques. No fim, ele mostra a conversa que pesa mais e já marca a sua primeira missão.</p>'+
      '<div class="cartao"><strong>O que você ganha</strong><ul class="mu" style="margin:8px 0 0;padding-left:18px;font-size:14.5px"><li>O mapa '+(KIT==="lider"?"da sua liderança":"da relação com o seu chefe")+' em 3 cores</li><li>A primeira conversa escolhida para você</li><li>O antes e depois, quando refizer em 30 dias</li></ul></div>'+
      (instalado()?"":'<a class="cartao" href="#/instalar" style="display:flex;gap:12px;align-items:center;text-decoration:none"><div style="flex:1"><strong>Dica: ponha o app na tela do celular</strong><div class="peq mu">Vira um ícone e abre até sem internet.</div></div><span class="selo">Como</span></a>')}
  tela('<div class="intro">'+pts+h+'</div>',{semAbas:true,barra:(pula?'<button class="btn sec" id="ipula" style="flex:0 0 32%">Pular</button>':"")+'<button class="btn" id="isegue">'+seg+'</button>'});
  function guardaNome(){var n=$("#nomeIn");if(n){E.nome=n.value.trim().slice(0,30);salvar()}}
  var p=$("#ipula");if(p)p.onclick=function(){guardaNome();fimIntro()};
  $("#isegue").onclick=function(){guardaNome();if(i+1<I.length)location.hash="#/intro/"+(i+1);else fimIntro(E.teste&&E.teste.missao?"#/":"#/teste")};
  var ni=$("#nomeIn");if(ni){var ver=function(){$("#nomeVer").textContent=saudacao()+", "+(ni.value.trim()||"…")+"."};
    ni.oninput=function(){app.querySelectorAll("#nomeSug button").forEach(function(b){b.setAttribute("aria-pressed",b.dataset.v===ni.value.trim())});ver()};
    escolha("#nomeSug",function(v){ni.value=v;ver()})}
  var ef=$("#eqf");if(ef)ef.onsubmit=function(e){e.preventDefault();var v=$("#eqn").value.trim();if(!v)return;
    E.equipe.push({id:novoId("p"),nome:v.slice(0,40),criado:hoje()});salvar();telaIntro(i);$("#eqn").focus()};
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
/* os Primeiros passos (versão 5): aparecem no Hoje até os 4 estarem feitos */
function primeirosPassos(){
  var m=E.teste&&E.teste.missao, ps=KIT==="lider"?E.equipe.filter(ativa).length:0;
  var it=[{t:"Fazer o Teste de 2 minutos",s:"Mostra a conversa que pesa mais",ok:!!m,href:"#/teste"},
    KIT==="lider"?{t:"Pôr a sua equipe",s:ps?plural(ps,"pessoa")+" na equipe":"2 ou 3 pessoas já bastam",ok:ps>0,href:"#/equipe"}
      :{t:"Escrever os seus limites",s:"O que você decide sozinho e o que leva ao chefe",ok:!!(E.limites.sozinho||E.limites.levo),href:"#/limites"},
    {t:"Preparar a primeira conversa",s:m&&ROT[m.n]?m.n+" · "+ROT[m.n].titulo:"O roteiro que o teste escolher",ok:!!(m&&(preparado(m.n)||E.debriefs.length)),href:m?"#/preparar/"+m.n:"#/teste"},
    {t:"Pôr o app na tela do celular",s:"Abre num toque, até sem internet",ok:instalado()||!!E.instalou,href:"#/instalar"}];
  return it;
}
function telaHoje(){
  var l=filaDoDia(), agora=l.filter(function(x){return !x.depois}), principal=agora[0], resto=l.filter(function(x){return x!==principal});
  var pp=primeirosPassos(), ppFeitos=pp.filter(function(x){return x.ok}).length, comPP=ppFeitos<pp.length&&!E.ppFechado;
  var h='<div class="rot">'+esc(maiuscula(diaLongo(hoje())))+'</div><h1>'+esc(ola())+'</h1>';
  /* conversa pelo WhatsApp que ficou no meio (de até 3 dias): volta para a próxima mensagem num toque */
  Object.keys(E.zapConv||{}).forEach(function(n){var C=E.zapConv[n];if(!ROT[n]||!C.em||diasEntre(C.em,hoje())>3)return;
    var tot=mensagensZap(+n).length, env=Object.keys(C.env||{}).length;if(!env||env>=tot)return;
    var quem=KIT==="lider"?(nomePessoa(C.pid)||C.outro||""):(E.chefe&&E.chefe.nome||"o chefe");
    h+='<a class="cartao destaque" href="#/whats/'+n+'" style="display:block;text-decoration:none"><div class="rot" style="color:var(--gold2)">Conversa pelo WhatsApp no meio</div><h2 style="margin:0 0 4px">'+esc(ROT[n].titulo)+(quem?" · "+esc(quem):"")+'</h2><p class="mu peq" style="margin:0">Já foram '+env+' de '+tot+'. Toque para mandar a mensagem '+(env+1)+'.</p></a>'});
  if(comPP){
    var prox=pp.filter(function(x){return !x.ok})[0];
    h+='<div class="cartao destaque pp"><div class="linha-n"><span class="rot" style="color:var(--gold2);margin:0">Primeiros passos</span><span>'+ppFeitos+' de '+pp.length+'</span></div>'+
      '<div class="progresso" style="margin:10px 0 4px"><b style="width:'+(ppFeitos*100/pp.length)+'%"></b></div>'+
      pp.map(function(x){return '<a class="item'+(x.ok?" ok":"")+'" href="'+x.href+'"><span class="box">'+(x.ok?'<svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10"/></svg>':"")+'</span><span class="txt">'+esc(x.t)+'<small>'+esc(x.s)+'</small></span>'+(x===prox?'<span class="selo ouro">agora</span>':'<span class="seta">›</span>')+'</a>'}).join("")+
      '<a class="btn" href="'+prox.href+'">'+esc(prox.t)+'</a></div>';
    if(principal&&principal.href===prox.href)principal=null;
    if(principal)resto.unshift(principal);
  }else if(principal){
    h+='<div class="cartao destaque"><div class="rot" style="color:var(--gold2)">'+principal.rot+'</div><h2>'+esc(principal.tit)+'</h2><p class="mu">'+principal.sub+'</p>'+
      '<a class="btn" href="'+principal.href+'">'+principal.btn+'</a>'+(principal.extra?'<div class="btns" style="margin-bottom:0">'+principal.extra+'</div>':"")+'</div>';
  }else{
    h+='<div class="cartao destaque"><div class="rot" style="color:var(--gold2)">Missão do dia</div><h2>Missão do dia cumprida</h2><p class="mu">Nada pendente para hoje. Volte amanhã, ou marque a próxima reunião na Agenda.</p>'+
      '<a class="btn sec" href="#/agenda">Abrir a agenda</a></div>';
  }
  h+=cartaoVoltou3();
  h+='<div class="atalhos">'+atalho("#/agora","play","Vou ter uma conversa agora")+atalho("#/marcar","cal","Marcar reunião")+atalho("#/debriefings","ok","Como foi a conversa")+atalho("#/treinar","card","Treinar 2 min")+'</div>';
  /* a lista do dia: a agenda de hoje e o que mais pede você */
  var os=ocorrencias(hoje(),hoje()), dia=os.map(itemOcorrencia);
  resto.forEach(function(x){if(x.href.indexOf("#/reuniao/")!==0)dia.push(item(x.href,"",esc(x.tit),"",x.rot))});
  if(E.teste&&E.teste.missao&&E.testes.length&&!testeVence())dia.push(item("#/refazer","","Refazer o teste","","Já faz 30 dias: veja o que mudou"));
  if(KIT==="ao-comando"){
    var dw=new Date().getDay(), rel=E.relatorios[segundaDe(hoje())];
    if((dw===4||dw===5)&&!(rel&&rel.enviado))dia.push(item("#/relatorio","","Relatório da semana","","Preste contas antes de ele perguntar"));
  }
  h+=cartao3c();
  h+='<div class="sec-t">Para hoje <a href="#/agenda">Ver a semana ›</a></div>'+(dia.length?'<ul class="lista">'+dia.join("")+'</ul>':'<div class="cartao"><p class="mu" style="margin:0">Nada marcado para hoje.</p></div>');
  var p=nivel();
  h+='<a class="cartao" href="#/evolucao" style="display:block;text-decoration:none"><div class="linha-n"><b>Seu nível · '+p.nome+'</b><span>'+(p.prox?plural(p.falta,"missão","missões")+" para o "+p.prox:"O nível mais alto")+'</span></div>'+
    '<div class="progresso" style="margin:10px 0 0"><b style="width:'+p.pct+'%"></b></div></a>';
  if(!comPP&&!instalado()&&!E.semInstalar&&!E.instalou)h+='<div class="cartao" style="display:flex;gap:12px;align-items:center"><a href="#/instalar" style="flex:1;text-decoration:none"><strong>Ponha o app na tela do celular</strong><div class="peq mu">Abre num toque, até sem internet.</div></a>'+
    '<a class="selo" href="#/instalar" style="text-decoration:none">Como</a><button class="selo" id="seminst" style="border:0">Agora não</button></div>';
  if(comPP&&ppFeitos>=2)h+='<p class="dica" style="text-align:center"><button id="ppfecha" style="background:none;border:0;color:var(--mut);text-decoration:underline;font-size:13.5px">Esconder os primeiros passos</button></p>';
  tela(h,{aba:"hoje"});
  var si=$("#seminst");if(si)si.onclick=function(){E.semInstalar=1;salvar();telaHoje()};
  var pf=$("#ppfecha");if(pf)pf.onclick=function(){E.ppFechado=1;salvar();telaHoje()};
  ligarVoltou3(telaHoje);subiuDeNivel();
}

/* ---------- briefing ---------- */
function telaBriefing(){
  var idx=K.briefing.map(function(b,i){return '<li><a class="item" href="#/briefing/'+i+'"><span class="txt">'+esc(b.titulo)+'</span><span class="seta">›</span></a></li>'}).join("");
  tela('<a class="voltar" href="#/conta">‹ Conta</a><h1>Como usar o app<span class="velho">o antigo "Briefing da missão"</span></h1><ul class="lista">'+idx+'</ul>',{aba:"hoje"});
}
function telaBriefingParte(i){
  var b=K.briefing[i];if(!b)return telaBriefing();
  if(i===K.briefing.length-1&&!E.briefingLido){E.briefingLido=1;salvar()}
  var prox=K.briefing[i+1];
  tela('<a class="voltar" href="#/briefing">‹ Como usar o app</a><h1>'+esc(b.titulo)+'</h1>'+(i===0?audioHtml("briefing","Boas-vindas do Sargento"):"")+'<div class="texto">'+b.html+'</div>'+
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
/* Roteiros (versão 5): busca no topo, os grupos em botões que filtram na hora e todos os roteiros à vista */
var RG={grupo:-1,busca:""};
function segRoteiros(on){var n=filaHoje().length;
  return '<div class="seg"><a href="#/roteiros" class="'+(on==="ler"?"on":"")+'">Ler</a><a href="#/treino" class="'+(on==="treino"?"on":"")+'">Treinar'+(n?" · "+n+" hoje":"")+'</a></div>'}
function telaGrupos(destino,gi){
  destino=destino||"r";var agora=destino==="agora", pre=agora?"#/agora/":"#/r/";
  if(gi!==undefined&&!isNaN(gi))RG.grupo=K.grupos[gi]?gi:-1;
  var grupos=[["-1","Todos"]].concat(K.grupos.map(function(g,i){return [String(i),g.nome]}));
  tela((agora?'<a class="voltar" href="#/">‹ Hoje</a><h1>Qual conversa você vai ter?</h1>':segRoteiros("ler"))+
    '<label class="busca">'+IC.lupa+'<input id="busca" type="search" autocomplete="off" placeholder="'+esc(TX().busca)+'" value="'+esc(RG.busca)+'"></label>'+
    '<div class="chips rola" id="rgr">'+grupos.map(function(g){return '<button data-v="'+g[0]+'" aria-pressed="'+(String(RG.grupo)===g[0])+'">'+esc(g[1])+'</button>'}).join("")+'</div>'+
    '<div id="rl"></div>'+
    (agora?"":'<details class="ex"><summary>Como cada roteiro funciona</summary><div class="texto" style="margin-top:10px">'+K.roteirosIntro+'</div></details>'),{aba:agora?"hoje":"roteiros"});
  function lista(){
    var q=RG.busca.trim(), ns=q?buscar(q):Object.keys(ROT).map(Number).sort(function(a,b){return a-b});
    if(RG.grupo>=0)ns=ns.filter(function(n){return GRUPO_DE[n]===RG.grupo});
    $("#rl").innerHTML='<div class="sec-t">'+plural(ns.length,"roteiro")+'</div>'+(ns.length?'<ul class="lista">'+ns.map(function(n){
      var dir=preparado(n)?'<span class="selo verde">preparado</span>':seloCarta(n);
      return item(pre+n,n,esc(ROT[n].titulo),dir,esc(K.grupos[GRUPO_DE[n]].nome))}).join("")+'</ul>':'<div class="cartao"><p class="mu" style="margin:0">Nada com essa palavra. Tente outra, ou toque em Todos.</p></div>');
  }
  lista();
  escolha("#rgr",function(v){RG.grupo=+v;lista()});
  $("#busca").oninput=function(){RG.busca=this.value;lista()};
}
function telaGrupo(gi,destino){return telaGrupos(destino==="agora"?"agora":"r",gi)}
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
/* versão 5 (pedido do dono: "não ficou claro o que é bisu e o que ele tem que falar"):
   o que está entre aspas no texto do kit é o que se fala (balão dourado); o resto é o bisu (dica, não se fala).
   Nada do texto muda: só a forma de mostrar. */
function separar(html){
  /* as aspas de dentro das marcas (class="pre") não contam como fala */
  html=String(html||"").replace(/(\w+)="([^"]*)"/g,function(a,k,v){return k+"=\u0001"+v+"\u0001"});
  var out=[], re=/"([^"]+)"/g, m, u=0, volta=function(s){return s.replace(/\u0001/g,'"')};
  function bisu(t){t=volta(t);var x=t.replace(/<[^>]+>/g,"").replace(/^[\s.,;:]+|[\s,;:]+$/g,"");if(x.length>1)out.push({b:t.trim().replace(/^[.,;:]\s*/,"")})}
  while((m=re.exec(html))){bisu(html.slice(u,m.index));out.push({f:volta(m[1])});u=re.lastIndex}
  bisu(html.slice(u));
  return out;
}
function maiusc1(t){return t.replace(/^(<[^>]+>)*([a-zà-ú])/,function(a,b,c){return (b||"")+c.toUpperCase()})}
function falasHtml(html,rotBisu){
  return separar(html).map(function(p){if(p.f!==undefined)return balaoH(p.f);
    var m=/^<strong>([^<]+)<\/strong>\.?$/.exec(p.b);
    if(m)return '<p style="margin:0 0 8px;font:600 16px/1.3 var(--tit);color:var(--gold2)">A missão: '+m[1].replace(/\.$/,"")+'</p>';
    return bisuH(maiusc1(p.b),rotBisu)}).join("");
}
function naoHtml(c){var ps=separar(c.html), fs=ps.filter(function(p){return p.f!==undefined}), bs=ps.filter(function(p){return p.b});
  return '<div class="nao"><div class="rot">Não fale</div>'+fs.map(function(p){return '<p>"'+p.f+'"</p>'}).join("")+bs.map(function(p){return '<p style="text-decoration:none">'+maiusc1(p.b)+'</p>'}).join("")+'</div>'}
function LEG(){return '<div class="leg"><span><i class="lf"></i>O que você fala</span><span><i class="lb"></i>Bisu: dica do Sargento, não se fala</span></div>'}
function roteiroNovo(r,modo){
  var n=r.n, h=LEG();
  if(modo==="curto"){
    var c=K.cartoes[n];
    if(c)h+=c.linhas.map(function(l){var rui=/reagir|disser|vier/i.test(l.rotulo);
      return rui?'<div class="bloco-x"><div class="rot">'+esc(l.rotulo)+'</div>'+falasHtml(l.html)+'</div>':'<div class="passo2"><div class="fase">'+esc(l.rotulo)+'</div>'+falasHtml(l.html)+'</div>'}).join("");
    var ev=r.campos.filter(function(x){return x.tipo==="evite"})[0];if(ev)h+=naoHtml(ev);
    return seu(n,h);
  }
  var antes=r.campos.filter(function(c){return !NO_TEMPO(c.rotulo)&&(c.tipo==="passo"||c.tipo==="antes")});
  if(antes.length)h+='<div class="tempo-t">Antes de começar</div>'+antes.map(function(c){return '<div class="passo2"><div class="fase">'+esc(c.rotulo)+'</div>'+falasHtml(c.html)+'</div>'}).join("");
  var k=0;
  TEMPOS().forEach(function(t,ti){
    var fs=t.fases.map(function(f){var c=r.campos.filter(function(x){return x.rotulo===f[0]})[0];if(!c)return "";
      if(c.rotulo==="Retorno")return "";
      k++;return '<div class="passo2'+(c.pula?" campo pula":"")+'"><div class="fase">'+k+' · '+esc(c.rotulo)+(c.extra&&c.rotulo!=="Retorno"?' <em>('+esc(c.extra)+')</em>':"")+'</div>'+falasHtml(c.html)+'</div>'}).join("");
    var ret=t.fases.some(function(f){return f[0]==="Retorno"})&&r.campos.filter(function(x){return x.rotulo==="Retorno"})[0];
    if(ret){var ps=separar(ret.html), quando=ps[0]&&ps[0].b?ps[0].b.replace(/[.:]\s*$/,""):"";
      fs+='<div class="bloco-x"><div class="linha-n" style="margin-bottom:8px"><span class="rot" style="color:var(--gold2);margin:0">Retorno · depois da conversa</span>'+(quando?'<span class="selo ouro">'+quando+'</span>':"")+'</div>'+
        '<p class="peq mu" style="margin:0 0 10px">É uma segunda conversa, rápida, dias depois. Ao registrar como foi a conversa, você marca o dia e o app te lembra.</p>'+
        (quando?bisuH("volte ao assunto "+quando+"."):"")+
        ps.slice(quando?1:0).map(function(p){return p.f!==undefined?balaoH(p.f):bisuH(maiusc1(p.b))}).join("")+'</div>'}
    if(fs)h+='<div class="tempo-t"><span>'+(ti+1)+'</span>'+t.nome+(t.sub?' <em>('+t.sub+')</em>':"")+'</div>'+fs;
  });
  r.campos.filter(function(c){return c.tipo==="reacao"}).forEach(function(c){
    h+='<div class="bloco-x"><div class="rot">'+esc(c.rotulo)+'</div><div class="fase">Você responde</div>'+falasHtml(c.html)+
      '</div>'});
  r.campos.filter(function(c){return c.tipo==="evite"}).forEach(function(c){h+=naoHtml(c)});
  r.campos.filter(function(c){return c.tipo==="porque"}).forEach(function(c){h+='<div class="cartao">'+bisuH(maiusc1(c.html),"Bisu · "+c.rotulo.toLowerCase())+'</div>'});
  return seu(n,h);
}
function telaRoteiro(n){
  var r=ROT[n];if(!r)return telaGrupos();
  E.lidos=E.lidos||{};if(!E.lidos[n]){E.lidos[n]=1;salvar()}
  var gi=GRUPO_DE[n], modo=RG.modo||"curto";
  tela('<a class="voltar" href="#/roteiros">‹ Roteiros</a>'+
    '<div class="rot">Roteiro '+n+' de '+nRot()+' · '+esc(K.grupos[gi].nome)+'</div><h1>'+esc(r.titulo)+'</h1>'+audioHtml(String(n),"Ouça o Sargento neste roteiro")+
    (preparado(n)?'<p style="margin:-4px 0 12px"><span class="selo verde">a sua conversa, já com o seu caso</span></p>':"")+
    (r.nota?'<div class="nota">'+r.nota+'</div>':"")+
    '<div class="seg" id="rmodo"><button data-v="curto" class="'+(modo==="curto"?"on":"")+'">Em 1 minuto</button><button data-v="longo" class="'+(modo==="longo"?"on":"")+'">Completo</button></div>'+
    roteiroNovo(r,modo)+
    (temAmarelo(r)?'<a class="btn" href="#/preparar/'+n+'" style="margin-top:16px">✎ '+(preparado(n)?"Editar a minha conversa":"Preparar a minha conversa")+'</a>':'<a class="btn" href="#/agora/'+n+'" style="margin-top:16px">Vou ter essa conversa agora</a>')+
    '<div class="atalhos">'+atalho("#/marcar/roteiro/"+n,"cal","Marcar")+(TX().semWhats[n]?atalho("#/agora/"+n,"play","Ler antes"):atalho("#/whats/"+n,"zap","WhatsApp"))+atalho("#/carta/"+n,"card","Treinar")+atalho("#/debriefing/"+n,"ok","Como foi")+'</div>'+
    '<p class="dica">'+(temAmarelo(r)?'O <mark class="pre">amarelo</mark> é o que você troca pelo seu caso. ':"")+(TX().dica||"Fale do seu jeito e use só o que servir.")+(TX().semWhats[n]?" Esta conversa é só pessoalmente.":" No WhatsApp vão só os balões.")+'</p>'+
    '<div class="navr">'+(ROT[n-1]?'<a class="btn sec" href="#/r/'+(n-1)+'">‹ '+(n-1)+'</a>':'<span></span>')+(ROT[n+1]?'<a class="btn sec" href="#/r/'+(n+1)+'">'+(n+1)+' ›</a>':'<span></span>')+'</div>',
    {aba:"roteiros"});
  app.querySelectorAll("#rmodo button").forEach(function(b){b.onclick=function(){RG.modo=b.dataset.v;telaRoteiro(n)}});
}
/* antes da conversa real: a carta já virada */
function telaAgora(n){
  var r=ROT[n];if(!r)return telaGrupos("agora");
  tela('<a class="voltar" href="#/">‹ Hoje</a><div class="rot">Leia em 1 minuto</div><h1>'+n+' · '+esc(r.titulo)+'</h1>'+audioHtml(String(n),"Ouça antes de entrar na sala")+DICA()+
    (r.nota?'<div class="nota">'+r.nota+'</div>':"")+
    roteiroNovo(r,"curto")+
    '<details class="ex"><summary>O roteiro inteiro</summary><div style="margin-top:8px">'+roteiroNovo(r,"longo")+'</div></details>'+
    '<div class="btns">'+(temAmarelo(r)?'<a class="btn sec" href="#/preparar/'+n+'">✎ '+(preparado(n)?"Editar a minha conversa":"Preparar a minha conversa")+'</a>':"")+
    (TX().semWhats[n]?"":'<a class="btn sec" href="#/whats/'+n+'">Enviar pelo WhatsApp</a>')+'<a class="btn" href="#/debriefing/'+n+'">Tive a conversa · como foi</a></div>',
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
/* versão 5.1 · a conversa pelo WhatsApp em etapas (pedido do dono: "ele copia tudo sem contexto").
   Por mensagem não se manda o roteiro inteiro de uma vez: o app quebra a conversa em mensagens curtas, na ordem,
   e entre uma e outra diz o que esperar da resposta. Com o número salvo, cada mensagem abre direto a conversa da pessoa.
   As mensagens saem do texto do kit (só o que está entre aspas); o que está fora das aspas vira a dica de espera. */
function trocaPreparo(html,P){var h=String(html||"").replace(/<mark class="pre">([^<]*)<\/mark>/g,function(m,t){return P[t]?P[t]:"["+t+"]"});
  var tx=document.createElement("textarea");tx.innerHTML=h;return tx.value}
function limpaTags(h){var tx=document.createElement("textarea");tx.innerHTML=String(h||"").replace(/<[^>]+>/g,"");return tx.value.trim()}
function mensagensZap(n){
  var r=ROT[n], P=(E.preparo||{})[n]||{}, ms=[], cur=null, ab=TEMPOS()[0].fases[0][0];
  function fecha(espera){if(cur&&cur.t.length){cur.espera=espera||"";ms.push(cur)}cur=null}
  r.campos.forEach(function(c){
    if(c.tipo!=="passo"||c.rotulo==="Retorno")return;
    if(c.rotulo==="Confirmação")fecha(); /* a confirmação vem depois da resposta */
    separar(trocaPreparo(c.html,P)).forEach(function(p){
      if(p.f!==undefined){var f=limpaTags(p.f);if(!f)return;if(!cur)cur={t:[]};cur.t.push({c:c.rotulo,f:f});if(/\?\s*$/.test(f))fecha()}
      else{if(/^\s*<strong>[^<]+<\/strong>\.?\s*$/.test(p.b))return;var b=limpaTags(p.b);if(!b)return;
        if(cur)fecha(maiusc1(b));else if(ms.length&&!ms[ms.length-1].espera)ms[ms.length-1].espera=maiusc1(b)}
    });
    if(c.rotulo===ab)fecha();
  });
  fecha();
  return ms.map(function(m){var gs=[];m.t.forEach(function(x){var g=gs[gs.length-1];if(g&&g.c===x.c)g.f.push(x.f);else gs.push({c:x.c,f:[x.f]})});
    var rs=gs.map(function(g,i){return i?g.c.toLowerCase():g.c}).filter(function(v,i,a){return a.indexOf(v)===i});
    return {rot:rs.length<2?rs[0]:rs.slice(0,-1).join(", ")+" e "+rs[rs.length-1],txt:gs.map(function(g){return g.f.join(" ")}).join("\n\n"),espera:m.espera}});
}
function reacaoZap(n){var r=ROT[n],P=(E.preparo||{})[n]||{},c=r.campos.filter(function(x){return x.tipo==="reacao"})[0];if(!c)return null;
  var fs=separar(trocaPreparo(c.html,P)).filter(function(p){return p.f!==undefined}).map(function(p){return limpaTags(p.f)});return fs.length?{rot:c.rotulo,txt:fs.join(" ")}:null}
function retornoZap(n){var r=ROT[n],P=(E.preparo||{})[n]||{},c=r.campos.filter(function(x){return x.rotulo==="Retorno"})[0];if(!c)return null;
  var ps=separar(trocaPreparo(c.html,P));return {quando:ps[0]&&ps[0].b?limpaTags(ps[0].b).replace(/[.:]\s*$/,""):"",txt:ps.filter(function(p){return p.f!==undefined}).map(function(p){return limpaTags(p.f)}).join(" ")}}
function telaWhats(n,pid){
  var r=ROT[n];if(!r)return telaGrupos();
  if(TX().semWhats[n])return telaRoteiro(n);
  E.zapConv=E.zapConv||{};
  var C=E.zapConv[n]=E.zapConv[n]||{env:{},ed:{}};
  if(pid!==undefined&&pessoa(pid))C.pid=pid;
  var lider=KIT==="lider", ps=lider?(E.equipe||[]).filter(ativa):[], P=lider?pessoa(C.pid):null;
  E.chefe=E.chefe||{};
  var nome=lider?(P?P.nome:(C.outro||"")):(E.chefe.nome||""), num=lider?(P?P.zap:C.outroZap):E.chefe.zap, ele=lider?"ele":"o chefe";
  var ms=mensagensZap(n), rea=reacaoZap(n), ret=retornoZap(n), prox=0;
  while(prox<ms.length&&C.env[prox])prox++;
  function texto(i){var t=C.ed[i]!==undefined?C.ed[i]:ms[i].txt;return i===0&&nome&&C.ed[0]===undefined?"Oi, "+nome.split(" ")[0]+". "+t:t}
  var falta=ms.some(function(m){return /\[[^\]]+\]/.test(m.txt)});
  var ev=r.campos.filter(function(c){return c.tipo==="evite"})[0];
  var h='<a class="voltar" href="#/r/'+n+'">‹ Roteiro '+n+'</a><div class="rot">Conversa pelo WhatsApp</div><h1>'+esc(r.titulo)+'</h1>'+
    '<p class="mu">Por mensagem, não mande tudo de uma vez. O app te dá <b>uma mensagem por vez</b>, na ordem do roteiro, e entre uma e outra diz o que esperar da resposta.</p>'+
    /* para quem */
    '<div class="cartao"><div class="rot">Para quem</div>'+
    (lider?(ps.length?'<div class="chips" id="zpes">'+ps.map(function(p){return '<button type="button" data-v="'+p.id+'" aria-pressed="'+(C.pid===p.id)+'">'+esc(p.nome)+'</button>'}).join("")+'<button type="button" data-v="" aria-pressed="'+(!P)+'">Outra pessoa</button></div>':"")+
      (P?(zapNum(P.zap)?'<p class="peq mu" style="margin:8px 0 0">Cada mensagem abre direto a conversa com '+esc(P.nome)+'.</p>':
        '<div class="linha-f" style="margin-top:10px"><input class="inp" id="znum" type="tel" inputmode="tel" maxlength="20" placeholder="WhatsApp de '+esc(P.nome)+' (opcional)"><button class="btn mini" id="znsalva">Salvar</button></div><p class="peq mu" style="margin:6px 0 0">Com o número, cada mensagem abre direto a conversa. Sem ele, você escolhe a pessoa no WhatsApp a cada envio.</p>')
        :'<div class="duas" style="margin-top:10px"><input class="inp" id="znome" maxlength="30" placeholder="Nome" value="'+esc(C.outro||"")+'"><input class="inp" id="znum" type="tel" inputmode="tel" maxlength="20" placeholder="WhatsApp (opcional)" value="'+esc(C.outroZap||"")+'"></div>')
     :'<div class="duas"><input class="inp" id="znome" maxlength="30" placeholder="Nome do chefe" value="'+esc(E.chefe.nome||"")+'"><input class="inp" id="znum" type="tel" inputmode="tel" maxlength="20" placeholder="WhatsApp (opcional)" value="'+esc(E.chefe.zap||"")+'"></div>'+
      '<p class="peq mu" style="margin:6px 0 0">Com o número, cada mensagem abre direto a conversa com ele.</p>')+'</div>'+
    (falta?'<p class="dica">O que está entre [colchetes] é do exemplo. <a href="#/preparar/'+n+'" style="color:var(--gold2)">Prepare a sua conversa</a> e as mensagens já saem com o seu caso.</p>':"")+
    (ev?'<div class="nao"><div class="rot">Não escreva</div>'+separar(ev.html).filter(function(p){return p.f!==undefined}).map(function(p){return '<p>"'+p.f+'"</p>'}).join("")+'</div>':"");
  /* as mensagens, uma por vez */
  h+='<div class="sec-t">A conversa · '+plural(ms.length,"mensagem","mensagens")+'</div>';
  ms.forEach(function(m,i){var feito=!!C.env[i], agora=i===prox, depois=i>prox;
    h+='<div class="cartao zapm'+(agora?" destaque":"")+'" style="'+(depois?"opacity:.55":"")+'">'+
      '<div class="linha-n"><span class="rot" style="margin:0;color:'+(agora?"var(--gold2)":"var(--mut)")+'">Mensagem '+(i+1)+' · '+esc(m.rot)+'</span>'+(feito?'<span class="selo verde">enviada</span>':agora?'<span class="selo ouro">agora</span>':"")+'</div>'+
      (depois?'<p class="peq mu" style="margin:8px 0 0">Aparece depois que '+ele+' responder a anterior.</p>':
        balaoH(esc(texto(i)).replace(/\n/g,"<br>"))+
        '<textarea class="inp" data-ed="'+i+'" rows="4" hidden>'+esc(texto(i))+'</textarea>'+
        '<div class="duas" style="margin-top:10px"><button class="btn '+(agora?"zapv":"sec")+'" data-env="'+i+'">'+(agora?IC.zapCheio+" Enviar":feito?"Enviar de novo":"Enviar")+'</button><button class="btn sec" data-mud="'+i+'">Mudar o texto</button></div>'+
        (m.espera||i<ms.length-1?'<div style="margin-top:12px">'+bisuH((m.espera?m.espera+" ":"")+(i<ms.length-1?"Espere "+ele+" responder antes de mandar a próxima.":""),"Depois de enviar")+'</div>':""))+
      '</div>';
  });
  if(rea&&prox>0)h+='<details class="ex"'+(C.rea?" open":"")+'><summary>'+esc(rea.rot)+'? Responda assim</summary><div style="margin-top:8px">'+balaoH(esc(rea.txt))+
    '<button class="btn sec" data-rea="1" style="margin-top:10px">'+IC.zapCheio.replace("<svg",'<svg style="width:19px;height:19px;fill:#25d366"')+' Enviar esta resposta</button></div></details>';
  if(prox>=ms.length)h+='<div class="cartao destaque"><div class="rot" style="color:var(--gold2)">Conversa feita</div>'+
    (ret&&ret.txt?'<p class="mu" style="margin:0 0 8px">Agora o retorno'+(ret.quando?", "+esc(ret.quando):"")+'. Ao registrar como foi, você marca o dia e o app te lembra. A mensagem do retorno:</p>'+balaoH(esc(ret.txt)):"")+
    '<a class="btn" href="#/debriefing/'+n+(P?"/"+P.id:"")+'" style="margin-top:12px">Registrar como foi e marcar o retorno</a></div>';
  h+='<div class="btns"><button class="btn sec" id="zrecomeca" style="min-height:44px">Começar de novo</button><button class="btn sec" id="zcopia" style="min-height:44px">Copiar a conversa inteira</button></div>'+
    '<p class="dica">Ao vivo ainda funciona melhor: por mensagem, a pessoa lê sem o seu tom de voz. Use o WhatsApp quando não der para conversar pessoalmente.</p>';
  tela(h,{aba:"roteiros"});
  function guarda(){salvar()}
  app.querySelectorAll("#zpes button").forEach(function(b){b.onclick=function(){C.pid=b.dataset.v||null;guarda();telaWhats(n)}});
  var zn=$("#znome"), zz=$("#znum");
  if(zn)zn.onchange=function(){if(lider)C.outro=zn.value.trim().slice(0,30);else E.chefe.nome=zn.value.trim().slice(0,30);guarda();telaWhatsFica(n)};
  if(zz&&!P)zz.onchange=function(){if(lider)C.outroZap=zz.value.trim();else E.chefe.zap=zz.value.trim();guarda()};
  var zs=$("#znsalva");if(zs)zs.onclick=function(){var v=$("#znum").value.trim();if(!zapNum(v)){aviso("Confira o número, com o DDD");return}P.zap=v;guarda();aviso("Número salvo na ficha de "+P.nome);telaWhatsFica(n)};
  app.querySelectorAll("[data-mud]").forEach(function(b){b.onclick=function(){var i=b.dataset.mud, ta=app.querySelector('[data-ed="'+i+'"]');
    if(ta.hidden){ta.hidden=false;ta.previousElementSibling.hidden=true;b.textContent="Pronto";ta.focus()}
    else{C.ed[i]=ta.value;guarda();telaWhatsFica(n)}}});
  app.querySelectorAll("[data-env]").forEach(function(b){b.onclick=function(){var i=+b.dataset.env, ta=app.querySelector('[data-ed="'+i+'"]');
    if(ta&&!ta.hidden)C.ed[i]=ta.value;
    var t=texto(i);C.env[i]=1;C.em=hoje();guarda();zapPara(num,t);setTimeout(function(){telaWhatsFica(n)},700)}});
  var br=app.querySelector("[data-rea]");if(br)br.onclick=function(){C.rea=1;guarda();zapPara(num,rea.txt)};
  $("#zrecomeca").onclick=function(){C.env={};C.ed={};C.rea=0;guarda();telaWhats(n)};
  $("#zcopia").onclick=function(){copiar(ms.map(function(m,i){return texto(i)}).join("\n\n"))};
}
function telaWhatsFica(n){var y=window.scrollY;telaWhats(n);window.scrollTo(0,y)}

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
/* ---------- versão 5.1: setores, número do WhatsApp de cada pessoa e reunião com várias pessoas ---------- */
var SETORES_PADRAO=["Administrativo","Comercial","Financeiro","Atendimento","Produção","Logística"];
function setores(){var s=(E.setores&&E.setores.length?E.setores:SETORES_PADRAO).slice();
  (E.equipe||[]).filter(ativa).forEach(function(p){if(p.setor&&s.indexOf(p.setor)<0)s.push(p.setor)});return s}
function doSetor(s){return (E.equipe||[]).filter(function(p){return ativa(p)&&p.setor===s})}
/* número do WhatsApp: só os dígitos; número do Brasil sem o 55 ganha o 55 */
function zapNum(t){var d=String(t||"").replace(/\D/g,"");if(d.length===10||d.length===11)d="55"+d;return d.length>=12?d:""}
function zapPara(num,texto){var n=zapNum(num);if(!n)return zapEscolher(texto);
  location.href="https://wa.me/"+n+"?text="+encodeURIComponent(texto||"")}
function listaNomes(ns){ns=ns.filter(Boolean);if(ns.length<2)return ns[0]||"";if(ns.length<=3)return ns.slice(0,-1).join(", ")+" e "+ns[ns.length-1];return ns.slice(0,2).join(", ")+" e mais "+(ns.length-2)}
/* quem está numa reunião: a equipe toda, um setor, as pessoas escolhidas ou uma só (reuniões de antes) */
function alvoDe(r){if(r.alvo)return r.alvo;if(r.pessoa)return "pessoas";if(/equipe|time/i.test(r.com||"")&&KIT==="lider")return "equipe";return "outro"}
function pessoasDe(r){var a=alvoDe(r);
  if(a==="equipe")return (E.equipe||[]).filter(ativa);
  if(a==="setor")return doSetor(r.setor);
  if(a==="pessoas")return (r.pessoas&&r.pessoas.length?r.pessoas:[r.pessoa]).map(pessoa).filter(Boolean);
  return []}
function ehDaPessoa(r,id){var a=alvoDe(r);return a==="pessoas"&&pessoasDe(r).some(function(p){return p.id===id})}
function telaDebriefing(n,pid){
  var r=ROT[n];if(!r)return telaGrupos();
  var F={como:null,ret:7,pessoa:pessoa(pid)?pid:""};
  var temEquipe=KIT==="lider"&&(E.equipe||[]).filter(ativa).length;
  tela('<a class="voltar" href="'+(F.pessoa?"#/pessoa/"+F.pessoa:"#/r/"+n)+'">‹ Voltar</a><div class="rot">Como foi a conversa · o debriefing</div><h1>'+esc(r.titulo)+'</h1>'+
    '<p class="mu">Como na volta de uma missão: o que deu certo, o que ajustar e quando você volta ao assunto. Ninguém procura culpado.</p>'+
    (temEquipe?'<div class="pergunta-t">Com quem foi a conversa?</div>'+chipsPessoas("fpes",F.pessoa,"Ninguém da lista"):"")+
    '<div class="pergunta-t">Como foi a conversa?</div><div class="chips" id="fcomo">'+COMO.map(function(v){return '<button data-v="'+v+'" aria-pressed="false">'+v+'</button>'}).join("")+'</div>'+
    '<div class="campo-f"><label for="fforte">Ponto forte: o que deu certo e precisa se repetir</label><textarea id="fforte" rows="3"></textarea></div>'+
    '<div class="campo-f"><label for="fmelhor">Oportunidade de melhoria: o que ajustar na próxima</label><textarea id="fmelhor" rows="3"></textarea></div>'+
    '<div class="campo-f"><label for="fcomb">O que ficou combinado</label><input id="fcomb" autocomplete="off"></div>'+
    '<div class="pergunta-t">'+TX().retornoPergunta+'</div><div class="chips" id="fret">'+RETORNO.map(function(v){return '<button data-v="'+v[1]+'" aria-pressed="'+(v[1]===7)+'">'+v[0]+'</button>'}).join("")+'</div>'+
    '<div class="btns"><button class="btn" id="fsalva">Salvar o debriefing</button></div>',{aba:F.pessoa?"equipe":"roteiros"});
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
  tela('<a class="voltar" href="#/">‹ Hoje</a><h1>Como foram as conversas<span class="velho">meus debriefings</span></h1>'+
    (ds.length?'<p class="mu">Cada conversa que você teve, com o ponto forte, a melhoria e o dia de voltar ao assunto.</p>'+ds.map(debriefHtml).join(""):
      '<p class="mu">Ainda não há conversa registrada. Depois de ter uma conversa, abra o roteiro e toque em "Como foi a conversa".</p><a class="btn" href="#/roteiros">Ir para os roteiros</a>'),{aba:"hoje"});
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
    h='<p class="mu">'+esc(K.teste.subtitulo)+'</p><div class="lista soltos">'+K.teste.itens.map(function(t,i){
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
      '<div class="pergunta-t">A conversa: roteiro nº</div><div class="lista soltos">'+opcoes.map(function(n){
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
  tela(segRoteiros("treino")+'<h1>Treino dos cartões</h1>'+
    '<div class="cartao destaque"><div class="rot">Treino de hoje · 2 minutos</div>'+
    (fila.length?'<p>'+plural(fila.length,"carta")+': '+fila.join(", ")+'</p><button class="btn" id="comeca">Começar</button>'
      :'<p>Treino de hoje feito. Amanhã tem mais.</p>')+
    '<p class="peq mu" style="margin:12px 0 0">Cartas dominadas: '+dom+' de '+nRot()+' · dias de treino: '+E.diasTreino.length+' · seguidos: '+diasSeguidos()+'</p></div>'+
    '<p class="mu">Ou escolha uma carta do monte.</p>'+monte.replace(/<ul class="lista">/g,'<ul class="lista">'),{aba:"roteiros"});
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
  tela(h,{semAbas:true,barra:barra,aba:"roteiros",manterRolagem:C.i>=0});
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
    {semAbas:true,barra:barra,aba:"roteiros"});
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
    '<div class="pergunta-t">Qual conversa mais ajudou?</div><div class="lista soltos">'+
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
function comQuem(r){var a=alvoDe(r);
  if(a==="equipe")return "com a equipe toda";
  if(a==="setor")return r.setor?"com o setor "+r.setor:"";
  if(a==="pessoas"){var ns=pessoasDe(r).map(function(p){return p.nome});return ns.length?"com "+listaNomes(ns):""}
  return r.com?"com "+r.com:""}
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
function zapAgendaDia(iso){var os=ocorrencias(iso,iso);if(!os.length)return "";
  return "Agenda de "+diaLongo(iso)+":\n\n"+os.map(function(o){return (o.r.hora||"")+" · "+o.r.assunto+(comQuem(o.r)?" ("+comQuem(o.r)+")":"")+(o.r.local?" · "+o.r.local:"")}).join("\n")}
function telaAgenda(){
  AG.vista=AG.vista||LS.getItem(PRE+"vistaAgenda")||"semana";if(AG.vista==="dia")AG.vista="semana";AG.dia=AG.dia||hoje();
  var v=AG.vista, h='<div class="linha-n" style="margin-bottom:12px"><h1 style="margin:0">Agenda</h1><div class="seg" id="agv" style="margin:0;min-width:150px">'+[["semana","Semana"],["mes","Mês"]].map(function(x){return '<button data-v="'+x[0]+'" class="'+(v===x[0]?"on":"")+'">'+x[1]+'</button>'}).join("")+'</div></div>';
  var rotulo, corpo="";
  if(v==="semana"){
    var s=segundaDe(AG.dia), fim=somaDias(s,6);
    rotulo=dataBR(s)+" a "+dataBR(fim);
    corpo='<div class="faixa">';
    for(var iso=s;iso<=fim;iso=somaDias(iso,1)){var tem=ocorrencias(iso,iso).length, fx=feriado(iso);
      corpo+='<button data-dia="'+iso+'" class="'+(iso===AG.dia?"on":"")+(iso===hoje()?" hj":"")+(fx&&!fx.facultativo?" fer":"")+'" aria-label="'+diaLongo(iso)+(tem?", "+plural(tem,"reunião","reuniões"):"")+'"><span>'+DIAS_C[dataDe(iso).getDay()]+'</span><b>'+dataDe(iso).getDate()+'</b><i class="'+(tem?"":"vz")+'"></i></button>'}
    corpo+='</div>';
    var os=ocorrencias(AG.dia,AG.dia), fd=feriado(AG.dia);
    corpo+='<div class="sec-t">'+esc(maiuscula(diaLongo(AG.dia)))+(AG.dia===hoje()?" · hoje":"")+'</div>'+
      (fd?'<p class="feriado-t">'+(fd.facultativo?"":"Feriado: ")+esc(fd.nome)+(fd.facultativo?"":". As reuniões que se repetem não acontecem neste dia.")+'</p>':"")+
      (os.length?'<ul class="lista">'+os.map(itemOcorrencia).join("")+'</ul>':'<div class="cartao"><p class="mu" style="margin:0">Nada marcado neste dia.</p></div>');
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
  var zd=v==="semana"?zapAgendaDia(AG.dia):"";
  h+='<div class="agnav"><button id="agant" aria-label="Anterior">‹</button><b>'+esc(rotulo)+'</b><button id="agprox" aria-label="Próximo">›</button></div>'+
    corpo+(AG.dia!==hoje()?'<button class="btn sec" id="aghoje" style="min-height:44px;margin-bottom:10px">Voltar para hoje</button>':"")+
    '<a class="btn" href="#/marcar/dia/'+AG.dia+'">Marcar reunião</a>'+
    (zd?'<a class="btn sec" href="#" data-zap="'+esc(zd)+'" style="margin-top:10px">'+IC.zapCheio.replace("<svg",'<svg style="width:19px;height:19px;fill:#25d366"')+' Enviar a agenda do dia pelo WhatsApp</a>'+
      '<p class="dica">Abre o WhatsApp com a mensagem pronta. Você escolhe para quem manda: a equipe, uma pessoa ou você mesmo.</p>':"")+
    '<p class="dica">Ao marcar, escolha um dos '+Object.keys(TX().modelos).length+' modelos prontos: a pauta já vem e você ajusta como quiser.</p>';
  tela(h,{aba:"agenda"});
  app.querySelectorAll("#agv button").forEach(function(b){b.onclick=function(){AG.vista=b.dataset.v;LS.setItem(PRE+"vistaAgenda",AG.vista);telaAgenda()}});
  app.querySelectorAll(".faixa button").forEach(function(b){b.onclick=function(){AG.dia=b.dataset.dia;telaAgenda()}});
  function anda(n){var d=dataDe(AG.dia);if(v==="semana")AG.dia=somaDias(AG.dia,7*n);else AG.dia=isoDe(new Date(d.getFullYear(),d.getMonth()+n,1));telaAgenda()}
  $("#agant").onclick=function(){anda(-1)};$("#agprox").onclick=function(){anda(1)};
  var hj=$("#aghoje");if(hj)hj.onclick=function(){AG.dia=hoje();telaAgenda()};
  app.querySelectorAll(".mes button").forEach(function(b){b.onclick=function(){AG.dia=b.dataset.dia;AG.vista="semana";telaAgenda()}});
}
/* a pauta de uma reunião: a dela (versão 5, editável) ou a do modelo (reuniões marcadas antes) */
function pautaDe(r){if(r.pauta)return r.pauta.filter(function(p){return p&&p.trim()});var m=r.modelo&&TX().modelos[r.modelo];return m?m.pauta.slice():[]}
function itemOcorrencia(o){
  var a=avaliacao(o.r,o.iso), sel=a?'<span class="selo '+(a.como==="boa"?"verde":a.como==="ruim"?"vermelho":"amarelo")+'">'+comoFoiNome(a.como)+'</span>':"", np=pautaDe(o.r).length;
  return '<li><a class="item" href="#/reuniao/'+o.r.id+'/'+o.iso+'"><span class="hh">'+esc(o.r.hora||"")+'</span><span class="txt">'+esc(o.r.assunto)+'<small>'+
    esc([comQuem(o.r),o.r.dur?o.r.dur+" min":"",np?plural(np,"item","itens")+" na pauta":"",o.r.rep!=="nao"?repNome(o.r.rep):""].filter(Boolean).join(" · "))+'</small></span>'+(sel||'<span class="seta">›</span>')+'</a></li>';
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
    if(KIT==="lider"){if(r.pessoa){r.alvo="pessoas";r.pessoas=[r.pessoa]}else if(/equipe/i.test(r.com||""))r.alvo="equipe";else r.alvo=(E.equipe||[]).filter(ativa).length?"pessoas":"outro";r.pessoas=r.pessoas||[]}
  }
  var F=JSON.parse(JSON.stringify(r));
  F.alvo=alvoDe(r);F.pessoas=pessoasDe(r).map(function(p){return p.id});if(F.alvo==="equipe"||F.alvo==="setor")F.pessoas=[];
  F.pauta=pautaDe(r);if(!F.pauta.length)F.pauta=[""];
  var rots=Object.keys(ROT).map(Number).sort(function(a,b){return a-b});
  var temEquipe=KIT==="lider"&&(E.equipe||[]).filter(ativa).length;
  var MS=TX().modelos, cur=TX().curtos||{}, sufixo=(F.pessoa?"/"+F.pessoa:"");
  var chipsMod=novo?'<div class="campo-f"><label>Começar de um modelo · '+Object.keys(MS).length+' prontos</label><div class="chips" id="mmod">'+
    Object.keys(MS).map(function(k){return '<a class="chipm" href="#/marcar/modelo/'+k+sufixo+'" aria-pressed="'+(F.modelo===k)+'">'+esc(cur[k]||MS[k].nome)+'</a>'}).join("")+
    '<a class="chipm" href="#/marcar'+(F.pessoa?"/modelo/branco"+sufixo:"")+'" aria-pressed="'+(!F.modelo)+'">Em branco</a></div></div>':"";
  tela('<a class="voltar" href="'+(novo?"#/agenda":"#/reuniao/"+r.id+"/"+(proximaOcorrencia(r)||r.dia))+'">‹ Voltar</a><h1>'+(novo?"Marcar reunião":"Editar reunião")+'</h1>'+
    chipsMod+
    '<div class="campo-f"><label for="mass">Assunto</label><input id="mass" autocomplete="off" value="'+esc(F.assunto)+'" placeholder="Ex.: alinhar a escala de janeiro"></div>'+
    (temEquipe?'<div class="campo-f"><label>Com quem</label><div class="seg" id="malvo" style="margin-bottom:10px">'+[["equipe","Equipe toda"],["setor","Setor"],["pessoas","Pessoas"],["outro","Outro"]].map(function(x){return '<button type="button" data-v="'+x[0]+'">'+x[1]+'</button>'}).join("")+'</div><div id="mquem"></div></div>':"")+
    '<div class="campo-f" id="mcomf"'+(temEquipe&&F.alvo!=="outro"?" hidden":"")+'><label for="mcom">'+(temEquipe?"Escreva com quem":"Com quem")+'</label><input id="mcom" autocomplete="off" value="'+esc(/equipe/i.test(F.com||"")&&temEquipe?"":F.com||"")+'" placeholder="Ex.: o fornecedor, a diretoria"></div>'+
    '<div class="campo-f"><label for="mlocal">Local (opcional)</label><input id="mlocal" autocomplete="off" maxlength="120" value="'+esc(F.local||"")+'" placeholder="Ex.: sala do gerente, Google Meet ou o link"></div>'+
    '<div class="duas"><div class="campo-f"><label for="mdia">Dia</label><input id="mdia" type="date" value="'+F.dia+'"></div>'+
    '<div class="campo-f"><label for="mhora">Hora</label><input id="mhora" type="time" value="'+esc(F.hora)+'"></div></div>'+
    '<div class="campo-f"><label>Pauta <span style="text-transform:none;letter-spacing:0;font-weight:500">· toque no texto para mudar</span></label><ol class="pauta-ed" id="ped"></ol>'+
      '<button type="button" class="add" id="padd"><span style="font-size:18px">+</span> Acrescentar item</button><p class="dica">A pauta vai junto no lembrete do celular e do WhatsApp.</p></div>'+
    '<div class="pergunta-t">Repetição</div><div class="chips" id="mrep">'+REP.map(function(x){return '<button type="button" data-v="'+x[0]+'" aria-pressed="'+(F.rep===x[0])+'">'+x[1]+'</button>'}).join("")+'</div>'+
    '<div class="campo-f"><label for="mrot">Roteiro ligado (opcional)</label><select id="mrot"><option value="">Nenhum</option>'+
      rots.map(function(n){return '<option value="'+n+'"'+(F.roteiro===n?" selected":"")+'>'+n+' · '+esc(ROT[n].titulo)+'</option>'}).join("")+'</select></div>'+
    '<div class="erro" id="merro"></div>'+
    '<div class="btns"><button class="btn" id="msalva">'+(novo?"Marcar":"Salvar")+'</button>'+(novo?"":'<button class="btn sec" id="mtira">Tirar da agenda</button>')+'</div>',{aba:"agenda"});
  /* com quem: a equipe toda, um setor, as pessoas escolhidas (uma ou várias) ou outra pessoa */
  function quem(){if(!temEquipe)return;
    app.querySelectorAll("#malvo button").forEach(function(b){b.classList.toggle("on",b.dataset.v===F.alvo)});
    $("#mcomf").hidden=F.alvo!=="outro";
    var ps=(E.equipe||[]).filter(ativa), h="";
    if(F.alvo==="equipe")h='<p class="peq mu" style="margin:0">'+plural(ps.length,"pessoa")+': '+esc(listaNomes(ps.map(function(p){return p.nome})))+'.</p>';
    else if(F.alvo==="setor"){var ss=setores(), ds=F.setor?doSetor(F.setor):[];
      h='<div class="chips" id="msetor">'+ss.map(function(s){return '<button type="button" data-v="'+esc(s)+'" aria-pressed="'+(F.setor===s)+'">'+esc(s)+'</button>'}).join("")+'<button type="button" data-v="+">+ Outro setor</button></div>'+
        (F.setor?'<p class="peq mu" style="margin:8px 0 0">'+(ds.length?"Do "+esc(F.setor)+": "+esc(listaNomes(ds.map(function(p){return p.nome})))+".":"Ninguém da equipe está no "+esc(F.setor)+" ainda. Você põe o setor de cada pessoa na ficha dela, na aba Equipe.")+'</p>':"")}
    else if(F.alvo==="pessoas")h='<div class="chips" id="mpes">'+ps.map(function(p){return '<button type="button" data-v="'+p.id+'" aria-pressed="'+(F.pessoas.indexOf(p.id)>=0)+'">'+esc(p.nome)+'</button>'}).join("")+'</div>'+
      '<div class="linha-n" style="margin-top:8px"><span class="peq mu">'+(F.pessoas.length?plural(F.pessoas.length,"pessoa")+" escolhida"+(F.pessoas.length>1?"s":""):"Toque em quem vai estar. Pode ser mais de uma.")+'</span><button type="button" class="btn mini" id="mtodos" style="min-height:34px">'+(F.pessoas.length===ps.length?"Limpar":"Todos")+'</button></div>';
    $("#mquem").innerHTML=h;
    app.querySelectorAll("#mpes button").forEach(function(b){b.onclick=function(){var i=F.pessoas.indexOf(b.dataset.v);if(i<0)F.pessoas.push(b.dataset.v);else F.pessoas.splice(i,1);quem()}});
    var tb=$("#mtodos");if(tb)tb.onclick=function(){F.pessoas=F.pessoas.length===ps.length?[]:ps.map(function(p){return p.id});quem()};
    app.querySelectorAll("#msetor button").forEach(function(b){b.onclick=function(){
      if(b.dataset.v==="+"){var n=(prompt("Nome do setor")||"").trim().slice(0,30);if(!n)return;E.setores=setores();if(E.setores.indexOf(n)<0)E.setores.push(n);salvar();F.setor=n}else F.setor=b.dataset.v;quem()}});
  }
  app.querySelectorAll("#malvo button").forEach(function(b){b.onclick=function(){F.alvo=b.dataset.v;quem()}});
  quem();
  escolha("#mrep",function(v){F.rep=v});
  /* a pauta editável: mudar o texto, subir, tirar e acrescentar */
  function lePauta(){app.querySelectorAll("#ped input").forEach(function(x){F.pauta[+x.dataset.i]=x.value})}
  function pauta(foco){
    $("#ped").innerHTML=F.pauta.map(function(p,i){return '<li><span class="n">'+(i+1)+'</span><input data-i="'+i+'" maxlength="120" value="'+esc(p)+'" placeholder="Escreva o item da pauta" aria-label="Item '+(i+1)+' da pauta">'+
      (i?'<button type="button" class="pmini" data-sobe="'+i+'" aria-label="Subir o item">↑</button>':"")+'<button type="button" class="pmini" data-tira="'+i+'" aria-label="Tirar o item">✕</button></li>'}).join("");
    app.querySelectorAll("[data-sobe]").forEach(function(b){b.onclick=function(){lePauta();var i=+b.dataset.sobe,x=F.pauta[i];F.pauta[i]=F.pauta[i-1];F.pauta[i-1]=x;pauta()}});
    app.querySelectorAll("[data-tira]").forEach(function(b){b.onclick=function(){lePauta();F.pauta.splice(+b.dataset.tira,1);if(!F.pauta.length)F.pauta=[""];pauta()}});
    if(foco!==undefined){var e=app.querySelector('#ped input[data-i="'+foco+'"]');if(e)e.focus()}
  }
  pauta();
  $("#padd").onclick=function(){lePauta();F.pauta.push("");pauta(F.pauta.length-1)};
  $("#msalva").onclick=function(){
    lePauta();F.pauta=F.pauta.map(function(p){return p.trim().slice(0,120)}).filter(Boolean);
    F.assunto=$("#mass").value.trim();F.com=$("#mcom").value.trim();
    if(temEquipe){if(F.alvo==="pessoas"){F.pessoas=F.pessoas.filter(pessoa);if(!F.pessoas.length){$("#merro").textContent="Escolha quem vai estar na reunião.";return}F.pessoa=F.pessoas.length===1?F.pessoas[0]:null;F.com=""}
      else{F.pessoa=null;F.pessoas=[];if(F.alvo==="setor"&&!F.setor){$("#merro").textContent="Escolha o setor.";return}if(F.alvo!=="outro")F.com=""}}F.local=$("#mlocal").value.trim().slice(0,120);F.dia=$("#mdia").value;F.hora=$("#mhora").value;F.roteiro=+$("#mrot").value||null;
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
var ZAPOK={};
function telaReuniaoFica(id,iso){var y=window.scrollY;telaReuniao(id,iso);window.scrollTo(0,y)}
function telaReuniao(id,iso){
  var r=reuniao(id);if(!r)return telaAgenda();
  iso=iso||proximaOcorrencia(r)||r.dia;
  var pt=pautaDe(r), a=avaliacao(r,iso), F={como:a?a.como:null}, ch=r.id+"|"+iso;
  var ata=E.agenda.atas[ch]||{itens:[],comb:[]};ata.itens=ata.itens||[];ata.comb=ata.comb||[];
  var lk=lembreteLinks(r.assunto+(comQuem(r)?" ("+comQuem(r)+")":""),iso,r.hora,(pt.length?"Pauta: "+pt.join(". ")+". ":"")+TX().nome+".",r.rep,r.dur,r.local);
  var passou=iso<hoje()||(iso===hoje()&&(r.hora||"00:00")<=horaAgora());
  var gente=pessoasDe(r), um=gente.length===1?gente[0]:null, grupo=gente.length>1;
  var quem=um?um.nome:(grupo?"":(r.com&&!/equipe|chefe|time/i.test(r.com)?r.com:""));
  /* avisar pelo WhatsApp: a mensagem vai pronta, com o dia, a hora, o local e a pauta.
     Uma pessoa com número salvo: abre direto a conversa dela. Várias: no grupo, ou uma por uma, cada uma com o seu nome. */
  function msgPara(nome,todos){
    return (nome?"Oi, "+nome+"! Marquei a nossa reunião.":todos?"Oi, pessoal! Marquei a nossa reunião.":"Reunião marcada: "+r.assunto+(comQuem(r)?" ("+comQuem(r)+")":""))+"\n\n"+
    (nome||todos?r.assunto+"\n":"")+maiuscula(diaLongo(iso))+(r.hora?", às "+r.hora:"")+(r.dur?" ("+r.dur+" minutos)":"")+
    (r.rep!=="nao"?" · "+repNome(r.rep).toLowerCase():"")+
    (r.local?"\nLocal: "+r.local:"")+
    (pt.length?"\n\nPauta:\n"+pt.map(function(p,i){return (i+1)+". "+p}).join("\n"):"")+"\n\nSe precisar mudar o horário, me avisa.";}
  var zapLemb=msgPara(quem,grupo), ZK=r.id+"|"+iso; ZAPOK[ZK]=ZAPOK[ZK]||{};
  var feitos=pt.filter(function(p,i){return ata.itens[i]&&ata.itens[i].ok}).length;
  tela('<a class="voltar" href="#/agenda">‹ Agenda</a><div class="rot">'+esc(maiuscula(diaLongo(iso)))+(r.hora?" · "+esc(r.hora):"")+'</div><h1>'+esc(r.assunto)+'</h1>'+
    '<div class="chips" style="margin:-4px 0 12px;gap:6px">'+[comQuem(r),r.dur?r.dur+" min":"",r.rep!=="nao"?repNome(r.rep):""].filter(Boolean).map(function(x){return '<span class="selo">'+esc(x)+'</span>'}).join("")+'</div>'+
    (r.local?'<p class="local-r">Local: '+(/^https?:\/\//i.test(r.local)?'<a href="'+esc(r.local)+'" target="_blank" rel="noopener">'+esc(r.local)+'</a>':esc(r.local))+'</p>':"")+
    '<div class="cartao"><div class="rot" style="margin-bottom:2px">'+(quem?"Avisar "+esc(quem):grupo?"Avisar "+plural(gente.length,"pessoa"):"Avisar quem vai estar")+'</div><p class="peq mu" style="margin:0">A mensagem vai pronta, com o dia, a hora'+(r.local?", o local":"")+' e a pauta.</p>'+
      (um&&zapNum(um.zap)?'<button class="btn zapv" data-zp="0" style="margin-top:12px">'+IC.zapCheio+' Enviar para '+esc(um.nome)+'</button><p class="peq mu" style="margin:6px 0 0">Abre direto a conversa com '+esc(um.nome)+'.</p>'
        :'<a class="btn zapv" href="#" data-zap="'+esc(zapLemb)+'" style="margin-top:12px">'+IC.zapCheio+(grupo?' Enviar no grupo do WhatsApp':' Enviar a reunião e a pauta pelo WhatsApp')+'</a>')+
      (grupo?'<details class="ex" style="margin-top:10px"'+(Object.keys(ZAPOK[ZK]).length?" open":"")+'><summary>Ou mande para cada um, com o nome dele</summary><ul class="lista" style="margin-top:8px">'+gente.map(function(p,i){var ok=ZAPOK[ZK][p.id];
        return '<li><div class="item"><span class="ini">'+esc(iniciais(p.nome))+'</span><span class="txt">'+esc(p.nome)+'<small>'+(ok?"Enviado":zapNum(p.zap)?"Abre direto a conversa":"Sem número: você escolhe no WhatsApp")+'</small></span><button class="btn mini'+(ok?" sec":"")+'" data-zp="'+i+'" style="min-height:36px">'+(ok?"✓":"Enviar")+'</button></div></li>'}).join("")+'</ul>'+
        (gente.some(function(p){return !zapNum(p.zap)})?'<p class="peq mu">Salve o número de cada pessoa na ficha dela (aba Equipe) e o WhatsApp abre direto na conversa certa.</p>':"")+'</details>':"")+
      (lk?'<div class="duas" style="margin-top:10px"><a class="btn sec" href="#" data-lemb="'+guardaLembrete(lk)+'">Agenda do celular</a><a class="btn sec" href="'+lk.google+'" target="_blank" rel="noopener">Google Agenda</a></div>':"")+
      '<button class="btn sec" id="vermsg" style="margin-top:10px;min-height:44px">Ver a mensagem</button><pre class="msg" id="msgzap" hidden>'+esc(zapLemb)+'</pre></div>'+
    '<div class="cartao"><div class="linha-n"><span class="rot" style="margin:0">Pauta</span>'+(pt.length?'<span><b>'+feitos+'</b> de '+pt.length+'</span>':"")+'</div>'+
      (pt.length?'<div class="progresso" style="margin:8px 0 14px"><b style="width:'+(feitos*100/pt.length)+'%"></b></div><ul class="check">'+pt.map(function(p,i){var it=ata.itens[i]||{};
        return '<li><button class="ck'+(it.ok?" ok":"")+'" data-ck="'+i+'"><span class="box"></span><span class="t">'+esc(p)+'</span></button><input class="anota" data-an="'+i+'" maxlength="200" value="'+esc(it.n||"")+'" placeholder="Anotar o que saiu (opcional)"></li>'}).join("")+'</ul>'
        :'<p class="mu peq" style="margin:8px 0 0">Esta reunião ainda não tem pauta.</p>')+
      '<a class="btn sec" href="#/editar/'+r.id+'" style="margin-top:12px;min-height:44px">'+(pt.length?"Editar a pauta":"Pôr a pauta")+'</a></div>'+
    '<div class="cartao"><div class="linha-n" style="margin-bottom:6px"><span class="rot" style="margin:0">Combinados</span></div>'+
      (ata.comb.length?ata.comb.map(function(c,i){return '<div class="dec"><div class="q">'+esc(c.o)+'</div><div><div class="p">'+esc(c.q||"")+'</div><div class="d">'+(c.ate?"até "+DIAS_C[dataDe(c.ate).getDay()]+", "+dataBR(c.ate):"")+'</div></div><button class="pmini" data-tc="'+i+'" aria-label="Tirar o combinado">✕</button></div>'}).join("")
        :'<p class="mu peq" style="margin:0 0 6px">O que ficou combinado: o quê, quem e até quando.</p>')+
      '<form id="fcb" style="margin-top:10px"><input class="inp" id="cbo" maxlength="120" placeholder="O que ficou combinado" autocomplete="off">'+
      '<div class="duas" style="margin-top:8px"><input class="inp" id="cbq" maxlength="40" placeholder="Quem" autocomplete="off" value="'+esc(quem)+'"><input class="inp" id="cba" type="date" aria-label="Até quando"></div>'+
      '<button class="add" style="margin-top:8px"><span style="font-size:18px">+</span> Acrescentar o combinado</button></form></div>'+
    (r.roteiro&&ROT[r.roteiro]?'<div class="cartao"><div class="rot">Roteiro ligado</div><h2>'+r.roteiro+' · '+esc(ROT[r.roteiro].titulo)+'</h2><div class="btns" style="margin-bottom:0"><a class="btn sec" href="#/agora/'+r.roteiro+'">Ler o cartão em 1 minuto</a><a class="btn sec" href="#/r/'+r.roteiro+'">Abrir o roteiro</a></div></div>':"")+
    (r.roteiro&&ROT[r.roteiro]?'<div class="cartao"><div class="rot">Roteiro ligado</div><h2>'+r.roteiro+' · '+esc(ROT[r.roteiro].titulo)+'</h2><div class="btns" style="margin-bottom:0"><a class="btn sec" href="#/agora/'+r.roteiro+'">Ler o cartão em 1 minuto</a><a class="btn sec" href="#/r/'+r.roteiro+'">Abrir o roteiro</a></div></div>':"")+
    (r.modelo==="contas"?'<a class="btn sec" href="#/relatorio" style="margin-bottom:14px">Montar o relatório da semana</a>':"")+
    (r.modelo==="limites"?'<a class="btn sec" href="#/limites" style="margin-bottom:14px">Ver os meus limites combinados</a>':"")+
    '<div class="cartao" id="comofoi"><h2>Como foi?</h2>'+(passou||a?
      '<div class="chips" id="cfoi">'+COMO_FOI.map(function(c){return '<button data-v="'+c[0]+'" aria-pressed="'+(F.como===c[0])+'">'+c[1]+'</button>'}).join("")+'</div>'+
      '<div class="campo-f"><label for="cnota">Uma nota curta (opcional)</label><input id="cnota" autocomplete="off" maxlength="200" value="'+esc(a&&a.nota||"")+'"></div>'+
      '<button class="btn" id="csalva">'+(a?"Salvar de novo":"Salvar")+'</button>'
      :'<p class="mu" style="margin:0">Depois da reunião, volte aqui e responda em dois toques.</p>')+'</div>'+
    '<a class="btn sec" href="#" id="resumo">'+IC.zapCheio.replace("<svg",'<svg style="width:19px;height:19px;fill:#25d366"')+' Mandar o resumo pelo WhatsApp</a>'+
    '<p class="dica">'+(lk?'Na agenda do celular a reunião entra com aviso 30 minutos antes'+(r.rep!=="nao"?", já com a repetição":"")+'. ':"")+'O resumo leva a pauta marcada, as notas e os combinados.</p>'+
    '<div class="btns"><a class="btn sec" href="#/editar/'+r.id+'">Editar a reunião</a></div>',{aba:"agenda"});
  function guardaAta(){E.agenda.atas[ch]=ata;salvar()}
  app.querySelectorAll("[data-ck]").forEach(function(b){b.onclick=function(){var i=+b.dataset.ck;ata.itens[i]=ata.itens[i]||{};ata.itens[i].ok=!ata.itens[i].ok;guardaAta();telaReuniaoFica(id,iso)}});
  app.querySelectorAll("[data-an]").forEach(function(x){var t;x.oninput=function(){var i=+x.dataset.an;ata.itens[i]=ata.itens[i]||{};ata.itens[i].n=x.value.slice(0,200);clearTimeout(t);t=setTimeout(guardaAta,500)}});
  app.querySelectorAll("[data-tc]").forEach(function(b){b.onclick=function(){ata.comb.splice(+b.dataset.tc,1);guardaAta();telaReuniaoFica(id,iso)}});
  $("#fcb").onsubmit=function(e){e.preventDefault();var o=$("#cbo").value.trim();if(!o){$("#cbo").focus();return}
    ata.comb.push({o:o.slice(0,120),q:$("#cbq").value.trim().slice(0,40),ate:$("#cba").value||""});guardaAta();aviso("Combinado anotado");telaReuniaoFica(id,iso)};
  app.querySelectorAll("[data-zp]").forEach(function(b){b.onclick=function(e){e.preventDefault();var p=gente[+b.dataset.zp];if(!p)return;ZAPOK[ZK][p.id]=1;zapPara(p.zap,msgPara(p.nome));if(grupo)setTimeout(function(){telaReuniaoFica(id,iso)},600)}});
  $("#vermsg").onclick=function(){var p=$("#msgzap");p.hidden=!p.hidden;this.textContent=p.hidden?"Ver a mensagem":"Esconder a mensagem"};
  $("#resumo").onclick=function(e){e.preventDefault();
    var t="Resumo: "+r.assunto+"\n"+maiuscula(diaLongo(iso))+(r.hora?", "+r.hora:"")+"\n"+
      (pt.length?"\nPauta:\n"+pt.map(function(p,i){var it=ata.itens[i]||{};return (it.ok?"✓ ":"· ")+p+(it.n?": "+it.n:"")}).join("\n"):"")+
      (ata.comb.length?"\n\nCombinados:\n"+ata.comb.map(function(c){return "· "+c.o+(c.q?" ("+c.q+")":"")+(c.ate?", até "+dataBR(c.ate):"")}).join("\n"):"")+
      (F.como?"\n\nComo foi: "+comoFoiNome(F.como):"");
    zapEscolher(t)};
  escolha("#cfoi",function(v){F.como=v});
  var s=$("#csalva");if(s)s.onclick=function(){
    if(!F.como){aviso("Escolha: boa, média ou ruim");return}
    E.agenda.feitas[r.id+"|"+iso]={como:F.como,nota:$("#cnota").value.trim().slice(0,200),em:hoje()};
    if(KIT==="ao-comando"&&r.modelo==="limites")alinhou();
    salvar();aviso("Anotado");telaReuniao(id,iso)};
}

/* ---------- Briefing do Líder · Minha equipe ---------- */
function telaEquipe(){
  if(KIT!=="lider")return telaChefe();
  var ps=E.equipe.filter(ativa);
  function info(p){var ds=E.debriefs.filter(function(d){return d.pessoa===p.id}), pend=ds.filter(function(d){return !d.feito&&d.retorno<=hoje()}), ab=ds.filter(function(d){return !d.feito}).length;
    return {ds:ds,pend:pend,ab:ab}}
  function linha(p){var x=info(p), ult=x.pend[0];
    var sub=ult&&ROT[ult.n]?"Retorno hoje · "+ROT[ult.n].titulo:(x.ds.length?plural(x.ds.length,"conversa")+(x.ab?" · "+plural(x.ab,"retorno")+" em aberto":" · tudo em dia"):"Ainda sem conversa");
    var dir=x.pend.length?'<span class="selo vermelho">hoje</span>':(x.ds.length&&!x.ab?'<span class="selo verde">em dia</span>':'<span class="seta">›</span>');
    return '<li><a class="item" href="#/pessoa/'+p.id+'"><span class="ini">'+esc(iniciais(p.nome))+'</span><span class="txt">'+esc(p.nome)+'<small>'+esc((p.setor?p.setor+" · ":"")+sub)+'</small></span>'+dir+'</a></li>'}
  var precisa=ps.filter(function(p){return info(p).pend.length}), vence=precisa.length, conv=E.debriefs.filter(function(d){return d.pessoa}).length;
  tela('<h1>Minha equipe</h1>'+
    '<div class="kpis"><div class="kpi"><b>'+ps.length+'</b><span>'+(ps.length===1?"pessoa":"pessoas")+'</span></div><div class="kpi"><b'+(vence?' style="color:#e9a08c"':"")+'>'+vence+'</b><span>'+(vence===1?"retorno vence hoje":"retornos vencem hoje")+'</span></div><div class="kpi"><b>'+conv+'</b><span>'+(conv===1?"conversa feita":"conversas feitas")+'</span></div></div>'+
    (precisa.length?'<div class="sec-t">Precisa de você</div><ul class="lista">'+precisa.map(linha).join("")+'</ul>':"")+
    (ps.length?'<div class="sec-t">Todos</div><ul class="lista">'+ps.map(linha).join("")+'</ul>':'<div class="cartao"><p class="mu" style="margin:0">A ficha de cada pessoa guarda as conversas, os combinados, os retornos e as reuniões. Comece pondo 2 ou 3 pessoas.</p></div>')+
    cartao3c()+
    '<form id="fpn" class="campo-f"><label for="pnome">Pôr alguém na equipe</label><div class="linha-f"><input class="inp" id="pnome" autocomplete="off" maxlength="40" placeholder="Nome ou apelido"><button class="btn mini">Pôr</button></div><div class="erro" id="perro"></div></form>'+
    '<p class="dica">Use o nome ou um apelido. Fica só na sua conta.</p>',{aba:"equipe"});
  $("#fpn").onsubmit=function(e){e.preventDefault();var v=$("#pnome").value.trim();if(!v){$("#perro").textContent="Escreva o nome ou um apelido.";return}
    E.equipe.push({id:novoId("p"),nome:v,criado:hoje()});salvar();aviso("Na equipe");telaEquipe()};
}
function telaPessoa(id){
  var p=pessoa(id);if(!p||KIT!=="lider")return telaEquipe();
  var ds=E.debriefs.map(function(d,i){return {d:d,i:i}}).filter(function(x){return x.d.pessoa===id});
  var rs=E.agenda.reunioes.filter(function(r){return ehDaPessoa(r,id)&&!(r.removidaEm&&r.removidaEm<=hoje())});
  var hist=Object.keys(E.agenda.feitas).filter(function(k){var r=reuniao(k.split("|")[0]);return r&&ehDaPessoa(r,id)}).sort().reverse();
  var pend=ds.filter(function(x){return !x.d.feito&&x.d.retorno<=hoje()})[0], rr=pend&&ROT[pend.d.n], rc=rr&&rr.campos.filter(function(c){return c.rotulo==="Retorno"})[0];
  tela('<a class="voltar" href="#/equipe">‹ Equipe</a>'+
    '<div style="display:flex;gap:14px;align-items:center;margin:4px 0 16px"><span class="ini g">'+esc(iniciais(p.nome))+'</span><div><h1 style="margin:0">'+esc(p.nome)+'</h1><div class="peq mu">'+(p.setor?esc(p.setor)+" · ":"")+(p.criado?"Na equipe desde "+dataBR(p.criado)+" · ":"")+plural(ds.length,"conversa")+' · '+plural(ds.filter(function(x){return !x.d.feito}).length,"retorno")+' em aberto</div></div></div>'+
    (pend?'<div class="cartao destaque"><div class="rot" style="color:var(--gold2)">Retorno de hoje</div><h2>'+esc(rr?rr.titulo:"")+'</h2>'+(pend.d.combinado?'<p class="mu">Vocês combinaram: '+esc(pend.d.combinado)+'</p>':"")+
      (rc?'<div class="fase">O que dizer</div>'+seu(pend.d.n,falasHtml(rc.html)):"")+'<button class="btn" data-feito="'+pend.i+'">Dei o retorno</button></div>':"")+
    '<div class="atalhos tres">'+atalho("#/conversa/"+id,"mais","Registrar conversa")+atalho("#/marcar/modelo/individual/"+id,"cal","Marcar individual")+atalho("#/marcar/modelo/feedback/"+id,"ok","Marcar feedback")+'</div>'+
    (rs.length?'<div class="sec-t">Reuniões</div><ul class="lista">'+rs.map(function(r){var px=proximaOcorrencia(r);return item("#/reuniao/"+r.id+"/"+(px||r.dia),"",esc(r.assunto),"",esc((px?"Próxima: "+DIAS[dataDe(px).getDay()]+" "+dataBR(px):"Sem próxima data")+(r.hora?" · "+r.hora:"")+" · "+repNome(r.rep)))}).join("")+'</ul>':"")+
    (hist.length?'<div class="sec-t">Como foram as reuniões</div><ul class="lista">'+hist.slice(0,10).map(function(k){var a=E.agenda.feitas[k],r=reuniao(k.split("|")[0]);
      return item("#/reuniao/"+r.id+"/"+k.split("|")[1],"",esc(r.assunto)+" · "+dataBR(k.split("|")[1]),'<span class="selo">'+comoFoiNome(a.como)+'</span>',esc(a.nota||""))}).join("")+'</ul>':"")+
    '<div class="sec-t">Como foram as conversas</div>'+(ds.length?ds.map(function(x){return debriefHtml(x.d,x.i)}).join(""):'<p class="mu">Ainda não há conversa registrada com '+esc(p.nome)+'.</p>')+
    '<div class="cartao"><div class="rot">Setor</div><div class="chips" id="pset">'+setores().map(function(s){return '<button type="button" data-v="'+esc(s)+'" aria-pressed="'+(p.setor===s)+'">'+esc(s)+'</button>'}).join("")+'<button type="button" data-v="+">+ Outro</button></div>'+
      '<div class="rot" style="margin-top:14px">WhatsApp</div><div class="linha-f"><input class="inp" id="pzap" type="tel" inputmode="tel" maxlength="20" placeholder="(11) 91234-5678" value="'+esc(p.zap||"")+'"><button class="btn mini" id="pzsalva">Salvar</button></div>'+
      '<p class="peq mu" style="margin:8px 0 0">Com o número salvo, o app abre direto a conversa com '+esc(p.nome)+' quando você manda um roteiro ou o aviso de uma reunião. Fica só na sua conta.</p></div>'+
    '<details class="ex"><summary>Mudar o nome ou tirar da equipe</summary><div class="campo-f"><input id="pren" maxlength="40" value="'+esc(p.nome)+'"></div>'+
    '<div class="btns"><button class="btn sec" id="psalvan">Salvar o nome</button><button class="btn sec" id="ptira">Tirar da equipe</button></div><p class="peq mu">Quem sai da equipe continua no histórico das conversas.</p></details>',{aba:"equipe"});
  ligarFeito(function(){telaPessoa(id)});
  app.querySelectorAll("#pset button").forEach(function(b){b.onclick=function(){var v=b.dataset.v;
    if(v==="+"){v=(prompt("Nome do setor")||"").trim().slice(0,30);if(!v)return;E.setores=setores();if(E.setores.indexOf(v)<0)E.setores.push(v)}
    p.setor=p.setor===v?"":v;salvar();aviso(p.setor?"Setor: "+p.setor:"Sem setor");telaPessoa(id)}});
  $("#pzsalva").onclick=function(){var v=$("#pzap").value.trim();if(v&&!zapNum(v)){aviso("Confira o número, com o DDD");return}p.zap=v;salvar();aviso(v?"Número salvo":"Número tirado")};
  $("#psalvan").onclick=function(){var v=$("#pren").value.trim();if(v){p.nome=v;salvar();aviso("Nome salvo");telaPessoa(id)}};
  var t=$("#ptira");t.onclick=function(){if(!t.dataset.certo){t.dataset.certo=1;t.textContent="Toque de novo para tirar";return}p.arquivada=hoje();salvar();aviso("Fora da equipe");location.hash="#/equipe"};
}
function telaEscolherRoteiro(pid){
  var p=pessoa(pid);if(!p)return telaEquipe();
  tela('<a class="voltar" href="#/pessoa/'+pid+'">‹ '+esc(p.nome)+'</a><h1>Qual foi a conversa?</h1>'+
    K.grupos.map(function(g){return '<div class="rot" style="margin-top:14px">'+esc(g.nome)+'</div><ul class="lista">'+
      g.roteiros.map(function(r){return item("#/debriefing/"+r.n+"/"+pid,r.n,esc(r.titulo))}).join("")+'</ul>'}).join(""),{aba:"equipe"});
}

/* ---------- Ao Comando · Meus limites combinados ---------- */
function alinhou(){var L=E.limites;if(L.alinhamentos.indexOf(hoje())<0)L.alinhamentos.push(hoje());L.data=hoje()}
function ultimoAlinhamentoTxt(){var d=E.limites&&E.limites.data;if(!d)return "Ainda não alinhou com o chefe";var n=diasEntre(d,hoje());return "Último alinhamento: "+dataCompleta(d)+(n?" (há "+plural(n,"dia")+")":" (hoje)")}
function linhas(t){return String(t||"").split(/\r?\n/).map(function(x){return x.trim()}).filter(Boolean)}
function telaLimites(){
  if(KIT!=="ao-comando")return telaHoje();
  var L=E.limites, venc=L.data&&diasEntre(L.data,hoje())>=30;
  tela('<a class="voltar" href="#/chefe">‹ Chefe</a><h1>Meus limites combinados</h1>'+
    '<p class="mu">O que você decide sozinho e o que leva ao chefe. Combine com ele no roteiro 1 e reveja uma vez por mês.</p>'+
    '<div class="cartao'+(venc||!L.data?" destaque":"")+'"><div class="rot">Alinhamento com o chefe</div><h2>'+esc(ultimoAlinhamentoTxt())+'</h2>'+
      (venc?'<p class="mu">Já passou um mês: hora de rever os limites.</p>':"")+
      '<div class="btns" style="margin-bottom:0">'+(ROT[1]?'<a class="btn sec" href="#/agora/1">Ler o cartão do roteiro 1</a>':"")+'<button class="btn sec" id="lalinhou">Alinhei hoje com o chefe</button>'+
      '<a class="btn sec" href="#/marcar/modelo/limites">Marcar a revisão mensal</a></div></div>'+
    '<div class="campo-f"><label for="lsoz">O que eu decido sozinho e depois informo</label><textarea id="lsoz" rows="5" placeholder="Um por linha. Ex.: troca de horário na escala da semana">'+esc(L.sozinho||"")+'</textarea></div>'+
    '<div class="campo-f"><label for="llevo">O que eu levo ao chefe, já com a proposta</label><textarea id="llevo" rows="5" placeholder="Um por linha. Ex.: gasto acima de R$ 500">'+esc(L.levo||"")+'</textarea></div>'+
    '<div class="btns"><button class="btn" id="lsalva">Salvar os limites</button></div>'+
    (L.alinhamentos.length?'<p class="peq mu">Alinhamentos: '+L.alinhamentos.slice(-6).map(dataBR).join(" · ")+'</p>':""),{aba:"equipe"});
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
  tela('<a class="voltar" href="#/chefe">‹ Chefe</a><div class="rot">Semana de '+dataBR(seg)+' a '+dataBR(sex)+'</div><h1>Relatório da semana</h1>'+
    '<p class="mu">A prestação de contas em 3 linhas, para mandar ao chefe antes de ele perguntar. O app já preencheu o que sabe. Complete e ajuste antes de enviar.</p>'+
    (R0&&R0.enviado?'<p><span class="selo ouro">Enviado em '+dataBR(R0.enviado)+'</span></p>':"")+
    '<div class="campo-f"><label for="rfiz">O que fiz</label><textarea id="rfiz" rows="3">'+esc(F.fiz)+'</textarea></div>'+
    '<div class="campo-f"><label for="rrisco">O que está em risco</label><textarea id="rrisco" rows="2">'+esc(F.risco)+'</textarea></div>'+
    '<div class="campo-f"><label for="rprox">Próximo passo</label><textarea id="rprox" rows="2">'+esc(F.proximo)+'</textarea></div>'+
    '<p class="peq mu" id="rfalta"></p>'+
    '<div class="btns"><button class="btn" id="renvia">Abrir no WhatsApp</button><button class="btn sec" id="rcopia">Copiar o texto</button><button class="btn sec" id="rguarda">Guardar para depois</button></div>'+
    '<p class="peq mu">O WhatsApp abre e você escolhe o seu chefe. '+(ROT[10]?'Antes, se quiser, leia o <a href="#/agora/10" style="color:var(--gold2)">cartão do roteiro 10</a>.':"")+'</p>',{aba:"equipe"});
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

/* ---------- Ao Comando · a 2ª aba: o chefe (limites, relatório e as conversas com ele) ---------- */
function telaChefe(){
  if(KIT==="lider")return telaEquipe();
  var L=E.limites, env=Object.keys(E.relatorios).filter(function(k){return E.relatorios[k].enviado}).length, ab=E.debriefs.filter(function(d){return !d.feito}).length;
  tela('<h1>Meu chefe</h1>'+
    '<div class="kpis"><div class="kpi"><b style="font-size:19px">'+(L.data?dataBR(L.data):"Ainda não")+'</b><span>último alinhamento dos limites</span></div><div class="kpi"><b>'+env+'</b><span>'+(env===1?"relatório enviado":"relatórios enviados")+'</span></div><div class="kpi"><b>'+ab+'</b><span>'+(ab===1?"retorno em aberto":"retornos em aberto")+'</span></div></div>'+
    '<ul class="lista" style="margin-top:12px">'+item("#/limites","","Meus limites combinados","",ultimoAlinhamentoTxt())+item("#/relatorio","","Relatório da semana","","A prestação de contas em 3 linhas, pronta para o WhatsApp")+
      item("#/debriefings","","Como foram as conversas","",resumoDebriefs())+item("#/marcar/modelo/contas","","Marcar a prestação de contas","","15 minutos, toda semana")+'</ul>',{aba:"equipe"});
}

/* ---------- pôr o app na tela do celular (versão 5: o passo a passo, com o ícone) ---------- */
var SO=null;
function telaInstalar(){
  SO=SO||(ehIphone()?"ios":"android");
  var ios=SO==="ios", nome=TX().nome;
  var passos=ios?[["Abra este link no Safari","O ícone só aparece pelo Safari, o navegador da bússola azul."],["Toque em Compartilhar","O quadrado com a seta para cima, na barra de baixo da tela."],["Toque em \"Adicionar à Tela de Início\"","Role a lista para baixo se não aparecer de cara."],["Toque em \"Adicionar\"","Pronto: o ícone do "+nome+" aparece junto dos seus aplicativos."]]
    :[["Abra este link no Chrome","O navegador colorido, que já vem no celular."],["Toque nos 3 pontinhos (⋮)","No canto de cima, à direita."],["Toque em \"Instalar app\" ou \"Adicionar à tela inicial\"","O nome muda um pouco de um celular para outro."],["Confirme em \"Instalar\"","Pronto: o ícone do "+nome+" aparece junto dos seus aplicativos."]];
  tela('<a class="voltar" href="#/" onclick="history.back();return false">‹ Voltar</a><div class="rot" style="color:var(--gold2)">Deixe o kit à mão</div><h1>Ponha o app na tela do celular</h1>'+
    '<p class="mu">Vira um ícone, como um aplicativo. Abre num toque e funciona até sem internet, depois da primeira vez. Não precisa baixar nada na loja.</p>'+
    (instalado()?'<div class="cartao destaque"><strong>Pronto: o app já está na tela deste celular.</strong></div>':"")+
    '<div class="cartao tela-cel"><div class="outro"><i style="background:#3a3d48"></i>Fotos</div><div class="outro"><i style="background:#1f5f3a"></i>WhatsApp</div><div class="eu"><img src="icone-192.png" alt="">'+esc(nome.length<=12?nome:nome.split(" ")[0])+'</div></div>'+
    '<p class="dica" style="text-align:center;margin-top:-4px">Assim fica o ícone na tela do celular.</p>'+
    '<div class="seg" id="so"><button data-v="ios" class="'+(ios?"on":"")+'">iPhone</button><button data-v="android" class="'+(ios?"":"on")+'">Android</button></div>'+
    (!ios&&pedidoInstalar?'<button class="btn" id="instala" style="margin-bottom:12px">Instalar agora</button>':"")+
    '<div class="cartao">'+passos.map(function(p,i){return '<div class="passo"><div class="rot">Passo '+(i+1)+'</div><p><strong>'+esc(p[0])+'</strong></p><p class="mu" style="font-size:13.5px">'+esc(p[1])+'</p></div>'}).join("")+'</div>'+
    (instalado()?"":'<button class="btn sec" id="jainst">Já pus o ícone na tela</button>')+
    '<p class="dica">O app descobre sozinho se o celular é iPhone ou Android e abre na aba certa.</p>',{aba:""});
  app.querySelectorAll("#so button").forEach(function(b){b.onclick=function(){SO=b.dataset.v;telaInstalar()}});
  ligarInstalar();
  var j=$("#jainst");if(j)j.onclick=function(){E.instalou=hoje();salvar();aviso("Anotado");history.back()};
}

/* ---------- conta (versão 5: o nome, as Melhorias, instalar, como usar o app e sair) ---------- */
function telaConta(){
  var falta=testeVence();
  tela('<h1>Conta</h1>'+
    '<div class="cartao"><div class="rot">Como você quer ser chamado</div><div class="linha-f"><input class="inp" id="nomeConta" maxlength="30" placeholder="Seu nome ou apelido" value="'+esc(E.nome||"")+'"><button class="btn mini" id="nomeSalva">Salvar</button></div></div>'+
    '<div class="cartao"><div class="rot">Entrou com</div><p style="margin:0">'+esc(email())+'</p></div>'+
    (tem3c()?'<a class="cartao m3c" href="#/3c"><div class="linha-n"><span class="rot" style="margin:0">Plano 3C · liberado</span>'+tri3()+'</div><p class="mu peq" style="margin:6px 0 0">Seus planos nas três cores: Conduta, Contingência e Comando.</p></a>':"")+
    (oferta3c()?'<a class="cartao m3oferta" href="#/3c"><div class="rot">Aproveite · Plano 3C</div><h2 style="margin:0 0 4px">Combine com a equipe quem resolve o quê</h2>'+
      '<p class="mu peq" style="margin:0 0 10px">Um produto à parte, que completa o Briefing do Líder sem mudar nada do que você já tem. Veja como funciona.</p>'+tri3()+'</a>':"")+
    '<a class="cartao destaque" href="#/melhorias" style="display:block;text-decoration:none"><div class="rot" style="color:var(--gold2)">Melhorias</div><h2 style="margin:0 0 4px">O que podemos melhorar no app?</h2><p class="mu peq" style="margin:0">Conte o que não funcionou, o que faltou ou o que ajudou. Vai direto para o WhatsApp do Sargento.</p></a>'+
    '<ul class="lista">'+(instalado()?"":item("#/instalar","","Pôr na tela do celular","","Vira um ícone e abre sem internet"))+
      item("#/intro/0","","Ver de novo como o app funciona","","As telas do primeiro acesso")+
      item("#/briefing","","Como usar o app","",'O antigo "Briefing da missão"')+
      (E.teste&&E.teste.missao?item("#/refazer","","Refazer o Teste de 2 minutos","",falta?"O ideal é em "+plural(falta,"dia"):"Já faz 30 dias: veja o que mudou"):"")+
      '<li><button class="item" id="sair"><span class="txt">Sair</span></button></li>'+
      (CFG.modoTeste?'<li><button class="item" id="zera"><span class="txt">Apagar o progresso deste teste</span></button></li>':"")+'</ul>'+
    '<p class="peq mu">'+esc(TX().nome)+' · Sargento Bittencourt</p>',{aba:""});
  $("#nomeSalva").onclick=function(){E.nome=$("#nomeConta").value.trim().slice(0,30);salvar();aviso(E.nome?"Agora o app te chama de "+E.nome:"Nome tirado");telaConta()};
  $("#sair").onclick=sair;
  var z=$("#zera");if(z)z.onclick=function(){if(!z.dataset.certo){z.dataset.certo=1;z.textContent="Toque de novo para apagar";return}LS.removeItem(chave());E=null;carregar();aviso("Progresso apagado");location.hash="#/"};
}

/* ---------- Plano 3C (versão 6, 2027-01-02: módulo dentro do Briefing do Líder, prévia aprovada pelo dono) ----------
   Produto à parte (R$ 37), liberado pelo mesmo e-mail. O texto dos 22 problemas vem do banco ("modulos" na resposta da
   função kit) só para quem comprou; aqui não há texto do 3C. Os planos do líder ficam em E.planos3c (o mesmo progresso).
   Sem cadeado nas telas (pedido do dono): quem não tem vê só a oferta na Conta, e só quando CFG.oferta3c existe.
   Modelo de um plano: {id,p,a,x:[[cor,texto,quem]],env,ens,criado}. Cor 0 Conduta, 1 Contingência, 2 Comando. */
var M3=null, GUARDADO3=PRE+"3c", VISTO3=PRE+"3c-visto";
var CORES3=["Conduta","Contingência","Comando"];
var DIZ3=["O que o funcionário resolve na hora","O plano B do líder imediato","O que sobe para o chefe, com a recomendação"];
var QUEM3=["O funcionário","Líder imediato","Chefe"];
var IPEGA='<svg viewBox="0 0 16 16"><circle cx="5" cy="3" r="1.4"/><circle cx="11" cy="3" r="1.4"/><circle cx="5" cy="8" r="1.4"/><circle cx="11" cy="8" r="1.4"/><circle cx="5" cy="13" r="1.4"/><circle cx="11" cy="13" r="1.4"/></svg>';
function tem3c(){return KIT==="lider"&&!!(M3&&M3.problemas&&M3.problemas.length)}
function guardado3(){try{var g=JSON.parse(LS.getItem(GUARDADO3));return g&&g.problemas?g:null}catch(e){return null}}
function usar3c(m){M3=m&&m.problemas?m:null;if(M3)LS.setItem(GUARDADO3,JSON.stringify(M3));else LS.removeItem(GUARDADO3);document.body.classList.toggle("c3",tem3c())}
/* a oferta aparece só quando a página e o checkout existem (config.js oferta3c); no teste do computador, sempre */
function oferta3c(){return KIT==="lider"&&!tem3c()&&!!(CFG.oferta3c||CFG.modoTeste||CFG.simular)}
function tri3(){return '<span class="tri3"><i class="c0"></i><i class="c1"></i><i class="c2"></i></span>'}
function subiuDeNivel(){if(!tem3c()||LS.getItem(VISTO3))return;LS.setItem(VISTO3,"1");
  var x=$("#topo");if(x){x.classList.add("subiu");setTimeout(function(){x.classList.remove("subiu")},1600)}
  setTimeout(function(){aviso("Plano 3C liberado. O seu app subiu de nível.")},300)}
function plano3(id){return (E.planos3c||[]).filter(function(p){return String(p.id)===String(id)})[0]}
function equipe3(){return (E.equipe||[]).filter(ativa)}
function ehNome3(q){return equipe3().some(function(p){return p.nome===q})}
function contagem3(x){return [0,1,2].map(function(c){return x.filter(function(a){return a[0]===c}).length})}

/* o problema que voltou: a mesma conversa com a mesma pessoa 2 vezes em 30 dias (regra sugerida, a confirmar com o dono) */
function voltou3(){
  if(!tem3c())return null;var de=somaDias(hoje(),-30),vis=E.voltou3||{},g={};
  E.debriefs.forEach(function(d){if(!d.pessoa||!d.data||d.data<de||!ROT[d.n])return;var k=d.n+"|"+d.pessoa;(g[k]=g[k]||[]).push(d)});
  var ks=Object.keys(g).filter(function(k){return g[k].length>=2&&!vis[k]&&pessoa(k.split("|")[1])});
  if(!ks.length)return null;var k=ks[0];return {k:k,n:+k.split("|")[0],pid:k.split("|")[1],vezes:g[k].length};
}
function cartaoVoltou3(){var v=voltou3();if(!v)return "";
  return '<div class="cartao voltou3"><div class="rot">O problema voltou</div><h2>'+esc(ROT[v.n].titulo)+' · '+esc(nomePessoa(v.pid))+'</h2>'+
    '<p class="mu peq">Você teve essa conversa '+v.vezes+' vezes em 30 dias. A conversa resolve o hoje. O Plano 3C combina com a equipe quem resolve o quê, para não voltar.</p>'+
    '<a class="btn" href="#/3c/novo">Montar um Plano 3C</a><button class="btn sec" data-voltou="'+esc(v.k)+'">Agora não</button></div>'}
function ligarVoltou3(volta){app.querySelectorAll("[data-voltou]").forEach(function(b){b.onclick=function(){E.voltou3=E.voltou3||{};E.voltou3[b.dataset.voltou]=hoje();salvar();volta()}})}
function cartao3c(){
  if(!tem3c())return "";var n=E.planos3c.length;
  return '<a class="cartao m3c" href="'+(n?"#/3c":"#/3c/novo")+'"><div class="linha-n"><span class="rot" style="margin:0">Plano 3C</span>'+tri3()+'</div>'+
    '<h2>'+(n?plural(n,"plano combinado","planos combinados"):"Monte o seu primeiro plano")+'</h2>'+
    '<p class="mu peq" style="margin:0">'+(n?"Toque para ver, mudar ou mandar de novo para a equipe.":"Escolha um problema que se repete na sua equipe. 22 já estão prontos.")+'</p></a>'}

function tela3c(b,c,d){
  if(KIT!=="lider")return telaHoje();
  if(!tem3c())return telaOferta3c();
  if(b==="novo")return telaNovo3c();
  if(b==="p"&&d==="enviar")return telaEnviar3c(c);
  if(b==="p")return telaEditor3c(c);
  return telaPlanos3c();
}
function comoFunciona3(){return '<div class="m3cores">'+[0,1,2].map(function(c){return '<div class="m3cor"><i class="bola c'+c+'"></i><div><b>'+CORES3[c]+'</b><p>'+DIZ3[c]+'</p></div></div>'}).join("")+'</div>'}

/* a oferta (só pela Conta): produto à parte, que completa o Briefing sem tirar nada */
function telaOferta3c(){
  if(!oferta3c())return telaConta();
  tela('<div class="m3"><a class="voltar" href="#/conta">‹ Conta</a><div class="rot">Aproveite · Plano 3C</div>'+
    '<h1>A sua equipe não precisa de mais papelada. Precisa saber o que fazer quando a pressão chegar.</h1>'+
    '<p class="mu">O Plano 3C é um produto à parte. O Briefing do Líder continua igual: os roteiros, a equipe, a agenda e tudo o que você já fez ficam como estão.</p>'+
    '<p class="mu">O Briefing prepara a conversa difícil. O Plano 3C combina antes, com a equipe, quem resolve cada problema que se repete, em três cores:</p>'+
    comoFunciona3()+
    '<p class="mu">22 problemas comuns já montados. Você arrasta as ações entre as cores, ajusta e manda o plano em PDF pelo WhatsApp.</p>'+
    '<div class="m3aviso"><b>Use o mesmo e-mail:</b> compre com <b class="k">'+esc(email())+'</b>, o e-mail com que você entra aqui. O Plano 3C abre neste app, sem instalar nada de novo.</div>'+
    '<div class="m3preco">R$ 37</div>'+
    (CFG.oferta3c?'<a class="btn" href="'+esc(CFG.oferta3c)+'" target="_blank" rel="noopener">Conhecer o Plano 3C</a>':'<button class="btn" id="o3pag">Conhecer o Plano 3C</button>')+
    '<button class="btn sec" id="o3lib">Já comprei, liberar</button>'+
    '<p class="peq mu" style="text-align:center">Garantia de 7 dias · Dúvidas: contato@sargentobittencourt.com.br</p></div>',{aba:""});
  var pg=$("#o3pag");if(pg)pg.onclick=function(){aviso("No site, aqui abre a página do Plano 3C.")};
  $("#o3lib").onclick=liberar3c;
}
function liberar3c(){
  var b=$("#o3lib");if(b){b.disabled=true;b.textContent="Conferindo..."}
  function fim(){if(b){b.disabled=false;b.textContent="Já comprei, liberar"}}
  if(CFG.modoTeste){LS.setItem(PRE+"3c-teste","1");return teste3c().then(function(){fim();subiuDeNivel();irPara("#/3c")},function(){fim();aviso("Rode python gerar_plano_3c.py --local")})}
  var t=LS.getItem(TOKEN);if(!t){fim();return}
  chamar("abrir",{token:t}).then(function(j){fim();
    if(j.ok){receberKit(j);if(tem3c()){subiuDeNivel();irPara("#/3c");return}}
    aviso("Ainda não achei o Plano 3C no e-mail "+email()+". Se comprou agora, espere 1 minuto e tente de novo.");
  },function(){fim();aviso("Sem internet. Tente de novo quando conectar.")});
}
/* modo de teste: o texto do 3C vem de conteudo-plano-3c.js (só no computador) */
function teste3c(){
  if(window.MODULOS&&window.MODULOS["plano-3c"]){usar3c(window.MODULOS["plano-3c"]);return Promise.resolve()}
  return carregarScript("conteudo-plano-3c.js").then(function(){usar3c((window.MODULOS||{})["plano-3c"])});
}

/* os planos */
function telaPlanos3c(){
  var h='<div class="m3"><div class="rot">Plano 3C</div><h1>Seus planos</h1>';
  if(!E.planos3c.length)h+='<p class="mu">Ainda nenhum. Comece por um problema que volta na sua equipe.</p>';
  h+=E.planos3c.map(function(p){var c=contagem3(p.x);
    return '<a class="m3plano" href="#/3c/p/'+p.id+'">'+tri3()+'<span><b>'+esc(p.p||"Plano sem nome")+'</b><small>'+c[0]+' · '+c[1]+' · '+c[2]+' ações'+(p.env?' · enviado '+dataBR(p.env):'')+(p.ens?' · ensaiado '+dataBR(p.ens):'')+'</small></span></a>'}).join("");
  h+='<a class="btn" href="#/3c/novo" style="margin-top:8px">Montar um plano novo</a>'+
    '<div class="cartao" style="margin-top:14px"><div class="rot">Como funciona</div>'+comoFunciona3()+'<p class="mu peq" style="margin:10px 0 0">Cada problema passa pelas três cores, nessa ordem. O que uma cor resolve não sobe.</p></div></div>';
  tela(h,{aba:"equipe"});
}
var F3={a:"Todas",q:""};
function telaNovo3c(){
  var areas=["Todas"];M3.problemas.forEach(function(p){if(areas.indexOf(p.a)<0)areas.push(p.a)});
  tela('<div class="m3"><a class="voltar" href="#/3c">‹ Seus planos</a><div class="rot">Novo plano</div><h1>Qual problema volta na sua equipe?</h1>'+
    '<input class="inp m3busca" id="q3" type="search" placeholder="Buscar: atraso, cliente, caixa..." value="'+esc(F3.q)+'">'+
    '<div class="chips rola" id="a3">'+areas.map(function(a){return '<button data-v="'+esc(a)+'" aria-pressed="'+(a===F3.a)+'">'+esc(a)+'</button>'}).join("")+'</div>'+
    '<div id="probs3"></div><button class="btn sec" id="zero3" style="margin-top:10px">Começar do zero</button></div>',{aba:"equipe",semAbas:true});
  function listar(){var q=semAcento(F3.q.trim());
    var L=M3.problemas.map(function(p,i){return {p:p,i:i}}).filter(function(o){var p=o.p;return (F3.a==="Todas"||p.a===F3.a)&&(!q||semAcento(p.p+" "+p.a+" "+p.x.map(function(x){return x[1]}).join(" ")).indexOf(q)>=0)});
    $("#probs3").innerHTML=L.length?L.map(function(o){var c=contagem3(o.p.x);
      return '<button class="m3prob" data-i="'+o.i+'"><span><b>'+esc(o.p.p)+'</b><small>'+esc(o.p.a)+'</small></span><span class="n3"><i class="c0">'+c[0]+'</i><i class="c1">'+c[1]+'</i><i class="c2">'+c[2]+'</i></span></button>'}).join(""):'<p class="mu">Nenhum problema com essa busca. Comece do zero, logo abaixo.</p>';
    app.querySelectorAll(".m3prob").forEach(function(b){b.onclick=function(){var m=M3.problemas[+b.dataset.i];novo3(m.p,m.a,m.x)}});
  }
  listar();
  $("#q3").oninput=function(){F3.q=this.value;listar()};
  escolha("#a3",function(v){F3.a=v;listar()});
  $("#zero3").onclick=function(){novo3("","",[])};
}
function novo3(nome,area,x){var id=novoId("3c");
  E.planos3c.unshift({id:id,p:nome,a:area,x:x.map(function(a){return [a[0],a[1],a[2]]}),criado:hoje()});salvar();location.hash="#/3c/p/"+id}

/* o editor: três cores, arrastar pelos pontinhos, tocar para editar */
var PID3=null;
function telaEditor3c(id){
  var p=plano3(id);if(!p)return telaPlanos3c();PID3=p.id;
  tela('<div class="m3"><a class="voltar" href="#/3c">‹ Seus planos</a>'+
    '<input class="m3tit" id="tit3" maxlength="80" value="'+esc(p.p)+'" placeholder="Nome do problema">'+
    '<div class="m3dica"><span class="m3pg">'+IPEGA+'</span><span>Segure os pontinhos e arraste para mudar de cor. Toque no texto para editar.</span></div>'+
    '<div id="zonas3"></div><button class="btn sec" id="apaga3" style="margin-top:6px">Apagar este plano</button></div>',
    {aba:"equipe",semAbas:true,barra:'<a class="btn zapv" href="#/3c/p/'+p.id+'/enviar">'+IC.zapCheio+'Mandar para a equipe</a>'});
  $("#tit3").oninput=function(){p.p=this.value;salvar()};
  var ap=$("#apaga3");ap.onclick=function(){if(!ap.dataset.certo){ap.dataset.certo=1;ap.textContent="Toque de novo para apagar";return}
    E.planos3c=E.planos3c.filter(function(x){return x!==p});salvar();aviso("Plano apagado");location.hash="#/3c"};
  zonas3();
}
function zonas3(){
  var p=plano3(PID3),z=$("#zonas3");if(!p||!z)return;
  z.innerHTML=[0,1,2].map(function(c){var it=[];p.x.forEach(function(a,i){if(a[0]===c)it.push(i)});
    return '<section class="m3zona z'+c+'"><div class="zcab"><b>'+CORES3[c]+'</b><span>'+DIZ3[c]+'</span><em>'+it.length+'</em></div>'+
      '<div class="lista3" data-c="'+c+'">'+(it.length?it.map(function(i){var a=p.x[i];
        return '<div class="acao3" data-i="'+i+'"><button class="pega3" aria-label="Arrastar">'+IPEGA+'</button><button class="corpo3" data-ed="'+i+'"><span class="tx">'+esc(a[1])+'</span>'+(a[2]?'<span class="qm">Quem: '+esc(a[2])+'</span>':'')+'</button></div>'}).join(""):'<div class="vazia3">Arraste uma ação para cá</div>')+'</div>'+
      '<button class="mais3" data-nova="'+c+'">+ Adicionar em '+CORES3[c]+'</button></section>'}).join("");
  z.querySelectorAll(".pega3").forEach(function(h){h.addEventListener("pointerdown",comecar3)});
  z.querySelectorAll("[data-ed]").forEach(function(b){b.onclick=function(){editar3(+b.dataset.ed)}});
  z.querySelectorAll("[data-nova]").forEach(function(b){b.onclick=function(){editar3(-1,+b.dataset.nova)}});
}
/* arrastar com o dedo (pointer events, funciona no celular) */
var AR3=null;
function comecar3(ev){
  if(ev.button>0)return;ev.preventDefault();
  var card=ev.currentTarget.closest(".acao3"),r=card.getBoundingClientRect();
  var g=card.cloneNode(true);g.classList.add("fantasma3");g.style.width=r.width+"px";g.style.left=r.left+"px";g.style.top=r.top+"px";document.body.appendChild(g);
  var lugar=document.createElement("div");lugar.className="lugar3";lugar.style.height=r.height+"px";
  card.parentNode.insertBefore(lugar,card);card.style.display="none";
  AR3={card:card,g:g,lugar:lugar,dy:ev.clientY-r.top,i:+card.dataset.i,y:ev.clientY};
  try{ev.currentTarget.setPointerCapture(ev.pointerId)}catch(x){}
  document.addEventListener("pointermove",mover3,{passive:false});
  document.addEventListener("pointerup",soltar3);document.addEventListener("pointercancel",soltar3);
  AR3.tm=setInterval(rolar3,16);
  if(navigator.vibrate)try{navigator.vibrate(12)}catch(x){}
}
function rolar3(){if(!AR3)return;var y=AR3.y,H=innerHeight;if(y<90)scrollBy(0,-Math.ceil((90-y)/6));else if(y>H-140)scrollBy(0,Math.ceil((y-(H-140))/6));posicionar3(AR3.y)}
function mover3(ev){if(!AR3)return;ev.preventDefault();AR3.y=ev.clientY;AR3.g.style.top=(ev.clientY-AR3.dy)+"px";posicionar3(ev.clientY)}
function posicionar3(y){
  var zs=app.querySelectorAll(".m3zona"),zona=null;
  zs.forEach(function(z){var r=z.getBoundingClientRect();if(y>=r.top&&y<=r.bottom)zona=z;z.classList.remove("alvo")});
  if(!zona){var m=1e9;zs.forEach(function(z){var r=z.getBoundingClientRect(),d=Math.min(Math.abs(y-r.top),Math.abs(y-r.bottom));if(d<m){m=d;zona=z}})}
  if(!zona)return;zona.classList.add("alvo");
  var lista=zona.querySelector(".lista3"),vazia=lista.querySelector(".vazia3");if(vazia)vazia.style.display="none";
  var itens=[].slice.call(lista.querySelectorAll(".acao3")).filter(function(e){return e.style.display!=="none"});
  var antes=null;for(var k=0;k<itens.length;k++){var r=itens[k].getBoundingClientRect();if(y<r.top+r.height/2){antes=itens[k];break}}
  if(antes)lista.insertBefore(AR3.lugar,antes);else lista.appendChild(AR3.lugar);
}
function soltar3(){
  if(!AR3)return;clearInterval(AR3.tm);
  document.removeEventListener("pointermove",mover3);document.removeEventListener("pointerup",soltar3);document.removeEventListener("pointercancel",soltar3);
  var lista=AR3.lugar.parentNode,c=+lista.dataset.c,p=plano3(PID3),ant=p.x[AR3.i],mov=[c,ant[1],quemAoMudar3(ant[2],ant[0],c)],nova=[];
  app.querySelectorAll(".lista3").forEach(function(L){var cc=+L.dataset.c;
    [].slice.call(L.children).forEach(function(el){
      if(el===AR3.lugar)nova.push(mov);
      else if(el.classList.contains("acao3")&&el!==AR3.card){var a=p.x[+el.dataset.i];nova.push([cc,a[1],a[2]])}
    })});
  var mudou=ant[0]!==c;p.x=nova;salvar();AR3.g.remove();AR3=null;zonas3();
  if(mudou)aviso("Foi para "+CORES3[c]);
}
/* quando a ação muda de cor, o "Quem" acompanha: o padrão vira o da cor nova; um nome da equipe continua,
   menos no Comando, que é sempre do chefe (regra do dono, 2027-01-02) */
function quemAoMudar3(q,de,para,papel){
  if(de===para)return q;
  if(para===2)return "Chefe";
  if(ehNome3(q))return q;
  if(para===0)return papel||QUEM3[0];
  return QUEM3[1];
}
function editar3(i,c){
  var p=plano3(PID3),a=i>=0?p.x[i]:[c,"",""],cor=a[0];
  var f=document.createElement("div");f.className="fundo3";
  f.innerHTML='<div class="folha3" role="dialog" aria-label="Editar ação"><h2>'+(i>=0?"Editar ação":"Nova ação")+'</h2>'+
    '<label for="etx3">O que fazer</label><textarea id="etx3" maxlength="300">'+esc(a[1])+'</textarea>'+
    '<label for="equ3">Quem faz</label><input id="equ3" maxlength="40" value="'+esc(a[2]||QUEM3[cor])+'" placeholder="O nome da pessoa ou a função">'+
    '<div class="chips" id="qch3" style="padding-top:8px"></div>'+
    '<label>Cor</label><div class="mover3">'+[0,1,2].map(function(k){return '<button data-k="'+k+'" aria-pressed="'+(k===cor)+'"><i class="bola c'+k+'"></i>'+CORES3[k]+'</button>'}).join("")+'</div>'+
    '<div style="height:14px"></div><button class="btn" id="esalva3">Salvar</button>'+
    '<div class="btns2"><button class="btn sec" id="efecha3">Cancelar</button>'+(i>=0?'<button class="btn sec" id="eapaga3" style="color:#e9a08c">Apagar</button>':'<span></span>')+'</div></div>';
  document.body.appendChild(f);
  /* atalhos do "Quem": Conduta = a função e os nomes da equipe; Contingência = o líder imediato ou alguém escolhido; Comando = o chefe */
  var papel=a[2]&&QUEM3.indexOf(a[2])<0&&!ehNome3(a[2])?a[2]:"", nomes=equipe3().map(function(x){return x.nome});
  var qi=f.querySelector("#equ3"),qc=f.querySelector("#qch3");
  function chipsQuem(){
    var op=cor===2?["Chefe"]:cor===1?["Líder imediato"].concat(nomes):[papel||"O funcionário"].concat(nomes);
    qc.innerHTML=op.map(function(o){return '<button aria-pressed="'+(o===qi.value)+'">'+esc(o)+'</button>'}).join("");
    qc.querySelectorAll("button").forEach(function(b){b.onclick=function(){qi.value=b.textContent;chipsQuem()}});
  }
  chipsQuem();qi.oninput=chipsQuem;
  f.querySelectorAll(".mover3 button").forEach(function(b){b.onclick=function(){var antes=cor;cor=+b.dataset.k;
    qi.value=quemAoMudar3(qi.value,antes,cor,papel);
    f.querySelectorAll(".mover3 button").forEach(function(x){x.setAttribute("aria-pressed",String(+x.dataset.k===cor))});chipsQuem()}});
  function fecha(){f.remove()}
  f.onclick=function(e){if(e.target===f)fecha()};
  f.querySelector("#efecha3").onclick=fecha;
  f.querySelector("#esalva3").onclick=function(){var t=f.querySelector("#etx3").value.trim();if(!t){f.querySelector("#etx3").focus();return}
    var nova=[cor,t,qi.value.trim()];if(i>=0)p.x.splice(i,1);
    var pos=0;for(var k=0;k<p.x.length;k++)if(p.x[k][0]<=cor)pos=k+1;
    p.x.splice(pos,0,nova);salvar();fecha();zonas3()};
  var ea=f.querySelector("#eapaga3");if(ea)ea.onclick=function(){p.x.splice(i,1);salvar();fecha();zonas3();aviso("Ação apagada")};
  setTimeout(function(){var t=f.querySelector("#etx3");if(t)t.focus()},50);
}

/* mandar para a equipe: o PDF pelo WhatsApp */
var PARA3={t:"equipe",s:"",ps:[]};
function telaEnviar3c(id){
  var p=plano3(id);if(!p)return telaPlanos3c();PID3=p.id;
  var eq=equipe3(), sets=[];eq.forEach(function(x){if(x.setor&&sets.indexOf(x.setor)<0)sets.push(x.setor)});
  if(PARA3.t==="setor"&&!sets.length)PARA3.t="equipe";
  if(sets.indexOf(PARA3.s)<0)PARA3.s=sets[0]||"";
  PARA3.ps=PARA3.ps.filter(function(x){return pessoa(x)});
  var ops=[["equipe","Equipe toda"]];if(sets.length)ops.push(["setor","Um setor"]);if(eq.length)ops.push(["pessoas","Pessoas"]);
  var um=PARA3.t==="pessoas"&&PARA3.ps.length===1?pessoa(PARA3.ps[0]):null;
  tela('<div class="m3"><a class="voltar" href="#/3c/p/'+p.id+'">‹ Voltar ao plano</a><div class="rot">Mandar para a equipe</div><h1>'+esc(p.p||"Plano 3C")+'</h1>'+
    '<p class="mu peq">Para quem vai?</p><div class="m3seg" id="para3" style="grid-template-columns:repeat('+ops.length+',1fr)">'+ops.map(function(o){return '<button data-v="'+o[0]+'" aria-pressed="'+(PARA3.t===o[0])+'">'+o[1]+'</button>'}).join("")+'</div>'+
    (PARA3.t==="setor"?'<div class="chips" id="set3" style="margin-bottom:12px">'+sets.map(function(s){return '<button data-v="'+esc(s)+'" aria-pressed="'+(PARA3.s===s)+'">'+esc(s)+'</button>'}).join("")+'</div>':"")+
    (PARA3.t==="pessoas"?'<div class="chips" id="pes3" style="margin-bottom:12px">'+eq.map(function(x){return '<button data-v="'+x.id+'" aria-pressed="'+(PARA3.ps.indexOf(x.id)>=0)+'">'+esc(x.nome)+'</button>'}).join("")+'</div>':"")+
    (!eq.length?'<p class="dica">Dica: com a sua equipe no app (aba Equipe), dá para mandar para um setor ou para pessoas, e o nome delas aparece no "Quem faz".</p>':"")+
    '<p class="mu peq" style="margin-top:4px">A mensagem que vai junto com o PDF:</p><textarea class="m3msg" id="msg3">'+esc(mensagem3(p))+'</textarea>'+
    '<div style="height:12px"></div><button class="btn zapv" id="env3">'+IC.zapCheio+'Enviar o PDF pelo WhatsApp</button>'+
    '<button class="btn sec" id="ver3">Ver o PDF antes</button>'+
    '<ol class="m3passos"><li>Toque em "Enviar o PDF pelo WhatsApp".</li><li>Escolha o WhatsApp.</li><li>Escolha '+(um?esc(um.nome):"o grupo"+(PARA3.t==="setor"?" do "+esc(PARA3.s):" da equipe"))+' e envie.</li></ol>'+
    '<div class="cartao"><div class="rot">Depois de enviar: ensaie</div><h2>Leia com a equipe, em voz alta, uma vez</h2>'+
    '<p class="mu peq">10 minutos. Pergunte: "Se acontecer agora, o que cada um faz?" Papel ninguém lembra. O que foi ensaiado, sim.</p>'+
    (p.ens?'<p class="m3ok">✓ Ensaiado em '+dataBR(p.ens)+'</p>':'')+
    '<button class="btn sec" id="ens3">'+(p.ens?"Ensaiamos de novo hoje":"Ensaiamos hoje")+'</button></div></div>',{aba:"equipe",manterRolagem:!!telaEnviar3c.fica});
  telaEnviar3c.fica=false;
  function fica(){telaEnviar3c.fica=true;var y=window.scrollY;telaEnviar3c(id);window.scrollTo(0,y)}
  escolha("#para3",function(v){PARA3.t=v;fica()});
  if($("#set3"))escolha("#set3",function(v){PARA3.s=v;fica()});
  app.querySelectorAll("#pes3 button").forEach(function(b){b.onclick=function(){var k=PARA3.ps.indexOf(b.dataset.v);if(k>=0)PARA3.ps.splice(k,1);else PARA3.ps.push(b.dataset.v);fica()}});
  $("#env3").onclick=function(){enviar3(p,$("#msg3").value,um)};
  $("#ver3").onclick=function(){verPDF3(p)};
  $("#ens3").onclick=function(){p.ens=hoje();salvar();aviso("Ensaio marcado. Daqui a 30 dias, ensaie de novo.");fica()};
}
function mensagem3(p){
  var oi="Oi, pessoal!",ns=PARA3.ps.map(nomePessoa).filter(Boolean);
  if(PARA3.t==="pessoas"&&ns.length)oi="Oi, "+listaNomes(ns)+"!";
  else if(PARA3.t==="setor"&&PARA3.s)oi="Oi, pessoal do "+PARA3.s+"!";
  return oi+"\n\nCombinei o nosso Plano 3C para quando acontecer: "+(p.p||"este problema")+".\n\nNo PDF:\n🟢 Verde: vocês resolvem na hora, sem me perguntar.\n🟡 Amarelo: o plano B, comigo ou com quem está indicado.\n🔴 Vermelho: sobe para o chefe.\n\nLeiam com calma. Esta semana a gente ensaia junto, 10 minutos.";
}
function nomeArq3(p){return "Plano-3C-"+(semAcento(p.p||"plano").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"plano")+".pdf"}
function verPDF3(p){var u=URL.createObjectURL(new Blob([pdf3(p)],{type:"application/pdf"})),w=null;
  try{w=window.open(u,"_blank")}catch(x){}
  if(!w){var a=document.createElement("a");a.href=u;a.download=nomeArq3(p);document.body.appendChild(a);a.click();a.remove();aviso("O PDF foi baixado")}}
function enviar3(p,txt,um){
  var bytes=pdf3(p),nome=nomeArq3(p),arq=null;try{arq=new File([bytes],nome,{type:"application/pdf"})}catch(x){}
  function feito(){p.env=hoje();salvar()}
  if(arq&&navigator.canShare&&navigator.canShare({files:[arq]})){
    navigator.share({files:[arq],text:txt,title:"Plano 3C"}).then(function(){feito();aviso("Enviado. Agora é ensaiar com a equipe.")},function(e){if(e&&e.name!=="AbortError")reserva3(bytes,nome,txt,um,feito)});
  }else reserva3(bytes,nome,txt,um,feito);
}
/* sem compartilhar arquivo (computador): baixa o PDF e abre o WhatsApp com a mensagem */
function reserva3(bytes,nome,txt,um,feito){
  var a=document.createElement("a");a.href=URL.createObjectURL(new Blob([bytes],{type:"application/pdf"}));a.download=nome;document.body.appendChild(a);a.click();a.remove();
  var n=um&&zapNum(um.zap);window.open("https://wa.me/"+(n||"")+"?text="+encodeURIComponent(txt),"_blank");
  feito();aviso("O PDF foi baixado. No WhatsApp, anexe o PDF junto com a mensagem.");
}
/* o PDF, feito no próprio celular, sem internet (Helvetica, A4) */
function pdf3(p){
  var W=595,H=842,M=44,pags=[],ops=[],y;
  var CR=[[0.498,0.639,0.353],[0.839,0.647,0.188],[0.769,0.341,0.247]];
  function larg(s,t,neg){var w=0;for(var i=0;i<s.length;i++){var ch=s[i];
    w+=/[ilj.,;:'!|]/.test(ch)?.28:/[ frt()\-]/.test(ch)?.34:/[mwMW]/.test(ch)?.84:/[A-ZÁÉÍÓÚÂÊÔÃÕÇ]/.test(ch)?.64:/[0-9]/.test(ch)?.56:.53}
    return w*t*(neg?1.02:1)}
  function quebra(s,t,max,neg){var pal=String(s).split(/\s+/),ls=[],l="";pal.forEach(function(w){var n=l?l+" "+w:w;if(larg(n,t,neg)>max&&l){ls.push(l);l=w}else l=n});if(l)ls.push(l);return ls}
  function enc(s){var o="";for(var i=0;i<s.length;i++){var c=s.charCodeAt(i),ch=s[i];
    var mp={"\u2022":149,"\u2013":150,"\u2014":150,"\u201c":147,"\u201d":148,"\u2018":145,"\u2019":146,"\u2026":133,"\u20ac":128};
    if(mp[ch])c=mp[ch];else if(c>255){continue}
    if(ch==="("||ch===")"||ch==="\\")o+="\\"+ch;else o+=String.fromCharCode(c)}return o}
  function txt(s,x,yy,t,neg,cor){cor=cor||[0.1,0.1,0.1];ops.push(cor.join(" ")+" rg BT /"+(neg?"F2":"F1")+" "+t+" Tf "+x.toFixed(1)+" "+yy.toFixed(1)+" Td ("+enc(s)+") Tj ET")}
  function ret(x,yy,w,h,cor){ops.push(cor.join(" ")+" rg "+x.toFixed(1)+" "+yy.toFixed(1)+" "+w.toFixed(1)+" "+h.toFixed(1)+" re f")}
  function novaPag(){if(ops.length)pags.push(ops.join("\n"));ops=[];
    ret(0,H-74,W,74,[0.043,0.047,0.039]);
    ret(0,H-78,W/3,4,CR[0]);ret(W/3,H-78,W/3,4,CR[1]);ret(2*W/3,H-78,W/3+1,4,CR[2]);
    txt("PLANO 3C",M,H-34,11,true,[0.902,0.773,0.447]);
    txt(quebra(p.p||"Plano 3C",17,W-2*M,true)[0],M,H-56,17,true,[0.945,0.937,0.91]);
    y=H-104}
  function precisa(h){if(y-h<56)novaPag()}
  novaPag();
  txt("Combinado por "+(E.nome||"o líder")+" em "+new Date().toLocaleDateString("pt-BR")+". Leia, guarde e ensaie com a equipe.",M,y,9.5,false,[0.35,0.35,0.35]);y-=32;
  [0,1,2].forEach(function(c){
    var it=p.x.filter(function(a){return a[0]===c});
    precisa(60);
    ret(M,y-8,W-2*M,26,CR[c].map(function(v){return +(v*0.18+0.82).toFixed(3)}));
    ret(M,y-8,5,26,CR[c]);
    txt(CORES3[c].toUpperCase(),M+14,y,12.5,true,[0.1,0.1,0.1]);
    txt(DIZ3[c],M+14+larg(CORES3[c].toUpperCase(),12.5,true)+10,y,9.5,false,[0.35,0.35,0.35]);
    y-=30;
    if(!it.length){txt("Nenhuma ação nesta cor.",M+14,y,10,false,[0.45,0.45,0.45]);y-=20}
    it.forEach(function(a,k){
      var ls=quebra(a[1],11,W-2*M-34,false),h=ls.length*14+(a[2]?13:0)+8;precisa(h);
      txt(String(k+1)+".",M+12,y,11,true,CR[c]);
      ls.forEach(function(l,j){txt(l,M+30,y-j*14,11,false)});y-=ls.length*14;
      if(a[2]){txt("Quem: "+a[2],M+30,y+1,9,false,[0.42,0.42,0.42]);y-=13}
      y-=8;
    });
    y-=10;
  });
  precisa(40);
  ret(M,y-6,W-2*M,0.8,[0.8,0.8,0.8]);y-=20;
  txt("Na hora do aperto: comece pelo verde. O que uma cor resolve não sobe.",M,y,10,true,[0.2,0.2,0.2]);
  pags.push(ops.join("\n"));
  var obj=[],n=pags.length,i;
  obj[1]="<< /Type /Catalog /Pages 2 0 R >>";
  var kids=[];for(i=0;i<n;i++)kids.push((5+i*2)+" 0 R");
  obj[2]="<< /Type /Pages /Kids ["+kids.join(" ")+"] /Count "+n+" >>";
  obj[3]="<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>";
  obj[4]="<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>";
  for(i=0;i<n;i++){var pg=5+i*2,ct=pg+1;
    obj[pg]="<< /Type /Page /Parent 2 0 R /MediaBox [0 0 "+W+" "+H+"] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents "+ct+" 0 R >>";
    obj[ct]="<< /Length "+pags[i].length+" >>\nstream\n"+pags[i]+"\nendstream"}
  var s="%PDF-1.4\n%\u00e2\u00e3\u00cf\u00d3\n",off=[0];
  for(i=1;i<obj.length;i++){off[i]=s.length;s+=i+" 0 obj\n"+obj[i]+"\nendobj\n"}
  var xr=s.length;s+="xref\n0 "+obj.length+"\n0000000000 65535 f \n";
  for(i=1;i<obj.length;i++)s+=("0000000000"+off[i]).slice(-10)+" 00000 n \n";
  s+="trailer\n<< /Size "+obj.length+" /Root 1 0 R >>\nstartxref\n"+xr+"\n%%EOF";
  var u=new Uint8Array(s.length);for(i=0;i<s.length;i++)u[i]=s.charCodeAt(i)&255;return u;
}
if(CFG.modoTeste||CFG.simular)window.__pdf3=function(p){return pdf3(p)}; /* só para os testes do computador */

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
    case "whats": return telaWhats(+b,c);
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
    case "chefe": return telaChefe();
    case "instalar": return telaInstalar();
    case "3c": return tela3c(b,c,d);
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
    /* Plano 3C no teste: só depois do "Já comprei, liberar" da Conta (fica marcado neste aparelho) */
    var com3c=function(){return KIT==="lider"&&LS.getItem(PRE+"3c-teste")?teste3c().catch(function(){}):Promise.resolve()};
    if(kitDeTeste()){usarConteudo(kitDeTeste());return com3c().then(function(){pronto=true;rota()})} /* versão de uma página só (link de teste) */
    return carregarScript(KIT==="lider"?"conteudo.js":"conteudo-ao-comando.js").then(function(){usarConteudo(kitDeTeste());return com3c()}).then(function(){pronto=true;rota()},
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
    if(g&&email()){usarConteudo(g);if(KIT==="lider")usar3c(guardado3());carregar();pronto=true;rota();aviso("Sem internet: abrindo a versão guardada");return}
    pronto=true;
    tela('<div class="entrar"><h1>Sem internet</h1><p class="mu">Na primeira vez, o app precisa de internet para abrir. Confira a conexão e tente de novo.</p><button class="btn" onclick="location.reload()">Tentar de novo</button></div>',{semAbas:true});
  });
}
iniciar();
})();
