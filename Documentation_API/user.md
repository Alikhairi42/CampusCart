## GET /users/:id

Profile public dyal chi user. Ma kayrj3ch email wla phone.

**Request**
Param f URL: `id` (id dyal l-user). Ma fih la body.

Mital: `GET /users/65a1b2c3`

**Response 200**
```json
{
  "success": true,
  "data": {
    "id": "1",
    "username": "ahmed_dev",
    "firstName": "Ahmed",
    "lastName": "Alami",
    "avatarUrl": "https://i.pravatar.cc/150?img=3",
    "bio": "Etudiant en informatique",
    "campus": "um6p",
    "isOnline": true,
    "createdAt": "2025-01-10T14:30:00Z"
  }
}
```

**Errors**

| Status | code | message | Imta |
|--------|------|---------|------|
| 404 | USER_NOT_FOUND | User not found | L-id ma kayn 3and ta user |

**Example (404)**
```json
{
  "success": false,
  "error": {
    "code": "USER_NOT_FOUND",
    "message": "User not found"
  }
}
```
---

## put /users/me

Bddel profile dyal luser li mconnecti (khass cookie).
Sift ghir lfields li bghiti tbddel, kolhom optional.

**Request**
```json
{
  "firstName": "Ahmed",
  "lastName": "Alami",
  "bio": "Etudiant en informatique",
  "phone": "0612345678",
  "campus": "um6p",
  "preferredLanguage": "fr",
  "avatarUrl": "https://i.pravatar.cc/150?img=3"
}
```

**Response 200**
```json
{
  "success": true,
  "data": {
    "id": "1",
    "email": "ahmed@mail.com",
    "username": "ahmed_dev",
    "firstName": "Ahmed",
    "lastName": "Alami",
    "bio": "Etudiant en informatique",
    "phone": "0612345678",
    "campus": "bengrire um6p",
    "preferredLanguage": "fr",
    "avatarUrl": "https://i.pravatar.cc/150?img=3"
  }
}

throw { statusCode: 404, code: "USER_NOT_FOUND", message: "User not found" };
