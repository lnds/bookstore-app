const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const md5 = require('md5');

const DB_PATH = path.join(__dirname, '..', 'bookstore.db');
const db = new sqlite3.Database(DB_PATH);

function initDatabase() {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      db.run(`CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE,
        email TEXT,
        password TEXT,
        role TEXT DEFAULT 'customer',
        created_at TEXT DEFAULT (datetime('now'))
      )`);

      db.run(`CREATE TABLE IF NOT EXISTS books (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        title TEXT,
        author TEXT,
        description TEXT,
        price REAL,
        stock INTEGER DEFAULT 10,
        image_url TEXT,
        category TEXT,
        created_at TEXT DEFAULT (datetime('now'))
      )`);

      db.run(`CREATE TABLE IF NOT EXISTS reviews (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        book_id INTEGER,
        user_id INTEGER,
        rating INTEGER,
        comment TEXT,
        created_at TEXT DEFAULT (datetime('now'))
      )`);

      db.run(`CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER,
        total REAL,
        status TEXT DEFAULT 'pending',
        credit_card TEXT,
        shipping_address TEXT,
        created_at TEXT DEFAULT (datetime('now'))
      )`);

      db.run(`CREATE TABLE IF NOT EXISTS order_items (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        order_id INTEGER,
        book_id INTEGER,
        quantity INTEGER,
        price REAL
      )`);

      // VULNERABILIDAD: Passwords almacenados con MD5 (sin salt)
      const adminPass = md5('admin123');
      const userPass = md5('password');

      db.run(`INSERT OR IGNORE INTO users (username, email, password, role) VALUES (?, ?, ?, ?)`,
        ['admin', 'admin@bookstore.local', adminPass, 'admin']);
      db.run(`INSERT OR IGNORE INTO users (username, email, password, role) VALUES (?, ?, ?, ?)`,
        ['usuario', 'usuario@bookstore.local', userPass, 'customer']);

      // Libros de ejemplo
      const books = [
        ['Don Quijote de la Mancha', 'Miguel de Cervantes', 'La historia del ingenioso hidalgo...', 15990, 20, '/img/placeholder.svg', 'Clasicos'],
        ['Cien Años de Soledad', 'Gabriel Garcia Marquez', 'La familia Buendia en Macondo...', 12990, 15, '/img/placeholder.svg', 'Ficcion'],
        ['1984', 'George Orwell', 'Una distopia sobre el control totalitario...', 9990, 30, '/img/placeholder.svg', 'Ficcion'],
        ['El Principito', 'Antoine de Saint-Exupery', 'Un piloto varado en el desierto del Sahara...', 7990, 50, '/img/placeholder.svg', 'Infantil'],
        ['Rayuela', 'Julio Cortazar', 'Una novela que se puede leer de multiples formas...', 11990, 12, '/img/placeholder.svg', 'Ficcion'],
        ['La Casa de los Espiritus', 'Isabel Allende', 'La saga de la familia Trueba...', 13990, 18, '/img/placeholder.svg', 'Ficcion'],
        ['Fahrenheit 451', 'Ray Bradbury', 'Un futuro donde los libros estan prohibidos...', 8990, 25, '/img/placeholder.svg', 'Ciencia Ficcion'],
        ['El Aleph', 'Jorge Luis Borges', 'Coleccion de cuentos fantasticos...', 10990, 10, '/img/placeholder.svg', 'Cuentos'],
        ['Brave New World', 'Aldous Huxley', 'A dystopian society controlled by technology...', 9990, 22, '/img/placeholder.svg', 'Ciencia Ficcion'],
        ['Clean Code', 'Robert C. Martin', 'A handbook of agile software craftsmanship...', 29990, 8, '/img/placeholder.svg', 'Tecnologia'],
      ];

      const insertBook = db.prepare(`INSERT OR IGNORE INTO books (title, author, description, price, stock, image_url, category) VALUES (?, ?, ?, ?, ?, ?, ?)`);
      books.forEach(book => insertBook.run(book));
      insertBook.finalize();

      // Reviews de ejemplo
      db.run(`INSERT OR IGNORE INTO reviews (book_id, user_id, rating, comment) VALUES (1, 2, 5, 'Una obra maestra de la literatura universal')`);
      db.run(`INSERT OR IGNORE INTO reviews (book_id, user_id, rating, comment) VALUES (3, 2, 4, 'Muy relevante en estos tiempos')`);

      resolve();
    });
  });
}

module.exports = { db, initDatabase };
