
import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import io from 'socket.io-client';

const socket = io('http://localhost:4000');

function App() {
  const [bets, setBets] = useState([]);
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const [creator, setCreator] = useState('');

  const loadBets = async () => {
    const res = await fetch('http://localhost:4000/api/bets');
    setBets(await res.json());
  };

  useEffect(() => {
    loadBets();
    socket.on('bet_updated', loadBets);
    return () => socket.off('bet_updated', loadBets);
  }, []);

  const addBet = async () => {
    await fetch('http://localhost:4000/api/bets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, description: desc, creator })
    });
    setTitle(''); setDesc(''); setCreator('');
  };

  const settle = async (id, winner) => {
    await fetch('http://localhost:4000/api/settle', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, winner })
    });
  };

  return (
    <div className="p-4 font-sans">
      <h1 className="text-2xl font-bold mb-4">🏆 Brag Bet</h1>
      <div className="mb-4">
        <input placeholder="Creator" value={creator} onChange={e=>setCreator(e.target.value)} />
        <input placeholder="Title" value={title} onChange={e=>setTitle(e.target.value)} />
        <input placeholder="Description" value={desc} onChange={e=>setDesc(e.target.value)} />
        <button onClick={addBet}>Add Bet</button>
      </div>
      <ul>
        {bets.map(b => (
          <li key={b.id}>
            <b>{b.title}</b> ({b.status}) - {b.description}
            {b.status === 'open' && (
              <button onClick={()=>settle(b.id, prompt('Winner name:'))}>Settle</button>
            )}
            {b.winner && <span> 🥇 {b.winner}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
