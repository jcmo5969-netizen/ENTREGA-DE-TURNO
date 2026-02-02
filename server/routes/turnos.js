const express = require('express');
const db = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const { registrarEvolucion } = require('../utils/evolucion');

const router = express.Router();

// Obtener turnos del día
router.get('/hoy', authenticateToken, async (req, res) => {
  try {
    const { tipo } = req.query;
    let query = 'SELECT * FROM turnos WHERE fecha = CURRENT_DATE';
    const params = [];

    if (tipo) {
      query += ' AND tipo = $1';
      params.push(tipo);
      query += ' ORDER BY categoria, id';
    } else {
      query += ' ORDER BY tipo, categoria, id';
    }

    const result = await db.query(query, params);
    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error('Error al obtener turnos:', error);
    res.status(500).json({ success: false, message: 'Error al obtener turnos' });
  }
});

// Crear o actualizar turno
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { tipo, categoria, nombre } = req.body;

    // Verificar si ya existe
    const existente = await db.query(
      'SELECT * FROM turnos WHERE fecha = CURRENT_DATE AND tipo = $1 AND categoria = $2',
      [tipo, categoria]
    );

    let result;
    if (existente.rows.length > 0) {
      // Actualizar
      const anterior = existente.rows[0];
      result = await db.query(
        `UPDATE turnos 
         SET nombre = $1, updated_at = CURRENT_TIMESTAMP
         WHERE id = $2
         RETURNING *`,
        [nombre, anterior.id]
      );

      await registrarEvolucion(
        'turnos',
        anterior.id,
        'UPDATE',
        anterior,
        result.rows[0],
        req.user.id
      );
    } else {
      // Crear
      result = await db.query(
        `INSERT INTO turnos (fecha, tipo, categoria, nombre, usuario_id)
         VALUES (CURRENT_DATE, $1, $2, $3, $4)
         RETURNING *`,
        [tipo, categoria, nombre, req.user.id]
      );

      await registrarEvolucion(
        'turnos',
        result.rows[0].id,
        'CREATE',
        null,
        result.rows[0],
        req.user.id
      );
    }

    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Error al guardar turno:', error);
    res.status(500).json({ success: false, message: 'Error al guardar turno' });
  }
});

// Eliminar turno
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const anterior = await db.query('SELECT * FROM turnos WHERE id = $1', [id]);
    await db.query('DELETE FROM turnos WHERE id = $1', [id]);

    if (anterior.rows.length > 0) {
      await registrarEvolucion(
        'turnos',
        id,
        'DELETE',
        anterior.rows[0],
        null,
        req.user.id
      );
    }

    res.json({ success: true, message: 'Turno eliminado correctamente' });
  } catch (error) {
    console.error('Error al eliminar turno:', error);
    res.status(500).json({ success: false, message: 'Error al eliminar turno' });
  }
});

module.exports = router;



