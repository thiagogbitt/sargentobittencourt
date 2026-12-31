/* Diário da Gratidão Antecipada · ligação do app.
   modoTeste: true  -> não fala com nenhum servidor: o código aparece na tela e tudo fica só neste aparelho (para o dono testar).
   modoTeste: false -> chama a função "gratidao" do Supabase, que manda o código por e-mail e controla os 2 aparelhos.
   Aqui não há chave, senha nem token. Nunca coloque aqui a chave "secret" ou "service_role". */
window.DIARIO_CONFIG = {
  modoTeste: true,
  funcao: "https://oxukweitatdujktdkhwt.supabase.co/functions/v1/gratidao",
  whatsappAjuda: "5569981279266"
};
