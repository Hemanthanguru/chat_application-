const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Serve static files
app.use(express.static(path.join(__dirname, 'public')));

// Data structures
const users = {}; // socket.id -> { username, currentRoom }
const rooms = new Set(['General', 'Random', 'Tech']); // Default rooms

io.on('connection', (socket) => {
    console.log('A user connected:', socket.id);

    // Handle User Login
    socket.on('login', (username, callback) => {
        const existingUser = Object.values(users).find(u => u.username === username);
        if (existingUser) {
            callback({ success: false, message: 'Username already taken' });
        } else {
            users[socket.id] = { username, currentRoom: null };
            callback({ success: true });
            console.log(`User logged in: ${username}`);
            // Send room list immediately
            socket.emit('roomList', Array.from(rooms));
        }
    });

    // Handle Create Room
    socket.on('createRoom', (roomName, callback) => {
        if (rooms.has(roomName)) {
            callback({ success: false, message: 'Room already exists' });
        } else {
            rooms.add(roomName);
            io.emit('roomList', Array.from(rooms)); // Broadcast new room list to everyone
            callback({ success: true });
        }
    });

    // Helper: Send room users
    const sendRoomUsers = (roomName) => {
        const usersInRoom = Object.values(users)
            .filter(u => u.currentRoom === roomName)
            .map(u => u.username);
        io.to(roomName).emit('roomUsers', usersInRoom);
    };

    // Handle Join Room
    socket.on('joinRoom', (roomName) => {
        const user = users[socket.id];
        if (!user) return;

        // Leave current room if any
        if (user.currentRoom) {
            const oldRoom = user.currentRoom;
            socket.leave(oldRoom);
            io.to(oldRoom).emit('message', {
                user: 'System',
                text: `${user.username} has left the chat.`,
                timestamp: new Date().toLocaleTimeString()
            });
            sendRoomUsers(oldRoom); // Update old room list
        }

        // Join new room
        user.currentRoom = roomName;
        socket.join(roomName);

        // Welcome message to user
        socket.emit('message', {
            user: 'System',
            text: `Welcome to ${roomName}!`,
            timestamp: new Date().toLocaleTimeString()
        });

        // Broadcast to room
        socket.broadcast.to(roomName).emit('message', {
            user: 'System',
            text: `${user.username} has joined the chat.`,
            timestamp: new Date().toLocaleTimeString()
        });

        // Send user list of the room
        sendRoomUsers(roomName);
    });

    // Handle Chat Message
    socket.on('chatMessage', (msg) => {
        const user = users[socket.id];
        if (user && user.currentRoom) {
            io.to(user.currentRoom).emit('message', {
                user: user.username,
                text: msg,
                timestamp: new Date().toLocaleTimeString()
            });
        }
    });

    // Handle Disconnect
    socket.on('disconnect', () => {
        const user = users[socket.id];
        if (user) {
            if (user.currentRoom) {
                io.to(user.currentRoom).emit('message', {
                    user: 'System',
                    text: `${user.username} has left the chat.`,
                    timestamp: new Date().toLocaleTimeString()
                });
                // We need to remove the user first before calculating the list, 
                // but since we are deleting right after, we can just filter out this specific socket ID 
                // or delete first. Let's delete first.
                const roomName = user.currentRoom;
                delete users[socket.id];
                sendRoomUsers(roomName);
            } else {
                delete users[socket.id];
            }
            console.log(`User disconnected: ${user.username}`);
        }
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
