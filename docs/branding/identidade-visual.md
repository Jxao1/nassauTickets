# Identidade Visual – nassauTickets

## 1. Nome da marca

nassauTickets

## 2. Conceito

A identidade visual do nassauTickets busca transmitir organização, confiança, simplicidade e eficiência no atendimento de um laboratório de análises clínicas.

A interface utiliza cores institucionais, elementos arredondados e uma organização visual que facilita a identificação das funcionalidades.

## 3. Paleta de cores

| Cor | Código HEX | Aplicação |
|---|---|---|
| Azul institucional | #153D70 | Marca e destaque institucional |
| Azul petróleo | #217C91 | Gradiente institucional |
| Azul escuro | #17243B | Texto principal |
| Cinza azulado claro | #F3F6FB | Fundo das páginas |
| Branco | #FFFFFF | Cartões e superfícies |
| Cinza azulado | #60728C | Textos secundários |
| Cinza | #68788E | Descrições |
| Cinza claro | #E5EAF0 | Divisórias |
| Verde claro | #E5F5EF | Confirmação de emissão |
| Vermelho | #B42318 | Mensagens de erro |

## 4. Identificação dos tipos de senha

| Tipo | Descrição | Cor | Código HEX |
|---|---|---|---|
| SP | Senha Prioritária | Azul | #174A91 |
| SE | Retirada de Exames | Verde | #176B4B |
| SG | Senha Geral | Marrom alaranjado | #99550B |

A identificação das senhas utiliza cores, siglas e descrições textuais, evitando depender exclusivamente das cores.

## 5. Tipografia

A família tipográfica definida no CSS é:

- Inter: fonte principal preferencial.
- Arial: fonte alternativa.
- Sans-serif: família genérica de segurança.

| Elemento | Tamanho |
|---|---|
| Título principal | 22px |
| Título de boas-vindas | 38px |
| Siglas das senhas | 24px |
| Resultado da emissão | 32px |
| Identificação institucional | 10px |

## 6. Componentes visuais

### Marca

- Dimensões de 48 × 48 pixels.
- Fundo azul institucional.
- Texto branco.
- Bordas arredondadas de 14 pixels.
- Peso tipográfico 800.

### Cartões de emissão

- Fundo branco.
- Bordas arredondadas de 16 pixels.
- Espaçamento interno de 25 pixels.
- Identificação por sigla e descrição.
- Destaque visual ao posicionar o cursor.

### Área de boas-vindas

- Gradiente de 120 graus.
- Transição entre #153D70 e #217C91.
- Texto branco.
- Bordas arredondadas de 20 pixels.

### Mensagens de confirmação

- Fundo verde claro.
- Texto verde escuro.
- Apresentação centralizada da senha emitida.

### Mensagens de erro

- Texto vermelho.
- Apresentação centralizada.

## 7. Responsividade

O totem apresenta três cartões de emissão lado a lado em telas maiores.

Em telas com largura de até 650 pixels, os cartões são organizados em uma única coluna e o título de boas-vindas é reduzido para 29 pixels.

## 8. Acessibilidade

A identidade visual considera os seguintes princípios:

- Identificação textual das funcionalidades.
- Utilização de siglas e descrições juntamente com as cores.
- Organização visual dos elementos.
- Adaptação a diferentes tamanhos de tela.
- Mensagens de confirmação e erro.
- Legibilidade das informações.

A conformidade com os requisitos de acessibilidade deverá ser verificada por testes de contraste, navegação por teclado e tecnologias assistivas.

## 9. Referência técnica

frontend/src/styles.css

Este documento descreve a identidade visual presente no CSS principal do sistema, especialmente na interface do totem de emissão de senhas.