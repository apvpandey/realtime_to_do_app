const express = require("express");
const http = require("http");
const cors = require("cors");
const connectDB = require("./config/db");

const { Server } = require("socket.io");

const commonRoutes = require("./routes/routes");

const app = express();
const server = http.createServer(app);

app.use(express.json());
app.use(cors());
app.use("/api/", commonRoutes);
connectDB();

app.get("/", (req, res) => {
  res.send("Server is Connected...");
});

const CLIENT_URL = "http://localhost:3000";

const io = new Server(server, {
  cors: {
    origin: CLIENT_URL,
    methods: ["GET", "POST", "PUT", "DELETE"],
  },
});

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  socket.on("send_message", (data) => {
    io.emit("receive_message", data);
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

const PORT = 8000;
server.listen(PORT, () => {
  console.log(`${PORT} is Your PORT`);
});
