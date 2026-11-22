# Friends API

**Base URL:** `http://localhost:3000/api`

Kol endpoints dyal had section khassin b authentication cookie `token`.
Frontend khasso `credentials: "include"` (Fetch) wella `withCredentials: true` (Axios).

## Friendship statuses

| Status | Ma'na |
|---|---|
| `PENDING` | Demande sentit w mazal ma declarach |
| `ACCEPTED` | Friendship accepted |
| `BLOCKED` | Status definiel f DB, walakin l-code actuel ma kayimplementihch |

---

## GET /api/friends

Jib friendship records li status dyalhom `ACCEPTED` m3a info dyal requester w addressee.

**Auth:** Required

**Response 200**
```json
{
  "success": true,
  "data": [
    {
      "id": "friendship-uuid",
      "requesterId": "user-uuid",
      "addresseeId": "other-user-uuid",
      "status": "ACCEPTED",
      "createdAt": "2026-11-17T23:45:59.893Z",
      "updatedAt": "2026-11-17T23:45:59.893Z",
      "requester": {
        "id": "user-uuid",
        "username": "ahmed_dev",
        "firstName": "Ahmed",
        "lastName": "Alami",
        "avatarUrl": "https://example.com/avatar.png",
        "isOnline": false
      },
      "addressee": {
        "id": "other-user-uuid",
        "username": "yassine",
        "firstName": "Yassine",
        "lastName": "Bennani",
        "avatarUrl": "",
        "isOnline": true
      }
    }
  ]
}
```

L-response hiya friendship record. Lat nisba l-friend li actual:
- Ila current user howa `requester`, friend howa object dyal `addressee`.
- Ila current user howa `addressee`, friend howa object dyal `requester`.
- `isOnline` kayji f kol user nested object. Hta `BLOCKED` ma kayrj3ch.

---

## POST /api/friends/requests

Kaytsift friend request. `userId` howa ID dyal l-user li bghiti tsift lih.

**Auth:** Required

**Request body**
```json
{
  "userId": "other-user-uuid"
}
```

`userId` khassou valid UUID.

**Response 201**

```json
{
  "success": true,
  "data": {
    "id": "friendship-uuid",
    "requesterId": "current-user-uuid",
    "addresseeId": "other-user-uuid",
    "status": "PENDING",
    "createdAt": "2026-11-17T23:45:59.893Z",
    "updatedAt": "2026-11-17T23:45:59.893Z"
  }
}
```

**Errors**

| Status | Code | Message | Ila chnu |
|---:|---|---|---|
| 400 | CANNOT_FRIEND_SELF | You cannot send a friend request to yourself | `userId` howa ID dyal current user |
| 401 | NO_TOKEN | No token provided | Ma kaynch cookie |
| 401 | INVALID_TOKEN | Invalid or expired token | Cookie invalid |
| 404 | USER_NOT_FOUND | User not found | Target user ma kaynch |
| 409 | ALREADY_FRIENDS | You are already friends | Friendship status howa `ACCEPTED` |
| 409 | REQUEST_ALREADY_PENDING | A friend request is already pending | Kayna PENDING relationship binjoujou |
| 500 | SERVER_ERROR | Something went wrong | Erreur interne |

---

## PUT /api/friends/requests/:id

Kayaccepti wlla kaydecline friend request.

**Auth:** Required

**URL parameter**
- `id`: friendship UUID

**Request body**
```json
{
  "action": "accept"
}
```

`action` khasso ghir `accept` wella `decline`.
Ghir l-user li howa `addresseeId` yqder yrespondi.

### Accept

**Response 200**
```json
{
  "success": true,
  "data": {
    "id": "friendship-uuid",
    "requesterId": "sender-user-uuid",
    "addresseeId": "current-user-uuid",
    "status": "ACCEPTED",
    "createdAt": "2026-11-17T23:45:59.893Z",
    "updatedAt": "2026-11-17T23:50:00.000Z"
  }
}
```

Accept response kaytwrap f `{ success: true, data: ... }`.

### Decline

**Response 200**
```json
{
  "success": true,
  "data": {
    "message": "Friend request declined"
  }
}
```

Decline kaydelete friendship record mn DB.

**Errors**

| Status | Code | Message | Ila chnu |
|---:|---|---|---|
| 400 | VALIDATION_ERROR | Invalid input | Friendship `id` mashi UUID valid |
| 400 | ALREADY_ACCEPTED | This request is already accepted | Request deja accepted |
| 400 | INVALID_ACTION | Action must be either 'accept' or 'decline' | Action invalid |
| 401 | NO_TOKEN | No token provided | Ma kaynch cookie |
| 401 | INVALID_TOKEN | Invalid or expired token | Cookie invalid |
| 403 | FORBIDDEN | You are not authorized to respond to this request | Current user mashi addressee |
| 404 | REQUEST_NOT_FOUND | Friend request not found | Friendship ma kaynach |

---

## GET /api/friends/requests

Jib ga3 les pending requests li wslou l-current user.

**Auth:** Required

**Response 200**
```json
{
  "success": true,
  "data": [
    {
      "id": "friendship-uuid",
      "requesterId": "sender-user-uuid",
      "addresseeId": "current-user-uuid",
      "status": "PENDING",
      "createdAt": "2026-11-17T23:45:59.893Z",
      "updatedAt": "2026-11-17T23:45:59.893Z",
      "requester": {
        "id": "sender-user-uuid",
        "username": "ahmed_dev",
        "firstName": "Ahmed",
        "lastName": "Alami",
        "avatarUrl": "https://example.com/avatar.png"
      }
    }
  ]
}
```

`data: []` ila ma kaynach pending requests.

**Errors**

| Status | Code | Message |
|---:|---|---|
| 401 | NO_TOKEN | No token provided |
| 401 | INVALID_TOKEN | Invalid or expired token |

---

## DELETE /api/friends/:id

Kay7yed friendship. `id` yqder ykon ID dyal friendship row wella ID dyal friend. Ghir chi participant f friendship yqder y7yedha.

**Auth:** Required

**Response 200**
```json
{
  "success": true,
  "message": "Friend removed successfully"
}
```

**Errors**

| Status | Code | Message |
|---:|---|---|
| 400 | VALIDATION_ERROR | Invalid input |
| 401 | NO_TOKEN | No token provided |
| 401 | INVALID_TOKEN | Invalid or expired token |
| 403 | FORBIDDEN | You are not authorized to remove this friendship |
| 404 | FRIENDSHIP_NOT_FOUND | Friendship not found |

---

## Common error response

```json
{
  "success": false,
  "error": {
    "code": "ALREADY_FRIENDS",
    "message": "You are already friends"
  }
}
```
