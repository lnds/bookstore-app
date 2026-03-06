const express = require('express');
const router = express.Router();
const { db } = require('../db/init');
const serialize = require('node-serialize');

// Ver carrito
router.get('/', (req, res) => {
  const cart = req.session.cart || [];
  let total = 0;
  cart.forEach(item => {
    total += item.price * item.quantity;
  });
  res.render('cart', { cart, total });
});

// Agregar al carrito
router.post('/add', (req, res) => {
  const { bookId, quantity } = req.body;

  db.get(`SELECT * FROM books WHERE id = ?`, [bookId], (err, book) => {
    if (err || !book) {
      return res.status(404).send('Libro no encontrado');
    }

    if (!req.session.cart) {
      req.session.cart = [];
    }

    const existing = req.session.cart.find(item => item.bookId == bookId);
    if (existing) {
      existing.quantity += parseInt(quantity) || 1;
    } else {
      req.session.cart.push({
        bookId: book.id,
        title: book.title,
        author: book.author,
        price: book.price,
        quantity: parseInt(quantity) || 1,
        image_url: book.image_url
      });
    }

    res.redirect('/cart');
  });
});

// Eliminar del carrito
router.post('/remove', (req, res) => {
  const { bookId } = req.body;
  if (req.session.cart) {
    req.session.cart = req.session.cart.filter(item => item.bookId != bookId);
  }
  res.redirect('/cart');
});

// Checkout
router.post('/checkout', (req, res) => {
  if (!req.session.user) {
    return res.redirect('/login');
  }

  const cart = req.session.cart || [];
  if (cart.length === 0) {
    return res.redirect('/cart');
  }

  const { credit_card, shipping_address } = req.body;
  let total = 0;
  cart.forEach(item => {
    total += item.price * item.quantity;
  });

  // VULNERABILIDAD: Tarjeta de credito almacenada en texto plano
  db.run(
    `INSERT INTO orders (user_id, total, credit_card, shipping_address) VALUES (?, ?, ?, ?)`,
    [req.session.user.id, total, credit_card, shipping_address],
    function(err) {
      if (err) {
        return res.status(500).send(`Error: ${err.message}`);
      }

      const orderId = this.lastID;
      const insertItem = db.prepare(`INSERT INTO order_items (order_id, book_id, quantity, price) VALUES (?, ?, ?, ?)`);
      cart.forEach(item => {
        insertItem.run([orderId, item.bookId, item.quantity, item.price]);
      });
      insertItem.finalize();

      req.session.cart = [];
      res.render('checkout-success', { orderId, total });
    }
  );
});

// VULNERABILIDAD: Deserializacion insegura con node-serialize
router.post('/import', (req, res) => {
  try {
    const cartData = req.body.cartData;
    // VULNERABILIDAD: Deserializacion insegura - permite RCE
    const imported = serialize.unserialize(cartData);
    req.session.cart = imported;
    res.redirect('/cart');
  } catch (e) {
    res.status(400).send(`Error importando carrito: ${e.message}`);
  }
});

// Exportar carrito
router.get('/export', (req, res) => {
  const cart = req.session.cart || [];
  const serialized = serialize.serialize(cart);
  res.json({ cartData: serialized });
});

module.exports = router;
