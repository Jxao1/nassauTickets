# Requisitos do Sistema – nassauTickets

## 1. Objetivo

Desenvolver um sistema de controle de atendimento para um laboratório de análises clínicas, permitindo a emissão de senhas, organização das filas, gerenciamento dos atendimentos e geração de relatórios.

## 2. Agentes do sistema

- **AS – Agente Sistema:** responsável pelo processamento das operações, controle das filas, comunicação com o banco de dados e atualização do painel.
- **AA – Agente Atendente:** responsável pelas chamadas e pela realização dos atendimentos.
- **AC – Agente Cliente:** responsável pela emissão da senha no totem, sem necessidade de identificação.
- **Gestor:** atendente com permissões adicionais para cadastros, relatórios e auditoria.

## 3. Requisitos funcionais

| Código | Descrição |
|---|---|
| RF01 | Permitir a emissão de senhas SP, SE e SG pelo totem. |
| RF02 | Gerar senhas no padrão YYMMDD-PPSQ. |
| RF03 | Reiniciar diariamente a sequência de senhas por tipo. |
| RF04 | Organizar a fila conforme as regras de prioridade e alternância. |
| RF05 | Permitir ao atendente chamar a próxima senha. |
| RF06 | Permitir uma segunda chamada da mesma senha. |
| RF07 | Permitir iniciar e finalizar um atendimento. |
| RF08 | Registrar o não comparecimento do cliente. |
| RF09 | Exibir as cinco últimas senhas chamadas no painel. |
| RF10 | Informar o guichê responsável pelo atendimento. |
| RF11 | Reproduzir áudio durante as chamadas, informando a prioridade, o número sequencial da senha e o guichê responsável pelo atendimento. |
| RF12 | Informar Última chamada no áudio da segunda chamada. |
| RF13 | Autenticar atendentes e gestores. |
| RF14 | Permitir ao gestor cadastrar e gerenciar atendentes. |
| RF15 | Gerar relatórios diários e mensais. |
| RF16 | Apresentar os quantitativos de senhas emitidas e atendidas, gerais e por tipo. |
| RF17 | Apresentar relatórios detalhados das senhas, contendo número, tipo, data e hora da emissão, início e término do atendimento, guichê responsável e status da senha. |
| RF18 | Calcular e apresentar o tempo médio geral e por tipo de senha nos relatórios diário e mensal, considerando apenas atendimentos concluídos com horários válidos de início e término. |
| RF19 | Disponibilizar relatório de auditoria contendo o atendente responsável, o guichê, a senha, os horários da primeira e da segunda chamada (quando houver), do início e da finalização do atendimento, além dos registros de operações administrativas. |
| RF20 | Controlar a disponibilidade dos guichês. |
| RF21 | Controlar os horários de funcionamento. |
| RF22 | Descartar as senhas restantes após o encerramento do expediente. |
| RF23 | Controlar as transições de estados das senhas. |
| RF24 | Atualizar automaticamente o painel de chamadas. |

## 4. Requisitos não funcionais

| Código | Descrição |
|---|---|
| RNF01 | Utilizar React 19 no frontend. |
| RNF02 | Utilizar Node.js LTS 22 e Express no backend. |
| RNF03 | Utilizar MySQL 8.0 para persistência dos dados. |
| RNF04 | Utilizar uma API REST para comunicação entre frontend e backend. |
| RNF05 | Garantir a integridade das operações concorrentes. |
| RNF06 | Armazenar senhas de usuários utilizando hash seguro. |
| RNF07 | Restringir funcionalidades conforme o perfil do usuário. |
| RNF08 | Proteger credenciais utilizando variáveis de ambiente. |
| RNF09 | Apresentar mensagens adequadas em caso de falha do servidor ou banco de dados. |
| RNF10 | Possibilitar a recuperação do banco de dados por meio de backups. |
| RNF11 | Manter uma interface simples, legível e acessível. |
| RNF12 | Respeitar os princípios da LGPD, evitando a coleta desnecessária de dados pessoais. |
| RNF13 | Garantir desempenho adequado durante operações simultâneas. |
| RNF14 | Registrar informações necessárias para auditoria e rastreabilidade. |
| RNF15 | Manter o código organizado e documentado. |

## 5. Regras de negócio

- **RN01:** O expediente ocorre das 07h às 17h.
- **RN02:** Existem três tipos de senha: SP (Prioritária), SE (Retirada de Exames) e SG (Geral).
- **RN03:** A fila deve respeitar a alternância SP → SE ou SG → SP → SE ou SG.
- **RN04:** Entre SE e SG, a senha SE possui preferência operacional.
- **RN05:** Caso uma fila esteja vazia, o sistema deve selecionar a próxima senha disponível conforme as prioridades.
- **RN06:** Qualquer guichê pode atender qualquer tipo de senha.
- **RN07:** Cada guichê pode possuir apenas um atendimento ativo por vez.
- **RN08:** Uma senha não pode ser atribuída simultaneamente a dois guichês.
- **RN09:** Após duas chamadas sem comparecimento, a senha deve ser registrada como NÃO_COMPARECEU.
- **RN10:** As senhas restantes devem ser descartadas ao final do expediente.
- **RN11:** Atendimentos iniciados antes do encerramento podem ser finalizados após as 17h.
- **RN12:** A numeração das senhas deve conter a data de emissão, o tipo e uma sequência diária de três dígitos.
- **RN13:** O painel não deve antecipar a próxima senha.
- **RN14:** O cliente deve utilizar o totem anonimamente.
- **RN15:** Apenas usuários autorizados podem realizar operações administrativas.
- **RN16:** Deve existir um único usuário com perfil de gestor.
- **RN17:** Os relatórios devem apresentar os campos referentes ao atendimento em branco quando a senha não tiver sido atendida.

## 6. Estados das senhas

- EMITIDA
- AGUARDANDO
- CHAMADA
- CHAMADA_NOVAMENTE
- EM_ATENDIMENTO
- ATENDIDA
- NÃO_COMPARECEU

O estado adicional EXPIRADA representa as senhas descartadas em razão do encerramento do expediente.

## 7. Referências operacionais

Conforme a especificação da atividade:

| Tipo | Tempo de atendimento de referência |
|---|---|
| SP | Média de 15 minutos, com variação de 5 minutos para mais ou para menos. |
| SG | Média de 5 minutos, com variação de 3 minutos para mais ou para menos. |
| SE | 1 minuto em 95% dos atendimentos e 5 minutos nos demais. |

Conforme a especificação do projeto, aproximadamente 5% das senhas emitidas deverão ser consideradas não atendidas, tendo como referência os dados históricos de abandono.

As senhas abandonadas devem ser descartadas sem a realização do atendimento, respeitando as regras de chamada e não comparecimento.

Esses valores representam referências operacionais. O sistema deve registrar os tempos reais dos atendimentos e calcular seus indicadores a partir dos dados registrados.

## 8. Documento de referência

Sistema para Controle de Atendimento – UNINASSAU.

Versão 06 – 18/08/2026.

## 9. Validação

Os requisitos deste documento representam o escopo previsto para o sistema. Sua conformidade deverá ser verificada por meio de testes funcionais, testes de concorrência, testes de segurança e revisão da implementação.