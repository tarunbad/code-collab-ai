// backend/server.js
const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
require('dotenv').config();
// Import AI routes
const aiRoutes = require('./routes/ai');

const app = express();
const server = http.createServer(app);

// Configure CORS
app.use(cors());
app.use(express.json());
// AI Routes
app.use('/api/ai', aiRoutes);

// Socket.io setup with CORS
const io = socketIo(server, {
  cors: {
    origin: "http://localhost:3000", // React app
    methods: ["GET", "POST"]
  }
});

// Active rooms storage
const rooms = new Map();

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log('New client connected:', socket.id);

  // Join room
  socket.on('join-room', (roomId, userName) => {
    socket.join(roomId);
    
    // Track room users
    if (!rooms.has(roomId)) {
      rooms.set(roomId, new Set());
    }
    rooms.get(roomId).add({ id: socket.id, name: userName });

    // Notify others in room
    socket.to(roomId).emit('user-joined', {
      userId: socket.id,
      userName: userName
    });

    // Send current users to new joiner
    const roomUsers = Array.from(rooms.get(roomId));
    socket.emit('room-users', roomUsers);

    console.log(`${userName} joined room ${roomId}`);
  });

  // Handle code changes
  socket.on('code-change', (roomId, code) => {
    socket.to(roomId).emit('code-update', code);
  });

  // Handle cursor position
  socket.on('cursor-change', (roomId, cursorData) => {
    socket.to(roomId).emit('cursor-update', {
      userId: socket.id,
      ...cursorData
    });
  });

  // Handle chat messages
  socket.on('chat-message', (roomId, message) => {
    io.to(roomId).emit('chat-message', {
      userId: socket.id,
      message: message,
      timestamp: new Date()
    });
  });

  // Handle disconnect
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
    
    // Remove from all rooms
    rooms.forEach((users, roomId) => {
      users.forEach(user => {
        if (user.id === socket.id) {
          users.delete(user);
          socket.to(roomId).emit('user-left', socket.id);
        }
      });
    });
  });
});

// Basic route
app.get('/', (req, res) => {
  res.send('Code Collab Server Running! 🚀');
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});