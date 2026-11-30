# Casos de Uso – nassauTickets

## 1. Objetivo

Descrever as interações entre os atores e o sistema
nassauTickets, apresentando as pré-condições,
os fluxos principais, os fluxos alternativos
e os resultados esperados das funcionalidades.

## 2. Atores

- AC – Cliente que utiliza o totem e consulta o painel.
- AA – Atendente responsável pelas operações de atendimento.
- Gestor – Atendente com permissões administrativas.
- AS – Sistema responsável pelo processamento automático.

O cliente utiliza as funcionalidades públicas sem
necessidade de identificação ou autenticação.

O gestor também possui as permissões de atendente.

## 3. Casos de uso

### UC01 – Emitir senha

**Ator:** Cliente.

**Pré-condição:** Expediente aberto.

**Fluxo principal:**

1. O cliente acessa o totem.
2. Seleciona o tipo de senha: SP, SE ou SG.
3. O sistema gera uma numeração sequencial diária por tipo.
4. O sistema gera o código no formato YYMMDD-PPSQ.
5. A senha é registrada no banco de dados.
6. A senha é inserida na fila com o estado AGUARDANDO.
7. O sistema apresenta a senha ao cliente.

**Fluxos alternativos:**

- Fora do horário de funcionamento, a emissão é bloqueada.
- Caso o tipo informado seja inválido, a operação é rejeitada.
- Caso ocorra uma falha no processamento, o sistema informa o erro.

**Pós-condição:** Senha registrada e disponível na fila.

### UC02 – Realizar login

**Ator:** Atendente ou Gestor.

**Pré-condição:** Usuário cadastrado e ativo.

**Fluxo principal:**

1. O usuário informa suas credenciais.
2. O sistema localiza o usuário cadastrado.
3. O sistema verifica a senha armazenada de forma protegida.
4. O sistema identifica o perfil do usuário.
5. Um token de autenticação é gerado.
6. O acesso é autorizado conforme as permissões do perfil.

**Fluxos alternativos:**

- Credenciais inválidas impedem o acesso.
- Usuários inativos não podem acessar o sistema.
- Operações sem autorização são bloqueadas.

**Pós-condição:** Usuário autenticado.

### UC03 – Chamar próxima senha

**Ator:** Atendente.

**Pré-condições:**

- Usuário autenticado.
- Expediente aberto.
- Guichê ativo e disponível.

**Fluxo principal:**

1. O atendente seleciona um guichê.
2. Solicita a próxima senha.
3. O sistema aplica as regras de prioridade.
4. Seleciona uma senha disponível na fila.
5. Vincula a senha ao guichê.
6. Altera o estado para CHAMADA.
7. Registra o horário da primeira chamada.
8. Registra a operação na auditoria.
9. O painel é atualizado automaticamente.
10. O áudio é reproduzido quando estiver habilitado.

**Fluxos alternativos:**

- Caso a fila esteja vazia, o sistema informa a indisponibilidade.
- Caso o guichê esteja ocupado ou inativo, a operação é bloqueada.
- Fora do expediente, novas chamadas são bloqueadas.

**Pós-condição:** Senha chamada e vinculada ao guichê.

### UC04 – Chamar novamente

**Ator:** Atendente.

**Pré-condições:**

- Usuário autenticado.
- Expediente aberto.
- Senha vinculada ao guichê selecionado.
- Senha no estado CHAMADA.

**Fluxo principal:**

1. O atendente solicita uma segunda chamada.
2. O sistema registra o horário da segunda chamada.
3. Altera o estado para CHAMADA_NOVAMENTE.
4. Registra a operação na auditoria.
5. O painel é atualizado automaticamente.
6. O áudio habilitado reproduz a expressão "Última chamada".

**Fluxo alternativo:** Uma terceira chamada não é permitida.

**Pós-condição:** Segunda chamada registrada.

### UC05 – Iniciar atendimento

**Ator:** Atendente.

**Pré-condições:**

- Usuário autenticado.
- Expediente aberto.
- Cliente presente.
- Senha no estado CHAMADA ou CHAMADA_NOVAMENTE.

**Fluxo principal:**

1. O atendente confirma o comparecimento do cliente.
2. Seleciona a opção de iniciar atendimento.
3. O sistema registra o horário de início.
4. Altera o estado para EM_ATENDIMENTO.
5. Registra a operação na auditoria.

**Fluxo alternativo:** Estados incompatíveis impedem
o início do atendimento.

**Pós-condição:** Atendimento iniciado e guichê ocupado.

### UC06 – Finalizar atendimento

**Ator:** Atendente.

**Pré-condições:**

- Usuário autenticado.
- Senha no estado EM_ATENDIMENTO.

**Fluxo principal:**

1. O atendente solicita a finalização.
2. O sistema registra o horário de término.
3. Altera o estado para ATENDIDA.
4. Registra a operação na auditoria.
5. Libera o guichê.

**Regra adicional:** Atendimentos iniciados durante
o expediente podem ser finalizados após seu encerramento.

**Pós-condição:** Atendimento concluído e guichê disponível.

### UC07 – Registrar não comparecimento

**Ator:** Atendente.

**Pré-condições:**

- Usuário autenticado.
- Duas chamadas realizadas.
- Cliente ausente.
- Senha no estado CHAMADA_NOVAMENTE.

**Fluxo principal:**

1. O atendente registra o não comparecimento.
2. O sistema altera o estado para NÃO_COMPARECEU.
3. Registra a operação na auditoria.
4. Libera o guichê.

**Fluxo alternativo:** O não comparecimento não pode
ser registrado antes da segunda chamada.

**Pós-condição:** Senha retirada da fila sem atendimento.

### UC08 – Consultar painel de chamadas

**Ator:** Cliente.

**Pré-condição:** Painel disponível.

**Fluxo principal:**

1. O cliente acompanha o painel de chamadas.
2. O sistema apresenta a última senha chamada em destaque.
3. Apresenta até cinco senhas chamadas no histórico.
4. Exibe os respectivos guichês.
5. Atualiza automaticamente as informações.

**Fluxo alternativo:** Caso nenhuma senha tenha sido
chamada, o painel apresenta uma mensagem informativa.

**Regra adicional:** O painel não apresenta as próximas
senhas que ainda aguardam atendimento.

**Pós-condição:** Cliente informado sobre as chamadas.

### UC09 – Gerenciar atendentes

**Ator:** Gestor.

**Pré-condição:** Gestor autenticado.

**Fluxo principal:**

1. O gestor acessa a área administrativa.
2. Consulta os atendentes cadastrados.
3. Cadastra novos atendentes.
4. Edita os dados dos atendentes existentes.
5. Ativa ou desativa contas quando necessário.
6. O sistema valida e armazena as informações.
7. As alterações administrativas são registradas na auditoria.

**Fluxos alternativos:**

- Nomes de usuário duplicados são rejeitados.
- Dados inválidos impedem o cadastro ou a atualização.
- Usuários sem perfil de gestor não possuem acesso.

**Pós-condição:** Cadastro de atendentes atualizado.

### UC10 – Consultar relatório diário

**Ator:** Gestor.

**Pré-condição:** Gestor autenticado.

**Fluxo principal:**

1. O gestor acessa o relatório diário.
2. Seleciona a data desejada.
3. O sistema consulta os registros do dia.
4. Apresenta o total de senhas emitidas e atendidas.
5. Apresenta os quantitativos por tipo de senha.
6. Apresenta o tempo médio geral de atendimento.
7. Apresenta o tempo médio por tipo de senha.
8. Exibe o detalhamento individual das senhas.

O detalhamento apresenta:

- Código da senha.
- Tipo de senha.
- Data e hora da emissão.
- Data e hora do início do atendimento.
- Data e hora do término do atendimento.
- Guichê responsável.
- Estado da senha.

**Regra adicional:** O cálculo do tempo médio considera
somente atendimentos concluídos com horários válidos.

**Pós-condição:** Indicadores diários disponibilizados.

### UC11 – Consultar auditoria

**Ator:** Gestor.

**Pré-condição:** Gestor autenticado.

**Fluxo principal:**

1. O gestor acessa a área de auditoria.
2. O sistema consulta os registros das operações.
3. Apresenta os usuários responsáveis.
4. Apresenta as senhas e os guichês vinculados,
   quando aplicável.
5. Apresenta as ações realizadas e seus horários.

São registrados:

- Primeira chamada.
- Segunda chamada.
- Início do atendimento.
- Finalização do atendimento.
- Não comparecimento.
- Cadastro de atendentes.
- Edição de atendentes.
- Ativação e desativação de atendentes.

**Pós-condição:** Histórico de operações disponibilizado
para acompanhamento e rastreabilidade.

### UC12 – Encerrar expediente

**Responsável:** Sistema.

**Pré-condição:** Encerramento do horário de funcionamento.

**Fluxo principal:**

1. O sistema verifica o horário de funcionamento.
2. Identifica o encerramento do expediente.
3. Bloqueia novas emissões de senhas.
4. Bloqueia novas chamadas e novos atendimentos.
5. Altera as senhas pendentes para EXPIRADA.
6. Libera os guichês vinculados às senhas expiradas.
7. Preserva os atendimentos já iniciados.
8. Permite que os atendentes finalizem esses atendimentos.

**Regra adicional:** O horário oficial de funcionamento
é das 07h às 17h.

As senhas expiradas permanecem registradas no banco
de dados para fins de histórico e relatórios.

**Pós-condição:** Fila pendente encerrada.

### UC13 – Consultar relatório mensal

**Ator:** Gestor.

**Pré-condição:** Gestor autenticado.

**Fluxo principal:**

1. O gestor acessa o relatório mensal.
2. Seleciona o mês desejado.
3. O sistema consulta os registros do período.
4. Apresenta os totais de senhas emitidas e atendidas.
5. Apresenta os quantitativos por tipo de senha.
6. Apresenta o tempo médio geral de atendimento.
7. Apresenta o tempo médio por tipo de senha.
8. Exibe o detalhamento das senhas do período.

**Regra adicional:** São utilizados os mesmos critérios
de cálculo do relatório diário.

**Pós-condição:** Indicadores mensais disponibilizados.

### UC14 – Selecionar guichê

**Ator:** Atendente.

**Pré-condição:** Usuário autenticado.

**Fluxo principal:**

1. O atendente acessa o terminal de atendimento.
2. Seleciona um dos guichês cadastrados.
3. O sistema consulta a situação do guichê.
4. Apresenta a senha atualmente vinculada, quando houver.
5. Disponibiliza as operações compatíveis com seu estado.

**Fluxo alternativo:** Guichês ocupados ou inativos
não podem receber uma nova senha.

**Pós-condição:** Guichê selecionado para as operações
de atendimento.

### UC15 – Organizar fila por prioridade

**Responsável:** Sistema.

**Pré-condição:** Solicitação de uma nova chamada.

**Fluxo principal:**

1. O sistema consulta as senhas aguardando atendimento.
2. Identifica o último tipo de senha selecionado.
3. Aplica a alternância entre SP e SE ou SG.
4. Prioriza SE em relação a SG.
5. Seleciona a senha mais antiga do tipo escolhido.
6. Registra o tipo selecionado para controlar a alternância.

**Regra de alternância:**

SP → (SE ou SG) → SP → (SE ou SG).

**Fluxos alternativos:**

- Caso o tipo preferencial esteja indisponível,
  o sistema seleciona outro tipo disponível.
- Caso nenhuma senha esteja disponível,
  a chamada não é realizada.

**Regra adicional:** As operações utilizam transações
no banco de dados para controlar chamadas concorrentes
e impedir a seleção simultânea da mesma senha.

**Pós-condição:** Próxima senha selecionada conforme
as regras de atendimento.

### UC16 – Atualizar painel de chamadas

**Responsável:** Sistema.

**Pré-condição:** Painel de chamadas em execução.

**Fluxo principal:**

1. O painel consulta periodicamente a API.
2. O sistema retorna as últimas cinco senhas chamadas,
   quando disponíveis.
3. O painel identifica a chamada mais recente.
4. Atualiza a senha em destaque e seu guichê.
5. Atualiza o histórico de chamadas.

**Regra adicional:** A consulta é realizada
automaticamente a cada dois segundos.

**Fluxo alternativo:** Caso ocorra uma falha de comunicação,
o painel apresenta uma mensagem de erro.

**Pós-condição:** Informações do painel atualizadas.

### UC17 – Reproduzir áudio das chamadas

**Responsável:** Sistema.

**Pré-condições:**

- Painel de chamadas em execução.
- Áudio habilitado pelo operador.
- Nova chamada identificada pelo painel.

**Fluxo principal:**

1. O painel identifica uma nova chamada.
2. Identifica o tipo da senha.
3. Identifica seu número sequencial.
4. Identifica o guichê responsável.
5. Reproduz o anúncio por síntese de voz.
6. Em uma segunda chamada, inclui a expressão
   "Última chamada".

**Fluxo alternativo:** Caso o áudio esteja desabilitado,
as informações continuam sendo apresentadas visualmente.

**Pós-condição:** Chamada anunciada ao cliente,
quando a reprodução de áudio estiver disponível.

## 4. Regras complementares

- Cada guichê pode atender qualquer tipo de senha.
- Cada guichê pode possuir somente uma senha ativa.
- Cada senha pode receber no máximo duas chamadas.
- O cliente não precisa fornecer dados pessoais.
- As funcionalidades administrativas exigem perfil de gestor.
- As senhas são numeradas diariamente por tipo.
- As senhas pendentes são expiradas ao final do expediente.
- Os horários reais dos atendimentos são utilizados
  para calcular os indicadores.
- As operações de atendimento e administrativas
  são registradas para fins de auditoria.

## 5. Referências

- Sistema para Controle de Atendimento – UNINASSAU,
  versão 06, de 18/08/2026.
- [Requisitos do sistema](requisitos-iniciais.md).
- [Diagrama de casos de uso](../models/uml/casos-de-uso.md).
- [Diagrama de estados](../models/uml/diagrama-de-estados.md).
- [Diagrama de sequência](../models/uml/diagrama-de-sequencia.md).

## 6. Considerações finais

Os casos de uso descrevem o comportamento esperado
do nassauTickets e servem como referência para
a implementação, manutenção e validação do sistema.