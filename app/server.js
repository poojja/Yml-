// Tiny demo app so the pipeline has something real to test.
// In your real project, delete this folder and point BASE_URL at your dev/staging URL.
const express = require('express');
const crypto = require('crypto');

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

const users = new Map(); // id -> { id, name, email, password }  (in-memory, demo only)

app.get('/health', (req, res) => res.json({ status: 'ok' }));

app.post('/api/users', (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'name, email and password are required' });
  }
  if ([...users.values()].some((u) => u.email === email)) {
    return res.status(409).json({ error: 'email already exists' });
  }
  const user = { id: crypto.randomUUID(), name, email, password };
  users.set(user.id, user);
  res.status(201).json({ id: user.id, name, email });
});

app.get('/api/users/:id', (req, res) => {
  const u = users.get(req.params.id);
  if (!u) return res.status(404).json({ error: 'not found' });
  res.json({ id: u.id, name: u.name, email: u.email });
});

app.delete('/api/users/:id', (req, res) => {
  if (!users.delete(req.params.id)) return res.status(404).json({ error: 'not found' });
  res.status(204).end();
});

const loginPage = (error = '') => `<!doctype html>
<html><head><title>Login</title></head><body>
  <h1>Login</h1>
  ${error ? `<p data-testid="login-error" role="alert">${error}</p>` : ''}
  <form method="post" action="/login">
    <label>Email <input name="email" type="email" data-testid="email"></label>
    <label>Password <input name="password" type="password" data-testid="password"></label>
    <button type="submit" data-testid="login-button">Sign in</button>
  </form>
</body></html>`;

app.get('/login', (req, res) => res.send(loginPage()));

app.post('/login', (req, res) => {
  const { email, password } = req.body || {};
  const u = [...users.values()].find((x) => x.email === email && x.password === password);
  if (!u) return res.status(401).send(loginPage('Invalid email or password'));
  res.send(`<!doctype html><html><head><title>Dashboard</title></head><body>
    <h1 data-testid="welcome">Welcome, ${u.name}</h1></body></html>`);
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Demo app running on http://localhost:${port}`));
