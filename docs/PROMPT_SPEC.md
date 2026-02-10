# Especificacao de Prompts

Um prompt profissional deve ser explicito sobre persona, contexto, passos e formato de saida.

**Estrutura recomendada**
- Persona
- Contexto e restricoes
- Instrucoes passo a passo
- Formato de saida
- Exemplos de saida (few-shot), quando aplicavel

**Metadados obrigatorios**
Todo `.prompt.md` deve iniciar com YAML.

```yaml
model: gpt-4o
temperature: 0.2
created_at: 2026-02-10
owner: equipe-pdd
purpose: gerar modulo de agenda
```

**Boas praticas**
- Descrever entradas e saidas de forma verificavel.
- Informar versoes de bibliotecas e runtime.
- Proibir hacks e atalhos fora do dominio.
- Solicitar testes junto com o codigo.

**Anti-padroes**
- Pedidos vagos sem requisitos de seguranca.
- Alteracao direta em codigo gerado.
- Prompts sem metadados.
