# Identidade Visual – nassauTickets

## 1. Nome da marca

nassauTickets

## 2. Conceito

A identidade visual do nassauTickets busca transmitir organização, confiança, simplicidade e eficiência no atendimento de um laboratório de análises clínicas.

O sistema utiliza tonalidades de azul, elementos arredondados, hierarquia visual e identificação textual das funcionalidades.

A identidade visual contempla cinco interfaces:

- Totem de emissão de senhas.
- Login.
- Atendente.
- Painel de chamadas.
- Gestor.

## 3. Paleta de cores institucional

| Cor | Código HEX | Aplicação |
|---|---|---|
| Azul institucional | #153D70 | Marca do totem |
| Azul petróleo | #217C91 | Gradiente do totem |
| Azul escuro | #142C4E | Login e gestor |
| Azul institucional escuro | #102C49 | Atendente |
| Azul profundo | #102B46 | Fundo do painel |
| Azul de destaque | #2563EB | Botões e chamadas |
| Branco | #FFFFFF | Cartões e textos sobre fundos escuros |
| Cinza azulado claro | #F3F6FB | Fundo do totem |
| Cinza azulado claro | #EEF2F7 | Fundo do login e gestor |
| Cinza claro | #F1F5F9 | Fundo do atendente |
| Cinza azulado | #64748B | Textos secundários |
| Verde | #16A34A | Ações positivas |
| Vermelho | #DC2626 | Ações de ausência e desativação |

## 4. Identificação dos tipos de senha

### Totem

| Tipo | Descrição | Cor | Código HEX |
|---|---|---|---|
| SP | Senha Prioritária | Azul | #174A91 |
| SE | Retirada de Exames | Verde | #176B4B |
| SG | Senha Geral | Marrom alaranjado | #99550B |

### Atendente

| Tipo | Cor do contador |
|---|---|
| SP | #2563EB |
| SE | #0D9488 |
| SG | #64748B |

A identificação das categorias utiliza cores, siglas ou descrições textuais, evitando depender exclusivamente das cores.

## 5. Tipografia

O CSS principal declara a família tipográfica Inter, Arial, sans-serif.

A fonte Inter é definida como preferencial, sem carregamento explícito nos arquivos CSS e HTML revisados. Caso não esteja disponível, o navegador utiliza as fontes alternativas.

As interfaces do atendente e do painel utilizam Arial, sans-serif.

| Interface | Elemento | Tamanho |
|---|---|---|
| Totem | Título principal | 22px |
| Totem | Título de boas-vindas | 38px |
| Totem | Siglas das senhas | 24px |
| Totem | Resultado da emissão | 32px |
| Login | Título principal | 32px |
| Login | Campos de entrada | 15px |
| Atendente | Título do cabeçalho | 26px |
| Atendente | Contadores | 36px |
| Atendente | Senha atual | 28px a 52px |
| Painel | Título do cabeçalho | 32px |
| Painel | Senha atual | 36px a 90px |
| Painel | Identificação do guichê | 36px |
| Painel | Senhas do histórico | 16px a 28px |
| Gestor | Título principal | 28px |
| Gestor | Títulos das seções | 26px |
| Gestor | Contadores | 32px |
| Gestor | Textos das tabelas | 14px |

## 6. Componentes visuais

### 6.1. Totem

A interface de emissão apresenta:

- Marca com dimensões de 48 × 48 pixels.
- Fundo da marca em #153D70.
- Bordas da marca arredondadas de 14 pixels.
- Cartões brancos com bordas arredondadas de 16 pixels.
- Espaçamento interno dos cartões de 25 pixels.
- Área de boas-vindas com gradiente de 120 graus entre #153D70 e #217C91.
- Confirmação de emissão com fundo #E5F5EF e texto #176B4B.
- Mensagens de erro na cor #B42318.
- Rodapé na cor #8290A3.

### 6.2. Login

A interface de autenticação apresenta:

- Cartão centralizado horizontal e verticalmente.
- Largura máxima de 420 pixels.
- Espaçamento interno de 40 pixels.
- Bordas do cartão arredondadas de 16 pixels.
- Campos e botão com bordas arredondadas de 8 pixels.
- Botão de acesso na cor #142C4E.
- Destaque dos campos em foco na cor #2563EB.
- Mensagens de erro com fundo #FEE2E2 e texto #B91C1C.

### 6.3. Atendente

A interface de atendimento apresenta:

- Cabeçalho institucional na cor #102C49.
- Seletor de guichê na cor #244664.
- Área de conteúdo com largura máxima de 1100 pixels.
- Contadores de senhas com bordas arredondadas de 12 pixels.
- Cartão da senha atual com bordas arredondadas de 16 pixels.
- Indicador de status com fundo #FEF3C7 e texto #92400E.
- Botões de atendimento com bordas arredondadas de 10 pixels.

As ações possuem identificação visual específica:

| Ação | Código HEX |
|---|---|
| Chamar próxima senha | #2563EB |
| Chamar novamente | #D97706 |
| Iniciar atendimento | #16A34A |
| Finalizar atendimento | #475569 |
| Não compareceu | #DC2626 |

### 6.4. Painel de chamadas

O painel utiliza fundos escuros e textos claros, priorizando a legibilidade das informações exibidas.

| Elemento | Código HEX |
|---|---|
| Fundo principal | #102B46 |
| Cabeçalho e rodapé | #0B2035 |
| Cartão da senha atual | #1B3C5C |
| Área do histórico | #16334F |
| Itens do histórico | #234766 |
| Identificação do guichê | #2563EB |
| Textos secundários | #B9CDE0 |
| Indicador de áudio ativado | #166534 |

O conteúdo é organizado em duas colunas, com proporção de 1,5fr e 1fr em telas maiores.

Os cartões principais possuem bordas arredondadas de 20 pixels. O painel também apresenta controles de ativação do áudio e tela cheia.

### 6.5. Gestor

A interface administrativa apresenta:

- Cabeçalho institucional na cor #142C4E.
- Área de conteúdo com largura máxima de 1200 pixels.
- Menu organizado em cartões brancos.
- Bordas dos cartões arredondadas de 12 pixels.
- Formulários com largura máxima de 500 pixels.
- Campos e botões com bordas arredondadas de 8 pixels.
- Tabelas com cabeçalho azul institucional.
- Linhas alternadas das tabelas na cor #F8FAFC.
- Contadores de funcionários e indicadores dos relatórios.
- Filtros para consultas e relatórios.
- Mensagens de confirmação e erro.

## 7. Identificação dos status

Na interface do gestor, os indicadores de status utilizam as seguintes combinações:

| Status | Fundo | Texto |
|---|---|---|
| ATENDIDA | #DCFCE7 | #166534 |
| NÃO_COMPARECEU | #FEE2E2 | #991B1B |
| Outros estados | #F1F5F9 | #475569 |

As mensagens de confirmação dos formulários utilizam fundo verde claro e texto verde escuro.

As mensagens de erro utilizam fundo vermelho claro e texto vermelho escuro.

## 8. Responsividade

O sistema possui adaptações visuais para diferentes tamanhos de tela.

| Interface | Largura de referência | Comportamento |
|---|---|---|
| Totem | Até 650px | Cartões em uma coluna e título de boas-vindas reduzido para 29px |
| Login | Largura flexível | Cartão centralizado com largura máxima de 420px |
| Atendente | Até 600px | Contadores e botões organizados verticalmente |
| Painel | Até 900px | Conteúdo organizado em uma coluna |
| Gestor | Até 900px | Menu organizado em duas colunas |
| Gestor | Até 600px | Menu e contadores em uma coluna, com filtros verticais |

As tabelas do gestor possuem rolagem horizontal interna para preservar a apresentação das informações em telas menores.

As interfaces foram verificadas em uma resolução móvel simulada de 360 × 800 pixels.

## 9. Acessibilidade

A identidade visual considera os seguintes princípios:

- Identificação textual das funcionalidades.
- Utilização de cores acompanhadas de siglas e descrições.
- Hierarquia visual das informações.
- Adaptação a diferentes tamanhos de tela.
- Mensagens de confirmação e erro.
- Destaque visual dos campos em foco no login e nos formulários do gestor.
- Dimensionamento adaptável dos códigos das senhas.
- Ampliação das áreas de interação de determinados controles em dispositivos móveis.
- Comunicação visual e sonora das chamadas no painel.

A conformidade completa com os requisitos de acessibilidade deverá ser verificada por testes específicos de contraste, navegação por teclado e tecnologias assistivas.

## 10. Referências técnicas

- frontend/src/styles.css
- frontend/src/Login.css
- frontend/src/Atendente.css
- frontend/src/Painel.css
- frontend/src/Gestor.css
- frontend/index.html

Este documento descreve a identidade visual implementada nas cinco interfaces do nassauTickets.