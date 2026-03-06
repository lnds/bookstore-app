const express = require('express');
const router = express.Router();
const { db } = require('../db/init');
const { marked } = require('marked');
const _ = require('lodash');

// Catalogo de libros
router.get('/', (req, res) => {
  const category = req.query.category || '';
  const sort = req.query.sort || 'title';

  // VULNERABILIDAD: SQL Injection via parametro sort
  let query = `SELECT * FROM books`;
  if (category) {
    // VULNERABILIDAD: SQL Injection via parametro category
    query += ` WHERE category = '${category}'`;
  }
  query += ` ORDER BY ${sort}`;

  db.all(query, (err, books) => {
    if (err) {
      return res.status(500).send(`Error: ${err.message}`);
    }
    res.render('index', { books, category, sort });
  });
});

// Busqueda de libros
router.get('/search', (req, res) => {
  const q = req.query.q || '';

  // VULNERABILIDAD: SQL Injection en busqueda
  const query = `SELECT * FROM books WHERE title LIKE '%${q}%' OR author LIKE '%${q}%'`;

  db.all(query, (err, books) => {
    if (err) {
      return res.status(500).send(`Error en busqueda: ${err.message}`);
    }
    // VULNERABILIDAD: XSS reflejado - el termino de busqueda se muestra sin escapar
    res.render('search', { books, query: q });
  });
});

// Detalle de libro
router.get('/:id', (req, res) => {
  const bookId = req.params.id;

  db.get(`SELECT * FROM books WHERE id = ?`, [bookId], (err, book) => {
    if (err || !book) {
      return res.status(404).send('Libro no encontrado');
    }

    db.all(`SELECT r.*, u.username FROM reviews r JOIN users u ON r.user_id = u.id WHERE r.book_id = ?`, [bookId], (err, reviews) => {
      res.render('book', { book, reviews: reviews || [] });
    });
  });
});

// Agregar review
router.post('/:id/review', (req, res) => {
  if (!req.session.user) {
    return res.redirect('/login');
  }

  const bookId = req.params.id;
  const { rating, comment } = req.body;

  // VULNERABILIDAD: XSS almacenado - el comentario se guarda sin sanitizar
  // VULNERABILIDAD: Marked sin sanitize permite HTML/JS en markdown
  db.run(
    `INSERT INTO reviews (book_id, user_id, rating, comment) VALUES (?, ?, ?, ?)`,
    [bookId, req.session.user.id, rating, comment],
    (err) => {
      if (err) {
        return res.status(500).send(`Error: ${err.message}`);
      }
      res.redirect(`/books/${bookId}`);
    }
  );
});

// VULNERABILIDAD: Endpoint que usa eval para "calcular descuentos"
router.get('/api/discount', (req, res) => {
  const formula = req.query.formula;
  try {
    // VULNERABILIDAD: Remote Code Execution via eval
    const result = eval(formula);
    res.json({ discount: result });
  } catch (e) {
    res.json({ error: e.message });
  }
});

// VULNERABILIDAD: Endpoint que usa lodash merge sin proteccion (prototype pollution)
router.post('/api/preferences', (req, res) => {
  let userPrefs = { theme: 'light', currency: 'CLP', language: 'es' };
  // VULNERABILIDAD: Prototype Pollution via lodash merge
  _.merge(userPrefs, req.body);
  res.json(userPrefs);
});

// VULNERABILIDAD: Path traversal en descarga de "catalogos"
router.get('/download', (req, res) => {
  const filename = req.query.file;
  // VULNERABILIDAD: Path traversal - no se valida el nombre del archivo
  const filepath = __dirname + '/../public/catalogs/' + filename;
  res.download(filepath);
});

module.exports = router;
