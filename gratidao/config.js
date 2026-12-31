/* Diário da Gratidão Antecipada · ligação do app (versão 2: entrada sem código).
   versaoTeste: true      -> mostra a faixa "Versão de teste" e o botão de apagar tudo em Conta.
   enviarCadastro: false  -> o cadastro (nome, e-mail, WhatsApp, aceite) fica só no aparelho.
   enviarCadastro: true   -> também manda o cadastro para a função "gratidao" do Supabase, como lead.
                             Só ligar depois de rodar o supabase/01-tabelas.sql e publicar a função (com ok do dono).
   Aqui não há chave, senha nem token. Nunca coloque aqui a chave "secret" ou "service_role". */
window.DIARIO_CONFIG = {
  versaoTeste: true,
  enviarCadastro: false,
  funcao: "https://oxukweitatdujktdkhwt.supabase.co/functions/v1/gratidao",
  whatsappAjuda: "5569981279266"
};
