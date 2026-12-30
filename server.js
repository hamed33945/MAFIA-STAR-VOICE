const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

app.get("/", (req, res) => {
  res.send("MAFIA STAR Voice Server is running");
});

io.on("connection", (socket) => {
  console.log("Connected:", socket.id);

  socket.on("join-room", (roomId) => {
    if (!roomId) return;
    socket.join(String(roomId));
    socket.to(String(roomId)).emit("user-joined", socket.id);
  });

  socket.on("leave-room", (roomId) => {
    if (!roomId) return;
    socket.leave(String(roomId));
    socket.to(String(roomId)).emit("user-left", socket.id);
  });

  socket.on("disconnect", () => {
    console.log("Disconnected:", socket.id);
  });
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
  console.log(`MAFIA STAR Voice Server running on port ${PORT}`);
});
