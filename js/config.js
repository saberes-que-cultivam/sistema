/* Configuração. Deixe supabaseUrl vazio para rodar em modo demonstração (dados só neste navegador).
   Para produção, copie a URL e a chave "publishable" do painel do Supabase (Project Settings > API).
   A chave publishable é pública por desenho: quem protege os dados são as regras do banco (RLS).
   NUNCA coloque aqui a chave "secret"/"service_role" nem a senha do banco. */
window.SQC = window.SQC || {};
SQC.CONFIG = {
  supabaseUrl: 'https://lrkrqglqvocqxixibtmk.supabase.co',
  supabaseAnonKey: 'sb_publishable_94OMIy742fWsnyhS_NWUiQ_OIhN1Z1A',
  semServiceWorker: false,
  // WhatsApp de quem atende os relatos e a ajuda para entrar (autorizado pela coordenação em 18/10/2026; fica público no site)
  contato: { tel: '(84) 9 9992-7943', wa: '5584999927943' },
  // avisos no celular (v179): a chave PÚBLICA VAPID (a privada fica só nos segredos da função enviar-push, no Supabase). Vazia: avisos desligados
  /* quem responde pelos dados neste projeto (D-131), com o nome e o e-mail que aparecem no Aviso de privacidade; se o IFRN designar outra pessoa (LGPD, art. 41), troque aqui */
  encarregado: { nome: 'Cleone Lima', email: 'cleone.lima@ifrn.edu.br' },
  vapidPublico: 'BJmF0YUjXAjrqsNbuYN1GCbF8TKA-nUGRsarvx7ueBOL9K8pKuyfdOqhtUnnqprLViBefqT1m6yYvt0JF-NfGkw'
};
