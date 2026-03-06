const express = require('express');
const bodyParser = require('body-parser');
const cookieParser = require('cookie-parser');
const session = require('express-session');
const morgan = require('morgan');
const path = require('path');
const { initDatabase } = require('./db/init');

const authRoutes = require('./routes/auth');
const bookRoutes = require('./routes/books');
const cartRoutes = require('./routes/cart');
const adminRoutes = require('./routes/admin');

const app = express();

// VULNERABILIDAD: Secret hardcodeado
const SESSION_SECRET = 'super-secret-key-12345';

// VULNERABILIDAD: Version de express expuesta
app.disable('x-powered-by'); // ... pero lo habilitamos en un header custom
app.use((req, res, next) => {
  res.setHeader('X-Application-Server', 'Express 4.17.1 / Node.js');
  next();
});

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(cookieParser());
app.use(morgan('dev'));

// VULNERABILIDAD: Session insegura, sin secure flag, secret debil
app.use(session({
  secret: SESSION_SECRET,
  resave: true,
  saveUninitialized: true,
  cookie: {
    httpOnly: false,
    secure: false,
    maxAge: 365 * 24 * 60 * 60 * 1000 // 1 año
  }
}));

// Middleware para pasar usuario a las vistas
app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  res.locals.cart = req.session.cart || [];
  next();
});

// Rutas
app.use('/', authRoutes);
app.use('/books', bookRoutes);
app.use('/cart', cartRoutes);
app.use('/admin', adminRoutes);

// Ruta principal
app.get('/', (req, res) => {
  res.redirect('/books');
});

// VULNERABILIDAD: Errores detallados en produccion
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).send(`
    <h1>Error interno del servidor</h1>
    <pre>${err.stack}</pre>
    <p>Database: ${process.env.DATABASE_URL || 'sqlite://bookstore.db'}</p>
  `);
});

const PORT = process.env.PORT || 3000;

initDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`Bookstore running on http://localhost:${PORT}`);
  });
}).catch(err => {
  console.error('Failed to initialize database:', err);
});

module.exports = app;
