# Relatório de Testes – nassauTickets

## 1. Objetivo

Documentar os testes realizados durante o desenvolvimento do
nassauTickets, verificando suas funcionalidades, regras de
negócio, integração, integridade dos dados e comportamento
das interfaces.

## 2. Ambiente de testes

- Sistema operacional: Windows.
- Editor: Visual Studio Code.
- Node.js: 22.23.5.
- npm: 10.9.9.
- React: 19.3.1.
- React DOM: 19.3.1.
- Vite: 6.4.6.
- Express: 4.22.3.
- MySQL: 8.0.46.
- Porta do backend: 3001.
- Porta do frontend: 5173.
- Porta do MySQL: 3307.
- Navegador: Google Chrome.

## 3. Metodologia

Os testes foram realizados manualmente por meio das
interfaces do sistema, requisições à API REST e consultas
ao banco de dados.

Foram utilizados dados simulados, sem informações pessoais
de pacientes ou atendimentos reais.

Os resultados foram conferidos por meio das interfaces,
respostas da API, registros do banco de dados e auditoria.

## 4. Critérios de avaliação

- Aprovado: apresentou o comportamento esperado no cenário testado.
- Reprovado: apresentou comportamento diferente do esperado.
- Pendente: necessita de validação adicional.

## 5. Testes funcionais

| ID | Cenário testado | Resultado esperado | Situação |
|---|---|---|---|
| TF01 | Emissão de senha SP | Gerar senha prioritária | Aprovado |
| TF02 | Emissão de senha SE | Gerar senha de retirada de exames | Aprovado |
| TF03 | Emissão de senha SG | Gerar senha geral | Aprovado |
| TF04 | Numeração sequencial | Manter sequência diária por categoria | Aprovado |
| TF05 | Login do gestor | Permitir acesso administrativo | Aprovado |
| TF06 | Login do atendente | Permitir acesso ao atendimento | Aprovado |
| TF07 | Seleção de guichê | Permitir selecionar guichê disponível | Aprovado |
| TF08 | Chamada de senha | Atualizar a senha e o guichê | Aprovado |
| TF09 | Segunda chamada | Registrar nova chamada | Aprovado |
| TF10 | Início do atendimento | Registrar horário de início | Aprovado |
| TF11 | Finalização do atendimento | Registrar término e liberar guichê | Aprovado |
| TF12 | Não comparecimento | Registrar ausência e liberar guichê | Aprovado |
| TF13 | Cadastro de atendente | Criar funcionário | Aprovado |
| TF14 | Edição de atendente | Atualizar informações cadastrais | Aprovado |
| TF15 | Desativação de atendente | Impedir acesso do funcionário desativado | Aprovado |
| TF16 | Reativação de atendente | Restabelecer acesso | Aprovado |
| TF17 | Relatório diário | Apresentar dados do dia selecionado | Aprovado |
| TF18 | Relatório mensal | Apresentar dados do mês selecionado | Aprovado |
| TF19 | Auditoria | Apresentar registros das operações | Aprovado |
| TF20 | Tempo médio por categoria | Calcular indicadores de atendimento | Aprovado |

## 6. Testes das regras de negócio

| ID | Cenário testado | Resultado esperado | Situação |
|---|---|---|---|
| RN01 | Emissão e numeração | Gerar códigos sequenciais por categoria | Aprovado |
| RN02 | Alternância de prioridades | Alternar SP com SE ou SG | Aprovado |
| RN03 | Preferência e disponibilidade | Priorizar SE sobre SG e utilizar categorias disponíveis | Aprovado |
| RN04 | Chamadas próximas em guichês distintos | Não atribuir a mesma senha aos dois guichês | Aprovado |
| RN05 | Limite de chamadas | Permitir no máximo duas chamadas por senha | Aprovado |
| RN06 | Simulação de abandono | Registrar 5% de não comparecimento no cenário controlado | Aprovado |
| RN07 | Encerramento do expediente | Bloquear novas emissões e chamadas e expirar senhas pendentes | Aprovado |
| RN08 | Atendimento após encerramento | Permitir finalizar atendimento já iniciado | Aprovado |

### 6.1. Alternância de prioridades

Foi realizada a emissão de senhas das três categorias,
seguida de chamadas sucessivas.

O comportamento observado respeitou a alternância entre
senhas prioritárias e não prioritárias, considerando a
preferência da categoria SE sobre SG.

### 6.2. Atendimento em múltiplos guichês

Foram realizadas chamadas em guichês diferentes, com
intervalos reduzidos entre as operações.

As senhas foram atribuídas a guichês distintos, sem
duplicidade nos cenários observados.

O teste não representa uma avaliação de carga ou de
concorrência em larga escala.

### 6.3. Simulação de abandono

Foi realizado um cenário controlado com 20 senhas emitidas.

| Indicador | Resultado |
|---|---:|
| Senhas emitidas | 20 |
| Senhas atendidas | 19 |
| Senhas não comparecidas | 1 |
| Senhas expiradas | 0 |
| Percentual de não comparecimento | 5% |

Cálculo:

Percentual = (1 / 20) × 100 = 5%

O resultado foi obtido por meio de uma simulação manual
controlada.

O sistema não descarta aleatoriamente senhas para atingir
esse percentual.

A necessidade de automatização desse comportamento deverá
ser confirmada com o responsável pela atividade acadêmica.

### 6.4. Encerramento do expediente

Para validar o encerramento, foi configurado temporariamente
um horário de funcionamento já encerrado.

Foram utilizadas quatro senhas em estados diferentes.

| Estado anterior | Estado após encerramento |
|---|---|
| AGUARDANDO | EXPIRADA |
| CHAMADA | EXPIRADA |
| CHAMADA_NOVAMENTE | EXPIRADA |
| EM_ATENDIMENTO | EM_ATENDIMENTO |

Também foi verificado que:

- Novas emissões foram bloqueadas.
- Novas chamadas foram bloqueadas.
- Os guichês vinculados às senhas expiradas foram liberados.
- O atendimento já iniciado pôde ser finalizado.
- O guichê foi liberado após a finalização.

Após o teste, o horário oficial foi restaurado para
07h às 17h, mantendo IGNORAR_HORARIO=false.

## 7. Testes do painel de chamadas

| ID | Cenário testado | Situação |
|---|---|---|
| TP01 | Exibição da última senha chamada | Aprovado |
| TP02 | Identificação do guichê | Aprovado |
| TP03 | Exibição do histórico de chamadas | Aprovado |
| TP04 | Atualização automática | Aprovado |
| TP05 | Anúncio sonoro | Aprovado |
| TP06 | Indicação sonora de última chamada | Aprovado |
| TP07 | Ativação do modo de tela cheia | Aprovado |
| TP08 | Saída da tela cheia pela tecla ESC | Aprovado |

## 8. Testes de responsividade

As interfaces foram verificadas utilizando a simulação
de dispositivo móvel do Google Chrome DevTools, com
resolução de 360 × 800 pixels.

| ID | Interface | Situação |
|---|---|---|
| TR01 | Totem | Aprovado |
| TR02 | Login | Aprovado |
| TR03 | Terminal do atendente | Aprovado |
| TR04 | Painel de chamadas | Aprovado |
| TR05 | Menu do gestor | Aprovado |
| TR06 | Cadastro de funcionários | Aprovado |
| TR07 | Gerenciamento de funcionários | Aprovado |
| TR08 | Relatório diário | Aprovado |
| TR09 | Relatório mensal | Aprovado |
| TR10 | Auditoria | Aprovado |

As tabelas administrativas utilizam rolagem horizontal
quando necessário.

Os resultados são referentes à resolução simulada,
não representando uma validação em todos os dispositivos.

## 9. Testes de integração e instalação

| ID | Cenário testado | Situação |
|---|---|---|
| TI01 | Comunicação entre frontend e API | Aprovado |
| TI02 | Comunicação entre backend e MySQL | Aprovado |
| TI03 | Inicialização de banco de teste | Aprovado |
| TI04 | Cadastro dos guichês iniciais | Aprovado |
| TI05 | Criação do gestor inicial | Aprovado |
| TI06 | Bloqueio de cadastro de outro gestor pelo script | Aprovado |
| TI07 | Geração do build do frontend | Aprovado |
| TI08 | Execução local do build | Aprovado |
| TI09 | Verificação do endpoint de saúde da API | Aprovado |
| TI10 | Disponibilidade do servidor frontend | Aprovado |

A inicialização em banco separado e o build foram
validados durante o desenvolvimento.

Uma nova instalação limpa e um novo build deverão ser
realizados após a conclusão das alterações finais.

## 10. Testes de segurança

| ID | Cenário testado | Situação |
|---|---|---|
| TS01 | Autenticação de usuário | Aprovado |
| TS02 | Restrição da área administrativa | Aprovado |
| TS03 | Bloqueio de usuário desativado | Aprovado |
| TS04 | Verificação do arquivo .env no .gitignore | Aprovado |
| TS05 | Auditoria de vulnerabilidades das dependências | Pendente |
| TS06 | Revisão de credenciais no histórico Git | Pendente |
| TS07 | Avaliação completa de segurança | Pendente |

A aprovação dos cenários testados não representa
certificação de segurança para utilização em produção.

## 11. Verificação da instalação

Em 30/11/2026, foram conferidos:

- Versões do Node.js e npm.
- Versões do React, React DOM e Vite.
- Versão e porta do MySQL.
- Dependências instaladas no backend.
- Existência dos arquivos package-lock.json.
- Existência dos arquivos .env e .env.example.
- Existência dos scripts de inicialização.
- Regras de exclusão do .gitignore.
- Disponibilidade do backend na porta 3001.
- Disponibilidade do frontend na porta 5173.

O endpoint /api/health retornou status ok.

O servidor frontend retornou o código HTTP 200.

## 12. Evidências dos testes

Os resultados foram conferidos por meio de:

- Capturas das interfaces durante a execução.
- Consultas SQL às tabelas do sistema.
- Registros de chamadas.
- Registros de auditoria.
- Respostas da API REST.
- Saídas do terminal.
- Histórico de alterações do Git.

As capturas representativas das interfaces estão
disponíveis no diretório docs/mockups.

## 13. Validações pendentes

- Auditoria das dependências.
- Revisão técnica e de segurança.
- Verificação do histórico Git.
- Testes de carga e desempenho.
- Testes de falhas de comunicação.
- Testes completos de acessibilidade.
- Validação em dispositivos físicos.
- Revisão da interpretação dos 5% de abandono.
- Instalação limpa da versão final.
- Geração e validação do build final.

## 14. Conclusão

Os testes realizados demonstraram o funcionamento das
principais funcionalidades e regras de negócio do
nassauTickets nos cenários avaliados.

O sistema permanece em fase de revisão técnica e
validação final.

Os resultados deste relatório deverão ser atualizados
conforme a realização dos testes restantes.