# Testes

**Principios**
- Testes sao obrigatorios para toda funcionalidade nova.
- O prompt deve solicitar testes junto com o codigo.

**Tipos**
- Unitarios: pytest
- Integracao: endpoints FastAPI
- End-to-end: Playwright no frontend

**Gate de qualidade**
- Linters e testes devem passar antes de aceitar um prompt.
- Em caso de falha, corrigir o prompt e regenerar.
