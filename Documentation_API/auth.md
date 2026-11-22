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
      "requires2fa": false,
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

Ila `requires2fa` howa `true`, backend **ma kay-setich** cookie `token`. Kay-seti ghi short-lived HttpOnly cookie `2fa_token` (5 minutes). Frontend khasso ydour l-page dyal 2FA code, bad ma ykmmel login b `/api/auth/2fa/verify-login`.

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

---

## 2FA (TOTP)

L-2FA kaystakhdem otplib. Flow l-maktoub:

1. `GET /api/auth/2fa/generate`
2. Frontend kay-qr code w kayjme3 code 6 digits
3. `POST /api/auth/2fa/enable` b code bach activate
4. F login: ila `requires2fa === true`, sift code l `POST /api/auth/2fa/verify-login`

### GET /api/auth/2fa/generate

Kaygenerawi TOTP secret, kaykhbih f DB, kayreturni QR image base64 w secret.

**Auth:** Required

**Response 200**
```json
{
  "success": true,
  "data": {
    "qrcode": "data:image/png;base64,...",
    "secret": "BASE32SECRET"
  }
}
```

### POST /api/auth/2fa/enable

Kayverify code dyal authenticator app.

**Auth:** Required

**Request body**
```json
{
  "code": "123456"
}
```

**Response 200**
```json
{
  "success": true,
  "message": "2FA enabled successfully"
}
```

### POST /api/auth/2fa/verify-login

Kayverify TOTP code.

**Auth:** Temporary 2FA cookie (`2fa_token`)

**Request body**
```json
{
  "code": "123456"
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
      "avatarUrl": "https://i.pravatar.cc/150?img=3"
    }
  }
}
```

### POST /api/auth/2fa/disable

Kaydisable 2FA ghir ila password w authenticator code s7a7.

**Auth:** Required

**Request body**
```json
{
  "password": "Password123!",
  "code": "123456"
}
```

**Response 200**
```json
{
  "success": true,
  "message": "2FA has been disabled successfully"
}
```

**Errors:** `2FA_NOT_ENABLED` (400), `INVALID_CREDENTIALS` (401), `INVALID_2FA_CODE` (400).

---

## Auth & validation errors

| Status | Code | Message | Ila chnu|
|---:|---|---|---|
| 400 | VALIDATION_ERROR | Invalid input | Email/password/UUID/data invalid |
| 400 | 2FA_NOT_SETUP | 2FA secret not found | Enable qbel ma generate |
| 401 | NO_TOKEN | No token provided | Ma kaynch `token` cookie |
| 401 | INVALID_TOKEN | Invalid or expired token | Cookie ma validach |
| 401 | INVALID_CREDENTIALS | Invalid email or password | Email wella password ghalat |
| 400 | 2FA_NOT_ENABLED | 2FA is not enabled | User ma mrasslsh 2FA |
| 401 | 2FA_TOKEN_REQUIRED | 2FA verification required | 2FA login cookie ma kaynch |
| 401 | INVALID_2FA_TOKEN | Invalid or expired 2FA token | 2FA token invalid wella salat moddat 5 minutes |
| 401 | INVALID_2FA_CODE | Invalid 2FA code | 2FA code ghalat |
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