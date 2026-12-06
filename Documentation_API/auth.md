# Authentication API

**Base URL:** `http://localhost:3000/api`

## Authentication w cookie

Backend kay-seti JWT f cookie smitha `token`:

```http
Set-Cookie: token=<jwt>; HttpOnly; Path=/ 
```

Frontend khasso ysift cookie m3a kol authenticated request.

**Axios:**
```js
axios.defaults.withCredentials = true;
```

**Fetch:**
```js
fetch(url, { credentials: "include" });
```

Ma tdirch JWT f response JSON: token kaybqa HttpOnly cookie.

## Response standard

Response dyal success:
```json
{
  "success": true,
  "data": {}
}
```

Response dyal erreur:
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable message",
    "details": {}
  }
}
```

`details` kayban ghir f validation errors.

---

## POST /api/auth/register

Kaytsajal user jdid, kayhashi password b bcrypt, ou kay-seti JWT cookie.

**Request body**
```json
{
  "email": "ahmed@mail.com",
  "password": "Password123!",
  "username": "ahmed_dev",
  "firstName": "Ahmed",
  "lastName": "Alami",
  "gdprConsent": true,
  "avatarUrl": "https://i.pravatar.cc/150?img=3"
}
```

| Field | Required | Rules |
|---|---:|---|
| email | Yes | Format email valid |
| password | Yes | Minimum 8 characters, 1 uppercase letter, 1 number |
| username | Yes | 3–30 characters |
| firstName | Yes | 2–50 characters |
| lastName | Yes | 2–50 characters |
| gdprConsent | Yes | Khass ikon `true` |
| avatarUrl | No | URL valid wella `""`; default `""` |

**Response 201**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "ahmed@mail.com",
      "username": "ahmed_dev",
      "firstName": "Ahmed",
      "lastName": "Alami",
      "avatarUrl": "https://i.pravatar.cc/150?img=3",
      "isOnline": true
    }
  }
}
```

---

## POST /api/auth/login

Kay-checki email/password ou kay-seti JWT cookie.

**Request body**
```json
{
  "email": "ahmed@mail.com",
  "password": "Password123!"
}
```

**Response 200**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "ahmed@mail.com",
      "username": "ahmed_dev",
      "firstName": "Ahmed",
      "lastName": "Alami",
      "avatarUrl": "https://i.pravatar.cc/150?img=3",
      "isOnline": true
    }
  }
}
```

---

## GET /api/auth/me

Jib data dyal l-user li mconnecti mn JWT cookie.

**Auth:** Required

**Response 200**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "ahmed@mail.com",
      "username": "ahmed_dev",
      "firstName": "Ahmed",
      "lastName": "Alami",
      "avatarUrl": "https://i.pravatar.cc/150?img=3"
    }
  }
}
```

---

## POST /api/auth/logout

Kay-clear JWT cookie.

**Auth:** Required

**Response 200**
```json
{
  "success": true
}
```

## Auth & validation errors

| Status | Code | Message | Ila chnu|
|---:|---|---|---|
| 400 | VALIDATION_ERROR | Invalid input | Email/password/UUID/data invalid |
| 401 | NO_TOKEN | No token provided | Ma kaynch `token` cookie |
| 401 | INVALID_TOKEN | Invalid or expired token | Cookie ma validach |
| 401 | INVALID_CREDENTIALS | Invalid email or password | Email wella password ghalat |
| 404 | USER_NOT_FOUND | User not found | User ma kaynch |
| 409 | EMAIL_EXISTS | Email already registered | Email deja mstajel |
| 409 | USERNAME_EXISTS | Username already taken | Username deja mstajel |
| 500 | SERVER_ERROR | Something went wrong | Erreur interne |

**Validation example**
```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid input",
    "details": {
      "password": [
        "Password must be at least 8 characters"
      ]
    }
  }
}
```