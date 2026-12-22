import { useEffect, useState } from 'react';
import './App.css';

function App() {
  const [status, setStatus] = useState('Checking backend...');

  useEffect(() => {
    fetch('http://localhost:5000/api/health')
      .then((res) => res.json())
      .then((data) => setStatus(data.message))
      .catch(() => setStatus('Backend disconnected'));
  }, []);

  return (
    <div className="container">
      <nav className="navbar">
        <h2>ROMIFY</h2>
        <span className="badge">{status}</span>
      </nav>
      <main className="hero">
        <h1>Welcome to ROMIFY!</h1>
        <p>International Travel & Holiday Booking — Starter Setup Ready.</p>
      </main>
    </div>
  );
}

export default App;
