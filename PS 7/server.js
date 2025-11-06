const express = require('express');
const session = require('express-session');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Simple in-memory "user" for demo.
// DO NOT use plain-text passwords in production.
const DEMO_USER = { username: 'user', password: 'pass', displayName: 'Demo User' };

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Serve static files (index.html + client JS from /public)
app.use(express.static(path.join(__dirname, 'public')));

// Session config
app.use(session({
  name: 'sid', // cookie name
  secret: process.env.SESSION_SECRET || 'dev-secret-change-me',
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,      // not accessible from JS
    secure: false,       // set true if using HTTPS (production)
    sameSite: 'lax',
    maxAge: 30 * 60 * 1000 // 30 minutes
  }
}));

// POST /login -> validate credentials and create session
app.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ ok: false, message: 'Missing username/password' });

  // Demo check
  if (username === DEMO_USER.username && password === DEMO_USER.password) {
    // create session data
    req.session.user = { username: DEMO_USER.username, displayName: DEMO_USER.displayName };
    return res.json({ ok: true, message: 'Logged in' });
  }

  return res.status(401).json({ ok: false, message: 'Invalid credentials' });
});

// POST /logout -> destroy session and clear cookie
app.post('/logout', (req, res) => {
  // destroy session server-side
  req.session.destroy(err => {
    if (err) {
      console.error('Session destroy error:', err);
      return res.status(500).json({ ok: false, message: 'Logout failed' });
    }
    // Clear the cookie on client by instructing browser to remove cookie
    // Using same name as session cookie ('sid' from session config)
    res.clearCookie('sid', { path: '/' });
    return res.json({ ok: true, message: 'Logged out' });
  });
});

// GET /profile -> protected route requiring session
app.get('/profile', (req, res) => {
  if (req.session && req.session.user) {
    return res.json({ ok: true, user: req.session.user });
  }
  return res.status(401).json({ ok: false, message: 'Not authenticated' });
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
