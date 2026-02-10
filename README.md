# Avaliacao PDD - Agenda (Corcovado)

Este projeto demonstra o desenvolvimento de uma agenda utilizando Prompt-Driven Development (PDD).
O prompt e a documentacao sao a fonte primaria de verdade; o codigo e um artefato gerado.

**Objetivo**
- Construir um sistema de agenda full-stack (FastAPI, React, MySQL) guiado por prompts.

**Principios**
- Prompt como codigo-fonte: toda mudanca de comportamento deve partir do prompt.
- Regeneracao segura: evite patches manuais no codigo gerado.
- Rastreabilidade: prompts versionados e com metadados.

**Documentacao**
- `docs/README.md`
- `docs/PDD.md`
- `docs/PROMPT_SPEC.md`
- `docs/STACK.md`
- `docs/SECURITY.md`
- `docs/TESTING.md`
- `docs/RECOVERY.md`
- `docs/adr/0001-pdd-as-source-of-truth.md`

**Pastas**
- `prompts/` arquivos `.prompt.md` e manifesto de prompts
- `docs/` guias e decisoes arquiteturais

**Status**
- Documentacao base criada. Implementacao do sistema a definir.
