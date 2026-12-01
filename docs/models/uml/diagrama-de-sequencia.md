# Diagrama de Sequência – nassauTickets

## Objetivo

Representar a comunicação entre os agentes e os
componentes do sistema durante um atendimento.

```mermaid
sequenceDiagram
    actor C as Cliente
    participant T as Totem
    participant API as Backend
    participant DB as MySQL
        actor A as Atendente
    participant F as Interface do Atendente
    participant P as Painel

    C->>T: Selecionar tipo de senha
    T->>API: POST /api/tickets
    API->>DB: Gerar sequência e registrar senha
    DB-->>API: Confirmar registro
    API-->>T: Retornar senha emitida
    T-->>C: Exibir senha

        A->>F: Informar usuário e senha
    F->>API: POST /api/login
    API->>DB: Consultar usuário
    DB-->>API: Retornar dados do usuário
    API->>API: Validar credenciais e gerar token JWT
    API-->>F: Retornar token e dados do usuário
    F-->>A: Exibir interface de atendimento

    A->>F: Selecionar guichê
    A->>F: Chamar próxima senha
    F->>API: POST /api/tickets/next (token e guicheId)
        API->>DB: Verificar guichê e prioridades
    API->>DB: Registrar CHAMADA e horário
    API->>DB: Vincular senha ao guichê
    API->>DB: Registrar primeira chamada e auditoria
    DB-->>API: Confirmar chamada
        API-->>F: Retornar senha chamada
    F-->>A: Exibir senha chamada

    P->>API: GET /api/painel
    API->>DB: Consultar últimas chamadas
    DB-->>API: Retornar registros
    API-->>P: Atualizar painel
    P-->>C: Exibir senha e reproduzir áudio

        opt Cliente não compareceu na primeira chamada
        A->>F: Solicitar segunda chamada
        F->>API: PATCH /api/tickets/:id/status
        API->>DB: Validar guichê e transição de estado
        API->>DB: Registrar CHAMADA_NOVAMENTE e auditoria
        DB-->>API: Confirmar atualização
        API-->>F: Confirmar segunda chamada
        F-->>A: Exibir status atualizado

        P->>API: GET /api/painel
        API->>DB: Consultar últimas chamadas
        DB-->>API: Retornar registros
        API-->>P: Retornar chamadas
        P-->>C: Exibir senha e anunciar última chamada
    end

        alt Cliente compareceu
        A->>F: Iniciar atendimento
        F->>API: PATCH /api/tickets/:id/status
        API->>DB: Validar guichê e transição de estado
        API->>DB: Registrar EM_ATENDIMENTO, início e auditoria
        DB-->>API: Confirmar atualização
        API-->>F: Confirmar início
        F-->>A: Exibir atendimento iniciado

        A->>F: Finalizar atendimento
        F->>API: PATCH /api/tickets/:id/status
        API->>DB: Validar transição de estado
        API->>DB: Registrar ATENDIDA, término e auditoria
        API->>DB: Liberar guichê
        DB-->>API: Confirmar atualização
        API-->>F: Confirmar finalização
        F-->>A: Exibir atendimento finalizado
        else Cliente ausente após duas chamadas
        A->>F: Registrar não comparecimento
        F->>API: PATCH /api/tickets/:id/status
        API->>DB: Validar guichê e transição de estado
        API->>DB: Registrar NÃO_COMPARECEU e auditoria
        API->>DB: Liberar guichê
        DB-->>API: Confirmar atualização
        API-->>F: Confirmar operação
        F-->>A: Exibir não comparecimento
    end
```

## Componentes envolvidos

- Cliente: solicita uma senha pelo totem.
- Totem: interface de emissão de senhas.
- Backend: processa as operações e regras de negócio.
- MySQL: armazena os registros do sistema.
- Atendente: controla as chamadas e os atendimentos.
- Interface do Atendente: interface React responsável
  pela comunicação entre o atendente e a API.
- Painel: consulta e apresenta as últimas chamadas.

## Observações

As operações do atendente exigem autenticação
por meio de token JWT.

O painel consulta a API a cada 2 segundos para
atualizar as últimas cinco senhas chamadas.

A reprodução dos anúncios sonoros depende da
ativação do áudio no painel.

As operações de emissão, seleção, vinculação e
atualização de senhas utilizam transações para
garantir a integridade dos dados e controlar
a concorrência.

As chamadas e as operações de atendimento
são registradas para fins de auditoria.

O diagrama representa o fluxo principal de
atendimento, sem detalhar os cenários de erro
e o encerramento automático do expediente.

## Referência

Documento de requisitos e casos de uso do nassauTickets.