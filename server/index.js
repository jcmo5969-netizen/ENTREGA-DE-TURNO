// Cargar variables de entorno PRIMERO
require('dotenv').config({ path: require('path').join(__dirname, '.env') });

const express = require('express');
const cors = require('cors');
const db = require('./config/database');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/entregas', require('./routes/entregas'));
app.use('/api/altas', require('./routes/altas'));
app.use('/api/traslados', require('./routes/traslados'));
app.use('/api/turnos', require('./routes/turnos'));
app.use('/api/camas', require('./routes/camas'));
app.use('/api/pacientes', require('./routes/pacientes'));
app.use('/api/evolucion', require('./routes/evolucion'));
app.use('/api/export', require('./routes/export'));
app.use('/api/entregar-turno', require('./routes/entregarTurno'));

// Favicon: evitar 404 JSON que dispara OpaqueResponseBlocking
app.get('/favicon.ico', (req, res) => {
  res.status(204).end();
});

// Ruta raíz: avisar si abrieron el API por error (la app está en el frontend)
app.get('/', (req, res) => {
  res.type('html').status(200).send(`
    <!DOCTYPE html>
    <html><head><meta charset="utf-8"><title>API - Gestión de Camas</title></head>
    <body style="font-family:sans-serif;padding:2rem;max-width:600px;">
      <h1>API del backend</h1>
      <p>Este es el servidor API (puerto ${process.env.PORT || 5000}).</p>
      <p><strong>Para usar la aplicación</strong> abre el frontend: <a href="http://localhost:3000">http://localhost:3000</a></p>
      <p>Si ves esto en el puerto 3000, inicia el frontend con: <code>cd client && npm start</code></p>
    </body></html>
  `);
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Servidor funcionando correctamente' });
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    success: false, 
    message: 'Error interno del servidor',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

const PORT = process.env.PORT || 5000;

// Initialize database and start server
db.init()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Servidor corriendo en puerto ${PORT}`);
    });
  })
  .catch(err => {
    console.error('Error al conectar con la base de datos:', err);
    process.exit(1);
  });


