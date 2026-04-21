const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const db = require('./database');
require('dotenv').config();
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: '*', // For dev, allow all
        methods: ['GET', 'POST']
    }
});

app.get('/api/rooms', (req, res) => {
    db.all(`SELECT id, name, is_private, created_by FROM rooms`, [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    // User login
    socket.on('login', (username, callback) => {
        db.run(`INSERT INTO users (username, socket_id) VALUES (?, ?)`, [username, socket.id], function(err) {
            if (err) return callback({ success: false, error: err.message });
            socket.username = username;
            callback({ success: true, username });
        });
    });

    // Create a new room
    socket.on('create_room', (data, callback) => {
        const { roomName, isPrivate, passcode } = data;
        if (!roomName) return callback({ success: false, error: 'Room name is required' });
        
        db.run(`INSERT INTO rooms (name, is_private, passcode, created_by) VALUES (?, ?, ?, ?)`,
            [roomName, isPrivate ? 1 : 0, passcode || null, socket.username],
            function(err) {
                if (err) return callback({ success: false, error: err.message || 'Room probably exists' });
                
                const roomId = this.lastID;
                db.all(`SELECT id, name, is_private, created_by FROM rooms`, [], (err, rows) => {
                    if (!err) io.emit('rooms_updated', rows);
                });
                
                callback({ success: true, roomId, roomName });
            }
        );
    });

    // Join room
    socket.on('join_room', (data, callback) => {
        const { roomId, roomName, passcode } = data;
        
        db.get(`SELECT * FROM rooms WHERE id = ? OR name = ?`, [roomId, roomName], (err, room) => {
            if (err || !room) return callback({ success: false, error: 'Room not found' });
            
            if (room.is_private === 1 && room.passcode !== passcode) {
                return callback({ success: false, error: 'Invalid passcode' });
            }
            
            socket.join(room.name);
            console.log(`${socket.username} joined room ${room.name}`);
            
            // Get last 50 messages
            db.all(`SELECT username, message, timestamp FROM messages WHERE room_id = ? ORDER BY id ASC LIMIT 50`, [room.id], (err, messages) => {
                if (err) return callback({ success: false, error: err.message });
                
                socket.emit('room_history', messages);
                
                // Announce to others in the room
                socket.to(room.name).emit('receive_message', {
                    username: 'System',
                    message: `${socket.username} has joined the room.`,
                    timestamp: new Date().toISOString()
                });
                
                callback({ success: true, roomId: room.id, roomName: room.name });
            });
        });
    });

    // Send message
    socket.on('send_message', async (data) => {
        const { roomId, roomName, message } = data;
        const timestamp = new Date().toISOString();
        
        db.run(`INSERT INTO messages (room_id, username, message, timestamp) VALUES (?, ?, ?, ?)`,
            [roomId, socket.username, message, timestamp],
            async function(err) {
                if (err) return console.error(err);
                
                // Broadcast user message
                io.to(roomName).emit('receive_message', {
                    username: socket.username,
                    message,
                    timestamp
                });

                // Check for @AI mention
                if (message.toLowerCase().includes('@ai')) {
                    console.log(`AI mention detected from ${socket.username}`);
                    
                    // Fetch context (last 15 messages)
                    db.all(`SELECT username, message FROM messages WHERE room_id = ? ORDER BY id DESC LIMIT 15`, [roomId], async (err, rows) => {
                        if (err) {
                            console.error("Database error:", err);
                            return;
                        }
                        
                        try {
                            const history = rows.reverse().map(m => `${m.username}: ${m.message}`).join('\n');
                            const prompt = `You are a helpful AI assistant in a group chatroom. 
                            Recent Chat Context:
                            ${history}
                            
                            Instructions:
                            - A user mentioned you with @AI.
                            - Respond naturally based on the context above.
                            - Be concise and friendly.
                            - Your name is AI Assistant.
                            
                            Response:`;

                            console.log("Calling Gemini API...");
                            const result = await model.generateContent(prompt);
                            const response = await result.response;
                            const aiResponse = response.text();
                            const aiTimestamp = new Date().toISOString();

                            // Save AI response to DB
                            db.run(`INSERT INTO messages (room_id, username, message, timestamp) VALUES (?, ?, ?, ?)`,
                                [roomId, 'AI Assistant', aiResponse, aiTimestamp],
                                function(err) {
                                    if (err) {
                                        console.error("Error saving AI response:", err);
                                        return;
                                    }
                                    
                                    // Broadcast AI response
                                    io.to(roomName).emit('receive_message', {
                                        username: 'AI Assistant',
                                        message: aiResponse,
                                        timestamp: aiTimestamp
                                    });
                                }
                            );
                        } catch (aiError) {
                            console.error("AI Assistant Error:", aiError.message);
                            
                            let errorMessage = "Sorry, I'm having trouble thinking right now. Please check my API key or try again later.";
                            if (aiError.message.includes('404')) {
                                errorMessage = "System Error: AI Service (404) not found. This usually means the API key or model name is incorrect.";
                            }

                            io.to(roomName).emit('receive_message', {
                                username: 'AI Assistant',
                                message: errorMessage,
                                timestamp: new Date().toISOString()
                            });
                        }
                    });
                }
            }
        );
    });

    socket.on('disconnect', () => {
        console.log(`User disconnected: ${socket.id}`);
        db.run(`DELETE FROM users WHERE socket_id = ?`, [socket.id]);
    });
});

const PORT = 3001;
server.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});
