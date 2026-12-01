# Modelo Entidade-Relacionamento – nassauTickets

## 1. Objetivo

Representar a estrutura do banco de dados do sistema
nassauTickets, incluindo entidades, atributos, chaves
primárias, chaves estrangeiras e relacionamentos.

## 2. Banco de dados

- SGBD: MySQL 8.0.
- Banco: nassautickets_db.
- Engine: InnoDB.
- Codificação: utf8mb4.
- Collation: utf8mb4_unicode_ci.

## 3. Diagrama Entidade-Relacionamento

```mermaid
erDiagram
    usuarios ||--o{ auditoria : registra
    tickets o|--o{ auditoria : possui
    guiches o|--o{ auditoria : referencia
    tickets ||--o{ chamadas : recebe
    guiches ||--o{ chamadas : realiza
    tickets o|--o| guiches : ocupa

    usuarios {
        int id PK
        varchar(100) nome
            varchar(50) usuario UK
        varchar(255) senha_hash
        enum perfil
        tinyint ativo
        datetime created_at
    }

    tickets {
        int id PK
            varchar(30) code UK
        enum type
        int sequence
        enum status
        date ticket_date
        datetime(3) created_at
        datetime(3) called_at
        datetime(3) finished_at
        int guiche_id
        datetime(3) started_at
    }

    guiches {
        int id PK
            varchar(50) nome
        tinyint ativo
        int ticket_atual_id FK,UK
    }

    chamadas {
        int id PK
        int ticket_id FK
        int guiche_id FK
        tinyint numero_chamada
        datetime(3) called_at
    }

    auditoria {
        int id PK
        int usuario_id FK
        int ticket_id FK
        int guiche_id FK
        varchar(50) acao
        text detalhes
        datetime(3) created_at
    }
    ticket_counters {
        date ticket_date PK
        enum type PK
        int last_sequence
    }

    queue_control {
        date ticket_date PK
        enum last_type
    }
```

## 4. Descrição das entidades

### usuarios

Armazena os usuários autorizados a utilizar o sistema,
incluindo atendentes e gestor.

As senhas de autenticação são armazenadas como hash.

### tickets

Armazena as senhas emitidas, seus tipos, estados,
sequências e horários relacionados ao atendimento.

### guiches

Armazena os guichês, sua disponibilidade operacional
e a senha atualmente vinculada a cada guichê.

### chamadas

Registra a primeira e a segunda chamada das senhas,
incluindo o horário e o guichê responsável.

### auditoria

Registra as operações realizadas pelos usuários,
permitindo rastrear as ações executadas no sistema.

### ticket_counters

Controla a sequência diária das senhas por tipo.

Possui chave primária composta pela data e pelo tipo.

### queue_control

Armazena o último tipo de senha chamado em cada dia,
auxiliando no controle da alternância de prioridades.

## 5. Relacionamentos

- Um usuário pode possuir vários registros de auditoria.
- Uma senha pode possuir vários registros de auditoria.
- Um guichê pode possuir vários registros de auditoria.
- Uma senha pode possuir até duas chamadas.
- Um guichê pode realizar várias chamadas.
- Um guichê pode possuir apenas uma senha atual.
- Uma senha pode ocupar apenas um guichê por vez.

## 6. Restrições de integridade

- O código de cada senha deve ser único.
- A combinação de data, tipo e sequência deve ser única.
- O nome de usuário deve ser único.
- O número da chamada deve ser 1 ou 2.
- A combinação de senha e número da chamada deve ser única.
- A senha atual vinculada a um guichê deve ser única.
- Os registros de auditoria devem possuir um usuário válido.
- As chamadas devem possuir uma senha e um guichê válidos.

## 7. Observações técnicas

As tabelas ticket_counters e queue_control são tabelas
auxiliares utilizadas pelo backend para controlar a
numeração e a priorização das senhas.

Essas tabelas não possuem chaves estrangeiras declaradas.

O atributo guiche_id da tabela tickets representa uma
referência lógica ao guichê responsável pelo atendimento,
mas não possui uma restrição de chave estrangeira no
schema atual.

Os atributos opcionais ticket_id e guiche_id da tabela
auditoria permitem registrar operações administrativas
que não estejam vinculadas a um atendimento.

## 8. Legenda

- PK: Primary Key (chave primária).
- FK: Foreign Key (chave estrangeira).
- UK: Unique Key (chave única).

## 9. Referência

backend/sql/schema.sql