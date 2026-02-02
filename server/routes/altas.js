const express = require('express');
const db = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const { registrarEvolucion } = require('../utils/evolucion');

const router = express.Router();

// Altas por servicio
router.get('/por-servicio/hoy', authenticateToken, async (req, res) => {
  try {
    const result = await db.query(
      'SELECT * FROM altas_por_servicio WHERE fecha = CURRENT_DATE ORDER BY id DESC LIMIT 1'
    );

    if (result.rows.length === 0) {
      const newResult = await db.query(
        `INSERT INTO altas_por_servicio (fecha, usuario_id) 
         VALUES (CURRENT_DATE, $1) 
         RETURNING *`,
        [req.user.id]
      );
      return res.json({ success: true, data: newResult.rows[0] });
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Error al obtener altas por servicio:', error);
    res.status(500).json({ success: false, message: 'Error al obtener altas' });
  }
});

router.put('/por-servicio/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const datos = req.body;

    const anterior = await db.query('SELECT * FROM altas_por_servicio WHERE id = $1', [id]);

    const updateFields = [];
    const values = [];
    let paramIndex = 1;

    const campos = ['mq1', 'mq2', 'mq3', 'ce_150_157', 'gine_41_48', 'uti_uci', 'pediatria'];

    campos.forEach(campo => {
      if (datos[campo] !== undefined) {
        updateFields.push(`${campo} = $${paramIndex++}`);
        values.push(datos[campo]);
      }
    });

    updateFields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(id);

    const query = `
      UPDATE altas_por_servicio 
      SET ${updateFields.join(', ')} 
      WHERE id = $${paramIndex}
      RETURNING *
    `;

    const result = await db.query(query, values);

    if (anterior.rows.length > 0) {
      await registrarEvolucion(
        'altas_por_servicio',
        id,
        'UPDATE',
        anterior.rows[0],
        result.rows[0],
        req.user.id
      );
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Error al actualizar altas:', error);
    res.status(500).json({ success: false, message: 'Error al actualizar altas' });
  }
});

// Altas UEA/CMA/Maternidad
router.get('/uea-cma-maternidad/hoy', authenticateToken, async (req, res) => {
  try {
    const result = await db.query(
      'SELECT * FROM altas_uea_cma_maternidad WHERE fecha = CURRENT_DATE ORDER BY id DESC LIMIT 1'
    );

    if (result.rows.length === 0) {
      const newResult = await db.query(
        `INSERT INTO altas_uea_cma_maternidad (fecha, usuario_id) 
         VALUES (CURRENT_DATE, $1) 
         RETURNING *`,
        [req.user.id]
      );
      return res.json({ success: true, data: newResult.rows[0] });
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Error al obtener altas UEA/CMA/Maternidad:', error);
    res.status(500).json({ success: false, message: 'Error al obtener altas' });
  }
});

router.put('/uea-cma-maternidad/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const datos = req.body;

    const anterior = await db.query('SELECT * FROM altas_uea_cma_maternidad WHERE id = $1', [id]);

    const result = await db.query(
      `UPDATE altas_uea_cma_maternidad 
       SET uea = COALESCE($1, uea),
           cma_m1_m6 = COALESCE($2, cma_m1_m6),
           maternidad = COALESCE($3, maternidad),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $4
       RETURNING *`,
      [datos.uea, datos.cma_m1_m6, datos.maternidad, id]
    );

    if (anterior.rows.length > 0) {
      await registrarEvolucion(
        'altas_uea_cma_maternidad',
        id,
        'UPDATE',
        anterior.rows[0],
        result.rows[0],
        req.user.id
      );
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Error al actualizar altas:', error);
    res.status(500).json({ success: false, message: 'Error al actualizar altas' });
  }
});

// Total de egresos
router.get('/total-egresos/hoy', authenticateToken, async (req, res) => {
  try {
    const result = await db.query(
      'SELECT * FROM total_egresos WHERE fecha = CURRENT_DATE ORDER BY id DESC LIMIT 1'
    );

    if (result.rows.length === 0) {
      const newResult = await db.query(
        `INSERT INTO total_egresos (fecha, usuario_id) 
         VALUES (CURRENT_DATE, $1) 
         RETURNING *`,
        [req.user.id]
      );
      return res.json({ success: true, data: newResult.rows[0] });
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Error al obtener total egresos:', error);
    res.status(500).json({ success: false, message: 'Error al obtener egresos' });
  }
});

router.put('/total-egresos/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const datos = req.body;

    // Calcular total: Quirúrgico + Urología + Traumatología (según reglas)
    const quirurgico = datos.quirurgico || 0;
    const urologia = datos.urologia || 0;
    const traumatologia = datos.traumatologia || 0;
    const total = (datos.medicina || 0) + quirurgico + urologia + traumatologia + (datos.mater_gine || 0);

    const anterior = await db.query('SELECT * FROM total_egresos WHERE id = $1', [id]);

    const result = await db.query(
      `UPDATE total_egresos 
       SET medicina = COALESCE($1, medicina),
           quirurgico = COALESCE($2, quirurgico),
           urologia = COALESCE($3, urologia),
           traumatologia = COALESCE($4, traumatologia),
           mater_gine = COALESCE($5, mater_gine),
           total = $6,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $7
       RETURNING *`,
      [
        datos.medicina,
        datos.quirurgico,
        datos.urologia,
        datos.traumatologia,
        datos.mater_gine,
        total,
        id
      ]
    );

    if (anterior.rows.length > 0) {
      await registrarEvolucion(
        'total_egresos',
        id,
        'UPDATE',
        anterior.rows[0],
        result.rows[0],
        req.user.id
      );
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Error al actualizar egresos:', error);
    res.status(500).json({ success: false, message: 'Error al actualizar egresos' });
  }
});

module.exports = router;



