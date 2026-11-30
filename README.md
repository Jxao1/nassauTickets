# nassauTickets

Sistema web de controle de atendimento para um Laboratório de Análises Clínicas.

## Objetivo

Gerenciar a emissão, organização, chamada e atendimento de senhas dos tipos SP (Prioritária), SE (Retirada de Exames) e SG (Geral), além de disponibilizar painel de chamadas e relatórios.

## Tecnologias

- Frontend: React 19 + Vite
- Backend: Node.js 22 + Express
- Banco de dados: MySQL 8.0

## Arquitetura

O nassauTickets utiliza uma arquitetura cliente-servidor,
dividida em três camadas:

- Frontend: interface web desenvolvida em React.
- Backend: API REST desenvolvida em Node.js e Express.
- Banco de dados: MySQL, responsável pelo armazenamento
  das informações do sistema.

A comunicação entre frontend e backend ocorre por
requisições HTTP, utilizando o formato JSON.

## Estrutura do projeto

- `frontend/`: interfaces e componentes React.
- `backend/`: API REST e regras de negócio.
- `docs/branding/`: identidade visual.
- `docs/mer/`: modelo entidade-relacionamento.
- `docs/mockups/`: protótipos das interfaces.
- `docs/models/uml/`: diagramas UML.
- `docs/requirements/`: requisitos do sistema.
- `.gitignore`: arquivos ignorados pelo Git.
- `LICENSE`: licença do projeto.
- `README.md`: documentação principal.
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

Copie o arquivo `backend/.env.example` para `backend/.env`.

Configure as variáveis de ambiente:

- PORT: porta da API.
- DB_HOST: endereço do servidor MySQL.
- DB_PORT: porta do MySQL.
- DB_USER: usuário do banco de dados.
- DB_PASSWORD: senha do banco de dados.
- DB_NAME: nome do banco de dados.
- JWT_SECRET: chave secreta de autenticação.
- JWT_EXPIRES_IN: tempo de validade do token.
- HORARIO_ABERTURA: horário de início do atendimento.
- HORARIO_FECHAMENTO: horário de encerramento.
- IGNORAR_HORARIO: opção exclusiva para testes.

Para utilização normal, mantenha `IGNORAR_HORARIO=false`.

O arquivo `.env` contém informações confidenciais e não deve ser publicado no GitHub.
## Funcionalidades

### Totem de atendimento
- Emissão de senhas prioritárias, gerais e retirada de exames.
- Geração automática de códigos de identificação.
- Controle do horário de funcionamento.

### Painel de atendimento
- Seleção de guichê.
- Chamada da próxima senha.
- Segunda chamada.
- Registro de início e término do atendimento.
- Registro de não comparecimento.
- Controle da fila de espera.

### Painel de chamadas
- Exibição das últimas cinco senhas chamadas.
- Identificação do guichê.
- Anúncio sonoro das senhas.
- Modo de tela cheia.
- Atualização automática.

### Painel administrativo
- Cadastro e gerenciamento de funcionários.
- Relatório diário de atendimentos.
- Relatório mensal de atendimentos.
- Consulta de registros de auditoria.

### Segurança
- Autenticação utilizando JWT.
- Proteção de senhas utilizando bcrypt.
- Controle de acesso por perfil.
- Proteção das rotas administrativas.
- Configurações confidenciais em variáveis de ambiente.

## Inicialização do banco de dados

Para uma instalação nova, execute os arquivos SQL na seguinte ordem:

1. `backend/sql/schema.sql`: cria o banco de dados e suas tabelas.
2. `backend/sql/seed.sql`: cadastra os três guichês iniciais.

Utilize a codificação UTF-8 durante a importação.

### Criação do gestor inicial

Após configurar o banco de dados e instalar as dependências do backend, acesse a pasta `backend`.

No PowerShell, execute:

```powershell
$env:GESTOR_NOME = "Administrador"
$env:GESTOR_USUARIO = "admin"
$senha = Read-Host "Digite a senha do gestor" -AsSecureString
$env:GESTOR_SENHA = [System.Net.NetworkCredential]::new("", $senha).Password

node scripts/criar-gestor.js

Remove-Item Env:GESTOR_NOME, Env:GESTOR_USUARIO, Env:GESTOR_SENHA
Remove-Variable senha
```

O script cria o gestor inicial com a senha criptograficamente protegida por hash e impede um novo cadastro caso já exista um gestor.

Não publique senhas ou credenciais no repositório.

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

## Status do projeto

Sistema em fase de testes, revisão e documentação.

Funcionalidades principais implementadas:

- Emissão e gerenciamento de senhas.
- Atendimento em múltiplos guichês.
- Painel de chamadas com anúncio sonoro.
- Autenticação e controle de acesso.
- Gerenciamento de funcionários.
- Relatórios diários e mensais.
- Auditoria de atendimentos.
- Integração com MySQL.

Etapas pendentes:

- Script de instalação do banco de dados.
- Documentação técnica.
- Diagramas UML e MER.
- Revisão dos requisitos.
- Testes finais.
- Publicação no GitHub.

## Licença

Projeto disponibilizado sob a licença MIT.
Consulte o arquivo LICENSE para mais informações.
