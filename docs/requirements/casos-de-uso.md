# Casos de Uso – nassauTickets

## 1. Atores

- AC – Cliente.
- AA – Atendente.
- Gestor – Atendente com permissões administrativas.
- AS – Sistema responsável pelo processamento automático.

## 2. Casos de uso

### UC01 – Emitir senha

**Ator:** Cliente.

**Pré-condição:** Expediente aberto.

**Fluxo principal:**

1. O cliente acessa o totem.
2. Seleciona o tipo de senha: SP, SE ou SG.
3. O sistema gera uma numeração única.
4. A senha é registrada no banco de dados.
5. O sistema apresenta a senha ao cliente.

**Fluxo alternativo:** Caso o expediente esteja encerrado, a emissão é bloqueada.

### UC02 – Realizar login

**Ator:** Atendente ou Gestor.

**Fluxo principal:**

1. O usuário informa suas credenciais.
2. O sistema valida os dados.
3. O sistema identifica o perfil do usuário.
4. O acesso é autorizado conforme suas permissões.

**Fluxo alternativo:** Credenciais inválidas ou usuário inativo impedem o acesso.

### UC03 – Chamar próxima senha

**Ator:** Atendente.

**Pré-condição:** Usuário autenticado, expediente aberto e guichê disponível.

**Fluxo principal:**

1. O atendente seleciona um guichê.
2. Solicita a próxima senha.
3. O sistema verifica as prioridades.
4. A senha é vinculada ao guichê.
5. O painel é atualizado.
6. O áudio da chamada é reproduzido.

**Fluxo alternativo:** Caso não existam senhas disponíveis, o sistema informa que a fila está vazia.

### UC04 – Chamar novamente

**Ator:** Atendente.

**Pré-condição:** Senha no estado CHAMADA.

**Fluxo principal:**

1. O atendente solicita uma segunda chamada.
2. O sistema registra a nova chamada.
3. O painel é atualizado.
4. O áudio é reproduzido com a expressão Última chamada.

### UC05 – Iniciar atendimento

**Ator:** Atendente.

**Pré-condição:** Senha chamada e cliente presente.

**Fluxo principal:**

1. O atendente seleciona a opção de iniciar atendimento.
2. O sistema registra o horário de início.
3. A senha passa para EM_ATENDIMENTO.

### UC06 – Finalizar atendimento

**Ator:** Atendente.

**Pré-condição:** Atendimento iniciado.

**Fluxo principal:**

1. O atendente solicita a finalização.
2. O sistema registra o horário de encerramento.
3. A senha passa para ATENDIDA.
4. O guichê é liberado.

### UC07 – Registrar não comparecimento

**Ator:** Atendente.

**Pré-condição:** Duas chamadas realizadas sem comparecimento.

**Fluxo principal:**

1. O atendente registra o não comparecimento.
2. O sistema altera o estado para NÃO_COMPARECEU.
3. O guichê é liberado.

### UC08 – Consultar painel de chamadas

**Ator:** Cliente.

**Fluxo principal:**

1. O sistema consulta as últimas senhas chamadas.
2. O painel apresenta até cinco senhas e seus respectivos guichês.
3. As informações são atualizadas automaticamente.

### UC09 – Gerenciar atendentes

**Ator:** Gestor.

**Pré-condição:** Gestor autenticado.

**Fluxo principal:**

1. O gestor acessa a área administrativa.
2. Consulta ou cadastra atendentes.
3. Atualiza os dados quando necessário.
4. O sistema valida e armazena as informações.

### UC10 – Consultar relatórios

**Ator:** Gestor.

**Pré-condição:** Gestor autenticado.

**Fluxo principal:**

1. O gestor seleciona o relatório diário ou mensal.
2. Informa o período desejado.
3. O sistema consulta os registros.
4. Apresenta os quantitativos, detalhes das senhas e indicadores de atendimento.

### UC11 – Consultar auditoria

**Ator:** Gestor.

**Fluxo principal:**

1. O gestor acessa a área de auditoria.
2. O sistema consulta os registros dos atendimentos.
3. Apresenta o atendente, guichê, senha e horários das operações realizadas.

### UC12 – Encerrar expediente

**Responsável:** Sistema.

**Fluxo principal:**

1. O sistema verifica o horário de funcionamento.
2. Identifica o encerramento do expediente.
3. Bloqueia novas emissões e chamadas.
4. Descarta as senhas pendentes.
5. Permite a conclusão dos atendimentos já iniciados.

## 3. Referência

Sistema para Controle de Atendimento – UNINASSAU, versão 06, de 18/08/2026.

Os casos de uso descrevem o comportamento esperado do sistema e deverão ser conferidos durante a validação final.