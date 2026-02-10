# Seguranca

**Objetivo**
Garantir que o sistema gerado por IA atenda requisitos de seguranca e conformidade.

**Regras**
- Validar entradas com Pydantic e modelos de dominio.
- Proteger senhas com bcrypt.
- Usar JWT com expiracao curta e refresh seguro.
- Configurar CORS de forma restritiva.
- Evitar logs com PII.

**Auditoria**
- Revisao de vulnerabilidades OWASP em cada modulo.
- Analise estatica obrigatoria antes de publicar.
