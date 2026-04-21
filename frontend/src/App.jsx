import { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import Login from './components/Login.jsx';
import RoomSelection from './components/RoomSelection.jsx';
import ChatRoom from './components/ChatRoom.jsx';

// Connect to backend server
// If hosting everything together, this works automatically. Otherwise, specify explicit URL.
const socket = io('http://localhost:3001');

function App() {
  const [username, setUsername] = useState('');
  const [room, setRoom] = useState(null); // { id, name }

  useEffect(() => {
    socket.on('connect', () => {
      console.log('Connected to socket server');
    });

    return () => {
      socket.off('connect');
    };
  }, []);

  const handleLogin = (name) => {
    socket.emit('login', name, (response) => {
      if (response.success) {
        setUsername(response.username);
      } else {
        alert('Login failed: ' + response.error);
      }
    });
  };

  const handleJoinRoom = (roomData) => {
    setRoom(roomData);
  };

  const handleLeaveRoom = () => {
    // Basic leave UI - we can emit a leave_room event if needed
    setRoom(null);
  };

  return (
    <>
      {!username ? (
        <Login onLogin={handleLogin} />
      ) : !room ? (
        <RoomSelection socket={socket} username={username} onJoinRoom={handleJoinRoom} />
      ) : (
        <ChatRoom socket={socket} username={username} room={room} onLeave={handleLeaveRoom} />
      )}
    </>
  );
}

export default App;
