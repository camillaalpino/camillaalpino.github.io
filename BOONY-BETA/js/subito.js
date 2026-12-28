/* chi ha già usato Boony vede un caricamento più breve */
try {
  if (localStorage.getItem('boony')) document.getElementById('splash').className = 'q';
} catch (e) {}
