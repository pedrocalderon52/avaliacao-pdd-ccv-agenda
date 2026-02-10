# ADR 0001: Prompt como Fonte de Verdade

**Status**
- Aceito

**Contexto**
O projeto usa PDD, onde o prompt é o artefato principal e o código é derivado.

**Decisao**
Adotar prompts versionados como fonte primária de verdade. Mudanças de comportamento devem ocorrer via prompt e regeneração.

**Consequências**
- Evita patches manuais e reduz dívida técnica.
- Exige disciplina de versionamento e metadados.
- Requer testes automatizados para validar regenerações.
