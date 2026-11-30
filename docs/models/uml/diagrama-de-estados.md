# Diagrama de Estados – nassauTickets

O diagrama apresenta o ciclo de vida de uma senha,
desde sua emissão até o encerramento.

```mermaid
stateDiagram-v2
    [*] --> EMITIDA
    EMITIDA --> AGUARDANDO: Registrar na fila

    AGUARDANDO --> CHAMADA: Primeira chamada

    CHAMADA --> CHAMADA_NOVAMENTE: Segunda chamada
    CHAMADA --> EM_ATENDIMENTO: Cliente compareceu

    CHAMADA_NOVAMENTE --> EM_ATENDIMENTO: Cliente compareceu
    CHAMADA_NOVAMENTE --> NAO_COMPARECEU: Cliente ausente

    EM_ATENDIMENTO --> ATENDIDA: Finalizar atendimento

    AGUARDANDO --> EXPIRADA: Encerrar expediente
    CHAMADA --> EXPIRADA: Encerrar expediente
    CHAMADA_NOVAMENTE --> EXPIRADA: Encerrar expediente

    state "NÃO_COMPARECEU" as NAO_COMPARECEU

    ATENDIDA --> [*]
    NAO_COMPARECEU --> [*]
    EXPIRADA --> [*]
```

## Regras de transição

- A senha entra na fila após sua emissão.
- O atendente pode realizar até duas chamadas.
- O atendimento pode ser iniciado após a primeira
  ou a segunda chamada.
- O não comparecimento é registrado após duas chamadas.
- A finalização do atendimento, o não comparecimento
  e a expiração da senha liberam o guichê, quando
  houver um guichê vinculado.
- Senhas pendentes expiram ao final do expediente.
- Atendimentos iniciados podem ser concluídos após as 17h.

## Observações

O estado EXPIRADA foi acrescentado para representar
o descarte das senhas ao final do expediente.

O estado EMITIDA representa a etapa lógica de emissão,
anterior ao registro da senha como AGUARDANDO.

## Referência

Sistema para Controle de Atendimento – UNINASSAU.
Versão 06 – 18/08/2026.