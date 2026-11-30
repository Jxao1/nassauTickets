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

A instalação limpa foi realizada em 30/11/2026, utilizando uma cópia independente da branch dev, um banco de dados separado e um usuário exclusivo do MySQL.

A instalação das dependências, a inicialização do banco, a criação do gestor inicial e a execução das funcionalidades foram aprovadas.

O build final também foi gerado e executado com sucesso.

## 10. Testes de segurança

| ID | Cenário testado | Situação |
|---|---|---|
| TS01 | Autenticação de usuário | Aprovado |
| TS02 | Restrição da área administrativa | Aprovado |
| TS03 | Bloqueio de usuário desativado | Aprovado |
| TS04 | Verificação do arquivo .env no .gitignore | Aprovado |
| TS05 | Auditoria de vulnerabilidades das dependências | Aprovado |
| TS06 | Revisão parcial de credenciais no histórico Git | Aprovado |
| TS07 | Avaliação completa de segurança | Pendente |
| TS08 | Validação de credenciais de login inválidas | Aprovado |
| TS09 | Acesso sem token ou com token inválido | Aprovado |
| TS10 | Restrição administrativa para atendente | Aprovado |
| TS11 | Conexão com usuário exclusivo da aplicação | Aprovado |
| TS12 | Operações com permissões SELECT, INSERT e UPDATE | Aprovado |
| TS13 | Rota inexistente (HTTP 404) | Aprovado |
| TS14 | Login sem credenciais (HTTP 400) | Aprovado |
| TS15 | JSON inválido (HTTP 400) | Aprovado |

### 10.1. Revisão técnica

Em 30/11/2026, a execução de npm audit no backend e no frontend
não apontou vulnerabilidades conhecidas. O resultado corresponde
às dependências e à base de avisos consultadas naquela data.

Foram revisados a autenticação JWT, o controle de perfis, a validação
das entradas, as consultas parametrizadas, as transações e o
tratamento de erros. O usuário de execução do MySQL passou a utilizar
permissões SELECT, INSERT e UPDATE, sem necessidade de privilégios
administrativos para as operações testadas.

Após as alterações de validação e tratamento de erros, foram aprovados
cinco testes de API e nove testes de integração administrativa:
inicialização, rota inexistente, acesso sem autenticação, login sem
credenciais, JSON inválido, login do gestor, listagem, cadastro,
edição, desativação e reativação de funcionário, relatórios diário e
mensal e auditoria.

A revisão manual do Git confirmou a exclusão do backend/.env e não
identificou credenciais reais nas ocorrências examinadas. A busca foi
parcial e não substitui uma auditoria completa de segredos.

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
### 11.1. Validação final em ambiente independente

Em 30/11/2026, foi realizada uma instalação independente do nassauTickets a partir da branch dev.

O ambiente de validação utilizou:

- Diretório: nassauTickets-validacao.
- Banco de dados: nassautickets_validacao.
- Backend: porta 3002.
- Usuário exclusivo do MySQL.
- Dependências instaladas com npm ci.
- Arquivo .env configurado localmente.

Foram confirmadas a criação das sete tabelas, a inicialização dos três guichês e a criação do gestor inicial.

| Cenário testado | Situação |
|---|---|
| Instalação das dependências do backend | Aprovado |
| Instalação das dependências do frontend | Aprovado |
| Ausência do arquivo .env na clonagem | Aprovado |
| Inicialização do banco independente | Aprovado |
| Conexão com usuário exclusivo | Aprovado |
| Criação do gestor inicial | Aprovado |
| Emissão de senha SP | Aprovado |
| Emissão de senha SE | Aprovado |
| Emissão de senha SG | Aprovado |
| Cadastro de funcionário fictício | Aprovado |
| Login do atendente | Aprovado |
| Chamada da próxima senha | Aprovado |
| Exibição da senha no painel | Aprovado |
| Anúncio sonoro | Aprovado |
| Segunda chamada | Aprovado |
| Início do atendimento | Aprovado |
| Finalização do atendimento | Aprovado |
| Registro de não comparecimento | Aprovado |
| Relatório diário | Aprovado |
| Relatório mensal | Aprovado |
| Registros de auditoria | Aprovado |
| Bloqueio de emissão fora do expediente após reinicialização | Aprovado |

Durante a validação do horário de funcionamento, foi identificada uma ocorrência em que o backend permaneceu com a configuração anterior em execução. Após a reinicialização correta do servidor, o bloqueio de emissão fora do expediente apresentou o comportamento esperado.

### 11.2. Build final

O build foi gerado com sucesso tanto no ambiente independente quanto no projeto original.

Resultados da compilação final do projeto original:

| Indicador | Resultado |
|---|---|
| Vite | 6.4.6 |
| Módulos processados | 32 |
| Tempo de compilação | 1,02 segundos |
| Arquivo index.html | 0,40 kB |
| Arquivo CSS | 14,59 kB |
| Arquivo JavaScript | 256,29 kB |
| Existência de dist/index.html | Confirmada |

As interfaces do build final foram verificadas localmente.

| Interface | Situação |
|---|---|
| Totem | Aprovado |
| Atendente | Aprovado |
| Painel de chamadas | Aprovado |
| Gestor | Aprovado |

Os testes confirmaram a possibilidade de instalação e execução local do projeto em um ambiente independente, utilizando dados simulados.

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

## 13. Testes de desempenho e disponibilidade

| ID | Cenário testado | Resultado | Situação |
|---|---|---|---|
| TD01 | Dez consultas consecutivas a /api/health | Sem erros observados | Aprovado |
| TD02 | Dez consultas consecutivas a /api/painel | Sem erros observados | Aprovado |
| TD03 | Vinte consultas simultâneas a /api/painel | 20 sucessos e 0 falhas | Aprovado |
| TD04 | Interrupção e reinício do backend | Painel recuperado automaticamente | Aprovado |
| TD05 | Interrupção e reinício do MySQL | Painel recuperado sem reiniciar o backend | Aprovado |

### 13.1. Tempos de resposta

Medições locais realizadas com Measure-Command no PowerShell,
incluindo o processamento da requisição pelo cliente HTTP.

| Indicador | /api/health | /api/painel |
|---|---:|---:|
| Consultas | 10 | 10 |
| Média aproximada | 5,39 ms | 6,14 ms |
| Menor tempo | 2,44 ms | 3,61 ms |
| Maior tempo | 25,26 ms | 24,73 ms |

A rota de saúde não consulta o banco de dados. A rota do painel
consulta o MySQL. O teste de concorrência utilizou vinte requisições
iniciadas conjuntamente por um script Node.js.

Esses resultados são exploratórios e não estabelecem capacidade
máxima, metas de produção ou desempenho sob carga prolongada.

### 13.2. Recuperação de falhas

Durante a interrupção controlada do backend, o painel permaneceu
aberto, apresentou mensagem de erro e voltou a funcionar após o
reinício, sem atualização manual da página.

Durante a interrupção controlada do serviço MySQL80, o painel
apresentou mensagem de erro e o backend permaneceu em execução.
Após o restabelecimento do MySQL, o painel recuperou-se automaticamente.

Não foram avaliadas transações interrompidas durante gravações,
perda de dados ou recuperação de desastre.

## 14. Testes de acessibilidade e privacidade

| ID | Cenário testado | Situação |
|---|---|---|
| TA01 | Navegação por Tab no totem | Aprovado |
| TA02 | Navegação por Shift + Tab no totem | Aprovado |
| TA03 | Destaque visual do foco | Aprovado |
| TA04 | Acionamento dos botões pelo teclado | Aprovado |
| TA05 | Legibilidade com zoom de 200% | Aprovado |
| TA06 | Acesso aos botões com zoom de 200% | Aprovado |
| TL01 | Ausência de nomes de pacientes no painel | Aprovado |
| TL02 | Ausência de CPF e documentos no painel | Aprovado |
| TL03 | Ausência de resultados de exames no painel | Aprovado |
| TL04 | Ausência de nomes de funcionários no painel | Aprovado |
| TL05 | Ausência de credenciais no painel | Aprovado |
| TL06 | Exibição somente de informações operacionais das chamadas | Aprovado |

### 14.1. Medidas de proteção de dados

O fluxo de emissão não exige identificação do paciente. As senhas
de acesso dos funcionários são armazenadas como hashes bcrypt.
O acesso administrativo é restrito por autenticação e perfil, e
as operações relevantes possuem registros de auditoria.

Os dados cadastrais dos funcionários também exigem proteção.
Uma implantação real requer definição de finalidade, base legal,
retenção, controle de acesso e procedimentos de atendimento aos
direitos dos titulares, conforme aplicável.

Os testes de acessibilidade foram básicos e não incluem avaliação
completa por leitores de tela ou verificação integral de contraste.
A revisão não constitui certificação de acessibilidade ou de
conformidade com a LGPD.

## 15. Validações pendentes

### 15.1. Antes da entrega acadêmica

- Revisão da privacidade dos metadados do Git antes da publicação.
- Confirmação da interpretação dos 5% de abandono com o responsável pela atividade acadêmica.

### 15.2. Limitações e avaliações adicionais

- Auditoria completa de segurança e de segredos.
- Testes de carga prolongada e concorrência em maior escala.
- Recuperação de transações interrompidas e testes de backup.
- Avaliação completa de acessibilidade e testes em dispositivos físicos.
- Avaliação de conformidade com a LGPD para implantação real.

## 16. Conclusão

Os testes realizados demonstraram o funcionamento das principais funcionalidades e regras de negócio do nassauTickets nos cenários avaliados.

A revisão técnica acadêmica contemplou segurança, desempenho, disponibilidade, acessibilidade, privacidade e integração entre os componentes do sistema.

A instalação independente, a inicialização do banco de dados, a execução das funcionalidades e a geração do build final foram concluídas com sucesso.

As aprovações referem-se aos cenários executados em ambiente local e com dados simulados. Não representam cobertura automatizada, certificação de segurança ou garantia de funcionamento em produção.

Concluída a validação técnica final, o projeto segue para a revisão pré-publicação, disponibilização no GitHub e elaboração do vídeo de apresentação.
