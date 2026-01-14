const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = 3000;

// Store rooms and their players
const rooms = {};

// Serve the frontend files
app.use(express.static(path.join(__dirname, '../frontend')));

// Fallback route to serve index.html
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// Handle WebSocket connections
io.on('connection', (socket) => {
    console.log('A user connected:', socket.id);

    // Join a room
    socket.on('joinRoom', ({ roomId, playerName }) => {
        if (!rooms[roomId]) {
            rooms[roomId] = { players: {} };
        }

        rooms[roomId].players[socket.id] = {
            name: playerName,
            position: { x: 100, y: 100 },
            train: 1
        };

        socket.join(roomId);
        console.log(`${playerName} joined room ${roomId}`);

        // Notify others in the room
        io.to(roomId).emit('playerJoined', {
            playerId: socket.id,
            playerName,
        });
    });

    // Handle player movement
    socket.on('playerMove', ({ roomId, position }) => {
        if (rooms[roomId] && rooms[roomId].players[socket.id]) {
            rooms[roomId].players[socket.id].position = position;

            // Broadcast updated position to others
            io.to(roomId).emit('playerMoved', {
                playerId: socket.id,
                position,
            });
        }
    });

    // Handle collisions
    socket.on('checkCollision', ({ roomId, collidedPlayerId }) => {
        if (rooms[roomId] && rooms[roomId].players[collidedPlayerId]) {
            // Remove collided player
            delete rooms[roomId].players[collidedPlayerId];

            // Notify others
            io.to(roomId).emit('playerDied', {
                playerId: collidedPlayerId,
            });
        } else if (rooms[roomId] && rooms[roomId].players[socket.id]) {
            // Increase train length for the current player
            rooms[roomId].players[socket.id].train += 1;

            // Notify others
            io.to(roomId).emit('trainIncreased', {
                playerId: socket.id,
                train: rooms[roomId].players[socket.id].train,
            });
        }
    });

    // Leave a room
    socket.on('disconnect', () => {
        for (const roomId in rooms) {
            if (rooms[roomId].players[socket.id]) {
                const playerName = rooms[roomId].players[socket.id].name;
                delete rooms[roomId].players[socket.id];

                // Notify others in the room
                io.to(roomId).emit('playerLeft', {
                    playerId: socket.id,
                    playerName,
                });

                console.log(`${playerName} left room ${roomId}`);
            }
        }
    });
});

// Start the server
server.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
