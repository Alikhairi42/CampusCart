from fastapi import FastAPI
from pydantic import BaseModel
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity
from prometheus_fastapi_instrumentator import Instrumentator #metrics for prometheus

app = FastAPI()
Instrumentator().instrument(app).expose(app,endpoint= "/metrics") # auto expose metrics 


class Airequest(BaseModel):
    user_id: str
    user_events: list[dict]
    all_products: list[dict]


@app.post("/recommend")
async def get_recommendation(data: Airequest) -> dict:

    # ── STEP 1: Vocabulary ──
    all_tags: set[str] = set()
    for product in data.all_products:
        tags: list[str] = product.get("tags", [])
        for tag in tags:
            all_tags.add(tag)

    vocabulary: list[str] = sorted(list(all_tags))
    if not vocabulary:
        return {"success": True, "recommended_ids": []}

    # ── STEP 2: Product Vectors ──
    product_vector: dict[str, list[int]] = {}
    for product in data.all_products:
        product_id: str = product.get("id")
        product_tags: list[str] = product.get("tags", [])
        vector: list[int] = []
        for tag in vocabulary:
            if tag in product_tags:
                vector.append(1)
            else:
                vector.append(0)
        product_vector[product_id] = vector

    # ── STEP 3: User Profile Vector ──
    user_profile_vector: list[float] = [0.0] * len(vocabulary)
    for event in data.user_events:
        prod_id: str = event.get("productId")
        weight: float = event.get("weight", 1.0)

        if prod_id in product_vector:
            prod_vec: list[int] = product_vector[prod_id]
            for i in range(len(vocabulary)):
                user_profile_vector[i] += prod_vec[i] * weight
                # print(f"{weight} * {prod_vec[i]}")
                # print(user_profile_vector)

    # ── STEP 4: Cosine Similarity w Top Products ──
    produc_ids: list[str] = list(product_vector.keys())

    # convert 2d (raw, clomus(np)) cosine simalrty
    user_vec: np.ndarray = np.array(user_profile_vector).reshape(1, -1)

    scored_products: list[dict[str, float]] = []

    for prod_id, prod_vec in product_vector.items():
        p_vec: np.ndarray = np.array(prod_vec).reshape(1, -1)
        score: float = cosine_similarity(user_vec, p_vec)[0][0]  # 2d
        scored_products.append({
            "id": prod_id,
            "score": float(score)
        })

    def get_score(x):
        return x["score"]
    scored_products.sort(key=get_score, reverse=True) # "desc"
    recommended_ids = []

    for item in scored_products[:3]:
        recommended_ids.append(item["id"])
    return {
            "success": True,
            "recommended_ids": recommended_ids,
            # "debug_scores": scored_products
        }

@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}