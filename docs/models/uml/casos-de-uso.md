# Diagrama de Casos de Uso – nassauTickets

O diagrama representa as interações entre os agentes
e as funcionalidades do sistema.

```mermaid
flowchart LR
    AC["AC - Cliente"]
    AA["AA - Atendente"]
    G["Gestor"]
    AS["AS - Sistema"]

    subgraph Sistema["nassauTickets"]
        UC01([Emitir senha])
        UC02([Realizar login])
        UC03([Chamar próxima senha])
        UC04([Chamar novamente])
        UC05([Iniciar atendimento])
        UC06([Finalizar atendimento])
        UC07([Registrar não comparecimento])
        UC08([Consultar painel])
        UC09([Gerenciar atendentes])
                UC10([Consultar relatório diário])
        UC13([Consultar relatório mensal])
        UC11([Consultar auditoria])
        UC12([Encerrar expediente])
                UC14([Selecionar guichê])
                        UC15([Organizar fila por prioridade])
        UC16([Atualizar painel de chamadas])
        UC17([Reproduzir áudio das chamadas])
    end

    AC --- UC01
    AC --- UC08

    AA --- UC02
    AA --- UC03
    AA --- UC04
    AA --- UC05
    AA --- UC06
    AA --- UC07
        AA --- UC14

    G -->|Herda permissões| AA
    G --- UC09
        G --- UC10
    G --- UC13
    G --- UC11

        AS --- UC12
    AS --- UC15
    AS --- UC16
    AS --- UC17
```

O gestor também possui as permissões de atendente.

O encerramento do expediente é uma operação
automática executada pelo sistema.

## Referência

- Documento de requisitos do nassauTickets.
- Documento de casos de uso do nassauTickets.