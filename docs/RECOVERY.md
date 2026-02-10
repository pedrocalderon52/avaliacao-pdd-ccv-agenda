# Recuperacao e Reprodutibilidade

**Meta**
Permitir reconstruir o sistema inteiro a partir de prompts e logs.

**Praticas**
- Manter manifesto de prompts versionado.
- Salvar logs de conversa em repositorio secundario.
- Registrar decisoes arquiteturais em ADRs.
- Automatizar regeneracao com scripts quando definidos.

**Cenarios**
- Perda do codigo: regenerar a partir dos prompts.
- Mudanca de modelo: registrar modelo e temperatura usados.
