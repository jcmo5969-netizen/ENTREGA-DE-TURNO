const express = require('express');
const db = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const { registrarEvolucion } = require('../utils/evolucion');

const router = express.Router();

// Camas bloqueadas
router.get('/bloqueadas', authenticateToken, async (req, res) => {
  try {
    const result = await db.query(
      `SELECT * FROM camas_bloqueadas 
       WHERE fecha_desbloqueo IS NULL OR fecha_desbloqueo > CURRENT_DATE
       ORDER BY fecha_bloqueo DESC`
    );
    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error('Error al obtener camas bloqueadas:', error);
    res.status(500).json({ success: false, message: 'Error al obtener camas bloqueadas' });
  }
});

router.post('/bloqueadas', authenticateToken, async (req, res) => {
  try {
    const { numero_cama, fecha_bloqueo, fecha_desbloqueo, motivo } = req.body;

    const result = await db.query(
      `INSERT INTO camas_bloqueadas (numero_cama, fecha_bloqueo, fecha_desbloqueo, motivo, usuario_id)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [numero_cama, fecha_bloqueo, fecha_desbloqueo, motivo, req.user.id]
    );

    await registrarEvolucion(
      'camas_bloqueadas',
      result.rows[0].id,
      'CREATE',
      null,
      result.rows[0],
      req.user.id
    );

    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Error al crear cama bloqueada:', error);
    res.status(500).json({ success: false, message: 'Error al crear cama bloqueada' });
  }
});

router.put('/bloqueadas/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const datos = req.body;

    const anterior = await db.query('SELECT * FROM camas_bloqueadas WHERE id = $1', [id]);

    const result = await db.query(
      `UPDATE camas_bloqueadas 
       SET numero_cama = COALESCE($1, numero_cama),
           fecha_bloqueo = COALESCE($2, fecha_bloqueo),
           fecha_desbloqueo = COALESCE($3, fecha_desbloqueo),
           motivo = COALESCE($4, motivo),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $5
       RETURNING *`,
      [datos.numero_cama, datos.fecha_bloqueo, datos.fecha_desbloqueo, datos.motivo, id]
    );

    if (anterior.rows.length > 0) {
      await registrarEvolucion(
        'camas_bloqueadas',
        id,
        'UPDATE',
        anterior.rows[0],
        result.rows[0],
        req.user.id
      );
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Error al actualizar cama bloqueada:', error);
    res.status(500).json({ success: false, message: 'Error al actualizar cama bloqueada' });
  }
});

// Disponibilidad de camas
router.get('/disponibilidad', authenticateToken, async (req, res) => {
  try {
    const result = await db.query(
      'SELECT * FROM disponibilidad_camas ORDER BY servicio'
    );
    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error('Error al obtener disponibilidad:', error);
    res.status(500).json({ success: false, message: 'Error al obtener disponibilidad' });
  }
});

router.post('/disponibilidad', authenticateToken, async (req, res) => {
  try {
    const { servicio, disponible, observaciones, notificar } = req.body;

    // Verificar si existe
    const existente = await db.query(
      'SELECT * FROM disponibilidad_camas WHERE servicio = $1',
      [servicio]
    );

    let result;
    if (existente.rows.length > 0) {
      const anterior = existente.rows[0];
      result = await db.query(
        `UPDATE disponibilidad_camas 
         SET disponible = $1, observaciones = $2, notificar = $3, updated_at = CURRENT_TIMESTAMP
         WHERE servicio = $4
         RETURNING *`,
        [disponible, observaciones, notificar, servicio]
      );

      await registrarEvolucion(
        'disponibilidad_camas',
        anterior.id,
        'UPDATE',
        anterior,
        result.rows[0],
        req.user.id
      );
    } else {
      result = await db.query(
        `INSERT INTO disponibilidad_camas (servicio, disponible, observaciones, notificar, usuario_id)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING *`,
        [servicio, disponible, observaciones, notificar, req.user.id]
      );

      await registrarEvolucion(
        'disponibilidad_camas',
        result.rows[0].id,
        'CREATE',
        null,
        result.rows[0],
        req.user.id
      );
    }

    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Error al guardar disponibilidad:', error);
    res.status(500).json({ success: false, message: 'Error al guardar disponibilidad' });
  }
});

// Pacientes UCI/UTI
router.get('/uci-uti', authenticateToken, async (req, res) => {
  try {
    const { unidad } = req.query;
    let query = 'SELECT * FROM pacientes_uci_uti';
    const params = [];

    if (unidad) {
      query += ' WHERE unidad = $1';
      params.push(unidad);
    }

    query += ' ORDER BY unidad, numero_cama';

    const result = await db.query(query, params);
    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error('Error al obtener pacientes UCI/UTI:', error);
    res.status(500).json({ success: false, message: 'Error al obtener pacientes' });
  }
});

router.post('/uci-uti', authenticateToken, async (req, res) => {
  try {
    const { unidad, numero_cama, paciente_nombre, paciente_edad, paciente_rut, estado, diagnostico, categoria_egreso } = req.body;

    // Manejar categoria_egreso: convertir string vacío a null
    const categoriaEgreso = categoria_egreso && categoria_egreso.trim() !== '' 
      ? categoria_egreso 
      : null;

    const result = await db.query(
      `INSERT INTO pacientes_uci_uti (
        unidad, numero_cama, paciente_nombre, paciente_edad, 
        paciente_rut, estado, diagnostico, categoria_egreso, usuario_id
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *`,
      [unidad, numero_cama, paciente_nombre, paciente_edad, paciente_rut, estado, diagnostico, categoriaEgreso, req.user.id]
    );

    await registrarEvolucion(
      'pacientes_uci_uti',
      result.rows[0].id,
      'CREATE',
      null,
      result.rows[0],
      req.user.id
    );

    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Error al crear paciente UCI/UTI:', error);
    res.status(500).json({ success: false, message: 'Error al crear paciente' });
  }
});

router.put('/uci-uti/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const datos = req.body;

    const anterior = await db.query('SELECT * FROM pacientes_uci_uti WHERE id = $1', [id]);

    if (anterior.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Paciente no encontrado' });
    }

    // Manejar categoria_egreso: convertir string vacío a null
    const categoriaEgreso = (datos.categoria_egreso && datos.categoria_egreso.trim() !== '') 
      ? datos.categoria_egreso.trim() 
      : null;

    const result = await db.query(
      `UPDATE pacientes_uci_uti 
       SET unidad = COALESCE($1, unidad),
           numero_cama = COALESCE($2, numero_cama),
           paciente_nombre = COALESCE($3, paciente_nombre),
           paciente_edad = COALESCE($4, paciente_edad),
           paciente_rut = COALESCE($5, paciente_rut),
           estado = COALESCE($6, estado),
           diagnostico = COALESCE($7, diagnostico),
           categoria_egreso = $8,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $9
       RETURNING *`,
      [
        datos.unidad || null, 
        datos.numero_cama || null, 
        datos.paciente_nombre || null, 
        datos.paciente_edad || null,
        datos.paciente_rut || null, 
        datos.estado || null, 
        datos.diagnostico || null, 
        categoriaEgreso, 
        id
      ]
    );

    if (anterior.rows.length > 0) {
      await registrarEvolucion(
        'pacientes_uci_uti',
        id,
        'UPDATE',
        anterior.rows[0],
        result.rows[0],
        req.user.id
      );
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Error al actualizar paciente:', error);
    console.error('Detalles del error:', error.message);
    console.error('Stack:', error.stack);
    res.status(500).json({ 
      success: false, 
      message: 'Error al actualizar paciente',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

module.exports = router;


