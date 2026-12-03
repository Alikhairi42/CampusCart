# 1337 ft_transcendence --- Backend Defense Preparation

A practical study guide for defending the backend work:
**Authentication, User Management, 2FA (TOTP), Authorization with JWT in
HttpOnly cookies, AppError, Express.js, Prisma ORM, PostgreSQL,
migrations, security, and testing.**

> **Important:** This guide combines confirmed project decisions with
> standard technical explanations. Code snippets are teaching examples,
> not a claim that every filename, route, field, or option is identical
> to your repository. During the defense, explain what your actual code
> does. Never claim that a feature is implemented unless it exists in
> your branch.

------------------------------------------------------------------------

## Table of contents

1.  [How to present your part](#1-how-to-present-your-part)
2.  [Backend architecture and request
    lifecycle](#2-backend-architecture-and-request-lifecycle)
3.  [JavaScript and Node.js
    fundamentals](#3-javascript-and-nodejs-fundamentals)
4.  [Express.js fundamentals](#4-expressjs-fundamentals)
5.  [Authentication](#5-authentication)
6.  [JWT, cookies, and authorization](#6-jwt-cookies-and-authorization)
7.  [Two-factor authentication ---
    TOTP](#7-two-factor-authentication--totp)
8.  [User management](#8-user-management)
9.  [AppError and centralized error
    handling](#9-apperror-and-centralized-error-handling)
10. [Prisma ORM](#10-prisma-orm)
11. [PostgreSQL](#11-postgresql)
12. [HTTP, REST, CORS, and Nginx](#12-http-rest-cors-and-nginx)
13. [Security questions](#13-security-questions)
14. [Testing and debugging](#14-testing-and-debugging)
15. [Docker and deployment](#15-docker-and-deployment)
16. [Code-reading questions](#16-code-reading-questions)
17. [Scenario-based jury questions](#17-scenario-based-jury-questions)
18. [Quick revision sheet](#18-quick-revision-sheet)
19. [Mock defense questions](#19-mock-defense-questions)

------------------------------------------------------------------------

# 1. How to present your part

## 1.1 A short presentation in English

You can adapt this answer to the exact code in your branch:

> My main responsibility was the backend part related to user management
> and security. I worked on authentication, user-related operations,
> two-factor authentication using TOTP, and authorization using JWT
> stored in an HttpOnly cookie. I also worked with Express.js for
> routing and middleware, Prisma as the ORM, and PostgreSQL as the
> database. For error handling, we use a centralized error-handling
> approach with a custom AppError class so that expected application
> errors can be returned with the correct HTTP status and error code.

If the jury asks what happens during login:

> The client sends the login credentials to the backend. The backend
> validates the input, looks up the user in the database, and verifies
> the password. If the credentials are valid, the backend creates a JWT
> and sends it in an HttpOnly cookie. On protected requests,
> authentication middleware reads the cookie, verifies the token, and
> attaches the decoded user information to the request. The route can
> then continue to the controller.

Only describe the 2FA step according to your real implementation. If
login requires a TOTP code after password verification, explain that as
an additional verification step.

## 1.2 Know the difference

-   **Authentication:** verifies who the user is.
-   **Authorization:** checks what an authenticated user is allowed to
    do.
-   **User management:** operations on user data, such as retrieving or
    updating a profile.
-   **2FA:** adds another verification factor to the authentication
    process.
-   **ORM:** maps application-level operations to database queries.
-   **Migration:** a versioned change to the database schema.

------------------------------------------------------------------------

# 2. Backend architecture and request lifecycle

A typical request in an Express backend follows this path:

``` text
Browser / Frontend
       |
       | HTTP request
       v
Nginx reverse proxy (if configured for this request)
       |
       v
Express application
       |
       v
Middleware
       |
       v
Route
       |
       v
Controller
       |
       v
Service / business logic (if used)
       |
       v
Prisma
       |
       v
PostgreSQL
       |
       v
Response back to the client
```

The exact layers depend on the repository. Some projects call Prisma
directly from controllers; others use a service layer.

### Questions

**Q1. What is a backend?**

The backend is the server-side part of an application. It handles
business logic, authentication, authorization, data processing, and
communication with the database.

**Q2. What happens when the frontend sends a request?**

The request reaches the server, passes through the configured
middleware, matches a route, executes the route handler or controller,
may interact with the database, and finally returns an HTTP response.

**Q3. What is the difference between frontend and backend?**

The frontend is the user-facing part of the application. The backend
handles server-side logic, data, and security.

**Q4. What is a controller?**

A controller handles an incoming request. It reads request data, calls
the required logic, and sends a response or forwards an error.

**Q5. What is a service?**

A service usually contains reusable business logic. It helps keep
business rules separate from HTTP request/response handling.

**Q6. Why separate routes, controllers, and services?**

Separation of concerns makes code easier to understand, test, maintain,
and reuse.

**Q7. What is a reverse proxy?**

A reverse proxy receives client requests and forwards them to the
appropriate backend service. In this project, Nginx is used as a reverse
proxy.

**Q8. Why might frontend and backend run in separate containers?**

They are separate services with different responsibilities. Containers
isolate their environments and make deployment and service management
easier.

------------------------------------------------------------------------

# 3. JavaScript and Node.js fundamentals

## 3.1 Node.js

**Node.js is an open-source, cross-platform JavaScript runtime
environment built on the V8 JavaScript engine.** It allows JavaScript to
run outside a web browser.

Node.js is not a programming language and is not a framework. JavaScript
is the language; Node.js is the runtime.

### Questions

**Q9. What is Node.js?**

Node.js is a JavaScript runtime environment that allows us to execute
JavaScript outside the browser, especially on the server side.

**Q10. Is Node.js a programming language?**

No. JavaScript is the programming language. Node.js is the runtime
environment that executes JavaScript.

**Q11. What is V8?**

V8 is Google's JavaScript engine. It compiles and executes JavaScript
code.

**Q12. What is npm?**

npm is the package manager commonly used with Node.js. It installs and
manages project dependencies and scripts.

**Q13. What is `package.json`?**

It contains project metadata, scripts, and dependency declarations.

**Q14. What is `package-lock.json`?**

It records the resolved dependency tree and package versions so
installations are more reproducible.

**Q15. What is the difference between dependencies and
devDependencies?**

Dependencies are packages needed by the application at runtime.
DevDependencies are generally tools used during development, testing, or
building.

**Q16. What is a module?**

A module is a reusable unit of code. In Node.js, code can be split into
separate files and imported where needed.

**Q17. What is the difference between CommonJS and ES Modules?**

CommonJS commonly uses `require()` and `module.exports`. ES Modules use
`import` and `export`.

**Q18. What is asynchronous programming?**

It allows an operation to start without forcing the program to wait
synchronously for that operation to finish.

**Q19. What is a Promise?**

A Promise represents the eventual result of an asynchronous operation.
It can be pending, fulfilled, or rejected.

**Q20. What does `async` do?**

It makes a function return a Promise and allows the use of `await`
inside that function.

**Q21. What does `await` do?**

It pauses only the async function until the Promise finishes, while the rest of Node.js keeps running normally.

**Q22. What is the difference between synchronous and asynchronous
code?**

Synchronous code executes step by step and waits for each operation to
finish. Asynchronous code can continue handling other work while an
operation is pending.

**Q23. Is Node.js single-threaded?**

JavaScript normally runs on a main thread with an event loop. However,
Node.js also uses system facilities and a worker pool for certain
operations. It is inaccurate to say that every operation runs on one
thread.

**Q24. What is the Event Loop?**

The Event Loop coordinates callbacks and asynchronous work so Node.js
can continue processing tasks without waiting synchronously for every
I/O operation.

**Q25. What is non-blocking I/O?**

It means the application can initiate an I/O operation and continue
doing other work instead of blocking the JavaScript thread until the
operation completes.

**Q26. What is `process.env`?**

It provides access to environment variables, often used for
configuration such as database URLs and JWT secrets.

**Q27. Why should secrets not be hardcoded?**

Hardcoded secrets can be exposed through source code, commits, logs, or
shared repositories. They should be supplied securely through
environment configuration.

------------------------------------------------------------------------

# 4. Express.js fundamentals

## 4.1 What is Express?

Express.js is a web framework for Node.js. It provides tools for
defining routes, using middleware, and building HTTP APIs.

Minimal example:

``` javascript
const express = require("express");

const app = express();

app.use(express.json());

app.get("/", (req, res) => {
    res.status(200).json({ message: "Hello" });
});

app.listen(3000);
```

### Understand these lines

-   `require("express")`: imports Express.
-   `express()`: creates an Express application.
-   `app.use(express.json())`: parses incoming JSON request bodies.
-   `app.get(...)`: defines a GET route.
-   `req`: represents the incoming request.
-   `res`: represents the response.
-   `res.status(200)`: sets the HTTP status.
-   `res.json(...)`: sends a JSON response.
-   `app.listen(3000)`: starts the server listening on port 3000.

## 4.2 Routes and HTTP methods

``` javascript
app.get("/users", getUsers);
app.post("/users", createUser);
app.patch("/users/:id", updateUser);
app.delete("/users/:id", deleteUser);
```

-   GET: retrieve a resource.
-   POST: create a resource or trigger an operation.
-   PUT: replace a resource representation.
-   PATCH: partially update a resource.
-   DELETE: delete a resource.

### Questions

**Q28. What is Express.js?**

Express.js is a web framework built for Node.js. It simplifies creating
servers, routes, and middleware.

**Q29. What is a route?**

A route connects an HTTP method and URL path to a handler.

**Q30. What is middleware?**

Middleware is a function that runs during the request-response cycle. It
can read or modify the request and response, end the response, or call
`next()`.

**Q31. What does `next()` do?**

It passes control to the next middleware or route handler in the chain.
If called with an error, such as `next(error)`, it forwards the error to
error-handling middleware.

**Q32. What happens if middleware does not send a response or call
`next()`?**

The request may remain pending because the chain does not continue and
no response is sent.

**Q33. What is the difference between `req.params`, `req.query`, and
`req.body`?**

-   `req.params`: values in the URL path, such as `/users/:id`.
-   `req.query`: query-string values, such as `?page=2`.
-   `req.body`: data sent in the request body, commonly JSON.

**Q34. What is `express.json()`?**

It is built-in middleware that parses incoming JSON request bodies and
makes the parsed data available through `req.body`.

**Q35. What is `express.Router()`?**

It creates a modular router. Routes can be grouped in separate files and
mounted in the main application.

**Q36. What is the difference between `res.send()` and `res.json()`?**

`res.send()` sends a response with different supported body types.
`res.json()` serializes a value as JSON and sends it with the JSON
content type.

**Q37. What is an HTTP status code?**

It is a numeric code describing the result of an HTTP request. Examples:
200 success, 201 created, 400 bad request, 401 unauthorized, 403
forbidden, 404 not found, and 500 internal server error.

**Q38. What is error-handling middleware in Express?**

It is middleware with four parameters: `(err, req, res, next)`. Express
uses it to process errors forwarded through the middleware chain.

Example:

``` javascript
app.use((err, req, res, next) => {
    const status = err.statusCode || 500;

    res.status(status).json({
        success: false,
        error: {
            code: err.code || "INTERNAL_ERROR",
            message: err.message || "Internal server error"
        }
    });
});
```

Register the error handler after the routes and other middleware that
may forward errors.

------------------------------------------------------------------------

# 5. Authentication

## 5.1 What is authentication?

Authentication verifies the identity of a user. In a typical
email/password flow, the user submits credentials and the backend
verifies them.

### Typical registration flow

``` text
Client sends registration data
          |
          v
Validate input
          |
          v
Check whether account already exists
          |
          v
Hash the password
          |
          v
Create user in PostgreSQL through Prisma
          |
          v
Return an appropriate response
```

### Typical login flow

``` text
Client sends email + password
          |
          v
Validate input
          |
          v
Find user in database
          |
          v
Compare submitted password with stored hash
          |
          v
If valid, continue authentication flow
          |
          v
Create JWT and set cookie (if this is the implemented flow)
          |
          v
Return response
```

If 2FA is enabled, the login flow may require a TOTP verification step
before issuing the fully authenticated session. Explain the exact
sequence implemented in your code.

### Questions

**Q39. What is authentication?**

Authentication is the process of verifying the identity of a user.

**Q40. What is registration?**

Registration creates a new user account after validating the submitted
information and applying the required security checks.

**Q41. What is login?**

Login verifies the user's credentials and, if they are valid,
establishes an authenticated session or issues an authentication token.

**Q42. Why do we hash passwords?**

Hashing protects passwords from being stored as readable text. If the
database is exposed, attackers should not immediately obtain the
original passwords.

**Q43. What is the difference between hashing and encryption?**

Hashing is designed to be one-way: the original value is not meant to be
recovered. Encryption is reversible with the correct key.

**Q44. Why should we use a password-hashing algorithm such as bcrypt or
Argon2?**

These algorithms are designed to make password guessing more expensive
and support salts. The project should use the algorithm actually
configured in its code.

**Q45. What is a salt?**

A salt is a random value added during password hashing so that identical
passwords do not produce the same stored hash when different salts are
used.

**Q46. Should we store a plain password in PostgreSQL?**

No. We should store a secure password hash, never the original
plain-text password.

**Q47. Why validate input on the backend if the frontend already
validates it?**

Frontend validation improves user experience, but it can be bypassed.
Backend validation is necessary because the server is the trusted
boundary.

**Q48. What should happen if an email already exists?**

The backend should reject the duplicate registration with an appropriate
client error. A database unique constraint should also protect against
duplicate values.

**Q49. What is the difference between login and registration?**

Registration creates an account. Login verifies credentials for an
existing account.

**Q50. What is logout?**

Logout ends the client's authenticated session. In a cookie-based JWT
design, the backend commonly clears the authentication cookie. Clearing
a cookie does not automatically revoke a JWT that has already been
copied elsewhere unless a revocation mechanism is implemented.

------------------------------------------------------------------------

# 6. JWT, cookies, and authorization

## 6.1 JWT

JWT means JSON Web Token. It is a compact token format that can carry
claims between parties.

A JWT has three parts:

``` text
header.payload.signature
```

-   Header: token type and signing algorithm.
-   Payload: claims, such as a user identifier.
-   Signature: used to verify that the token has not been modified and
    was signed with the expected key.

The payload is normally encoded, not encrypted. Do not put passwords or
sensitive secrets inside it.

### Questions

**Q51. What is JWT?**

JWT is a token format used to securely transmit claims. In our backend,
it can be used to identify an authenticated user on later requests.

**Q52. What is the difference between authentication and
authorization?**

Authentication answers "Who are you?" Authorization answers "What are
you allowed to do?"

**Q53. How does JWT verification work?**

The backend verifies the token's signature and relevant claims, such as
its expiration. If verification succeeds, the application can trust the
verified claims according to its token design.

**Q54. What is `jwt.sign()` used for?**

It creates a signed JWT using a payload and a secret or private key,
with optional settings such as expiration.

**Q55. What is `jwt.verify()` used for?**

It verifies the token's signature and checks applicable claims. It can
throw an error for an invalid or expired token.

**Q56. What is a JWT secret?**

It is a secret key used to sign and verify tokens in a symmetric signing
setup. It must be kept private and supplied securely.

**Q57. Why should a JWT have an expiration time?**

Expiration limits how long a stolen token can remain valid. It reduces
the time window of exposure but does not replace other security
controls.

## 6.2 Cookies

A cookie is data stored by the browser and sent with matching requests
according to its attributes.

In this project, the JWT is stored in an **HttpOnly cookie**, rather
than being exposed to frontend JavaScript or stored in LocalStorage.

Example pattern:

``` javascript
res.cookie("token", token, {
    httpOnly: true,
    secure: true,
    sameSite: "lax"
});
```

This is an illustrative configuration. The correct `secure`, `sameSite`,
`path`, and domain settings depend on the actual deployment and
frontend/backend origin setup.

### Cookie attributes

-   `httpOnly`: prevents browser JavaScript from reading the cookie
    through `document.cookie`.
-   `secure`: tells the browser to send the cookie only over secure
    HTTPS connections.
-   `sameSite`: controls when the browser sends the cookie in cross-site
    contexts.
-   `path`: limits the URL paths for which the cookie is sent.
-   `domain`: controls which domain can receive the cookie.
-   `maxAge` / `expires`: controls cookie lifetime.

### Questions

**Q58. What is an HttpOnly cookie?**

It is a cookie that browser JavaScript cannot access through APIs such
as `document.cookie`. The browser can still attach it to matching HTTP
requests.

**Q59. Why use an HttpOnly cookie instead of LocalStorage for the JWT?**

An HttpOnly cookie prevents JavaScript from directly reading the token,
reducing token theft through certain XSS attacks. LocalStorage is
accessible to JavaScript. Cookies still require appropriate CSRF and
cookie-attribute protections.

**Q60. Does HttpOnly completely prevent XSS?**

No. It prevents JavaScript from reading the cookie, but injected
JavaScript may still perform actions as the user through the browser.
Input handling, output encoding, CSP, and other protections remain
important.

**Q61. What does `Secure` mean?**

The browser sends the cookie only over secure HTTPS connections.

**Q62. What does `SameSite` mean?**

It controls whether cookies are sent with requests initiated from other
sites. It helps reduce some CSRF risks.

**Q63. What is the difference between CORS and SameSite?**

CORS is a browser mechanism controlling cross-origin access to
responses. SameSite is a cookie attribute controlling when cookies are
sent in cross-site contexts. They solve different problems.

**Q64. How does the authentication middleware work?**

A typical middleware reads `req.cookies.token`, verifies it using
`jwt.verify()` and the configured secret, then attaches the verified
payload to `req.user`. If the token is missing, invalid, or expired, it
forwards an authentication error.

Illustrative example:

``` javascript
const jwt = require("jsonwebtoken");
const AppError = require("../utils/AppError");

function verifyToken(req, res, next) {
    const token = req.cookies?.token;

    if (!token) {
        return next(
            new AppError("No token provided", 401, "NO_TOKEN")
        );
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        return next();
    } catch (error) {
        return next(
            new AppError("Invalid or expired token", 401, "INVALID_TOKEN")
        );
    }
}
```

This example assumes `cookie-parser` is registered before the protected
routes and that the token payload contains the fields expected by the
application.

**Q65. Why do we use `req.user`?**

It makes the verified identity and claims available to later middleware
and controllers during the current request.

**Q66. Is decoding a JWT the same as verifying it?**

No. Decoding reads the token's content without proving it is authentic.
Verification checks the signature and applicable claims.

**Q67. What is the difference between 401 and 403?**

401 means valid authentication credentials are missing or not accepted.
403 means the server understood the request but refuses access because
the authenticated user is not permitted.

**Q68. How does logout work with a JWT cookie?**

The backend clears the cookie using the same relevant cookie options
used when setting it. The browser then stops sending that cookie. A
stateless JWT is not automatically invalidated on the server unless
token revocation or another session strategy is implemented.

Illustrative example:

``` javascript
res.clearCookie("token", {
    httpOnly: true,
    secure: true,
    sameSite: "lax"
});

return res.status(200).json({
    success: true,
    message: "Logged out successfully"
});
```

The clearing options must match the cookie's relevant original
path/domain settings. Do not assume every option must always be repeated
identically; check the actual cookie configuration.

**Q69. Does logout always need authentication middleware?**

Not necessarily. A logout endpoint can clear the browser cookie even if
the token is expired or missing. Whether the project protects the route
is an implementation decision.

**Q70. What is authorization middleware?**

It checks whether the authenticated user has permission to perform a
requested action. Authentication middleware alone does not prove that
the user owns every resource they request.

**Q71. How do you prevent one user from modifying another user's
profile?**

The backend should derive the current user's identity from the verified
token and enforce ownership or permission checks. It should not blindly
trust a user ID supplied by the client.

------------------------------------------------------------------------

# 7. Two-factor authentication --- TOTP

## 7.1 What is 2FA?

Two-factor authentication adds another independent factor to the login
process. A common combination is:

1.  Something the user knows: password.
2.  Something the user has: access to an authenticator application
    holding a shared secret.

Two passwords are not two different factors.

## 7.2 What is TOTP?

TOTP means Time-Based One-Time Password. It is standardized in RFC 6238.

The authenticator app and backend share a secret. Both calculate a short
numeric code using the secret and the current time interval. The code
changes periodically.

Important concepts:

-   Shared secret: key known to the server and authenticator app.
-   Time step: commonly 30 seconds, depending on configuration.
-   OTP: one-time password generated for a time interval.
-   Verification window: may allow a small time drift, depending on
    configuration.

## 7.3 Typical TOTP enrollment flow

``` text
User requests 2FA setup
          |
          v
Backend generates a TOTP secret
          |
          v
Backend creates an otpauth URI / QR code
          |
          v
User scans QR code with authenticator app
          |
          v
Authenticator app starts generating TOTP codes
          |
          v
User submits a code to verify setup
          |
          v
Backend verifies the code
          |
          v
If valid, 2FA can be marked as enabled
```

The exact order of saving the secret, confirming it, and enabling 2FA
must match the actual implementation. A safer enrollment design does not
treat 2FA as fully enabled until the user proves they can generate a
valid code.

## 7.4 TOTP login flow

``` text
User submits password
          |
          v
Backend verifies password
          |
          v
Is 2FA enabled?
       /       \
      No        Yes
      |          |
 Create session  Ask for TOTP code
                 |
                 v
          Verify TOTP code
                 |
                 v
          Create authenticated session
```

## 7.5 otplib

`otplib` is a JavaScript/TypeScript library used to generate and verify
HOTP and TOTP codes.

Common concepts:

-   Generate a secret.
-   Generate an authenticator URI.
-   Verify a submitted token against the secret.
-   Configure the algorithm, digits, period, and verification window as
    supported by the installed version.

The exact API can differ between otplib versions. Check the version and
code used in the project before explaining a specific function
signature.

### Questions

**Q72. What is 2FA?**

2FA means two-factor authentication. It requires two different types of
proof to verify a user's identity.

**Q73. What is TOTP?**

TOTP is a time-based one-time password algorithm. It generates temporary
codes from a shared secret and the current time.

**Q74. What is the difference between OTP and TOTP?**

OTP is a general term for a one-time password. TOTP is a specific type
of OTP based on time.

**Q75. What is HOTP?**

HOTP is an HMAC-based one-time password algorithm that uses a counter
instead of time as its moving factor.

**Q76. What is the difference between HOTP and TOTP?**

HOTP uses a counter. TOTP uses the current time, divided into configured
time steps.

**Q77. Why does a TOTP code change?**

Because the calculation uses the current time step. When the time step
changes, a new code is generated.

**Q78. Does the authenticator app need an internet connection to
generate TOTP codes?**

Usually no. Once the shared secret is configured, the app can generate
codes locally using its clock.

**Q79. Does the backend need to know the user's current TOTP code?**

No. The backend has the shared secret and independently calculates or
verifies whether the submitted code is valid for the allowed time
window.

**Q80. What is a QR code used for in 2FA?**

It allows the user to scan an `otpauth://` URI and configure an
authenticator app with the account information and shared secret.

**Q81. What is an `otpauth://` URI?**

It is a URI format commonly used to transfer authenticator
configuration, including the secret and TOTP parameters, to an
authenticator app.

**Q82. What is the shared secret?**

It is the secret key used by both the backend and authenticator app to
generate or verify TOTP codes.

**Q83. Should the TOTP secret be public?**

No. It must be protected because anyone who obtains it may be able to
generate valid codes for that account.

**Q84. Why is the TOTP secret more sensitive than the QR code image?**

The QR code usually contains the secret in encoded URI form. Anyone who
can read the QR code may recover the secret. Both must be protected.

**Q85. What happens if the user loses their phone?**

A recovery mechanism is needed, such as securely generated one-time
recovery codes or a verified account recovery process. Explain only the
recovery mechanism actually implemented.

**Q86. What is a time window in TOTP verification?**

It is the range of adjacent time steps accepted during verification to
account for small clock differences. A larger window improves tolerance
but also increases the number of valid codes at a given moment.

**Q87. Why should we rate-limit 2FA verification attempts?**

Because TOTP codes are short. Rate limiting reduces the risk of
brute-force guessing.

**Q88. What is the difference between enabling and disabling 2FA?**

Enabling registers and verifies the second factor. Disabling removes or
deactivates that requirement, and should normally require strong proof
of the user's identity.

**Q89. Why should 2FA setup be confirmed before activation?**

It proves that the user has successfully configured an authenticator app
and can generate a valid code.

**Q90. What is otplib?**

otplib is a library for generating and verifying HOTP and TOTP values in
JavaScript and TypeScript environments.

------------------------------------------------------------------------

# 8. User management

User management is separate from authentication, although both often use
the same user table.

Typical user-related operations can include:

-   Get the current user's profile.
-   Update profile information.
-   Retrieve a user by ID.
-   Check whether a user exists.
-   Update account settings.
-   Enable or disable 2FA.
-   Protect private fields from being returned to the client.

### Questions

**Q91. What is user management?**

It is the set of operations used to create, retrieve, update, and manage
user accounts and their profile information.

**Q92. What is the difference between a user ID and an email?**

A user ID is an identifier for a database record. An email is a user
attribute that may also have a uniqueness constraint.

**Q93. Why should the backend select only the fields needed by the
frontend?**

To avoid exposing private information such as password hashes, TOTP
secrets, or internal fields.

**Q94. Why should we not return the password hash in a profile
response?**

The password hash is sensitive authentication data and is not needed by
the frontend.

**Q95. How should the backend identify the current user?**

It should use the identity from the verified authentication context,
such as `req.user`, rather than trusting a client-supplied identity.

**Q96. What is the difference between `findUnique` and `findFirst` in
Prisma?**

`findUnique` queries using a unique field or unique selector.
`findFirst` returns the first record matching a filter. Use the one that
matches the database constraint and query requirement.

**Q97. What should happen if a user does not exist?**

The backend should return an appropriate not-found response, commonly
HTTP 404, using the project's error-handling convention.

**Q98. What is a partial update?**

It changes only the fields supplied by the client rather than replacing
the whole resource.

**Q99. Why validate profile updates?**

To prevent invalid data, enforce business rules, and avoid allowing
users to modify protected fields.

**Q100. What is mass assignment?**

It is a vulnerability that can occur when the backend copies arbitrary
client-supplied fields directly into a database update. Use an allowlist
of fields that the user is allowed to modify.

------------------------------------------------------------------------

# 9. AppError and centralized error handling

## 9.1 Why create AppError?

A custom error class allows the application to distinguish expected
application errors from unexpected technical errors.

Illustrative implementation:

``` javascript
class AppError extends Error {
    constructor(message, statusCode, code) {
        super(message);
        this.statusCode = statusCode;
        this.code = code;
        this.name = "AppError";
    }
}

module.exports = AppError;
```

### Understand every line

-   `class AppError extends Error`: creates a custom class based on
    JavaScript's built-in Error class.
-   `constructor(...)`: receives the error information.
-   `super(message)`: calls the parent `Error` constructor and
    initializes the error message.
-   `this.statusCode`: stores the HTTP status code.
-   `this.code`: stores an application-specific error code.
-   `this.name`: identifies the error type.
-   `new AppError(...)`: creates an instance of the class.

**Important:** Use `new AppError(...)` when creating an instance of a
normal JavaScript class.

## 9.2 Error flow

``` text
Controller / Service detects an error
             |
             v
Create AppError
             |
             v
next(error)
             |
             v
Central error middleware
             |
             v
Choose HTTP status and error response
             |
             v
Send JSON response
```

Illustrative response:

``` json
{
  "success": false,
  "error": {
    "code": "USER_NOT_FOUND",
    "message": "User not found"
  }
}
```

## 9.3 Prisma error mapping

Examples of Prisma error codes:

-   `P2002`: unique constraint violation.
-   `P2025`: required record not found.
-   `P2003`: foreign key constraint failure.

These should be translated into meaningful application errors where
appropriate. Do not expose raw database errors or stack traces to
clients.

### Questions

**Q101. What is an error in JavaScript?**

An error is an object representing an exceptional condition that
interrupts normal execution or must be handled.

**Q102. What is the built-in Error class?**

It is JavaScript's standard class for representing errors. It provides
properties such as `message` and `stack`.

**Q103. Why create a custom AppError class?**

To attach application-specific information, such as an HTTP status code
and error code, to an error.

**Q104. Why do we use `extends Error`?**

It makes AppError inherit the standard Error behavior and properties.

**Q105. What does `super()` do?**

It calls the parent class constructor. In this example, `super(message)`
initializes the inherited error message.

**Q106. Why do we use `this`?**

`this` refers to the current object instance. We use it to store
properties on that instance.

**Q107. Why do we use `new AppError()`?**

Because `AppError` is a class, and `new` creates an instance of that
class.

**Q108. What is a stack trace?**

A stack trace shows the sequence of function calls that led to an error.
It helps developers debug the problem.

**Q109. Why centralize error handling?**

It avoids repeating response logic in every controller and helps keep
error responses consistent.

**Q110. What is the difference between operational and programming
errors?**

Operational errors are expected failures such as invalid input or a
missing record. Programming errors are unexpected bugs such as accessing
an undefined property.

**Q111. Why should we not return every error as HTTP 500?**

Because different failures have different meanings. For example, invalid
input is usually 400, missing authentication is 401, and a missing
record is 404.

**Q112. What is the difference between 400, 401, 403, 404, 409, and
500?**

-   400: invalid or malformed request.
-   401: authentication is missing or invalid.
-   403: authenticated user is not allowed to perform the action.
-   404: requested resource was not found.
-   409: conflict with the current resource state, such as a duplicate
    unique value.
-   500: unexpected server-side failure.

**Q113. What does Prisma P2002 mean?**

It indicates a unique constraint violation, such as trying to create a
record with an email that already exists.

**Q114. What does Prisma P2025 mean?**

It indicates that an operation depended on a required record that could
not be found.

**Q115. What does Prisma P2003 mean?**

It indicates a foreign key constraint failure.

**Q116. Should the API return stack traces to users?**

No. Stack traces may expose internal implementation details. They should
be logged securely for developers, not returned in production API
responses.

------------------------------------------------------------------------

# 10. Prisma ORM

## 10.1 What is an ORM?

ORM means Object-Relational Mapping. It allows application code to work
with relational database records through programming-language objects
and methods.

## 10.2 What is Prisma?

Prisma is a database toolkit and ORM commonly used with Node.js and
TypeScript. Prisma Client provides generated methods for querying and
changing database records.

Typical Prisma schema example:

``` prisma
model User {
  id        String   @id @default(uuid())
  email     String   @unique
  username  String
  createdAt DateTime @default(now())
}
```

This is an illustrative model. Your actual project schema may use
different names, types, relations, and defaults.

## 10.3 Common Prisma methods

### Create

``` javascript
const user = await prisma.user.create({
    data: {
        email: "user@example.com",
        username: "player"
    }
});
```

Creates a new record.

### Read one unique record

``` javascript
const user = await prisma.user.findUnique({
    where: { email: "user@example.com" }
});
```

Finds a record using a unique selector.

### Read the first matching record

``` javascript
const user = await prisma.user.findFirst({
    where: { username: "player" }
});
```

Returns the first matching record, or `null`.

### Read many records

``` javascript
const users = await prisma.user.findMany({
    where: { username: { contains: "play" } }
});
```

Returns an array of matching records.

### Update

``` javascript
const user = await prisma.user.update({
    where: { id: userId },
    data: { username: "new-name" }
});
```

Updates a record identified by a unique selector.

### Update many

``` javascript
const result = await prisma.user.updateMany({
    where: { active: false },
    data: { active: true }
});
```

Updates all matching records and returns a count.

### Delete

``` javascript
const user = await prisma.user.delete({
    where: { id: userId }
});
```

Deletes one record identified by a unique selector.

### Delete many

``` javascript
const result = await prisma.user.deleteMany({
    where: { active: false }
});
```

Deletes all matching records and returns a count.

### Count

``` javascript
const count = await prisma.user.count({
    where: { active: true }
});
```

Counts matching records.

### Select

``` javascript
const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
        id: true,
        email: true,
        username: true
    }
});
```

Returns only selected fields.

### Include

``` javascript
const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
        posts: true
    }
});
```

Loads related records as well as the main record.

## 10.4 Prisma method comparison

  Method           Purpose
  ---------------- ------------------------------------
  `create()`       Create one record
  `createMany()`   Create multiple records
  `findUnique()`   Find by a unique selector
  `findFirst()`    Find the first matching record
  `findMany()`     Find multiple records
  `update()`       Update one record
  `updateMany()`   Update multiple records
  `upsert()`       Update if found, otherwise create
  `delete()`       Delete one record
  `deleteMany()`   Delete multiple records
  `count()`        Count matching records
  `aggregate()`    Calculate aggregate values
  `groupBy()`      Group records and calculate values

### Questions

**Q117. What is Prisma?**

Prisma is an ORM/database toolkit that allows our Node.js backend to
interact with the database through generated client methods.

**Q118. What is an ORM?**

An ORM maps relational database concepts to objects and methods in
application code.

**Q119. Why use Prisma instead of writing SQL manually for every
query?**

It provides a convenient, typed API, generated client methods, schema
management, and migration tooling. Raw SQL is still possible when
needed.

**Q120. What is Prisma Client?**

It is the generated query client used by application code to read and
modify database records.

**Q121. What is `schema.prisma`?**

It is the Prisma schema file. It defines data models, fields, relations,
and configuration such as the datasource and generator.

**Q122. What does `@id` mean?**

It marks a field as the primary key of a model.

**Q123. What does `@unique` mean?**

It adds a uniqueness constraint to a field.

**Q124. What does `@default()` mean?**

It defines a default value for a field when a value is not explicitly
provided.

**Q125. What is a primary key?**

A primary key uniquely identifies each row in a table.

**Q126. What is a foreign key?**

A foreign key references a key in another table and helps enforce
referential integrity.

**Q127. What is the difference between `findUnique` and `findFirst`?**

`findUnique` requires a unique selector. `findFirst` can filter using
non-unique conditions and returns the first match.

**Q128. What is the difference between `findFirst` and `findMany`?**

`findFirst` returns one matching record or `null`. `findMany` returns an
array of matching records.

**Q129. What is the difference between `select` and `include`?**

`select` chooses which fields or relations to return. `include` loads
specified relations along with the default scalar fields of the model.

**Q130. What is `upsert`?**

It performs an update if a matching record exists, or creates a record
if it does not.

**Q131. What does `where` do?**

It specifies the condition used to find or modify records.

**Q132. What does `data` do?**

It specifies the values to create or update.

**Q133. What does `await` do in a Prisma query?**

Prisma queries return Promises. `await` waits for the query result
inside an async function before continuing that function.

**Q134. What happens if `findUnique` does not find a record?**

It returns `null`. The application should check for that case before
using the result.

**Q135. What happens if `update` cannot find the required record?**

Prisma normally throws a known request error, commonly P2025. The
application can map it to a 404 AppError.

**Q136. What is a Prisma transaction?**

A transaction groups multiple database operations so they succeed or
fail together according to the transaction's guarantees.

**Q137. Why use a transaction?**

To preserve consistency when several related database operations must be
treated as one logical operation.

**Q138. What is a relation in Prisma?**

A relation represents an association between models, such as one user
having many posts.

**Q139. What is Prisma Migrate?**

It is Prisma's migration tool for managing versioned database schema
changes.

**Q140. What is Prisma Studio?**

It is a graphical interface for viewing and editing database records.

------------------------------------------------------------------------

# 11. PostgreSQL

## 11.1 What is PostgreSQL?

PostgreSQL is an open-source relational database management system. It
stores structured data in tables and supports SQL, constraints, indexes,
transactions, and relations.

### Questions

**Q141. What is PostgreSQL?**

PostgreSQL is an open-source relational database system that stores data
in tables and uses SQL to query and manage it.

**Q142. What is a relational database?**

It stores data in tables that can be connected through relationships
such as primary keys and foreign keys.

**Q143. What is a table?**

A table stores records in rows and attributes in columns.

**Q144. What is a row?**

A row represents one record in a table.

**Q145. What is a column?**

A column represents an attribute shared by records in a table.

**Q146. What is SQL?**

SQL stands for Structured Query Language. It is used to define, query,
and modify relational database data.

**Q147. What is a primary key?**

A primary key uniquely identifies a row.

**Q148. What is a foreign key?**

A foreign key links a row to a referenced row in another table,
enforcing a relationship.

**Q149. What is a UNIQUE constraint?**

It prevents duplicate values in the constrained column or combination of
columns.

**Q150. What is NOT NULL?**

It prevents a column from storing a NULL value.

**Q151. What is an index?**

An index is a data structure that can speed up data retrieval for
certain queries, at the cost of storage and additional work during
writes.

**Q152. Why not create an index on every column?**

Indexes consume storage and can slow down inserts, updates, and deletes.
They should be chosen based on query patterns.

**Q153. What is a JOIN?**

A JOIN combines rows from related tables based on a matching condition.

**Q154. What is the difference between INNER JOIN and LEFT JOIN?**

INNER JOIN returns matching rows from both sides. LEFT JOIN returns all
rows from the left table and matching rows from the right, with NULL
values where there is no match.

**Q155. What is a database transaction?**

A transaction is a group of operations treated as one logical unit. It
follows ACID principles.

**Q156. What does ACID mean?**

-   Atomicity: all operations succeed or the transaction is rolled back.
-   Consistency: constraints and rules remain satisfied.
-   Isolation: concurrent transactions are controlled to avoid invalid
    interference.
-   Durability: committed changes persist.

**Q157. What is NULL?**

NULL represents missing or unknown data. It is not the same as zero or
an empty string.

**Q158. What is the difference between DELETE, TRUNCATE, and DROP?**

-   DELETE removes selected rows and can use a WHERE clause.
-   TRUNCATE removes all rows from a table efficiently.
-   DROP removes the database object itself, such as a table.

**Q159. What is database normalization?**

Normalization organizes data to reduce unnecessary duplication and
update anomalies.

**Q160. What is a one-to-many relationship?**

One record in a table can be associated with multiple records in another
table, such as one user having many sessions.

------------------------------------------------------------------------

# 12. HTTP, REST, CORS, and Nginx

## 12.1 HTTP

HTTP is an application-layer protocol used for communication between
clients and servers.

### Questions

**Q161. What is HTTP?**

HTTP is a request-response protocol used by clients and servers to
exchange resources and data.

**Q162. What is the difference between HTTP and HTTPS?**

HTTPS is HTTP protected by TLS encryption and authentication. It
protects data in transit.

**Q163. What is the difference between GET and POST?**

GET requests a resource or representation. POST submits data for
processing, often creating a resource or triggering an operation.

**Q164. What is the difference between PUT and PATCH?**

PUT generally replaces a resource representation. PATCH applies a
partial modification.

**Q165. What is a request header?**

A header carries metadata about an HTTP request, such as content type or
authorization information.

**Q166. What is a response header?**

A response header carries metadata about the server response, such as
content type or cookie instructions.

**Q167. What is JSON?**

JSON is a lightweight text format for representing structured data.

**Q168. What is REST?**

REST is an architectural style for designing networked APIs around
resources and standard HTTP semantics.

**Q169. What does stateless mean in REST?**

Each request should contain the information needed to process it. The
server does not rely on hidden client context from a previous request to
understand the current request.

## 12.2 CORS

CORS means Cross-Origin Resource Sharing. It is a browser security
mechanism that controls whether frontend JavaScript from one origin can
access responses from another origin.

An origin is the combination of scheme, host, and port.

For example, these are different origins:

``` text
http://localhost:3000
http://localhost:4000
```

### Questions

**Q170. What is CORS?**

CORS is a browser mechanism that allows a server to specify which
origins may access its resources through browser-based cross-origin
requests.

**Q171. Why do we need CORS?**

If the frontend and backend have different origins, the browser may
block frontend JavaScript from reading the backend response unless the
server returns suitable CORS headers.

**Q172. What is a preflight request?**

It is an OPTIONS request that the browser may send before certain
cross-origin requests to check whether the actual request is allowed.

**Q173. What does `credentials: true` mean in CORS configuration?**

It allows the server to indicate that credentialed cross-origin requests
are permitted. The client must also opt in to sending credentials, and
the server must specify an allowed origin rather than `*` for
credentialed CORS.

**Q174. Does CORS protect the API from all non-browser clients?**

No. CORS is enforced by browsers. It is not authentication and does not
stop curl, Postman, or other direct HTTP clients.

**Q175. Is CORS the same as CSRF protection?**

No. CORS controls browser access to cross-origin responses. CSRF
protection prevents unwanted authenticated actions triggered from
another site.

## 12.3 Nginx

**Q176. What is Nginx?**

Nginx is a web server that can also work as a reverse proxy, load
balancer, and static-file server.

**Q177. Why use Nginx as a reverse proxy?**

It can receive public traffic and forward requests to internal backend
services. It can also centralize routing and TLS configuration.

**Q178. If Nginx proxies frontend and backend through one public origin,
does that change CORS behavior?**

It can make browser requests same-origin if the public scheme, host, and
port are the same. The internal containers may still communicate over
separate network addresses.

------------------------------------------------------------------------

# 13. Security questions

**Q179. What is XSS?**

Cross-Site Scripting is a vulnerability where an attacker causes
malicious script to execute in another user's browser.

**Q180. What is CSRF?**

Cross-Site Request Forgery tricks a browser into sending an unwanted
request to a site where the user is authenticated.

**Q181. Does HttpOnly prevent CSRF?**

No. HttpOnly prevents JavaScript from reading the cookie, but the
browser may still send the cookie automatically. CSRF defenses and
appropriate SameSite settings are still important.

**Q182. What is SQL injection?**

SQL injection occurs when untrusted input is interpreted as part of an
SQL command. Parameterized queries and safe ORM query construction help
prevent it.

**Q183. Does using Prisma automatically make every query safe?**

No. Standard Prisma query methods parameterize values, but unsafe raw
SQL or poorly constructed application logic can still introduce
vulnerabilities.

**Q184. Why validate input?**

To reject malformed or unexpected data before it reaches business logic
or the database.

**Q185. What is rate limiting?**

Rate limiting restricts how frequently a client can make requests. It
helps protect sensitive endpoints such as login and OTP verification
from brute-force attempts.

**Q186. What is brute force?**

It is an attack that tries many possible passwords or codes until one
succeeds.

**Q187. What is least privilege?**

Users and services should receive only the permissions they need to
perform their tasks.

**Q188. Why protect environment variables?**

They may contain secrets such as JWT signing keys and database
credentials. If exposed, attackers may gain access to the system.

**Q189. Why should sensitive data be excluded from logs?**

Logs may be accessible to operators or monitoring systems. Logging
passwords, tokens, or TOTP secrets can expose accounts.

**Q190. What is password spraying?**

An attacker tries a small number of common passwords against many
accounts rather than many passwords against one account.

**Q191. What is account enumeration?**

It occurs when an attacker can determine whether an account exists from
differences in API responses. Consistent error messages can reduce this
risk, while still keeping useful internal logs.

**Q192. Why use HTTPS with cookies?**

HTTPS protects cookies and other request data while they travel across
the network. The Secure cookie attribute helps ensure cookies are sent
only over HTTPS.

------------------------------------------------------------------------

# 14. Testing and debugging

## 14.1 Jest

Jest is a JavaScript testing framework. It supports assertions, mocks,
spies, and test organization.

Example:

``` javascript
test("adds two numbers", () => {
    expect(2 + 3).toBe(5);
});
```

### Questions

**Q193. What is Jest?**

Jest is a JavaScript testing framework used to run automated tests and
verify application behavior.

**Q194. What is a unit test?**

A unit test checks a small unit of code in isolation.

**Q195. What is an integration test?**

An integration test checks whether multiple parts of an application work
together correctly.

**Q196. What is an end-to-end test?**

It tests a complete user flow through the system, as close as practical
to real usage.

**Q197. What is mocking?**

Mocking replaces a dependency with a controlled fake implementation so a
test can focus on the code being tested.

**Q198. Why mock Prisma in controller tests?**

It allows tests to control database results without depending on a real
database for every test.

**Q199. What is Supertest?**

Supertest is a library used to test HTTP servers and API endpoints.

**Q200. What should you test in authentication?**

Valid login, invalid password, unknown account, missing token, invalid
token, expired token, logout behavior, and 2FA success/failure paths,
depending on the implemented features.

**Q201. What should you test in user management?**

Successful profile retrieval/update, missing user, invalid input,
unauthorized access, and attempts to modify fields the user is not
allowed to change.

**Q202. Why test error cases, not only successful cases?**

Because robust APIs must behave correctly when inputs are invalid,
records are missing, permissions are insufficient, or dependencies fail.

**Q203. What is a test mock?**

A mock is a controlled replacement for a real dependency. It can also
record how it was called.

**Q204. What is the difference between `toBe` and `toEqual` in Jest?**

`toBe` checks strict identity/value equality. `toEqual` checks deep
equality of object or array contents.

------------------------------------------------------------------------

# 15. Docker and deployment

**Q205. What is Docker?**

Docker is a platform for building and running applications in
containers.

**Q206. What is a Docker image?**

An image is a packaged template containing the filesystem and
configuration needed to create a container.

**Q207. What is a container?**

A container is an isolated running instance created from an image.

**Q208. What is Docker Compose?**

Docker Compose defines and runs multi-container applications using a
YAML configuration file.

**Q209. Why use Docker Compose in a project like ft_transcendence?**

It can coordinate services such as the frontend, backend, database, and
reverse proxy.

**Q210. What is a Docker volume?**

A volume provides persistent storage that exists independently of a
container's writable layer.

**Q211. Why use volumes for PostgreSQL?**

To preserve database data when a database container is recreated or
replaced.

**Q212. What is a Docker network?**

It allows containers to communicate with each other using network
connectivity and service names.

**Q213. Does `depends_on` always mean the database is ready?**

No. It controls startup ordering, but readiness may require a health
check and an appropriate condition or retry logic.

**Q214. What is the difference between a port and a container port?**

A container port is exposed inside the container's network. A published
host port maps traffic from the host to a container port.

------------------------------------------------------------------------

# 16. Code-reading questions

These are especially important because a jury may open your code and ask
you to explain individual lines.

## 16.1 Express

**Q215. What does this line do?**

``` javascript
const app = express();
```

It creates an Express application instance.

**Q216. What does this do?**

``` javascript
app.use(express.json());
```

It registers middleware that parses JSON request bodies.

**Q217. What does this do?**

``` javascript
app.use("/api/users", userRoutes);
```

It mounts the user router under the `/api/users` path.

**Q218. What is the purpose of `return next(error)`?**

It forwards the error to Express error-handling middleware and returns
from the current function to avoid continuing the current handler.

## 16.2 JWT

**Q219. Explain this line.**

``` javascript
const token = req.cookies.token;
```

It reads the `token` cookie from the incoming request. This requires
cookie-parsing middleware to have populated `req.cookies`.

**Q220. Explain this line.**

``` javascript
const decoded = jwt.verify(token, process.env.JWT_SECRET);
```

It verifies the JWT using the configured secret and returns the verified
payload if validation succeeds.

**Q221. Explain this line.**

``` javascript
req.user = decoded;
```

It attaches the verified token payload to the request so later handlers
can access the authenticated user's claims.

**Q222. Why is `jwt.verify()` inside `try/catch`?**

Because verification can throw an error when the token is malformed, has
an invalid signature, or has expired.

## 16.3 AppError

**Q223. Explain this line.**

``` javascript
class AppError extends Error
```

It defines a custom error class that inherits from JavaScript's built-in
Error class.

**Q224. Explain this line.**

``` javascript
super(message);
```

It calls the parent Error constructor to initialize the message and
inherited error behavior.

**Q225. Why use `new AppError(...)`?**

Because a class must be instantiated with `new` to create an object
instance.

## 16.4 Prisma

**Q226. Explain this query.**

``` javascript
const user = await prisma.user.findUnique({
    where: { id: userId }
});
```

It asks Prisma to find one user using a unique ID and waits for the
database result.

**Q227. Explain this query.**

``` javascript
const user = await prisma.user.update({
    where: { id: userId },
    data: { username: newUsername }
});
```

It updates the username of the user identified by the unique ID.

**Q228. Why check whether the returned user is null?**

A read query may not find a matching record. The controller or service
must handle that case before accessing its properties.

## 16.5 TOTP

**Q229. What is the purpose of generating a secret?**

The secret is the shared key used by the backend and authenticator app
to generate and verify TOTP codes.

**Q230. What is the purpose of verifying a submitted token?**

It checks whether the code submitted by the user is valid for the secret
and allowed time window.

------------------------------------------------------------------------

# 17. Scenario-based jury questions

Do not memorize only definitions. The jury may ask what happens in a
real situation.

**Q231. A user sends a request without a JWT cookie. What happens?**

The authentication middleware cannot find the token. It should reject
the request, usually with HTTP 401, and forward an authentication error
to the centralized handler.

**Q232. A user sends an expired JWT. What happens?**

JWT verification fails because the token has expired. The backend should
reject the request and return an appropriate 401 response.

**Q233. A user changes the JWT payload manually. What happens?**

The signature no longer matches the modified payload, so verification
should fail.

**Q234. A user changes the user ID in the request body to another user's
ID. Is that enough to access the other profile?**

No. The backend must enforce ownership using the verified identity and
authorization rules. It must not trust the ID supplied by the client.

**Q235. Two users register with the same email at almost the same time.
What prevents duplicates?**

Application checks help, but the database unique constraint is the final
protection against duplicate values. The backend should handle the
resulting unique-constraint error, such as Prisma P2002.

**Q236. The user updates a profile for an ID that does not exist. What
should happen?**

The backend should handle the missing record and return an appropriate
not-found response, commonly 404.

**Q237. The database is unavailable. What should the API do?**

It should handle the database failure safely, return an appropriate
server error, and log enough information for debugging without exposing
secrets or internal details.

**Q238. The user enters a wrong TOTP code. What should happen?**

The backend should reject the verification, avoid creating a fully
authenticated session, and apply appropriate rate limiting.

**Q239. The user's phone clock is slightly different from the server
clock. What can happen?**

The generated TOTP codes may not match. A carefully configured small
verification window can tolerate limited clock drift.

**Q240. What if someone steals the TOTP secret?**

They may be able to generate valid codes. The secret must be protected
at rest and in transit, never exposed in normal profile responses or
logs, and access should be restricted.

**Q241. What if a user logs out but still has a copied JWT?**

Clearing the browser cookie removes it from that browser's future
requests. A copied token can remain valid until expiration unless the
backend implements revocation or another server-side session mechanism.

**Q242. What if the frontend and backend use different ports?**

They are different origins. Browser requests may need correct CORS
configuration, and cookie-based requests require the client and server
to configure credentials appropriately. Cookie SameSite and Secure rules
also matter.

**Q243. What if CORS allows every origin?**

That may expose the API to unwanted browser origins, especially if
credentials or sensitive operations are involved. Use a deliberate
origin allowlist.

**Q244. What if a controller forgets to return after sending a
response?**

The code may continue executing and attempt to send another response,
potentially causing a headers-already-sent error.

**Q245. What if middleware forgets to call `next()`?**

The request may hang unless the middleware sends a response.

**Q246. What if you call `next(error)`?**

Express forwards the error to error-handling middleware.

**Q247. What if Prisma `update()` throws P2025?**

The service or centralized error mapping can convert it into a
meaningful not-found application error.

**Q248. What if the frontend sends an unexpected field such as
`isAdmin: true` during profile update?**

The backend should reject or ignore fields that are not on the allowed
update list. It must never trust client-supplied privileged fields.

**Q249. What if a user disables 2FA without proving their identity?**

An attacker with access to an active session might remove an important
security factor. Sensitive security changes should require appropriate
re-authentication or verification.

**Q250. What if the same TOTP code is submitted repeatedly?**

TOTP is time-based, so a code may remain valid during its time step.
Replay prevention can be added by tracking accepted time steps or
another suitable mechanism. Do not claim replay prevention unless it is
implemented.

------------------------------------------------------------------------

# 18. Quick revision sheet

  Concept          Short answer
  ---------------- ---------------------------------------------
  Node.js          JavaScript runtime outside the browser
  V8               JavaScript engine
  Express          Node.js web framework
  Middleware       Function in the request-response chain
  `next()`         Passes control onward
  Controller       Handles HTTP request and response
  Authentication   Verifies identity
  Authorization    Checks permissions
  JWT              Signed token format
  HttpOnly         Prevents JavaScript from reading a cookie
  Secure cookie    Sent only over HTTPS
  SameSite         Controls cross-site cookie sending
  2FA              Two different authentication factors
  TOTP             Time-based one-time password
  otplib           HOTP/TOTP library
  AppError         Custom application error class
  ORM              Maps application objects to relational data
  Prisma           ORM/database toolkit
  Migration        Versioned database schema change
  PostgreSQL       Relational database
  Primary key      Uniquely identifies a row
  Foreign key      References a row in another table
  Index            Can speed up reads
  Transaction      Groups operations atomically
  CORS             Browser cross-origin access mechanism
  Nginx            Web server / reverse proxy
  Jest             JavaScript testing framework
  Supertest        HTTP endpoint testing library
  Docker           Container platform
  Docker Compose   Runs multi-container applications

## HTTP status codes to know

  Status   Meaning
  -------- ----------------------------------------
  200      OK
  201      Created
  204      No Content
  400      Bad Request
  401      Unauthorized / authentication required
  403      Forbidden
  404      Not Found
  409      Conflict
  422      Unprocessable Content
  429      Too Many Requests
  500      Internal Server Error
  503      Service Unavailable

## Prisma error codes to know

  Code    Meaning
  ------- -------------------------------
  P2002   Unique constraint failed
  P2003   Foreign key constraint failed
  P2025   Required record not found

------------------------------------------------------------------------

# 19. Mock defense questions

Practice answering these aloud in English without reading the answers.

## Round 1 --- Fundamentals

1.  What is Node.js?
2.  What is Express.js?
3.  What is middleware?
4.  What is the Event Loop?
5.  What is asynchronous programming?
6.  What is the difference between `require` and `import`?
7.  What is the difference between a route and a controller?
8.  What happens when a request reaches your backend?

## Round 2 --- Your authentication implementation

9.  Explain your registration flow.
10. Explain your login flow.
11. How do you store passwords?
12. How do you verify a password?
13. What happens if the email already exists?
14. How do you generate a JWT?
15. What information do you put in the JWT payload?
16. Why do you use an HttpOnly cookie?
17. How does your authentication middleware work?
18. What happens if the token is invalid?
19. How does logout work?
20. Does clearing a cookie revoke a copied JWT?

## Round 3 --- 2FA / TOTP

21. What is two-factor authentication?
22. What is TOTP?
23. How does TOTP work?
24. What is the shared secret?
25. What is otplib?
26. Why do you generate a QR code?
27. What is an `otpauth://` URI?
28. How does the backend verify the code?
29. What happens when the code is wrong?
30. What happens if the user loses the authenticator device?
31. How do you protect the TOTP secret?
32. What is the difference between HOTP and TOTP?

## Round 4 --- Authorization and security

33. What is the difference between authentication and authorization?
34. What is the difference between 401 and 403?
35. How do you protect a private route?
36. How do you ensure a user can only update their own profile?
37. What is XSS?
38. What is CSRF?
39. Does HttpOnly prevent CSRF?
40. What is CORS?
41. What is the difference between CORS and SameSite?
42. Why do we need HTTPS?
43. Why should we rate-limit login and 2FA endpoints?

## Round 5 --- AppError

44. Why did you create AppError?
45. Why does AppError extend Error?
46. What does `super(message)` do?
47. What does `this` refer to?
48. Why do you need `new`?
49. How does centralized error handling work?
50. What is the difference between 404 and 500?
51. What is Prisma P2002?
52. What is Prisma P2025?
53. Why should you not expose stack traces?

## Round 6 --- Prisma and PostgreSQL

54. What is an ORM?
55. Why did you use Prisma?
56. What is PostgreSQL?
57. What is a Prisma model?
58. What is a primary key?
59. What is a foreign key?
60. What does `@unique` do?
61. What is the difference between `findUnique` and `findFirst`?
62. What is the difference between `findFirst` and `findMany`?
63. What is the difference between `select` and `include`?
64. What is `upsert`?
65. What is a migration?
66. Why do we need migrations?
67. What is the difference between `prisma migrate dev` and
    `prisma migrate deploy`?
68. What is Prisma Client?
69. What is a database transaction?
70. What are ACID properties?
71. What is an index?
72. What is a JOIN?

## Round 7 --- Project and debugging

73. Why are frontend and backend separated?
74. Why use Nginx?
75. Why use Docker?
76. What is a Docker image?
77. What is a container?
78. How do containers communicate?
79. How do you test your endpoints?
80. What is Jest?
81. What is Supertest?
82. Why mock Prisma?
83. What happens if the database is unavailable?
84. What happens if a middleware does not call `next()`?
85. How would you debug a 500 error?
86. What would you improve in your authentication system?

------------------------------------------------------------------------

# 20. Prisma migrations --- commands you should understand

The exact commands depend on the Prisma version and project setup.
Common Prisma CLI workflows include:

``` bash
# Generate Prisma Client
npx prisma generate

# Create and apply a migration during development
npx prisma migrate dev --name init

# Apply existing migrations in a deployment environment
npx prisma migrate deploy

# Open Prisma Studio
npx prisma studio

# Validate the Prisma schema
npx prisma validate

# Format the Prisma schema
npx prisma format
```

### Migration questions

**What is a migration?**

A migration is a versioned description of a database schema change. It
allows the team to apply schema changes in a controlled and repeatable
way.

**Why not just edit the database manually?**

Manual changes are difficult to reproduce across team members and
environments. Migrations document the changes and make them repeatable.

**What is the difference between `migrate dev` and `migrate deploy`?**

`migrate dev` is intended for development: it creates and applies
migrations and may use a shadow database to detect schema changes.
`migrate deploy` applies already-created migrations in deployment
environments; it does not create new migrations.

**What is the difference between `db push` and `migrate`?**

`db push` synchronizes the schema without creating migration history
files. Migrations provide versioned, reviewable schema changes and are
generally preferable for a team project with controlled deployments.

**What is a shadow database?**

Prisma Migrate can use a separate temporary database in development to
evaluate schema changes and migration history without changing the main
database during that evaluation.

------------------------------------------------------------------------

# 21. Final defense strategy

1.  Be able to draw the request lifecycle from the browser to Express,
    Prisma, and PostgreSQL.
2.  Explain your actual registration, login, logout, and profile flows
    from your code.
3.  Explain where the JWT is created, where the cookie is set, and where
    the cookie is verified.
4.  Explain exactly when the 2FA secret is generated, stored, confirmed,
    and verified.
5.  Know the difference between authentication and authorization.
6.  Be able to explain every line of your AppError class and error
    middleware.
7.  Know the Prisma methods used in your own controllers and services.
8.  Know which migrations exist and what schema changes they introduce.
9.  Be honest about limitations. If a feature is not implemented, say so
    and explain how you would implement it.
10. Practice short answers first, then expand when the jury asks
    follow-up questions.

## Official documentation

-   Node.js: https://nodejs.org/en/learn
-   Express: https://expressjs.com/en/guide/
-   JSON Web Tokens: https://www.jwt.io/introduction
-   otplib: https://otplib.yeojz.dev/
-   TOTP standard (RFC 6238): https://www.rfc-editor.org/rfc/rfc6238
-   Prisma: https://www.prisma.io/docs
-   Prisma Client reference:
    https://www.prisma.io/docs/orm/prisma-client
-   Prisma Migrate: https://www.prisma.io/docs/orm/prisma-migrate
-   PostgreSQL: https://www.postgresql.org/docs/
-   Jest: https://jestjs.io/docs/getting-started
-   Supertest: https://github.com/ladjs/supertest
-   Docker: https://docs.docker.com/
-   MDN HTTP: https://developer.mozilla.org/en-US/docs/Web/HTTP

------------------------------------------------------------------------

**Reminder:** This document is a preparation guide, not a substitute for
reading your own source code. The strongest defense is to explain the
exact implementation, the reason behind each decision, and what happens
in both success and failure cases.
