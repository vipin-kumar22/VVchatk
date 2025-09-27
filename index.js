import express from "express";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { createServer } from "http";
import { Server } from "socket.io";
import dotenv from 'dotenv'
dotenv.config({debug:true})
const app = express();
const server = createServer(app);
const io = new Server(server);
const __dirname = dirname(fileURLToPath(import.meta.url));

const allUsers = {}; // { username: { username, id } }

app.use(express.static("public"));

app.get("/", (req, res) => {
  res.sendFile(join(__dirname, "/app/index.html"));
});

//  Socket.IO 
io.on("connection", (socket) => {
  

  // User joins
   socket.on("join-user", (username) => {

    //prevent duplicate usernames
    if (allUsers[username]) {
      socket.emit("username-taken");
      return;
    }

    allUsers[username] = { username, id: socket.id };

    // ✅ Save username to the socket for disconnect handling
    socket.username = username;

    io.emit("joined", allUsers);
   
  });

  // Handle offer
  socket.on("offer", ({ from, to, offer }) => {
    if (allUsers[to]) {
      io.to(allUsers[to].id).emit("offer", { from, offer });
    } 
  });

  // Handle answer
  socket.on("answer", ({ from, to, answer }) => {
    if (allUsers[to]) {
      io.to(allUsers[to].id).emit("answer", { from, answer });
    } 
  });

  // Handle ICE candidates
  socket.on("ice-candidate", ({ to, candidate }) => {
    if (allUsers[to]) {
      io.to(allUsers[to].id).emit("ice-candidate", { candidate });
    }
  });

  // Handle disconnect
  socket.on("user-disconnect", (toUser) => {
  if (allUsers[toUser]) {
    io.to(allUsers[toUser].id).emit("peer-disconnected");
  }
});


  socket.on("disconnect", () => {
    if (socket.username) {
      delete allUsers[socket.username];  // remove from allUsers
      io.emit("joined", allUsers);       // update all clients
    }
  });


});

// Start server
server.listen(process.env.PORT, () => {
  console.log("Server Running");
});
