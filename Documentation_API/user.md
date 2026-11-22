# Users API

**Base URL:** `http://localhost:3000/api`

Hada docs dyal public profile w profile update.
For authenticated endpoints, frontend khasso ysift `token` cookie.

---

## GET /api/users/:id

Kayjib public profile dyal user.
L-response ma kaychdch email, password, phone, wla 2FA secret.

**Auth:** Not required

**URL parameter**
- `id`: valid UUID

**Example**
```http
GET /api/users/b088338a-a598-49f4-bf76-ed1bbc3a67de
```

**Response 200**
```json
{
  "success": true,
  "data": {
    "id": "b088338a-a598-49f4-bf76-ed1bbc3a67de",
    "username": "ahmed_dev",
    "firstName": "Ahmed",
    "lastName": "Alami",
    "avatarUrl": "https://example.com/avatar.png",
    "bio": "Etudiant en informatique",
    "campus": "RABAT",
    "isOnline": true,
    "createdAt": "2026-09-01T00:00:00.000Z"
  }
}
```

`avatarUrl`, `bio`, `campus`, `isOnline` yqderu ikonou `null`/`false` selon DB.

**Errors**

| Status | Code | Message | Ila chnu |
|---:|---|---|---|
| 400 | VALIDATION_ERROR | Invalid input | `id` mashi UUID valid |
| 404 | USER_NOT_FOUND | User not found | User ma kaynch |

**Validation example**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input",
    "details": {
      "id": ["Invalid uuid"]
    }
  }
}
```

---

## PUT /api/users/me

Kayupdate fields dyal current user.
L-implementation majbite ghir fields li fl-controller.

**Auth:** Required

**Request body**

Kol fields optionnels; ghir field li bghiti tbdel sift.

```json
{
  "firstName": "Ahmed",
  "lastName": "Alami",
  "bio": "Etudiant en informatique",
  "phone": "0612345678",
  "campus": "RABAT",
  "avatarUrl": "https://example.com/avatar.png"
}
```

| Field | Type | Rules |
|---|---|---|
| firstName | string | 2–50 characters |
| lastName | string | 2–50 characters |
| bio | string | Maximum 250 characters |
| phone | string | Digits only |
| campus | string | `RABAT`, `KHOURIBGA`, `BENGUERIR`, `TETOUAN`, or `""` |
| avatarUrl | string | Valid URL or `""` |

Campus `""` kaytdelete mn update data, ou campus akhor kayt-converti l uppercase.

**Response 200**
```json
{
  "success": true,
  "data": {
    "id": "b088338a-a598-49f4-bf76-ed1bbc3a67de",
    "email": "ahmed@mail.com",
    "username": "ahmed_dev",
    "firstName": "Ahmed",
    "lastName": "Alami",
    "bio": "Etudiant en informatique",
    "phone": "0612345678",
    "campus": "RABAT",
    "avatarUrl": "https://example.com/avatar.png"
  }
}
```

**Errors**

| Status | Code | Message | Ila chnu |
|---:|---|---|---|
| 400 | VALIDATION_ERROR | Invalid input | Field invalid |
| 401 | NO_TOKEN | No token provided | Ma kaynch cookie |
| 401 | INVALID_TOKEN | Invalid or expired token | Cookie invalid |
| 404 | USER_NOT_FOUND | User not found | User ma kaynch |

**Example**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input",
    "details": {
      "campus": [
        "Invalid option: expected one of \"RABAT\"|\"KHOURIBGA\"|\"BENGUERIR\"|\"TETOUAN\""
      ]
    }
  }
}
```
