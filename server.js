const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const { AccessToken } = require("livekit-server-sdk");

const app = express();
const server = http.createServer(app);

app.use(express.static(__dirname));
app.use(express.json());

const io = new Server(server, {
cors: {
origin: "*",
methods: ["GET", "POST"]
}
});

// صفحه اصلی
app.get("/", (req, res) => {
res.send("MAFIA STAR Voice Server is running");
});

// صدور توکن LiveKit
app.post("/get-token", async (req, res) => {
try {
const { roomName, identity } = req.body;

if (!roomName || !identity) {
  return res.status(400).json({
    error: "roomName and identity are required"
  });
}

if (
  typeof roomName !== "string" ||
  typeof identity !== "string" ||
  roomName.length > 100 ||
  identity.length > 100
) {
  return res.status(400).json({
    error: "Invalid roomName or identity"
  });
}

const apiKey = process.env.LIVEKIT_API_KEY;
const apiSecret = process.env.LIVEKIT_API_SECRET;
const livekitUrl = process.env.LIVEKIT_URL;

if (!apiKey || !apiSecret || !livekitUrl) {
  return res.status(500).json({
    error: "LiveKit configuration is missing"
  });
}

const token = new AccessToken(apiKey, apiSecret, {
  identity: identity
});

token.addGrant({
  roomJoin: true,
  room: roomName,
  canPublish: true,
  canSubscribe: true
});

const jwt = await token.toJwt();

res.json({
  token: jwt,
  url: livekitUrl
});

} catch (error) {
console.error("Token error:", error);

res.status(500).json({
  error: "Could not create LiveKit token"
});

}
});

// اتصال کاربران با Socket.IO
io.on("connection", (socket) => {
console.log("Connected:", socket.id);

socket.on("join-room", (roomId) => {
if (!roomId) return;

socket.join(String(roomId));
socket.to(String(roomId)).emit("user-joined", socket.id);

console.log("Joined room:", roomId);

});

socket.on("leave-room", (roomId) => {
if (!roomId) return;

socket.leave(String(roomId));
socket.to(String(roomId)).emit("user-left", socket.id);

console.log("Left room:", roomId);

});

socket.on("disconnect", () => {
console.log("Disconnected:", socket.id);
});
});

// راه‌اندازی سرور
const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
console.log("MAFIA STAR Voice Server running on port ${PORT}");
});
