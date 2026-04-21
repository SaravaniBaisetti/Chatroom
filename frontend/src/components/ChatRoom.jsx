import { useState, useEffect, useRef } from 'react';

function ChatRoom({ socket, username, room, onLeave }) {
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    // Receive room history upon joining
    socket.on('room_history', (history) => {
      setMessages(history);
      scrollToBottom();
    });

    socket.on('receive_message', (msg) => {
      setMessages((prev) => [...prev, msg]);
      scrollToBottom();
    });

    return () => {
      socket.off('room_history');
      socket.off('receive_message');
    };
  }, [socket]);

  const scrollToBottom = () => {
    setTimeout(() => {
      if (messagesEndRef.current) {
        messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    socket.emit('send_message', {
      roomId: room.id,
      roomName: room.name,
      message: inputText.trim()
    });

    setInputText('');
  };
  
  const copyInvite = () => {
    // Simple prompt or clipboard copy
    navigator.clipboard.writeText(`Join me on Nexus Chat in room: ${room.name}`)
      .then(() => alert('Invite copied to clipboard!'))
      .catch(() => alert('Failed to copy.'));
  };

  return (
    <div className="glass-panel chat-layout">
      {/* Sidebar */}
      <div className="chat-sidebar">
        <h2 className="gradient-text">Nexus Chat</h2>
        <div style={{ flex: 1 }}>
          <h4 style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>Current Room</h4>
          <div className="room-card" style={{ marginBottom: '1.5rem', background: 'rgba(255,255,255,0.05)' }}>
            <h3 style={{ margin: 0 }}>{room.name}</h3>
          </div>
          
          <button className="btn-secondary" style={{ width: '100%', marginBottom: '0.5rem' }} onClick={copyInvite}>
            Share Invite Link
          </button>
        </div>
        <div>
          <div style={{ marginBottom: '1rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
            Logged in as <b>{username}</b>
          </div>
          <button className="btn-secondary" style={{ width: '100%', color: 'var(--danger)' }} onClick={onLeave}>
            Leave Room
          </button>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="chat-main" style={{ borderLeft: '1px solid var(--panel-border)', paddingLeft: '1.5rem' }}>
        <div className="chat-header">
          <h3># {room.name}</h3>
        </div>

        <div className="messages-container">
          {messages.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)', textAlign: 'center', marginTop: 'auto', marginBottom: 'auto' }}>
              No messages yet. Say hello!
            </p>
          ) : (
            messages.map((msg, index) => {
              const isSystem = msg.username === 'System';
              const isAI = msg.username === 'AI Assistant';
              const isMe = msg.username === username;
              const msgTypeClass = isSystem ? 'system' : (isAI ? 'ai' : (isMe ? 'sent' : 'received'));

              return (
                <div key={index} className={`message ${msgTypeClass}`}>
                  {!isSystem && !isMe && (
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '0.2rem', marginLeft: '0.2rem' }}>
                      {msg.username}
                    </span>
                  )}
                  <div className="message-bubble">
                    {msg.message}
                  </div>
                  {!isSystem && (
                    <div className="message-meta">
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  )}
                </div>
              );
            })
          )}
          <div ref={messagesEndRef} />
        </div>

        <form className="chat-input-area" onSubmit={handleSendMessage}>
          <input
            type="text"
            placeholder="Type your message..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            style={{ flex: 1, color: 'var(--text-primary)' }}
            autoFocus
          />
          <button type="submit" className="btn-primary" style={{ padding: '0.5rem 1.5rem' }}>Send</button>
        </form>
      </div>
    </div>
  );
}

export default ChatRoom;
