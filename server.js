const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

// فعال‌سازی نمایش فایل‌های داخل مخزن
app.use(express.static(__dirname));

const io = new Server(server, {
cors: {
origin: "*",
methods: ["GET", "POST"]
}
});

// صفحه اصلی سرور
app.get("/", (req, res) => {
res.send("MAFIA STAR Voice Server is running");
});

// اتصال کاربران
io.on("connection", (socket) => {
console.log("Connected:", socket.id);

// ورود به اتاق
socket.on("join-room", (roomId) => {
if (!roomId) return;

socket.join(String(roomId));

socket.to(String(roomId)).emit("user-joined", socket.id);

console.log("Joined room:", roomId);

});

// خروج از اتاق
socket.on("leave-room", (roomId) => {
if (!roomId) return;

socket.leave(String(roomId));

socket.to(String(roomId)).emit("user-left", socket.id);

console.log("Left room:", roomId);

});

// قطع اتصال
socket.on("disconnect", () => {
console.log("Disconnected:", socket.id);
});
});

// راه‌اندازی سرور
const PORT = process.env.PORT || 3000;

server.listen(PORT, () => {
console.log("MAFIA STAR Voice Server running on port ${PORT}");
});
