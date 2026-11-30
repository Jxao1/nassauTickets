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
    participant P as Painel

    C->>T: Selecionar tipo de senha
    T->>API: POST /api/tickets
    API->>DB: Gerar sequência e registrar senha
    DB-->>API: Confirmar registro
    API-->>T: Retornar senha emitida
    T-->>C: Exibir senha

    A->>API: POST /api/tickets/next
    API->>DB: Verificar guichê e prioridades
    API->>DB: Vincular senha ao guichê
    DB-->>API: Confirmar chamada
    API-->>A: Retornar senha chamada

    P->>API: GET /api/painel
    API->>DB: Consultar últimas chamadas
    DB-->>API: Retornar registros
    API-->>P: Atualizar painel
    P-->>C: Exibir senha e reproduzir áudio

    opt Cliente não compareceu na primeira chamada
        A->>API: Solicitar segunda chamada
        API->>DB: Registrar segunda chamada
        P->>API: Consultar chamadas
        API-->>P: Retornar segunda chamada
        P-->>C: Reproduzir última chamada
    end

    alt Cliente compareceu
        A->>API: Iniciar atendimento
        API->>DB: Registrar início
        API-->>A: Confirmar início

        A->>API: Finalizar atendimento
        API->>DB: Registrar término e liberar guichê
        API-->>A: Confirmar finalização
    else Cliente ausente após duas chamadas
        A->>API: Registrar não comparecimento
        API->>DB: Atualizar senha e liberar guichê
        API-->>A: Confirmar operação
    end
```

## Componentes envolvidos

- Cliente: solicita uma senha pelo totem.
- Totem: interface de emissão de senhas.
- Backend: processa as operações e regras de negócio.
- MySQL: armazena os registros do sistema.
- Atendente: controla as chamadas e os atendimentos.
- Painel: consulta e apresenta as últimas chamadas.

## Observações

As operações do atendente exigem autenticação.

O painel consulta periodicamente a API para atualizar
as informações apresentadas aos clientes.

As operações de seleção e vinculação de senhas
utilizam transações para controlar a concorrência.

## Referência

Documento de requisitos e casos de uso do nassauTickets.