import { useState } from 'react';

function Login({ onLogin }) {
  const [name, setName] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (name.trim()) {
      onLogin(name.trim());
    }
  };

  return (
    <div className="glass-panel login-view">
      <h2 className="gradient-text">Welcome to Nexus Chat</h2>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
        Enter a nickname to join the conversation.
      </p>
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <input
            type="text"
            placeholder="Your Username"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
            maxLength={20}
          />
        </div>
        <button type="submit" className="btn-primary" style={{ width: '100%' }}>
          Enter Nexus
        </button>
      </form>
    </div>
  );
}

export default Login;
