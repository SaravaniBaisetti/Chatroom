import { useState, useEffect } from 'react';

function RoomSelection({ socket, username, onJoinRoom }) {
  const [rooms, setRooms] = useState([]);
  const [newRoomName, setNewRoomName] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [passcode, setPasscode] = useState('');
  
  // For joining private UI
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [joinPasscode, setJoinPasscode] = useState('');

  useEffect(() => {
    // Fetch initial rooms
    fetch('http://localhost:3001/api/rooms')
      .then(res => res.json())
      .then(data => setRooms(data))
      .catch(err => console.error('Failed to fetch rooms', err));

    socket.on('rooms_updated', (updatedRooms) => {
      setRooms(updatedRooms);
    });

    return () => {
      socket.off('rooms_updated');
    };
  }, [socket]);

  const handleCreateRoom = (e) => {
    e.preventDefault();
    if (!newRoomName.trim()) return;

    socket.emit('create_room', {
      roomName: newRoomName.trim(),
      isPrivate,
      passcode: isPrivate ? passcode : null
    }, (response) => {
      if (response.success) {
        onJoinRoom({ id: response.roomId, name: response.roomName });
      } else {
        alert('Failed to create room: ' + response.error);
      }
    });
  };

  const attemptJoin = (room, code = null) => {
    socket.emit('join_room', { roomId: room.id, roomName: room.name, passcode: code }, (response) => {
      if (response.success) {
        onJoinRoom({ id: response.roomId, name: response.roomName });
      } else {
        alert('Failed to join: ' + response.error);
        if (selectedRoom) setJoinPasscode(''); // clear on fail
      }
    });
  };

  const handleRoomClick = (room) => {
    if (room.is_private === 1) {
      setSelectedRoom(room);
    } else {
      attemptJoin(room);
    }
  };

  const submitPasscodeJoin = (e) => {
    e.preventDefault();
    attemptJoin(selectedRoom, joinPasscode);
  };

  return (
    <div className="rooms-view">
      <div className="glass-panel rooms-list" style={{ flex: 2 }}>
        <h2 className="gradient-text">Available Rooms</h2>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '1rem' }}>Welcome, {username}</p>
        
        {rooms.length === 0 ? (
          <p>No rooms available. Create one!</p>
        ) : (
          rooms.map(room => (
            <div key={room.id} className="room-card" onClick={() => handleRoomClick(room)} style={{ cursor: 'pointer' }}>
              <div className="room-info">
                <h4>{room.name} {room.is_private === 1 && '🔒'}</h4>
                <p>Created by: {room.created_by || 'System'}</p>
              </div>
              <button className="btn-secondary" style={{ padding: '0.4rem 1rem', fontSize: '0.85rem' }}>
                Join
              </button>
            </div>
          ))
        )}
      </div>

      <div className="glass-panel create-room-panel" style={{ flex: 1, height: 'fit-content' }}>
        {selectedRoom ? (
          <div>
            <h3 style={{ marginBottom: '1rem' }}>Join Private Room</h3>
            <p style={{ fontSize: '0.9rem', marginBottom: '1rem', color: 'var(--text-secondary)' }}>
              Room: {selectedRoom.name}
            </p>
            <form onSubmit={submitPasscodeJoin}>
              <div className="form-group">
                <input
                  type="password"
                  placeholder="Enter passcode"
                  value={joinPasscode}
                  onChange={(e) => setJoinPasscode(e.target.value)}
                  autoFocus
                />
              </div>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={() => setSelectedRoom(null)}>Cancel</button>
                <button type="submit" className="btn-primary" style={{ flex: 1 }}>Join</button>
              </div>
            </form>
          </div>
        ) : (
          <div>
            <h3 style={{ marginBottom: '1rem' }}>Create Room</h3>
            <form onSubmit={handleCreateRoom}>
              <div className="form-group">
                <input
                  type="text"
                  placeholder="Room Name"
                  value={newRoomName}
                  onChange={(e) => setNewRoomName(e.target.value)}
                />
              </div>
              
              <div className="checkbox-group">
                <input
                  type="checkbox"
                  id="privateCheck"
                  checked={isPrivate}
                  onChange={(e) => setIsPrivate(e.target.checked)}
                />
                <label htmlFor="privateCheck" style={{ margin: 0, cursor: 'pointer' }}>Private Room</label>
              </div>

              {isPrivate && (
                <div className="form-group slide-down">
                  <input
                    type="password"
                    placeholder="Passcode"
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                  />
                </div>
              )}

              <button type="submit" className="btn-primary" style={{ width: '100%' }}>Create</button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

export default RoomSelection;
