require("dotenv").config();
const app = require("./app");

const PORT = process.env.PORT;

const http = require("http");
const socket = require("socket.io");
const cookie = require("cookie");
const jwt = require("jsonwebtoken");
const prisma = require("./config/prisma");

const httpServer = http.createServer(app);
const server = socket.Server;
const io = new server(httpServer);

io.on("connection", (socket) => {
   /*
      ------------------ SOCKET (object) -----------------
      The socket object contains information and functionality related to that client's Socket.IO connection.
   */

   console.log("a user connected");
   console.log("Socket ID:", socket.id);
   const cookies = socket.handshake.headers.cookie;
   console.log("Cookies from handshake headers:", cookies);
   const parsedCookies = cookie.parse(cookies || "");
   console.log("Parsed cookies:", parsedCookies);
   const token = parsedCookies.token;
   // console.log("Token:", token);
   try{
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      console.log("JWT is valid");
      console.log("Decoded payload:", decoded);
      socket.userId = decoded.userId; // "This connection belongs to user {userId}."
                                       // use him about :> "This message came through the connection belonging to user 42."
      /*
         ------------------ socket.userId -----------------
         We put userId on the server-side socket object so that for any later event coming
         through that connection, the server knows which authenticated user is acting.
      */
      console.log("User ID from token:", socket.userId);
      /*
         ------------------ ROOM -----------------
         A Socket.IO room is a server-side group of socket connections,
         allowing the server to send an event to all those connections together.
         ------------------ socket.join(room) -----------------
         socket.join(room) adds this socket connection to the specified room.
      */
      socket.join(`user:${socket.userId}`);


      socket.on("conversation:open", async (data) => {
      // async allows this function to use await.
      // await waits for Prisma's search result before continuing.
      
         const current_userId = socket.userId;
      
         if (!data || !data.targetUserId) {
            console.log("conversation:open event missing targetUserId");
            return;
         }
      
         const target_userId = data.targetUserId;
      
         try {
            // 1. Search for a conversation containing BOTH users.
            let conversation = await prisma.conversation.findFirst({
               where: {
                  AND: [ // is = && 
                     {
                        participants: {
                           some: { // some = at least one participant matches
                              userId: current_userId
                           }
                        }
                     }
                     ,
                     {
                        participants: {
                           some: {
                              userId: target_userId
                           }
                        }
                     }
                  ]
               }
            });
         
            // 2. Report whether a conversation was found.
            if (!conversation) {
               // 1. Create Conversation
               const  new_conversation = await prisma.conversation.create({
                  data: {}
               });

               // 2. Create current user's participant record
               await prisma.conversationParticipant.create({
                  data: {
                     conversationId: new_conversation.id,
                     userId: current_userId
                  }
               });

               // 3. Create target user's participant record
               await prisma.conversationParticipant.create({
                  data: {
                     conversationId: new_conversation.id,
                     userId: target_userId
                  }
               });
               conversation = new_conversation;
            }
            // now i have i have conversation new or old so what next 
            socket.join(`conv:${conversation.id}`);
            socket.emit("conversation:opened", {
               conversationId: conversation.id,
            });

            // socket.on("chat:send", (data) =>{
            //    io.to(data.convid).emit("msg:room", data.text);
            // })
         
         } catch (error) {
            console.error("Error handling conversation:open:", error);
         }
      });

           
   }
   catch (error) {
      console.log("JWT is invalid");
      socket.disconnect(true); // Disconnect the socket if the JWT is invalid
   }

});

httpServer.listen(PORT);
























































/*

--------------------------- API ---------------------------
--------------------------- API ---------------------------
The Technical Definition:
"An API is a set of defined functions or events created by the backend that lets two different pieces of software communicate safely."

Architecture:
[ Frontend React App ]  <─── Socket.IO / HTTP(express) ───►  [ Backend Node.js Server API ]

How it works:
1. The Frontend React App calls the Backend's API events/routes to send requests, ask for data, or perform actions.
2. The Backend's API receives those requests, checks permissions, talks to PostgreSQL via Prisma, and sends back responses or broadcasts events to the Frontend.

------------------- SOCKET.IO EVENTS -----------------
   Client → Server = chat:send
   Server → Client = chat:message 

   -------------------- SOCKET.IO ROOMS and CONVERSATIONS -----------------
                    io
             ┌──────┴──────┐
             │             │
          Room 1        Room 2
          conv:10       conv:20
          /    \         /    \
         A      B       C      D
   conv:10 or 20  = is name of room also use him for conversation.
--------------------------------------------------------------------------
STEP 1
User 5 clicks User 7
        │
        ▼
Frontend knows:
current user = 5
target user  = 7
        │
        ▼

STEP 2
Frontend tells Backend:
"I want to open chat with User 7"
        │
        ▼

STEP 3
Backend checks PostgreSQL:
"Does conversation between 5 and 7 already exist?"
        │
        ├──────── YES ────────┐
        │                     │
        └──────── NO          │
                  │           │
                  ▼           │
          Create conversation │
          ID = 42             │
                  │           │
                  └─────┬─────┘
                        ▼

STEP 4
Backend now has:
conversationId = 42
        │
        ▼

STEP 5
Socket.IO:
socket.join("conv:42")
        │
        ▼

STEP 6
User 5's socket is in:
Room "conv:42"

User 7's socket joins too:
Room "conv:42"
        │
        ▼

STEP 7
User 5 sends:
"Hello"
        │
        ▼
Backend
        │
        ├── Save message
        │   conversation_id = 42
        │
        └── Send real-time event
            to "conv:42"
                    │
                    ▼
             User 7 receives
                "Hello"
*/
/*
===================================================================================================
                                      POSTGRESQL DATABASE
===================================================================================================

  1. conversations TABLE
  -----------------------
  | id       | product_id | created_at          |
  |----------|------------|---------------------|
  | conv_101 | prod_99    | 2026-10-10 10:00:00 |  <-- Chat between Yassine & Salah
  | conv_102 | prod_88    | 2026-10-10 11:30:00 |  <-- Chat between Abdelali & Simo


  2. conversation_participants TABLE
  ----------------------------------
  | conversation_id | user_id       | last_read_at        |
  |-----------------|---------------|---------------------|
  | conv_101        | user_1 (Yassine) | 2026-10-10 10:05:00 |
  | conv_101        | user_2 (Salah)   | 2026-10-10 10:05:00 |
  |-----------------|---------------|---------------------|
  | conv_102        | user_3 (Abdelali)| 2026-10-10 11:35:00 |
  | conv_102        | user_4 (Simo)    | 2026-10-10 11:35:00 |


  3. messages TABLE
  ------------------
  | id    | conversation_id | sender_id      | content                    | created_at          |
  |-------|-----------------|----------------|----------------------------|---------------------|
  | msg_1 | conv_101        | user_1 (Yassine)| "Is the laptop available?"  | 2026-10-10 10:01:00 |
  | msg_2 | conv_101        | user_2 (Salah)  | "Yes, 5000 DH!"            | 2026-10-10 10:02:00 |
  |-------|-----------------|----------------|----------------------------|---------------------|
  | msg_3 | conv_102        | user_3 (Abdelali)| "Is the phone sold?"      | 2026-10-10 11:31:00 |
  | msg_4 | conv_102        | user_4 (Simo)   | "Still available brother!"  | 2026-10-10 11:32:00 |

===================================================================================================
*/
/*
+-----------------------------------------------------------------------------------+
| 1. YOUR CODE (JavaScript / Node.js)                                              |
|    - Runs in your backend (server.js).                                            |
|    - Speaks JavaScript: Objects, Arrays, variables.                               |
|    - Example: const text = "Is this item available?";                            |
+-----------------------------------------------------------------------------------+
                                          │
                                          │ You call: prisma.messages.create(...)
                                          ▼
+-----------------------------------------------------------------------------------+
| 2. PRISMA (The Translator / ORM)                                                  |
|    - Runs inside Node.js alongside your code.                                 |
|    - Listens to your JavaScript calls and turns them into raw SQL queries.   |
|    - Example generated SQL: INSERT INTO messages (content) VALUES ('Is this...'); |
+-----------------------------------------------------------------------------------+
                                          │
                                          │ Sends SQL over network/Docker connection
                                          ▼
+-----------------------------------------------------------------------------------+
| 3. POSTGRESQL (The Database Engine)                                              |
|    - A running service/program (often inside Docker in your project).        |
|    - Speaks ONLY SQL.                                                         |
|    - Processes the query and writes the bytes onto the hard disk.                 |
+-----------------------------------------------------------------------------------+
                                          │
                                          ▼
+-----------------------------------------------------------------------------------+
| 4. HARD DISK (Permanent File Storage)                                             |
|    - Actual files on your computer/server storage.                                |
|    - Keeps data saved even if you turn off your PC.                               |
+-----------------------------------------------------------------------------------+
*/
//hi git