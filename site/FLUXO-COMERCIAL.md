# Fluxo comercial e Área do Cliente — testes locais

## Onde usar

O site é uma vitrine institucional e comercial. Produtos, máquinas, ferramentas, serviços, promoções e orientações abrem o WhatsApp oficial das configurações. As mensagens identificam assunto e origem; abrir a conversa não comprova envio, orçamento ou venda.

Não há formulário comercial, checkout, pagamento ou novo registro de orçamento/protocolo no site. As antigas rotas públicas de orçamento, anexos e recompra respondem HTTP 410. Registros históricos e suas operações administrativas permanecem disponíveis no painel existente.

Em Textos e fotos do site, o administrador pode ativar a lista de interesse (até 20 itens locais, removíveis) e a medição de cliques. Ambas ficam desativadas por padrão. A lista não reserva mercadorias nem calcula valores. O cliente confirma o envio no WhatsApp.

O Cortecloud mantém o fluxo de pedir acesso à equipe, preparar o projeto e solicitar conferência pelo WhatsApp. Arquivos são compartilhados diretamente na conversa. O acompanhamento de pedidos existentes permanece em Consultar pedido e na Área do Cliente.

## Indicadores

O painel do site mostra cliques por origem, tipo e item, separados das conversões de orçamentos históricos. A coleta agrega contadores diários e não grava mensagens, IPs ou dados de clientes na tabela de indicadores. Repetições e bloqueadores afetam a contagem. DNT e GPC impedem a coleta.

## Área do Cliente

O ADMIN busca o cliente e gera um convite válido por 24 horas. O cadastro precisa conter CPF/CNPJ completo. Entregue o link **ao contato cadastrado**; não publique o convite. A aplicação não o envia por conta própria. Ele fica no fragmento da URL, não no caminho da requisição, e é removido da barra após abertura.

O próprio cliente confirma seu documento e define uma senha de pelo menos 10 caracteres (máximo de 72 bytes). Convite de uso único; somente o hash é guardado no banco. Novo convite invalida a senha/sessões anteriores até a nova ativação. Recuperação de senha utiliza novo convite emitido pela equipe. Revogar acesso encerra também as sessões existentes.

Login por documento e senha; sessão de uma hora mantida apenas na memória da página. Recarregar exige login novamente. Tokens possuem audiência separada e não dão acesso às APIs administrativas. CPF/CNPJ duplicado em mais de um cadastro bloqueia login; regularize o cadastro.

Listagem paginada (20 por página), pedidos em andamento primeiro, detalhes e histórico. O servidor aplica o vínculo `clienteId` em toda consulta. Consultar novamente no WhatsApp prepara uma conversa com a referência do pedido. Não cria orçamento nem duplica pedidos.

## Banco e operação

As tabelas e integrações anteriores são preservadas. A migração aditiva `20261228010000_interesse_whatsapp` cria os contadores; foi aplicada apenas no banco local, após backup. Para evidências, arquivos e publicação, consulte [Revisão da vitrine](REVISAO-VITRINE-WHATSAPP.md).

# Acesso preparado a partir do pedido

Administradores veem **Preparar acesso para WhatsApp** no detalhe de qualquer pedido, após criar um pedido no cadastro e após converter um orçamento. A criação do pedido não envia mensagens. Para pedidos com produção, **Continuar para o plano de corte** mantém a etapa de cadastrar os planos.

A preparação usa o telefone do cadastro, exige CPF/CNPJ completo e site ativo. Quem já tem senha e acesso ativo recebe o link normal, preservando senha e sessões. Quem ainda não ativou o acesso recebe convite aleatório válido por 24 horas; preparar outro convite substitui o anterior. O CPF/CNPJ não é enviado na mensagem e não determina a senha.

O administrador confere a mensagem e clica em **Abrir WhatsApp para enviar**. O envio é manual; essa ação não confirma entrega ou leitura e não marca o aviso de pedido pronto. Nenhuma mensagem é enviada automaticamente nem cobrada por uma integração nesta etapa.

Convites novos abrem `ativar-acesso.html#TOKEN`, uma página dedicada ao documento e criação da senha. O token permanece no fragmento e é removido da barra ao abrir. Links anteriores com `#area-cliente&convite=TOKEN` redirecionam para essa página. A mensagem mantém o endereço sozinho no final; no painel também existem abertura direta e cópia somente do endereço. Endereços locais podem não ser reconhecidos pelo WhatsApp como links e não funcionam para o cliente em outro aparelho; o site precisa ser publicado para esse uso.

Endpoint administrativo: `POST /comercial-site/pedidos/:id/acesso`. Em produção, configure `siteUrl` com o endereço público correto; a ausência desse endereço bloqueia a preparação. Em desenvolvimento, o endereço local padrão é `http://127.0.0.1:5180/`.
