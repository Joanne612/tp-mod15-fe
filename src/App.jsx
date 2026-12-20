import { useEffect, useState } from 'react';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001';

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem('token') || '');
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('123456');
  const [error, setError] = useState('');

  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');

  useEffect(() => {
    if (!token) return;
    fetch(`${API_URL}/tasks`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => setTasks(data))
      .catch(() => setError('Gagal mengambil daftar task'));
  }, [token]);

  async function handleLogin(e) {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Login gagal');
        return;
      }
      localStorage.setItem('token', data.access_token);
      setToken(data.access_token);
    } catch {
      setError('Tidak dapat terhubung ke backend');
    }
  }

  async function handleAddTask(e) {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch(`${API_URL}/tasks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title, description, priority }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(
          Array.isArray(data.message)
            ? data.message.join(', ')
            : data.message || 'Gagal menambah task',
        );
        return;
      }
      setTasks((prev) => [...prev, data]);
      setTitle('');
      setDescription('');
      setPriority('medium');
    } catch {
      setError('Tidak dapat terhubung ke backend');
    }
  }

  function handleLogout() {
    localStorage.removeItem('token');
    setToken('');
    setTasks([]);
  }

  if (!token) {
    return (
      <div className="container">
        <h1>Login</h1>
        <form onSubmit={handleLogin} className="card">
          <label>
            Username
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </label>
          {error && <p className="error">{error}</p>}
          <button type="submit">Login</button>
        </form>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="header">
        <h1>Daftar Task</h1>
        <button onClick={handleLogout} className="secondary">
          Logout
        </button>
      </div>

      <form onSubmit={handleAddTask} className="card">
        <label>
          Judul
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Minimal 3 karakter"
            required
          />
        </label>
        <label>
          Deskripsi
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Opsional"
            rows={3}
          />
        </label>
        <label>
          Prioritas
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </label>
        {error && <p className="error">{error}</p>}
        <button type="submit">Tambah Task</button>
      </form>

      <ul className="task-list">
        {tasks.length === 0 ? (
          <li className="empty">Belum ada task.</li>
        ) : (
          tasks.map((task) => (
            <li key={task.id} className="task-item">
              <div>
                <strong>{task.title}</strong>
                {task.description && <p>{task.description}</p>}
              </div>
              <span className={`badge ${task.priority}`}>{task.priority}</span>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}
