const express = require('express');
const router = express.Router();
const md5 = require('md5');
const jwt = require('jsonwebtoken');
const { db } = require('../db/init');

// VULNERABILIDAD: JWT secret hardcodeado y debil
const JWT_SECRET = 'bookstore-jwt-secret';

router.get('/login', (req, res) => {
  res.render('login', { error: null });
});

router.post('/login', (req, res) => {
  const { username, password } = req.body;
  const hashedPassword = md5(password);

  // VULNERABILIDAD: SQL Injection
  const query = `SELECT * FROM users WHERE username = '${username}' AND password = '${hashedPassword}'`;

  db.get(query, (err, user) => {
    if (err) {
      // VULNERABILIDAD: Error detallado expuesto al usuario
      return res.render('login', { error: `Database error: ${err.message}. Query: ${query}` });
    }
    if (!user) {
      return res.render('login', { error: 'Usuario o contraseña incorrectos' });
    }

    req.session.user = {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role
    };

    // VULNERABILIDAD: Token JWT con informacion sensible
    const token = jwt.sign({
      id: user.id,
      username: user.username,
      role: user.role,
      password: user.password  // Hash del password en el token!
    }, JWT_SECRET, { expiresIn: '365d' });

    // VULNERABILIDAD: Cookie sin httpOnly ni secure
    res.cookie('auth_token', token, {
      httpOnly: false,
      secure: false,
      maxAge: 365 * 24 * 60 * 60 * 1000
    });

    res.redirect('/books');
  });
});

router.get('/register', (req, res) => {
  res.render('register', { error: null });
});

router.post('/register', (req, res) => {
  const { username, email, password } = req.body;

  // VULNERABILIDAD: Sin validacion de input
  // VULNERABILIDAD: Password almacenado con MD5, sin salt
  const hashedPassword = md5(password);

  // VULNERABILIDAD: SQL Injection
  const query = `INSERT INTO users (username, email, password) VALUES ('${username}', '${email}', '${hashedPassword}')`;

  db.run(query, function(err) {
    if (err) {
      return res.render('register', { error: `Error: ${err.message}` });
    }

    req.session.user = {
      id: this.lastID,
      username: username,
      email: email,
      role: 'customer'
    };

    res.redirect('/books');
  });
});

router.get('/logout', (req, res) => {
  req.session.destroy();
  res.clearCookie('auth_token');
  res.redirect('/login');
});

// VULNERABILIDAD: Endpoint de debug que expone informacion
router.get('/debug/users', (req, res) => {
  db.all('SELECT * FROM users', (err, users) => {
    res.json(users);
  });
});

module.exports = router;
