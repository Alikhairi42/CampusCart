# API Documentation

**Base URL:** `http://localhost:3000/api`

zid `credentials: "include"` (Fetch). // 3lsh hitash ana f backend kn sif token f cookies ou browzer par defaulth ma kaysjjel ta cookie jat mn backend ma kaysifet ta cookie m3a request hadshi 3lsh khask include credentials bash iwli browzer save ou send 

## POST /auth/register

**Request**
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
`avatarUrl` :// optional safi chof ila user ma khdelsh url dir liya "" safi hitash aana li sfti liya avataurl null rah kn dir fih "" ou kn hto f data base ou ghdi rsl lik "" (empty string) ok

**Response 201**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "1",
      "email": "ahmed@mail.com",
      "username": "ahmed_dev",
      "firstName": "Ahmed",
      "lastName": "Alami",
      "avatarUrl": "https://i.pravatar.cc/150?img=3"
    }
  }
}
```

## POST /auth/login

**Request**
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
      "id": "1",
      "email": "ahmed@mail.com",
      "username": "ahmed_dev",
      "firstName": "Ahmed",
      "lastName": "Alami",
      "avatarUrl": "https://i.pravatar.cc/150?img=3"
    }
  }
}
```

## GET /auth/me

Khass user ykon mconnecti (cookie).

**Request**
Walo (ma fih la body la params).
ana kn khode id mn jwt kon hani

**Response 200**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "1",
      "email": "ahmed@mail.com",
      "username": "ahmed_dev",
      "firstName": "Ahmed",
      "lastName": "Alami",
      "avatarUrl": "https://i.pravatar.cc/150?img=3" // iqder my konsh ikon ghir ""
    }
  }
}

**Errors**


| statusCode    |   code                |message                    |    Imta          |
| 409           | EMAIL_EXISTS          | Email already registered  |
| 409           | USERNAME_EXISTS       | ....                      |
| 401           | INVALID_CREDENTIALS   | ...                       | malqitsh email
| 401           | INVALID_CREDENTIALS   | ...                       |
| 404           | USER_NOT_FOUND        |


**Example (500)**
```json
{
  "success": false,
  "error": {
    "code": "SERVER_ERROR",
    "message": "Something went wrong"
  }
}
```
`code`: "chof khay simo f error dima khdem b code safi dir  if (code === "EMAIL_EXISTS") { ... } printi dakshi li bghit nta hitash ana message ghir kn dirhom ou safi ma wadhinsh"

## GET /auth/logout

Khass user ykon mconnecti (cookie).
**Request**
Walo (ma fih la body la params).
ana kn khode id mn jwt kon hani

**Response 200**
```json
{
  "success": true,
}

```
## GET /auth/2fa/generate

note: fash user ki register nta ghadi zide f paramatre wahd boton active ou discative f lwwl ghadi tkon a