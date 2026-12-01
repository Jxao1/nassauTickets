# Interfaces do Sistema – nassauTickets

## 1. Objetivo

Apresentar as interfaces desenvolvidas para o sistema de controle de atendimento nassauTickets, demonstrando sua identidade visual, organização e principais funcionalidades.

## 2. Totem de emissão de senhas

Interface utilizada pelo cliente para emitir senhas de atendimento de forma anônima.

O totem disponibiliza três categorias:

- SP – Senha Prioritária.
- SE – Retirada de Exames.
- SG – Senha Geral.

Após a emissão, o sistema apresenta o código da senha gerada.

![Totem](totem.png)

## 3. Tela de login

Interface responsável pela autenticação dos atendentes e do gestor do sistema.

O acesso é realizado mediante usuário e senha, respeitando as permissões associadas ao perfil autenticado.

![Login](login.png)

## 4. Terminal do atendente

Interface utilizada para gerenciar o atendimento dos clientes.

Principais funcionalidades:

- Seleção do guichê de atendimento.
- Identificação do funcionário autenticado.
- Visualização da quantidade de senhas aguardando por categoria.
- Chamada da próxima senha.
- Segunda chamada da senha.
- Início do atendimento.
- Finalização do atendimento.
- Registro do não comparecimento do cliente.
- Encerramento da sessão.

![Atendente](atendente.png)

## 5. Painel de chamadas

Interface destinada à exibição das chamadas em televisores ou monitores.

Principais funcionalidades:

- Exibição destacada da última senha chamada.
- Identificação do guichê responsável.
- Histórico das cinco últimas senhas chamadas, quando disponíveis.
- Atualização automática das informações.
- Reprodução sonora das chamadas.
- Indicação sonora de última chamada.
- Controle de ativação do áudio.
- Modo de tela cheia.

O painel não apresenta antecipadamente as senhas que ainda serão chamadas.

![Painel](painel.png)

## 6. Área do gestor

Interface administrativa destinada ao gerenciamento dos funcionários e ao acompanhamento dos indicadores de atendimento.

Principais funcionalidades:

- Cadastro de atendentes.
- Consulta e edição dos funcionários cadastrados.
- Ativação e desativação de funcionários.
- Consulta de relatórios diários.
- Consulta de relatórios mensais.
- Visualização dos totais de senhas emitidas e atendidas.
- Consulta do tempo médio de atendimento geral e por categoria.
- Visualização do detalhamento das senhas.
- Consulta dos registros de auditoria.
- Acesso às funcionalidades de atendimento.

A imagem apresenta o menu administrativo e o resumo do relatório diário, incluindo os indicadores por categoria.

![Gestor](gestor.png)

## 7. Responsividade

As interfaces possuem adaptações para diferentes tamanhos de tela, incluindo reorganização de cartões, botões, formulários e tabelas.

O sistema foi verificado em ambiente desktop e em uma resolução móvel simulada de 360 × 800 pixels.

## 8. Identidade visual

As interfaces utilizam cores institucionais, elementos arredondados, hierarquia tipográfica e identificação textual das funcionalidades.

As especificações visuais estão disponíveis no documento:

[Identidade Visual – nassauTickets](../branding/identidade-visual.md)

## 9. Considerações finais

As imagens apresentadas são capturas das interfaces implementadas no sistema nassauTickets, representando o resultado visual do desenvolvimento.

Os dados apresentados nas capturas são provenientes de testes realizados durante o desenvolvimento.

As imagens do painel de chamadas e da área do gestor foram atualizadas para demonstrar funcionalidades e indicadores implementados.

As capturas representam estados específicos das interfaces e não substituem os testes funcionais do sistema.