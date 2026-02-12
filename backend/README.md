# Backend - Agenda API

API REST para eventos da agenda usando FastAPI + SQLModel.

## Requisitos

- Python 3.12+
- Defina `JWT_SECRET` em producao

## Executar

```bash
cd backend
python -m pip install -r requirements.txt
uvicorn app.main:app --reload --port 8001
```

## Banco de dados

- Variavel opcional: `DATABASE_URL`
- Default local: `sqlite:///./agenda.db`
- Exemplo MySQL:

```bash
set DATABASE_URL=mysql+pymysql://usuario:senha@localhost:3306/agenda
```

## Rotas CRUD

- `POST /auth/register` cria usuario
- `POST /auth/login` autentica e retorna token JWT
- `GET /auth/me` dados do usuario autenticado
- `POST /events` cria evento
- `GET /events` lista eventos (filtro opcional: `?priority=low|normal|high|critical`)
- `GET /events/{event_id}` busca evento por id
- `PUT /events/{event_id}` atualiza evento
- `DELETE /events/{event_id}` remove evento

Observacao: todas as rotas de `events` exigem header `Authorization: Bearer <token>`.

## Utilitarios

- `GET /health` health check
- Swagger UI: `http://localhost:8001/docs`
