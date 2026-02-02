const express = require('express');
const db = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const { registrarEvolucion } = require('../utils/evolucion');

const router = express.Router();

// Obtener todos los traslados del día
router.get('/hoy', authenticateToken, async (req, res) => {
  try {
    const { tipo } = req.query;
    let query = 'SELECT * FROM traslados WHERE fecha = CURRENT_DATE';
    const params = [];

    if (tipo) {
      query += ' AND tipo = $1';
      params.push(tipo);
    }

    query += ' ORDER BY created_at DESC';

    const result = await db.query(query, params);
    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error('Error al obtener traslados:', error);
    res.status(500).json({ success: false, message: 'Error al obtener traslados' });
  }
});

// Crear traslado
router.post('/', authenticateToken, async (req, res) => {
  try {
    const { tipo, origen, destino, cama_destino, paciente_nombre, paciente_rut, diagnostico, observaciones } = req.body;

    const result = await db.query(
      `INSERT INTO traslados (
        fecha, tipo, origen, destino, cama_destino, 
        paciente_nombre, paciente_rut, diagnostico, observaciones, usuario_id
      ) VALUES (
        CURRENT_DATE, $1, $2, $3, $4, $5, $6, $7, $8, $9
      ) RETURNING *`,
      [tipo || 'GENERAL', origen, destino, cama_destino, paciente_nombre, paciente_rut, diagnostico, observaciones, req.user.id]
    );

    await registrarEvolucion(
      'traslados',
      result.rows[0].id,
      'CREATE',
      null,
      result.rows[0],
      req.user.id
    );

    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Error al crear traslado:', error);
    res.status(500).json({ success: false, message: 'Error al crear traslado' });
  }
});

// Actualizar traslado
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const datos = req.body;

    const anterior = await db.query('SELECT * FROM traslados WHERE id = $1', [id]);

    const result = await db.query(
      `UPDATE traslados 
       SET tipo = COALESCE($1, tipo),
           origen = COALESCE($2, origen),
           destino = COALESCE($3, destino),
           cama_destino = COALESCE($4, cama_destino),
           paciente_nombre = COALESCE($5, paciente_nombre),
           paciente_rut = COALESCE($6, paciente_rut),
           diagnostico = COALESCE($7, diagnostico),
           observaciones = COALESCE($8, observaciones),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $9
       RETURNING *`,
      [
        datos.tipo || 'GENERAL', datos.origen, datos.destino, datos.cama_destino,
        datos.paciente_nombre, datos.paciente_rut, datos.diagnostico, datos.observaciones, id
      ]
    );

    if (anterior.rows.length > 0) {
      await registrarEvolucion(
        'traslados',
        id,
        'UPDATE',
        anterior.rows[0],
        result.rows[0],
        req.user.id
      );
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Error al actualizar traslado:', error);
    res.status(500).json({ success: false, message: 'Error al actualizar traslado' });
  }
});

// Eliminar traslado
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const anterior = await db.query('SELECT * FROM traslados WHERE id = $1', [id]);

    await db.query('DELETE FROM traslados WHERE id = $1', [id]);

    if (anterior.rows.length > 0) {
      await registrarEvolucion(
        'traslados',
        id,
        'DELETE',
        anterior.rows[0],
        null,
        req.user.id
      );
    }

    res.json({ success: true, message: 'Traslado eliminado correctamente' });
  } catch (error) {
    console.error('Error al eliminar traslado:', error);
    res.status(500).json({ success: false, message: 'Error al eliminar traslado' });
  }
});

module.exports = router;


