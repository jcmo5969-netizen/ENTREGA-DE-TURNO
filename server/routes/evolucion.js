const express = require('express');
const db = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const { obtenerEvolucion } = require('../utils/evolucion');

const router = express.Router();

// Obtener evolución de un registro
router.get('/:tabla/:id', authenticateToken, async (req, res) => {
  try {
    const { tabla, id } = req.params;
    const evolucion = await obtenerEvolucion(tabla, id);
    res.json({ success: true, data: evolucion });
  } catch (error) {
    console.error('Error al obtener evolución:', error);
    res.status(500).json({ success: false, message: 'Error al obtener evolución' });
  }
});

// Obtener todas las evoluciones recientes
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { limit = 50 } = req.query;
    const result = await db.query(
      `SELECT e.*, u.nombre as usuario_nombre, u.username
       FROM evolucion e
       JOIN usuarios u ON e.usuario_id = u.id
       ORDER BY e.created_at DESC
       LIMIT $1`,
      [limit]
    );
    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error('Error al obtener evoluciones:', error);
    res.status(500).json({ success: false, message: 'Error al obtener evoluciones' });
  }
});

module.exports = router;



