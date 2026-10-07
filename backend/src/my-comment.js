require("dotenv").config();
const app = require("./app");
// const express = require("express");
// const app = express();


const PORT = process.env.PORT;

// app.listen(PORT, () => {
//    console.log(`✅ Server running on http://localhost:${PORT}`);
// });



/*
What app.listen() actually does behind the scenes:
const http = require('http');
const server = http.createServer(app); // 'app' is your Express app // create him in background
server.listen(PORT);
------------------ HTTP Server ------------------------
An HTTP Server is a program running on a computer that:

Opens a Socket Port (like port 80, 8080, or 3000) on the Operating System to listen for network packets.

Understands HTTP Protocol: Parses raw incoming TCP network bytes into clean text according to the HTTP rules (extracting the Method like GET/POST, the URL like /users, and the Headers).

Executes your handler code: Hands off those parsed details to your Express functions (req, res).

Formats the Output: Converts your res.send() or res.json() back into raw HTTP network packets and sends them over the internet to the client.
*/

/* 
   + need create http server to use socket.io with express app (express app (app.listen) is creating http server in background, but we need to create it manually to use socket.io)
   + need to create socket.io server and attach it to the http server beacuse need craete chat real time.
*/

const http = require("http");
const socket = require("socket.io");

const httpServer = http.createServer(app);
/*
const httpServer = http.createServer();

    What happens: The server starts and listens on your port, but it has no handler for HTTP requests.

    The Result: When someone sends an HTTP request (like GET /api/users), the server accepts the connection, but it doesn't know what to do. The client's request will hang indefinitely until it times out.
*/

const server = socket.Server;
const io = new server(httpServer);


// io = the Socket.IO server
// socket = server-side Socket object representing the connected client

io.on("connection", (socket) => { // (socket) is = object representing the connected client

   console.log("a user connected");
   console.log("Socket ID:", socket.id);
   console.log("Handshake data:", socket.handshake);
   console.log("Cookies:", socket.handshake.headers.cookie);
   console.log("Headers:", socket.handshake.headers);
   console.log("-----------------------------------");
   const cookies = socket.handshake.headers.cookie;
   console.log("Cookies from handshake headers:", cookies);

   //  socket.on("chat:send", (message) => {

   //      console.log("Received message from client:", message);

   //      // io.to("PpC3Xsn0FtmdurhGAAAB").emit("chat:msg", message);
   //      socket.broadcast.emit("chat:msg", message);
   //  });
   

});

httpServer.listen(PORT);




























/*

STEP 1
Create Socket.IO connection
        ↓
STEP 2
Know which USER owns the connection
        ↓
STEP 3
Verify that user's JWT
        ↓
STEP 4
Attach user.id to socket
        ↓
STEP 5
Put socket into the user's room
        ↓
STEP 6
Use rooms for notifications/chat
        ↓
STEP 7
Add presence
        ↓
STEP 8
Add chat events

++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++


┌────────────────────────┐                   ┌────────────────────────┐
  │     Client (Browser)   │                   │    Backend (Server)    │
  ├────────────────────────┤                   ├────────────────────────┤
  │ 1. Sends email/password ─── POST /login ──►│ 2. Checks password in  │
  │                        │                   │    Database.           │
  │                        │                   │ 3. Generates JWT string│
  │ 4. Stores JWT string   │◄─── Returns JWT  ──┤    for user ID 'usr_42'│
  │    in memory/storage.  │                   │                        │
  │                        │                   │                        │
  │ 5. Sends JWT string    ─── Socket Connect ─► 6. Reads & verifies    │
  │    with every request. │   with JWT        │    JWT signature using │
  │                        │                   │    JWT_SECRET.         │
  │                        │                   │ 7. Knows: "Aha! This is│
  │                        │                   │    user usr_42!"       │
  └────────────────────────┴───────────────────┴────────────────────────┘

++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++

Method 1 (HTTPONLY): Store JWT in memory (recommended):

Backend sends:  Set-Cookie: token=eyJhbGci...; HttpOnly
                    ↓
Browser sees this header and AUTOMATICALLY:
  1. Stores the token in its internal cookie jar
  2. Marks it as HttpOnly (JS can't read it)
  3. On every future request to your domain,
     automatically adds:  Cookie: token=eyJhbGci... 
 ----------
Both methods send the token to the browser.
The difference is how: JSON body (JS can read it, XSS risk) vs Set-Cookie header
with HttpOnly flag (JS can't read it, safer). Backend always creates the token.
 ----------
++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++
    ------ JWT :> authentication mechanisms --------

(JWT is a method for proving the identity of the user)
JWT is a string created by the backend and given to the client,
which the client later presents so the server can authenticate the user.

------ Create JWT ---------------------------------------
use :>
   jwt.sign() takes your data (Payload) + a secret + options like({ expiresIn: '1h' } :> about lifetime to token) → returns a signed string (the JWT).

---- for create signature ---------------------------------------

JWT = Header.Payload.Signature

SIGNATURE = HMACSHA256(
  base64UrlEncode(header) + "." +
  base64UrlEncode(payload),
  secret
)
---------- JWT verification: ---------------------------------------
use :>
   jwt.verify() takes the JWT + the secret → returns the decoded Payload if valid, or throws an error if invalid.

The browser sends the complete JWT:
    Header.Payload.Signature

The server already has the secret(process.env.JWT_SECRET).

jwt.verify(token, secret) does the verification internally:

1. It reads the Header and Payload from the JWT.
2. It uses:
       Header + Payload + server secret
   with the JWT algorithm to calculate the signature that SHOULD exist.
3. It compares this new/expected signature with the Signature
   that came from the JWT.
4. If they match → the JWT is valid.
5. If they don't match → the JWT is invalid.

jwt.verify() takes 2 main arguments:
    jwt.verify(token, secret)

    token  = complete JWT received from the browser
    secret = server's secret

Return:
    valid JWT   → returns the decoded Payload
    invalid JWT → throws an error

Example:
    const payload = jwt.verify(token, secret);

After verification:
    payload.userId
    gives us the authenticated user's ID.


++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++

------ COOKIES : -----------------------------------------
socket.handshake =  gives us information associated with the connection/handshake,
including the request headers where the cookie can be found.


++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++++

1. User already exists
   user.id = 42

2. User logs in
   ↓
   Backend creates JWT

3. Backend gives JWT to browser
   ↓
   Browser stores JWT

4. Browser connects to Socket.IO
   ↓
   Browser sends JWT with the connection

5. SERVER receives JWT
   ↓
   SERVER verifies JWT
   ↓
   Is it valid?
      ├── NO  → reject
      └── YES
             ↓
6. SERVER gets user.id from the verified JWT
   user.id = 42

7. SERVER associates:
   socket.id = ABC123
   user.id   = 42

   ↓

   ABC123 → User 42

*/
/*
YOUR WORK
│
├── WebSockets (2 pts)
│   ├── 1. connection
│   ├── 2. authentication
│   ├── 3. user identity
│   ├── 4. user rooms
│   ├── 5. events
│   ├── 6. broadcasting
│   ├── 7. conversation rooms
│   ├── 8. chat messages
│   ├── 9. typing
│   ├── 10. read status
│   ├── 11. presence
│   ├── 12. notifications
│   └── 13. reconnection / REST synchronization
│
├── User interaction (2 pts)
│   ├── chat
│   ├── profiles
│   └── friends
│
└── Notifications (1 pt)
    └── real-time notification system
*/