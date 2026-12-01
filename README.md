 # nassauTickets

Sistema web de controle de atendimento para um Laboratório de Análises Clínicas, desenvolvido como projeto acadêmico da UNINASSAU.

## Objetivo

Gerenciar a emissão, organização, chamada e atendimento de senhas, proporcionando organização das filas, controle dos guichês e acompanhamento dos indicadores de atendimento.

O sistema disponibiliza três categorias de senhas:

- SP – Senha Prioritária.
- SE – Retirada de Exames.
- SG – Senha Geral.

## Tecnologias

### Frontend

- React 19.
- Vite 6.
- JavaScript.
- HTML5.
- CSS3.

### Backend

- Node.js 22 LTS.
- Express 4.
- mysql2.
- bcryptjs.
- JSON Web Token (JWT).
- CORS.
- dotenv.

### Banco de dados

- MySQL 8.0.

### Versionamento e documentação

- Git.
- GitHub.
- Markdown.
- Mermaid.

## Justificativa técnica

A escolha do Node.js com Express permite utilizar JavaScript tanto no frontend quanto no backend, facilitando o desenvolvimento e a manutenção do sistema.

O Express oferece recursos para a criação de APIs REST, organização de rotas, utilização de middlewares e tratamento de requisições HTTP.

O MySQL foi escolhido por oferecer armazenamento relacional, integridade dos dados e suporte a transações, necessárias para o controle das chamadas concorrentes.

O React permite desenvolver interfaces utilizando componentes reutilizáveis, estados, eventos e atualização dinâmica das informações.

## Arquitetura

O nassauTickets utiliza uma arquitetura cliente-servidor, dividida em três camadas:

- Frontend: interfaces desenvolvidas em React.
- Backend: API REST desenvolvida em Node.js e Express.
- Banco de dados: armazenamento relacional utilizando MySQL.

A comunicação entre frontend e backend ocorre por requisições HTTP, utilizando o formato JSON.

```mermaid
flowchart LR
    A[Frontend - React] <-->|HTTP e JSON| B[Backend - Express]
    B <-->|SQL e transações| C[(MySQL)]
```

## Estrutura do projeto

```text
nassauTickets/
├── backend/
│   ├── scripts/
│   ├── sql/
│   ├── src/
│   ├── .env.example
│   ├── package-lock.json
│   └── package.json
├── docs/
│   ├── branding/
│   ├── mer/
│   ├── mockups/
│   ├── models/
│   │   └── uml/
│   ├── requirements/
│   └── tests/
├── frontend/
│   ├── src/
│   ├── index.html
│   ├── package-lock.json
│   └── package.json
├── .gitignore
├── LICENSE
└── README.md
```

## Funcionalidades

### Totem de emissão de senhas

- Emissão anônima de senhas.
- Seleção das categorias SP, SE e SG.
- Numeração sequencial diária por categoria.
- Geração automática do código de identificação.
- Controle do horário de funcionamento.

### Terminal do atendente

- Autenticação de funcionários.
- Seleção de guichê.
- Visualização das senhas aguardando por categoria.
- Chamada da próxima senha.
- Segunda chamada.
- Registro do início e término do atendimento.
- Registro de não comparecimento.
- Liberação do guichê após a conclusão da operação.

### Painel de chamadas

- Exibição destacada da última senha chamada.
- Identificação do guichê responsável.
- Histórico das cinco últimas senhas chamadas.
- Atualização automática a cada dois segundos.
- Anúncio sonoro das chamadas.
- Indicação sonora de última chamada.
- Controle de ativação do áudio.
- Modo de tela cheia.

### Área do gestor

- Cadastro de atendentes.
- Consulta e edição de funcionários.
- Ativação e desativação de funcionários.
- Relatórios diários e mensais.
- Quantitativos de senhas emitidas e atendidas.
- Tempo médio geral de atendimento.
- Tempo médio de atendimento por categoria.
- Detalhamento individual das senhas.
- Consulta dos registros de auditoria.
- Acesso às funcionalidades de atendimento.

## Regras de negócio

- O expediente ocorre das 07h às 17h.
- As senhas são numeradas diariamente por categoria.
- O código utiliza o formato YYMMDD-PPSQ.
- A alternância de atendimento segue a sequência SP → (SE ou SG) → SP → (SE ou SG).
- Entre SE e SG, a categoria SE possui preferência.
- Caso uma categoria esteja indisponível, outra categoria disponível poderá ser atendida.
- Qualquer guichê pode atender qualquer categoria.
- Cada guichê pode possuir somente uma senha ativa.
- Cada senha pode receber no máximo duas chamadas.
- Após duas chamadas sem comparecimento, a senha pode ser marcada como NÃO_COMPARECEU.
- O painel não apresenta antecipadamente as próximas senhas.
- As senhas pendentes são expiradas após o encerramento do expediente.
- Atendimentos já iniciados podem ser finalizados após o encerramento.
- O tempo médio considera atendimentos concluídos com horários válidos.
- O percentual de 5% de não comparecimento foi validado por meio de uma simulação controlada.
- O sistema não descarta senhas aleatoriamente para atingir esse percentual.

## Pré-requisitos

Antes de executar o sistema, é necessário possuir:

- Node.js 22 LTS.
- npm.
- MySQL Server 8.0.
- Git.
- Navegador web atualizado.

## Instalação

Os comandos devem ser executados a partir da pasta do projeto, salvo quando indicado outro diretório.

### Obtenção do projeto

Clone o repositório GitHub do nassauTickets:

```bash
git clone https://github.com/Jxao1/nassauTickets.git
cd nassauTickets
```


### 1. Instalar as dependências do backend

```bash
cd backend
npm ci
```

### 2. Instalar as dependências do frontend

Em outro terminal, a partir da raiz do projeto:

```bash
cd frontend
npm ci
```

No Windows, caso o PowerShell bloqueie a execução do npm, utilize npm.cmd no lugar de npm.

## Inicialização do banco de dados

Para uma instalação nova, execute os arquivos SQL na seguinte ordem:

1. `backend/sql/schema.sql`: cria o banco de dados e suas tabelas.
2. `backend/sql/seed.sql`: cadastra os três guichês iniciais.

A importação pode ser realizada utilizando o cliente MySQL ou uma ferramenta de administração compatível.

Utilize a codificação UTF-8 durante a importação.

Não execute novamente o arquivo de estrutura sobre um banco de dados em utilização sem realizar um backup e verificar seus comandos.

## Configuração do backend

Copie o arquivo `backend/.env.example` para `backend/.env`.

No PowerShell, a partir da raiz do projeto:

```powershell
Copy-Item backend/.env.example backend/.env
```

Configure as seguintes variáveis:

| Variável | Descrição | Valor de referência |
|---|---|---|
| PORT | Porta da API | 3001 |
| DB_HOST | Endereço do MySQL | localhost |
| DB_PORT | Porta do MySQL | 3307 |
| DB_USER | Usuário exclusivo da aplicação | nassautickets_app |
| DB_PASSWORD | Senha do banco | Configurar localmente |
| DB_NAME | Nome do banco | nassautickets_db |
| HORARIO_ABERTURA | Início do expediente | 07:00 |
| HORARIO_FECHAMENTO | Encerramento do expediente | 17:00 |
| IGNORAR_HORARIO | Opção exclusiva para testes | false |
| JWT_SECRET | Chave secreta de autenticação | Gerar localmente |
| JWT_EXPIRES_IN | Validade do token | 8h |

A porta 3307 corresponde ao ambiente utilizado durante o desenvolvimento. Caso o MySQL utilize a porta padrão 3306, ajuste a variável DB_PORT.


### Criação do usuário exclusivo do MySQL

Após a criação do banco de dados e a execução dos arquivos
schema.sql e seed.sql, acesse o MySQL com uma conta administrativa.

Crie um usuário exclusivo para a aplicação:

```sql
CREATE USER 'nassautickets_app'@'localhost'
IDENTIFIED BY RANDOM PASSWORD;
```

Guarde a senha gerada pelo MySQL em um local seguro.

Conceda somente as permissões necessárias ao funcionamento
da aplicação:

```sql
GRANT SELECT, INSERT, UPDATE
ON `nassautickets_db`.*
TO 'nassautickets_app'@'localhost';
```

Verifique as permissões concedidas:

```sql
SHOW GRANTS FOR 'nassautickets_app'@'localhost';
```

Configure o arquivo backend/.env com as credenciais do
usuário criado:

```env
DB_USER=nassautickets_app
DB_PASSWORD="SENHA_GERADA_PELO_MYSQL"
```

O nassauTickets utiliza o princípio do menor privilégio,
limitando o acesso da aplicação às operações de consulta,
inserção e atualização de registros no banco do projeto.

O usuário root deve ser reservado para tarefas administrativas,
como criação do banco, importação do schema e manutenção.

As variáveis DB_HOST, DB_USER, DB_PASSWORD, DB_NAME e DB_PORT
são obrigatórias. A porta deve ser um número inteiro válido
entre 1 e 65535.

O pool de conexões utiliza as seguintes configurações:

- Limite de 10 conexões simultâneas.
- Limite de 50 solicitações aguardando conexão.
- Tempo limite de estabelecimento da conexão de 10 segundos.
- Codificação de caracteres utf8mb4.

Para verificar a conexão, execute dentro da pasta backend:

```bash
node --input-type=module -e "import db from './src/database.js'; const [rows] = await db.query('SELECT DATABASE() AS banco, CURRENT_USER() AS usuario'); console.table(rows); await db.end();"
```

O resultado esperado deve apresentar o banco nassautickets_db
e o usuário nassautickets_app@localhost.

Nunca inclua senhas reais ou chaves secretas no repositório Git.


Para gerar uma chave secreta de autenticação, execute:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Insira a chave gerada na variável JWT_SECRET do arquivo `.env`.

Para utilização normal, mantenha IGNORAR_HORARIO=false.

O arquivo `.env` contém informações confidenciais e não deve ser publicado no GitHub.

## Criação do gestor inicial

Após inicializar o banco de dados, configurar o ambiente e instalar as dependências do backend, acesse a pasta `backend`.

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

O script cria o gestor inicial com a senha protegida por hash e impede um novo cadastro caso já exista um gestor.

Os demais atendentes podem ser cadastrados pela área administrativa.

Não publique senhas ou credenciais no repositório.

## Como executar

### Backend

A partir da raiz do projeto:

```bash
cd backend
npm run dev
```

A API ficará disponível em:

http://localhost:3001

Para executar sem o modo de monitoramento de alterações:

```bash
npm start
```

### Frontend

Em outro terminal, a partir da raiz do projeto:

```bash
cd frontend
npm run dev
```

O Vite exibirá o endereço local da aplicação.

## Endereços de acesso

Considerando a porta padrão do frontend:

| Interface | Endereço | Autenticação |
|---|---|---|
| Totem | http://localhost:5173/ | Não |
| Atendente | http://localhost:5173/atendente | Sim |
| Painel | http://localhost:5173/painel | Não |
| Gestor | http://localhost:5173/gestor | Sim |

Endpoint de verificação da API:

http://localhost:3001/api/health

O frontend e o backend devem permanecer em execução durante a utilização do sistema.

Caso o Vite utilize outra porta, ajuste os endereços de acesso conforme indicado no terminal.

## Utilização do sistema

1. Acesse a área do gestor e cadastre os atendentes.
2. Utilize o totem para emitir senhas.
3. Acesse o terminal do atendente.
4. Selecione um guichê disponível.
5. Solicite a próxima senha.
6. Acompanhe a chamada pelo painel.
7. Habilite o áudio do painel, quando necessário.
8. Inicie e finalize o atendimento ou registre o não comparecimento.
9. Consulte os relatórios e registros de auditoria pela área do gestor.

## Build do frontend

Na pasta `frontend`, execute:

```bash
npm run build
```

Os arquivos gerados serão disponibilizados no diretório `dist/`.

Para visualizar localmente o resultado do build:

```bash
npm run preview
```

O comando preview destina-se à conferência local do build e não substitui uma configuração de hospedagem em produção.

## Segurança e integridade dos dados

O sistema utiliza:

- Autenticação baseada em JWT.
- Proteção de senhas por hash utilizando bcryptjs.
- Controle de acesso por perfil.
- Verificação de usuários ativos.
- Proteção das rotas administrativas.
- Variáveis de ambiente para configurações confidenciais.
- Consultas SQL parametrizadas.
- Transações para controle de operações concorrentes.
- Registro de operações de atendimento e administrativas.
- Emissão de senhas sem identificação pessoal do cliente.
- Utilização de usuário exclusivo do MySQL com privilégios reduzidos.
- Validação das entradas recebidas pela API.
- Tratamento padronizado de erros HTTP.
- Restrição das origens permitidas pelo CORS.
- Auditoria de vulnerabilidades das dependências.

Esses mecanismos contribuem para a segurança e integridade do sistema, mas não substituem uma avaliação completa de segurança antes de uma implantação real.

## Interfaces

### Totem

![Totem de emissão de senhas](docs/mockups/totem.png)

### Painel de chamadas 

![Painel de chamadas](docs/mockups/painel.png)

### Área do gestor

![Área do gestor](docs/mockups/gestor.png)

As demais interfaces estão disponíveis na documentação dos mockups.

## Documentação

- [Requisitos do sistema](docs/requirements/requisitos-iniciais.md).
- [Casos de uso](docs/requirements/casos-de-uso.md).
- [Identidade visual](docs/branding/identidade-visual.md).
- [Mockups das interfaces](docs/mockups/README.md).
- [Modelo Entidade-Relacionamento](docs/mer/modelo-entidade-relacionamento.md).
- [Diagrama de casos de uso](docs/models/uml/casos-de-uso.md).
- [Diagrama de estados](docs/models/uml/diagrama-de-estados.md).
- [Diagrama de sequência](docs/models/uml/diagrama-de-sequencia.md).
- [Relatório de testes](docs/tests/relatorio-de-testes.md).

## Testes realizados

Durante o desenvolvimento e a validação final, foram realizados testes relacionados a:

- Emissão e numeração das senhas.
- Alternância entre categorias.
- Preferência de retirada de exames.
- Chamadas em múltiplos guichês.
- Limite de duas chamadas.
- Registro de não comparecimento.
- Encerramento do expediente.
- Expiração de senhas pendentes.
- Finalização de atendimentos após o expediente.
- Autenticação e controle de acesso.
- Validação de entradas e tratamento de erros.
- Relatórios e auditoria.
- Responsividade em resolução móvel simulada.
- Auditoria de vulnerabilidades das dependências.
- Desempenho e concorrência em cenários controlados.
- Recuperação após interrupções do backend e do MySQL.
- Acessibilidade básica e privacidade.
- Instalação limpa em ambiente independente.
- Inicialização do banco de dados.
- Geração e execução do build final.
- Validação das quatro interfaces do sistema.

A validação final foi concluída em 30/11/2026.

Os dados utilizados nos testes são simulados e não representam atendimentos reais de um laboratório.

Os resultados detalhados, as evidências e as limitações estão disponíveis no [Relatório de testes](docs/tests/relatorio-de-testes.md).

Os testes realizados não constituem certificação de segurança, acessibilidade ou conformidade para utilização em produção.

## Branches

- `main`: versão estável destinada à entrega.
- `dev`: branch utilizada para o desenvolvimento.

As alterações são realizadas na branch dev e posteriormente integradas à main por meio de merge.

O histórico de commits registra a evolução do projeto.

## Vídeo de apresentação

O vídeo apresenta o funcionamento do nassauTickets, demonstrando:

- Emissão de senhas pelo totem;
- Interface do atendente e controle de atendimento;
- Painel de chamadas com anúncio sonoro;
- Área do gestor, relatórios e auditoria;
- Estrutura do código-fonte e tecnologias utilizadas;
- Organização do repositório e documentação.

**Duração:** 7 minutos e 35 segundos.

[Baixar vídeo de apresentação (MP4)](./apresentacao.mp4)

## Membros

| Nome | Matrícula | Papel |
| João Victor Oliveira de Vasconcelos | 01714549 | Scrum Master, Documentador, Desenvolvedor e Testador |

O projeto foi desenvolvido individualmente, sendo o integrante responsável pelo planejamento, levantamento de requisitos, modelagem, desenvolvimento frontend e backend, banco de dados, documentação, testes e versionamento.

## Status do projeto

Sistema desenvolvido, validado em ambiente local e disponibilizado no GitHub, em fase de preparação para entrega acadêmica.

### Etapas concluídas

- Implementação das interfaces.
- Implementação da API REST.
- Integração com MySQL.
- Implementação das regras de atendimento.
- Autenticação e gerenciamento de funcionários.
- Relatórios e auditoria.
- Scripts de inicialização do banco de dados.
- Modelo Entidade-Relacionamento.
- Diagramas UML.
- Revisão dos requisitos.
- Validação das regras de negócio.
- Documentação técnica.
- Revisão técnica e de segurança.
- Testes de desempenho e disponibilidade.
- Testes básicos de acessibilidade e privacidade.
- Instalação limpa em ambiente independente.
- Validação final do sistema.
- Geração e execução do build final.
- Integração da branch dev à main.
- Envio do repositório ao GitHub.
- Verificação dos arquivos e da documentação no GitHub.

### Etapas pendentes

- Disponibilização pública do repositório.
- Produção do vídeo de apresentação.
- Entrega acadêmica.

### Ressalvas

A interpretação do percentual de 5% de não comparecimento deverá ser confirmada com o responsável pela atividade acadêmica.

O sistema foi desenvolvido para fins acadêmicos. Uma implantação real exige avaliações adicionais de segurança, desempenho, acessibilidade e proteção de dados.

## Licença

Projeto disponibilizado sob a licença MIT.

Consulte o arquivo [LICENSE](LICENSE) para mais informações.
