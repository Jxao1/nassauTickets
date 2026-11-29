# Requisitos iniciais — nassauTickets

## Requisitos funcionais

- RF01: permitir emissão de senhas SP, SE e SG pelo totem.
- RF02: gerar numeração no padrão `YYMMDD-PPSQ`, com sequência diária por tipo.
- RF03: organizar a fila conforme as regras de prioridade e alternância da atividade.
- RF04: permitir ao atendente chamar e chamar novamente uma senha.
- RF05: permitir iniciar e finalizar um atendimento.
- RF06: exibir as cinco últimas senhas chamadas no painel.
- RF07: permitir login do atendente e acesso gestor adicional.
- RF08: gerar relatórios diários e mensais, incluindo auditoria.

## Requisitos não funcionais e cuidados

- RNF01: utilizar React no frontend.
- RNF02: disponibilizar API para comunicação entre frontend e backend.
- RNF03: persistir os dados em MySQL 8.0.
- RNF04: considerar concorrência na retirada da próxima senha.
- RNF05: considerar segurança, LGPD e acessibilidade.
- RNF06: tratar indisponibilidade do backend e do banco.

## Regras de negócio extraídas da atividade

- Expediente das 07h às 17h.
- Prioridade de atendimento: SP; depois SE; depois SG, respeitando a alternância definida na especificação.
- Após duas chamadas sem comparecimento, a senha fica como `NAO_COMPARECEU`.
- Aproximadamente 5% das senhas emitidas deverão ser consideradas não atendidas, conforme a especificação.
- Senhas ainda na fila ao fim do expediente serão descartadas.
