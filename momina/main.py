
from fastapi import FastAPI
from pydantic import BaseModel

# Create FastAPI application
app = FastAPI(
    title="Tender Management API",
    description="A beginner API for managing government tender opportunities.",
    version="1.0.0"
)

# Temporary in-memory tender storage
tenders = [
    {
        "id": 1,
        "title": "IT Infrastructure Development",
        "organization": "Government Department",
        "status": "Open"
    }
]


# Define the structure of incoming tender data
class Tender(BaseModel):
    title: str
    organization: str
    status: str = "Open"


# Welcome endpoint
@app.get("/")
def home():
    return {"message": "Welcome to the Tender Management API!"}


# Retrieve all tenders
@app.get("/tenders")
def get_tenders():
    return {"tenders": tenders}


# Add a new tender
@app.post("/tenders")
def create_tender(tender: Tender):
    new_tender = tender.model_dump()
    new_tender["id"] = len(tenders) + 1

    tenders.append(new_tender)

    return {
        "message": "Tender created successfully",
        "tender": new_tender
    }
