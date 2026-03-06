// VULNERABILIDAD: Token JWT accesible desde JavaScript (cookie sin httpOnly)
console.log('Auth cookie:', document.cookie);

// VULNERABILIDAD: Informacion sensible en console.log
console.log('BookStore App v1.0.0 - Debug mode enabled');

// VULNERABILIDAD: API key hardcodeada (simulada)
const API_CONFIG = {
  key: 'sk-bookstore-api-key-2024-not-a-real-key',
  endpoint: '/api',
  debug: true
};

// Funcion para calcular descuento usando el endpoint vulnerable
function calculateDiscount(formula) {
  fetch(`/books/api/discount?formula=${encodeURIComponent(formula)}`)
    .then(r => r.json())
    .then(data => {
      if (data.error) {
        console.error('Discount error:', data.error);
      } else {
        console.log('Discount result:', data.discount);
      }
    });
}
