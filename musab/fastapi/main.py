from fastapi import FastAPI, HTTPException, status
from pydantic import BaseModel

app = FastAPI(title="Simple FastAPI CRUD", version="1.0.0")


class ItemCreate(BaseModel):
    name: str
    description: str | None = None
    price: float


class Item(ItemCreate):
    id: int


items_db: dict[int, Item] = {
    1: Item(id=1, name="laptop", price=50000, description="High performance laptop")
}
next_id = 2


@app.get("/")
def read_root():
    return {"message": "FastAPI CRUD server is running"}


@app.get("/items", response_model=list[Item])
def get_items():
    return list(items_db.values())


@app.get("/items/{item_id}", response_model=Item)
def get_item(item_id: int):
    if item_id not in items_db:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Item {item_id} not found",
        )
    return items_db[item_id]


@app.post("/items", response_model=Item, status_code=status.HTTP_201_CREATED)
def create_item(item: ItemCreate):
    global next_id
    new_item = Item(id=next_id, **item.model_dump())
    items_db[next_id] = new_item
    next_id += 1
    return new_item


@app.put("/items/{item_id}", response_model=Item)
def update_item(item_id: int, item: ItemCreate):
    if item_id not in items_db:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Item {item_id} not found",
        )
    updated_item = Item(id=item_id, **item.model_dump())
    items_db[item_id] = updated_item
    return updated_item


@app.delete("/items/{item_id}")
def delete_item(item_id: int):
    if item_id not in items_db:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Item {item_id} not found",
        )
    deleted_item = items_db.pop(item_id)
    return {"message": "Item deleted", "item": deleted_item}
