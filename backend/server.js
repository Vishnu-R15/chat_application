const express = require("express");
const dotenv = require("dotenv");
const connectionDB = require("./config/db");
const userRoutes = require("./routes/user.routes")
const chatRoutes = require("./routes/chat.routes")
const messageRoutes = require("./routes/message.routes")

const cors = require('cors');

const app = express();
dotenv.config();
connectionDB();

const allowedOrigins = [
  "http://localhost:3000",
  "http://localhost:3001",
  "http://localhost:3002",
  "http://10.105.137.11:3000",
  "http://10.105.137.11:3001",
  "http://10.105.137.11:3002",
  "https://chat-app-ca.netlify.app",
  "https://project-ghyql.vercel.app"
];

app.use(cors({
  origin: true,
  credentials: true
}));

app.use(express.json());

app.get("/", (req, res) => {
    console.log("welcome to chat app");
    res.status(200).send("Welcome to chat app");
})

app.use("/api/user", userRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/message", messageRoutes);

const port = process.env.PORT || 8001
const server = app.listen(port, console.log("server is running at post = ", port));

const io = require("socket.io")(server, {
    cors: {
        origin: true,
        credentials: true
    },
});

io.on("connection", (socket) => {
    socket.on("setup", (userData) => {
        socket.join(userData._id);
        socket.emit("connected")
    })

    socket.on("join chat", (room) => {
        socket.join(room)

    })

    socket.on("new message", (newMessageRec) => {
        var chat = newMessageRec.chat;
        if (!chat.users) return console.log("chat user not defined");

        chat.users.forEach(user => {
            const userId = user && user._id ? String(user._id) : String(user);
            io.to(userId).emit("message received", newMessageRec);
        });
    });



});