# PDD - Prompt-Driven Development

PDD trata o prompt como fonte primaria de verdade. O codigo e gerado a partir de prompts versionados.

**Por que PDD**
- Reduz divida tecnica causada por patches manuais.
- Aumenta reprodutibilidade e rastreabilidade.
- Facilita colaboracao entre especialistas de dominio e engenharia.

**Regras do projeto**
- Nao editar manualmente codigo gerado. Atualize o prompt e regenere.
- Todo prompt relevante deve viver em `prompts/`.
- Todo prompt deve ter metadados YAML.
- Mudancas de comportamento exigem atualizacao de prompt e registro em ADR.

**Fluxo recomendado**
1. Definir requisitos e restricoes no prompt.
2. Gerar codigo com o LLM.
3. Validar com testes e linters.
4. Se falhar, corrigir o prompt e regenerar.
5. Registrar decisoes arquiteturais.

**Artefatos principais**
- Prompts `.prompt.md`
- Manifesto de prompts
- ADRs
- Logs de conversa (backup)
