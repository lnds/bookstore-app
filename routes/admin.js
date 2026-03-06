const express = require('express');
const router = express.Router();
const { db } = require('../db/init');
const multer = require('multer');
const path = require('path');

// VULNERABILIDAD: Multer sin validacion de tipo de archivo
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '..', 'public', 'img'));
  },
  filename: function (req, file, cb) {
    // VULNERABILIDAD: Nombre de archivo original usado directamente
    cb(null, file.originalname);
  }
});
const upload = multer({ storage: storage });

// VULNERABILIDAD: No hay middleware de autenticacion/autorizacion en las rutas admin
// Cualquier usuario puede acceder al panel de admin

// Panel de administracion
router.get('/', (req, res) => {
  db.all('SELECT * FROM books', (err, books) => {
    db.all('SELECT * FROM orders', (err2, orders) => {
      db.all('SELECT * FROM users', (err3, users) => {
        res.render('admin', { books: books || [], orders: orders || [], users: users || [] });
      });
    });
  });
});

// Agregar libro
router.post('/books/add', upload.single('image'), (req, res) => {
  const { title, author, description, price, stock, category } = req.body;
  const image_url = req.file ? `/img/${req.file.originalname}` : '/img/placeholder.svg';

  db.run(
    `INSERT INTO books (title, author, description, price, stock, image_url, category) VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [title, author, description, price, stock, image_url, category],
    (err) => {
      if (err) {
        return res.status(500).send(`Error: ${err.message}`);
      }
      res.redirect('/admin');
    }
  );
});

// Eliminar libro
router.post('/books/delete', (req, res) => {
  const { bookId } = req.body;
  // VULNERABILIDAD: Sin verificacion CSRF, sin verificar permisos
  db.run(`DELETE FROM books WHERE id = ?`, [bookId], (err) => {
    if (err) {
      return res.status(500).send(`Error: ${err.message}`);
    }
    res.redirect('/admin');
  });
});

// VULNERABILIDAD: Endpoint que expone ordenes con tarjetas de credito
router.get('/orders', (req, res) => {
  db.all(`SELECT o.*, u.username, u.email FROM orders o JOIN users u ON o.user_id = u.id`, (err, orders) => {
    res.json(orders);
  });
});

// VULNERABILIDAD: Permite cambiar rol de usuario sin autenticacion
router.post('/users/role', (req, res) => {
  const { userId, role } = req.body;
  db.run(`UPDATE users SET role = ? WHERE id = ?`, [role, userId], (err) => {
    if (err) {
      return res.status(500).send(`Error: ${err.message}`);
    }
    res.redirect('/admin');
  });
});

// VULNERABILIDAD: Ejecutar SQL arbitrario desde el panel admin
router.post('/query', (req, res) => {
  const { sql } = req.body;
  db.all(sql, (err, results) => {
    if (err) {
      return res.json({ error: err.message });
    }
    res.json({ results });
  });
});

module.exports = router;
