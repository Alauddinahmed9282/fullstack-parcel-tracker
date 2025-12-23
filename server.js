const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();
app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*", // Allow all origins for this demo
    methods: ["GET", "POST"],
  },
});

// In-memory store for rider data
// In a real app, this would be a database (MongoDB/Postgres)
let riders = {
  "rider-1": {
    id: "rider-1",
    name: "Md Alauddin",
    status: "Idle", // Idle, Picking Up, En Route, Delivered
    location: { lat: 24.4539, lng: 54.3773 }, // Default coordinates (SF)
    lastUpdated: new Date(),
  },
};

io.on("connection", (socket) => {
  console.log(`User Connected: ${socket.id}`);

  // 1. Initial Data Fetch
  // When a client joins, they might want to know the current state immediately
  socket.on("join_room", (riderId) => {
    socket.join(riderId);
    if (riders[riderId]) {
      socket.emit("rider_update", riders[riderId]);
    }
  });

  // 2. Handle Rider Updates
  // The Rider app sends this event
  socket.on("update_status", (data) => {
    const { riderId, status, location } = data;

    // Update store
    if (!riders[riderId]) {
      riders[riderId] = { id: riderId, name: "Unknown Rider" };
    }

    if (status) riders[riderId].status = status;
    if (location) riders[riderId].location = location;
    riders[riderId].lastUpdated = new Date();

    // Broadcast to everyone listening to this rider (Customers)
    io.to(riderId).emit("rider_update", riders[riderId]);

    console.log(`Rider ${riderId} updated: ${status}`);
  });

  socket.on("disconnect", () => {
    console.log("User Disconnected", socket.id);
  });
});

const PORT = 3000;
server.listen(PORT, () => {
  console.log(`SERVER RUNNING ON PORT ${PORT}`);
});
