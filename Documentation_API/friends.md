# Friends API


Front khasso yzid `withCredentials: true` (Axios) wla `credentials: "include"` (Fetch).

---

### 1. GET /friends
Jib lista dyal s7ab kamlin (status dyalhom `ACCEPTED`) m3a ma3loumat dyalhom w wach online wla offline.

**Request**
*Walo (Empty)*

**Response 200 OK**
```json
{
  "success": true,
  "data": [
    {
      "id": "ed796d08-1a8a-47d4-bf74-f5010e4dd6a1",
      "firstName": "Yassine",
      "lastName": "Bennani",
      "avatarUrl": "https://i.pravatar.cc/150?img=5",
      "isOnline": true
    }
  ]
}
```

**Errors**

| Status | Code | Message | Imta |
|---|---|---|---|
| 401 | UNAUTHORIZED | Unauthorized | Ma m-connectich wla token expired |

---

### 2. POST /friends/requests
Kaysift demande dyal sdaqa l chi user akhor.

**Request Body**
```json
{
  "userId": "ed796d08-1a8a-47d4-bf74-f5010e4dd6a1"
}
```

**Response 201 Created**
```json
{
  "success": true,
  "data": {
    "id": "8176cf51-be73-4f72-a49c-78fa785cc691",
    "requesterId": "a214e3d1-5fc1-40e7-92e8-7f3dd3c1b7b0",
    "addresseeId": "ed796d08-1a8a-47d4-bf74-f5010e4dd6a1",
    "status": "PENDING",
    "createdAt": "2026-11-17T23:45:59.893Z",
    "updatedAt": "2026-11-17T23:45:59.893Z"
  }
}
```

**Errors**

| Status | Code | Message | Imta |
|---|---|---|---|
| 400 | CANNOT_FRIEND_SELF | You cannot send a friend request to yourself | Baghi ysift demande l rassou |
| 401 | UNAUTHORIZED | Unauthorized | Ma m-connectich |
| 404 | USER_NOT_FOUND | User not found | L-user target ma kaynch f DB |
| 409 | ALREADY_FRIENDS | You are already friends | Rakom deja s7ab (ACCEPTED) |
| 409 | REQUEST_ALREADY_PENDING | A friend request is already pending | Kayna deja demande m3elqa binatkom |

---

### 3. PUT /friends/requests/:id
Accepter wla Refuser demande dyal sdaqa.

- `:id` = id dyal l-friendship (request).
- Ghir **addressee (receiver)** howa li 3ndo l-haq y-respondi.

**Request Body**
```json
{
  "action": "accept"
}
```
*(L-action fiha ghir ya `"accept"` ya `"decline"`)*

**Response 200 OK (Ila action = "accept")**
```json
{
  "success": true,
  "data": {
    "id": "8176cf51-be73-4f72-a49c-78fa785cc691",
    "requesterId": "a214e3d1-5fc1-40e7-92e8-7f3dd3c1b7b0",
    "addresseeId": "ed796d08-1a8a-47d4-bf74-f5010e4dd6a1",
    "status": "ACCEPTED",
    "createdAt": "2026-11-17T23:45:59.893Z",
    "updatedAt": "2026-11-17T23:45:59.893Z"
  }
}
```

**Response 200 OK (Ila action = "decline")**
```json
{
  "success": true,
  "data": {
    "message": "Friend request declined"
  }
}
```

**Errors**

| Status | Code | Message | Imta |
|---|---|---|---|
| 400 | INVALID_ACTION | Action must be either 'accept' or 'decline' | Sift action ghalat |
| 400 | ALREADY_ACCEPTED | This request is already accepted | Deja accepted |
| 401 | UNAUTHORIZED | Unauthorized | Ma m-connectich |
| 403 | FORBIDDEN | You are not authorized to respond to this request | Requester bgha y-accepter demande dyalo |
| 404 | REQUEST_NOT_FOUND | Friend request not found | Demande ma kaynach |

### 5. GET /friends/requests
Jib lista dyal ga3 les demandes d sdaqa li wslou l-user w mazal m3elqin (`PENDING`).

**Request**
*Walo (Empty)*

**Response 200 OK**
```json
{
  "success": true,
  "data": [
    {
      "requestId": "8176cf51-be73-4f72-a49c-78fa785cc691",
      "createdAt": "2026-11-17T23:45:59.893Z",
      "sender": {
        "id": "a214e3d1-5fc1-40e7-92e8-7f3dd3c1b7b0",
        "username": "ahmed_dev",
        "firstName": "Ahmed",
        "lastName": "Alami",
        "avatarUrl": "https://i.pravatar.cc/150?img=3"
      }
    }
  ]
}
```

**Errors**

| Status | Code | Message | Imta |
|---|---|---|---|
| 401 | UNAUTHORIZED | Unauthorized | Ma m-connectich wla token expired |