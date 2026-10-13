from fastapi import FastAPI
from pydantic import BaseModel
# import numpy as np 
# from sklearn.metrics.pairwise import cosine_similarity

app = FastAPI()

class Airequest(BaseModel):
    user_id: str
    user_events: list
    all_products: list

@app.post("/recommend")
async def get_recommendation(data: Airequest):

    all_tags = set()
    for product in data.all_products:
        tags = product.get("tags",[])
        for tag in tags:
            all_tags.add(tag)
    
    vocabulary = sorted(list(all_tags))
    return {
        "success": True,
        "vocabulary": vocabulary,
        "total_tags_found": len(vocabulary)
    }


@app.get("/health")
def health():
    return {"status": "ok"}
