require("dotenv").config();
const app = require("./app");

const PORT = process.env.PORT;

const http = require("http");
const socket = require("socket.io");
const cookie = require("cookie");
const jwt = require("jsonwebtoken");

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
        
   }
   catch (error) {
      console.log("JWT is invalid");
      socket.disconnect(true); // Disconnect the socket if the JWT is invalid
   }

});

httpServer.listen(PORT);