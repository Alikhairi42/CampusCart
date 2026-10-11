from fastapi import FastAPI
from pydantic import BaseModel
import numpy as np 
from sklearn.metrics.pairwise import cosine_similarity

app = FastAPI()

class Airequest(BaseModel):
    user_id: str
    user_events: list
    all_products: list

@app.post("/recommend")
async def get_recommendation(data: Airequest):
    # Gadina l'indentation hna bach tkon m9adda m3a 'return'
    recommended_ids = ["prod_1", "prod_5", "prod_9"] 
    return {"success": True, "recommendedIds": recommended_ids}

@app.get("/health")
def health():
    return {"status": "ok"}
