
## GET /recommendations

Feed personnalisé dyal l-user. Khass user ykon m-connecti (cookie).

Ila l-user jdid (ma 3ndou ta event), kayrj3 trending w kayzid `new_trend: true`.

**Request**
Walo (ma fih la body la params).

**Response 200 (user 3ndo history)**
```json
{
  "success": true,
  "data": [
    {
      "id": "b3f1c2a4-8d5e-4f6a-9c1b-2e7d8a9f0b11",
      "sellerId": "a1d2e3f4-5b6c-7d8e-9f01-23456789abcd",
      "categoryId": 3,
      "type": "TODO",
      "title": "Laptop HP 15",
      "description": "Laptop f 7ala mzyana, 8GB RAM",
      "price": "5000.00",
      "condition": "good",
      "status": "ACTIVE",
      "location": "Casablanca",
      "viewsCount": 120,
      "tags": ["laptop", "hp"],
      "createdAt": "2025-01-10T14:30:00Z",
      "updatedAt": "2025-01-12T09:00:00Z"
    }
  ]
}
```

**Response 200 (user jdid / cold start)**
Nafs l-format dyal products, m3a `new_trend`:
```json
{
  "success": true,
  "data": [ { "...": "nafs fields dyal lfoq" } ],
  "new_trend": true
}
```
`new_trend` kayban **ghir** mlli ykon `true`.

**Errors**

| Status | code | message | Imta |
|--------|------|---------|------|
| 401 | UNAUTHORIZED | INVALID_TOKEN | Ma kaynch cookie wla token expired
| 500 | SERVER_ERROR | Something went wrong | Mochkil f server wla f AI service |

**Example (401)**
```json
{
  "success": false,
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Unauthorized"
  }
}
```

---

## GET /recommendations/similar/:productId

Products chbah product mou3ayan ("You may also like"). Kayrj3 **6 products** maximum, mrttbin mn lahsan l la9al chbah. Ma khasch login.

**Request**
Param f URL: `productId` (UUID)

Mital: `GET /recommendations/similar/b3f1c2a4-8d5e-4f6a-9c1b-2e7d8a9f0b11`

**Response 200**
```json
{
  "success": true,
  "data": [
    {
      "id": "c4a2d3b5-9e6f-4a7b-8d2c-3f8e9a0b1c22",
      "sellerId": "a1d2e3f4-5b6c-7d8e-9f01-23456789abcd",
      "categoryId": 3,
      "type": "TODO",
      "title": "Laptop Dell Inspiron",
      "description": "Laptop Dell, jdid",
      "price": "4500.00",
      "condition": "new",
      "status": "ACTIVE",
      "location": "Rabat",
      "viewsCount": 80,
      "tags": ["laptop", "dell"],
      "createdAt": "2025-01-08T10:00:00Z",
      "updatedAt": "2025-01-08T10:00:00Z",
      "similarityScore": 0.5
    }
  ]
}
```
`similarityScore` raqm mn `0` l `1` (kol ma kan kbir, kol ma kan chbah). Kayt7sb mn `tags`.

**Errors**

| Status | code | message | Imta |
|--------|------|---------|------|
| 404 | PRODUCT_NOT_FOUND | Product not found | L-`productId` ma kayn 3and ta product |
| 500 | SERVER_ERROR | Something went wrong | Mochkil f server |

**Example (404)**
```json
{
  "success": false,
  "error": {
    "code": "PRODUCT_NOT_FOUND",
    "message": "Product not found"
  }
}
```

---

## GET /trending

Products li kaytshawfo/kaytbi3o bzzaf. Ma khasch login (kaystkhdmoh l-users li ma m-connectinch).

**Request**
Query param (optional): `limit` (default `10`)

Mital: `GET /trending?limit=12`

**Response 200**
```json
{
  "success": true,
  "data": [
    {
      "id": "d5b3e4c6-0f7a-4b8c-9e3d-4a9f0b1c2d33",
      "sellerId": "a1d2e3f4-5b6c-7d8e-9f01-23456789abcd",
      "categoryId": 1,
      "type": "TODO",
      "title": "iPhone 13",
      "description": "iPhone 13, 128GB",
      "price": "7000.00",
      "condition": "good",
      "status": "ACTIVE",
      "location": "Casablanca",
      "viewsCount": 540,
      "tags": ["phone", "apple"],
      "createdAt": "2025-01-05T08:00:00Z",
      "updatedAt": "2025-01-11T16:00:00Z"
    }
  ]
}
```

**Errors**

| Status | code | message | Imta |
|--------|------|---------|------|
| 500 | SERVER_ERROR | Something went wrong | Mochkil f server |