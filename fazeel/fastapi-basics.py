from enum import Enum

from fastapi import FastAPI
from pydantic import BaseModel
import uvicorn


# ---------------------------------------------------------------------------
# 1. First Steps
# ---------------------------------------------------------------------------
app = FastAPI()


@app.get("/")
async def root():
    return {"message": "Hello World"}


# ---------------------------------------------------------------------------
# 2. Path Parameters
# ---------------------------------------------------------------------------
# Order matters: declare fixed paths before dynamic path parameters.
@app.get("/users/me")
async def read_user_me():
    return {"user_id": "the current user"}


@app.get("/users/{user_id}")
async def read_user(user_id: str):
    return {"user_id": user_id}


# Predefined values using Enum
class ModelName(str, Enum):
    alexnet = "alexnet"
    resnet = "resnet"
    lenet = "lenet"


@app.get("/models/{model_name}")
async def get_model(model_name: ModelName):
    if model_name is ModelName.alexnet:
        return {"model_name": model_name, "message": "Deep Learning FTW!"}

    if model_name.value == "lenet":
        return {"model_name": model_name, "message": "LeCNN all the images"}

    return {"model_name": model_name, "message": "Have some residuals"}


# Path convertor: accepts a parameter that itself contains slashes (e.g. a file path)
@app.get("/files/{file_path:path}")
async def read_file(file_path: str):
    return {"file_path": file_path}


# ---------------------------------------------------------------------------
# 3. Query Parameters
# ---------------------------------------------------------------------------
fake_items_db = [
    {"item_name": "Foo"},
    {"item_name": "Bar"},
    {"item_name": "Baz"},
]


# Default query parameters: GET /items/?skip=0&limit=10
@app.get("/items/")
async def read_items(skip: int = 0, limit: int = 10):
    return fake_items_db[skip : skip + limit]


# Path parameter + optional query parameter + boolean query conversion
@app.get("/items/{item_id}")
async def read_item(item_id: int, q: str | None = None, short: bool = False):
    item: dict[str, object] = {"item_id": item_id}
    if q:
        item.update({"q": q})
    if not short:
        item.update(
            {"description": "This is an amazing item that has a long description"}
        )
    return item


# Multiple path and query parameters
@app.get("/users/{user_id}/items/{item_id}")
async def read_user_item(
    user_id: int, item_id: str, q: str | None = None, short: bool = False
):
    item: dict[str, object] = {"item_id": item_id, "owner_id": user_id}
    if q:
        item.update({"q": q})
    if not short:
        item.update(
            {"description": "This is an amazing item that has a long description"}
        )
    return item


# Required query parameter (`needy` has no default value)
@app.get("/items/{item_id}/required")
async def read_item_required_query(
    item_id: str, needy: str, skip: int = 0, limit: int | None = None
):
    return {"item_id": item_id, "needy": needy, "skip": skip, "limit": limit}


# ---------------------------------------------------------------------------
# 4. Request Bodies
# ---------------------------------------------------------------------------
class Item(BaseModel):
    name: str
    description: str | None = None
    price: float
    tax: float | None = None


# Using the Pydantic model in a POST request body
@app.post("/items/")
async def create_item(item: Item):
    item_dict = item.model_dump()
    if item.tax is not None:
        price_with_tax = item.price + item.tax
        item_dict.update({"price_with_tax": price_with_tax})
    return item_dict


# Combining request body + path parameter + optional query parameter
@app.put("/items/{item_id}")
async def update_item(item_id: int, item: Item, q: str | None = None):
    result: dict[str, object] = {"item_id": item_id, **item.model_dump()}
    if q:
        result.update({"q": q})
    return result


if __name__ == "__main__":
    uvicorn.run(app, host="localhost", port=8000)