# nassauTickets

Sistema web de controle de atendimento para um Laboratório de Análises Clínicas.

## Objetivo

Gerenciar a emissão, organização, chamada e atendimento de senhas dos tipos SP (Prioritária), SE (Retirada de Exames) e SG (Geral), além de disponibilizar painel de chamadas e relatórios.

## Tecnologias

- Frontend: React 19 + Vite
- Backend: Node.js 22 + Express
- Banco de dados: MySQL 8.0

## Estrutura

- `frontend/`: aplicação React
- `backend/`: API REST
- `docs/`: requisitos, modelo entidade-relacionamento, mockups e UML

## Como executar

### Backend

```bash
cd backend
npm install
npm run dev
```

A API ficará disponível em `http://localhost:3001`.

### Frontend

Em outro terminal:

```bash
cd frontend
npm install
npm run dev
```

O Vite exibirá o endereço local da aplicação.

## Configuração

Copie `backend/.env.example` para `backend/.env` e ajuste as configurações do banco quando a integração com MySQL for implementada.

## Regras iniciais do projeto

- Expediente: 07h às 17h.
- Tipos de senha: SP, SE e SG.
- Prioridade: SP; depois SE; depois SG, observando a alternância especificada no documento da atividade.
- O painel apresenta as cinco últimas senhas chamadas.
- Após duas chamadas sem comparecimento, a senha pode ser marcada como `NAO_COMPARECEU`.

## Branches

- `main`: versão estável para entrega.
- `dev`: branch de desenvolvimento. As implementações devem ser feitas em `dev` e depois integradas à `main` por merge.

## Membros

| Nome | Matrícula | Papel |
|---|---|---|
| PREENCHER | PREENCHER | Scrum Master, Documentador, Desenvolvedor e Testador |

> Atualize os dados acima com seu nome e matrícula antes da entrega.

## Status

Estrutura inicial criada. Funcionalidades e integração com banco serão implementadas gradualmente.
