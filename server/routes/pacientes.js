const express = require('express');
const db = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const { registrarEvolucion } = require('../utils/evolucion');

const router = express.Router();

// Pacientes COVID (mantener para compatibilidad)
router.get('/covid', authenticateToken, async (req, res) => {
  try {
    const result = await db.query(
      'SELECT * FROM pacientes_covid ORDER BY categoria'
    );
    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error('Error al obtener pacientes COVID:', error);
    res.status(500).json({ success: false, message: 'Error al obtener pacientes COVID' });
  }
});

router.post('/covid', authenticateToken, async (req, res) => {
  try {
    const { categoria, cantidad, observaciones } = req.body;

    const existente = await db.query(
      'SELECT * FROM pacientes_covid WHERE categoria = $1',
      [categoria]
    );

    let result;
    if (existente.rows.length > 0) {
      const anterior = existente.rows[0];
      result = await db.query(
        `UPDATE pacientes_covid 
         SET cantidad = $1, observaciones = $2, updated_at = CURRENT_TIMESTAMP
         WHERE categoria = $3
         RETURNING *`,
        [cantidad, observaciones, categoria]
      );

      await registrarEvolucion(
        'pacientes_covid',
        anterior.id,
        'UPDATE',
        anterior,
        result.rows[0],
        req.user.id
      );
    } else {
      result = await db.query(
        `INSERT INTO pacientes_covid (categoria, cantidad, observaciones, usuario_id)
         VALUES ($1, $2, $3, $4)
         RETURNING *`,
        [categoria, cantidad, observaciones, req.user.id]
      );

      await registrarEvolucion(
        'pacientes_covid',
        result.rows[0].id,
        'CREATE',
        null,
        result.rows[0],
        req.user.id
      );
    }

    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Error al guardar paciente COVID:', error);
    res.status(500).json({ success: false, message: 'Error al guardar paciente COVID' });
  }
});

// Pacientes COVID Individuales (nuevo sistema)
router.get('/covid-individuales', authenticateToken, async (req, res) => {
  try {
    const { servicio, categoria } = req.query;
    let query = 'SELECT * FROM pacientes_covid_individuales';
    const params = [];

    if (servicio) {
      query += ' WHERE servicio = $1';
      params.push(servicio);
      if (categoria) {
        query += ' AND categoria = $2';
        params.push(categoria);
      }
    } else if (categoria) {
      query += ' WHERE categoria = $1';
      params.push(categoria);
    }

    query += ' ORDER BY servicio, numero_cama';

    const result = await db.query(query, params);
    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error('Error al obtener pacientes COVID individuales:', error);
    res.status(500).json({ success: false, message: 'Error al obtener pacientes' });
  }
});

router.post('/covid-individuales', authenticateToken, async (req, res) => {
  try {
    const { servicio, numero_cama, paciente_nombre, paciente_edad, paciente_rut, estado, diagnostico, categoria } = req.body;

    const categoriaValue = categoria || 'COVID';

    const result = await db.query(
      `INSERT INTO pacientes_covid_individuales (
        servicio, numero_cama, paciente_nombre, paciente_edad, 
        paciente_rut, estado, diagnostico, categoria, usuario_id
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *`,
      [servicio, numero_cama, paciente_nombre, paciente_edad, paciente_rut, estado, diagnostico, categoriaValue, req.user.id]
    );

    await registrarEvolucion(
      'pacientes_covid_individuales',
      result.rows[0].id,
      'CREATE',
      null,
      result.rows[0],
      req.user.id
    );

    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Error al crear paciente COVID:', error);
    res.status(500).json({ success: false, message: 'Error al crear paciente' });
  }
});

router.put('/covid-individuales/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const datos = req.body;

    const anterior = await db.query('SELECT * FROM pacientes_covid_individuales WHERE id = $1', [id]);

    const categoriaValue = datos.categoria || 'COVID';

    const result = await db.query(
      `UPDATE pacientes_covid_individuales 
       SET servicio = COALESCE($1, servicio),
           numero_cama = COALESCE($2, numero_cama),
           paciente_nombre = COALESCE($3, paciente_nombre),
           paciente_edad = COALESCE($4, paciente_edad),
           paciente_rut = COALESCE($5, paciente_rut),
           estado = COALESCE($6, estado),
           diagnostico = COALESCE($7, diagnostico),
           categoria = $8,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $9
       RETURNING *`,
      [
        datos.servicio, datos.numero_cama, datos.paciente_nombre, datos.paciente_edad,
        datos.paciente_rut, datos.estado, datos.diagnostico, categoriaValue, id
      ]
    );

    if (anterior.rows.length > 0) {
      await registrarEvolucion(
        'pacientes_covid_individuales',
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
    res.status(500).json({ success: false, message: 'Error al actualizar paciente' });
  }
});

router.delete('/covid-individuales/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;

    const anterior = await db.query('SELECT * FROM pacientes_covid_individuales WHERE id = $1', [id]);

    if (anterior.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Paciente no encontrado' });
    }

    await db.query('DELETE FROM pacientes_covid_individuales WHERE id = $1', [id]);

    await registrarEvolucion(
      'pacientes_covid_individuales',
      id,
      'DELETE',
      anterior.rows[0],
      null,
      req.user.id
    );

    res.json({ success: true, message: 'Paciente eliminado correctamente' });
  } catch (error) {
    console.error('Error al eliminar paciente:', error);
    res.status(500).json({ success: false, message: 'Error al eliminar paciente' });
  }
});

// Pacientes salud mental
router.get('/salud-mental', authenticateToken, async (req, res) => {
  try {
    const result = await db.query(
      'SELECT * FROM pacientes_salud_mental ORDER BY created_at DESC'
    );
    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error('Error al obtener pacientes salud mental:', error);
    res.status(500).json({ success: false, message: 'Error al obtener pacientes' });
  }
});

router.post('/salud-mental', authenticateToken, async (req, res) => {
  try {
    const { unidad_cama, paciente_nombre, diagnostico, fecha_ingreso, edad, observaciones } = req.body;

    const result = await db.query(
      `INSERT INTO pacientes_salud_mental (
        unidad_cama, paciente_nombre, diagnostico, fecha_ingreso, edad, observaciones, usuario_id
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *`,
      [unidad_cama, paciente_nombre, diagnostico, fecha_ingreso, edad, observaciones, req.user.id]
    );

    await registrarEvolucion(
      'pacientes_salud_mental',
      result.rows[0].id,
      'CREATE',
      null,
      result.rows[0],
      req.user.id
    );

    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Error al crear paciente salud mental:', error);
    res.status(500).json({ success: false, message: 'Error al crear paciente' });
  }
});

router.put('/salud-mental/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const datos = req.body;

    const anterior = await db.query('SELECT * FROM pacientes_salud_mental WHERE id = $1', [id]);

    const result = await db.query(
      `UPDATE pacientes_salud_mental 
       SET unidad_cama = COALESCE($1, unidad_cama),
           paciente_nombre = COALESCE($2, paciente_nombre),
           diagnostico = COALESCE($3, diagnostico),
           fecha_ingreso = COALESCE($4, fecha_ingreso),
           edad = COALESCE($5, edad),
           observaciones = COALESCE($6, observaciones),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $7
       RETURNING *`,
      [
        datos.unidad_cama, datos.paciente_nombre, datos.diagnostico,
        datos.fecha_ingreso, datos.edad, datos.observaciones, id
      ]
    );

    if (anterior.rows.length > 0) {
      await registrarEvolucion(
        'pacientes_salud_mental',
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
    res.status(500).json({ success: false, message: 'Error al actualizar paciente' });
  }
});

// Pacientes maternidad
router.get('/maternidad', authenticateToken, async (req, res) => {
  try {
    const result = await db.query(
      'SELECT * FROM pacientes_maternidad ORDER BY numero_cama'
    );
    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error('Error al obtener pacientes maternidad:', error);
    res.status(500).json({ success: false, message: 'Error al obtener pacientes' });
  }
});

router.post('/maternidad', authenticateToken, async (req, res) => {
  try {
    const { numero_cama, paciente_nombre, diagnostico, edad, seguimiento } = req.body;

    const result = await db.query(
      `INSERT INTO pacientes_maternidad (numero_cama, paciente_nombre, diagnostico, edad, seguimiento, usuario_id)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [numero_cama, paciente_nombre, diagnostico, edad, seguimiento, req.user.id]
    );

    await registrarEvolucion(
      'pacientes_maternidad',
      result.rows[0].id,
      'CREATE',
      null,
      result.rows[0],
      req.user.id
    );

    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Error al crear paciente maternidad:', error);
    res.status(500).json({ success: false, message: 'Error al crear paciente' });
  }
});

router.put('/maternidad/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const datos = req.body;

    const anterior = await db.query('SELECT * FROM pacientes_maternidad WHERE id = $1', [id]);

    const result = await db.query(
      `UPDATE pacientes_maternidad 
       SET numero_cama = COALESCE($1, numero_cama),
           paciente_nombre = COALESCE($2, paciente_nombre),
           diagnostico = COALESCE($3, diagnostico),
           edad = COALESCE($4, edad),
           seguimiento = COALESCE($5, seguimiento),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $6
       RETURNING *`,
      [datos.numero_cama, datos.paciente_nombre, datos.diagnostico, datos.edad, datos.seguimiento, id]
    );

    if (anterior.rows.length > 0) {
      await registrarEvolucion(
        'pacientes_maternidad',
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
    res.status(500).json({ success: false, message: 'Error al actualizar paciente' });
  }
});

// Pacientes por servicio
router.get('/por-servicio', authenticateToken, async (req, res) => {
  try {
    const { servicio } = req.query;
    let query = 'SELECT * FROM pacientes_por_servicio';
    const params = [];

    if (servicio) {
      query += ' WHERE servicio = $1';
      params.push(servicio);
    }

    query += ' ORDER BY servicio, created_at DESC';

    const result = await db.query(query, params);
    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error('Error al obtener pacientes por servicio:', error);
    res.status(500).json({ success: false, message: 'Error al obtener pacientes' });
  }
});

router.post('/por-servicio', authenticateToken, async (req, res) => {
  try {
    const { servicio, paciente_nombre, diagnostico, edad, fecha_ingreso, seguimiento, observaciones } = req.body;

    const result = await db.query(
      `INSERT INTO pacientes_por_servicio (
        servicio, paciente_nombre, diagnostico, edad, fecha_ingreso, seguimiento, observaciones, usuario_id
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *`,
      [servicio, paciente_nombre, diagnostico, edad, fecha_ingreso, seguimiento, observaciones, req.user.id]
    );

    await registrarEvolucion(
      'pacientes_por_servicio',
      result.rows[0].id,
      'CREATE',
      null,
      result.rows[0],
      req.user.id
    );

    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Error al crear paciente:', error);
    res.status(500).json({ success: false, message: 'Error al crear paciente' });
  }
});

router.put('/por-servicio/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const datos = req.body;

    const anterior = await db.query('SELECT * FROM pacientes_por_servicio WHERE id = $1', [id]);

    const result = await db.query(
      `UPDATE pacientes_por_servicio 
       SET servicio = COALESCE($1, servicio),
           paciente_nombre = COALESCE($2, paciente_nombre),
           diagnostico = COALESCE($3, diagnostico),
           edad = COALESCE($4, edad),
           fecha_ingreso = COALESCE($5, fecha_ingreso),
           seguimiento = COALESCE($6, seguimiento),
           observaciones = COALESCE($7, observaciones),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $8
       RETURNING *`,
      [
        datos.servicio, datos.paciente_nombre, datos.diagnostico, datos.edad,
        datos.fecha_ingreso, datos.seguimiento, datos.observaciones, id
      ]
    );

    if (anterior.rows.length > 0) {
      await registrarEvolucion(
        'pacientes_por_servicio',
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
    res.status(500).json({ success: false, message: 'Error al actualizar paciente' });
  }
});

// Información general
router.get('/informacion-general', authenticateToken, async (req, res) => {
  try {
    const result = await db.query(
      'SELECT * FROM informacion_general ORDER BY categoria, created_at DESC'
    );
    res.json({ success: true, data: result.rows });
  } catch (error) {
    console.error('Error al obtener información general:', error);
    res.status(500).json({ success: false, message: 'Error al obtener información' });
  }
});

router.post('/informacion-general', authenticateToken, async (req, res) => {
  try {
    const { categoria, titulo, contenido, color } = req.body;

    const result = await db.query(
      `INSERT INTO informacion_general (categoria, titulo, contenido, color, usuario_id)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [categoria, titulo, contenido, color || 'blue', req.user.id]
    );

    await registrarEvolucion(
      'informacion_general',
      result.rows[0].id,
      'CREATE',
      null,
      result.rows[0],
      req.user.id
    );

    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Error al crear información:', error);
    res.status(500).json({ success: false, message: 'Error al crear información' });
  }
});

router.put('/informacion-general/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const datos = req.body;

    const anterior = await db.query('SELECT * FROM informacion_general WHERE id = $1', [id]);

    const result = await db.query(
      `UPDATE informacion_general 
       SET categoria = COALESCE($1, categoria),
           titulo = COALESCE($2, titulo),
           contenido = COALESCE($3, contenido),
           color = COALESCE($4, color),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $5
       RETURNING *`,
      [datos.categoria, datos.titulo, datos.contenido, datos.color, id]
    );

    if (anterior.rows.length > 0) {
      await registrarEvolucion(
        'informacion_general',
        id,
        'UPDATE',
        anterior.rows[0],
        result.rows[0],
        req.user.id
      );
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Error al actualizar información:', error);
    res.status(500).json({ success: false, message: 'Error al actualizar información' });
  }
});

module.exports = router;


