# Prompts

Esta pasta armazena todos os prompts `.prompt.md` do projeto.

**Convencoes**
- Um arquivo por modulo ou funcionalidade.
- Nome claro e orientado a dominio.
- YAML de metadados no inicio.

**Exemplo de arquivo**
```markdown
---
model: gpt-4o
temperature: 0.2
created_at: 2026-02-10
owner: equipe-pdd
purpose: gerar endpoint de eventos
---

# Persona
Aja como engenheiro Python sênior com foco em FastAPI.

# Contexto
API de agenda com eventos, autenticação JWT e banco MySQL.

# Instruções
1. Gerar modelos SQLModel.
2. Gerar rotas CRUD.
3. Incluir testes pytest.

# Saída
Forneça arquivos completos.
```
