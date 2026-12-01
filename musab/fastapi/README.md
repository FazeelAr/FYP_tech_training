# Simple FastAPI App

A minimal FastAPI application implementing `GET`, `POST`, `PUT`, and `DELETE` endpoints with an in-memory store.

## Setup

```bash
pip install -r requirements.txt
```

## Run

```bash
uvicorn main:app --reload
```

Interactive API docs will be available at `http://127.0.0.1:8000/docs`.

## Endpoints

- `GET /` - Health check
- `GET /items` - List all items
- `GET /items/{item_id}` - Get a single item by ID
- `POST /items` - Create a new item
- `PUT /items/{item_id}` - Update an existing item by ID
- `DELETE /items/{item_id}` - Delete an item by ID
