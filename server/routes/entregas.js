const express = require('express');
const db = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const { registrarEvolucion } = require('../utils/evolucion');

const router = express.Router();

// Obtener entrega del día actual
router.get('/hoy', authenticateToken, async (req, res) => {
  try {
    const result = await db.query(
      'SELECT * FROM entregas_camas WHERE fecha = CURRENT_DATE ORDER BY id DESC LIMIT 1'
    );

    if (result.rows.length === 0) {
      // Crear registro vacío para hoy
      const newResult = await db.query(
        `INSERT INTO entregas_camas (fecha, usuario_id) 
         VALUES (CURRENT_DATE, $1) 
         RETURNING *`,
        [req.user.id]
      );
      return res.json({ success: true, data: newResult.rows[0] });
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Error al obtener entrega:', error);
    res.status(500).json({ success: false, message: 'Error al obtener entrega' });
  }
});

// Actualizar entrega de camas
router.put('/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const datos = req.body;

    // Obtener datos anteriores para evolución
    const anterior = await db.query('SELECT * FROM entregas_camas WHERE id = $1', [id]);
    
    // Calcular total de camas entregadas
    const total = (datos.uea || 0) + 
                  (datos.uei || 0) + 
                  (datos.uci || 0) + 
                  (datos.uti || 0) + 
                  (datos.uea_cma || 0) + 
                  (datos.uea_mater_gine || 0) + 
                  (datos.egreso_cma_mater_ped || 0) + 
                  (datos.rescates_lu_ugcc || 0) + 
                  (datos.rescates_red_hd || 0);

    const updateFields = [];
    const values = [];
    let paramIndex = 1;

    const campos = [
      'uea', 'uei', 'uci', 'uti', 'uea_cma', 'uea_mater_gine',
      'egreso_cma_mater_ped', 'rescates_lu_ugcc', 'rescates_red_hd',
      'traslados_desde_uea', 'traslados_red_desde_serv', 'traslados_hd_desde_ue',
      'traslado_hd_desde_serv', 'fallecidos', 'altas_desde_urgencia',
      'pacientes_entregados_urgencia', 'traslados_ugcc', 'pacientes_fugados'
    ];

    campos.forEach(campo => {
      if (datos[campo] !== undefined) {
        updateFields.push(`${campo} = $${paramIndex++}`);
        values.push(datos[campo]);
      }
    });

    updateFields.push(`total_camas_entregadas = $${paramIndex++}`);
    values.push(total);
    updateFields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(id);

    const query = `
      UPDATE entregas_camas 
      SET ${updateFields.join(', ')} 
      WHERE id = $${paramIndex}
      RETURNING *
    `;

    const result = await db.query(query, values);

    // Registrar evolución
    if (anterior.rows.length > 0) {
      await registrarEvolucion(
        'entregas_camas',
        id,
        'UPDATE',
        anterior.rows[0],
        result.rows[0],
        req.user.id
      );
    }

    res.json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Error al actualizar entrega:', error);
    res.status(500).json({ success: false, message: 'Error al actualizar entrega' });
  }
});

// Crear nueva entrega
router.post('/', authenticateToken, async (req, res) => {
  try {
    const datos = req.body;
    
    const total = (datos.uea || 0) + 
                  (datos.uei || 0) + 
                  (datos.uci || 0) + 
                  (datos.uti || 0) + 
                  (datos.uea_cma || 0) + 
                  (datos.uea_mater_gine || 0) + 
                  (datos.egreso_cma_mater_ped || 0) + 
                  (datos.rescates_lu_ugcc || 0) + 
                  (datos.rescates_red_hd || 0);

    const result = await db.query(
      `INSERT INTO entregas_camas (
        fecha, uea, uei, uci, uti, uea_cma, uea_mater_gine,
        egreso_cma_mater_ped, rescates_lu_ugcc, rescates_red_hd,
        total_camas_entregadas, traslados_desde_uea, traslados_red_desde_serv,
        traslados_hd_desde_ue, traslado_hd_desde_serv, fallecidos,
        altas_desde_urgencia, pacientes_entregados_urgencia, traslados_ugcc, pacientes_fugados, usuario_id
      ) VALUES (
        COALESCE($1, CURRENT_DATE), $2, $3, $4, $5, $6, $7, $8, $9, $10,
        $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21
      ) RETURNING *`,
      [
        datos.fecha || new Date().toISOString().split('T')[0],
        datos.uea || 0, datos.uei || 0, datos.uci || 0, datos.uti || 0,
        datos.uea_cma || 0, datos.uea_mater_gine || 0,
        datos.egreso_cma_mater_ped || 0, datos.rescates_lu_ugcc || 0,
        datos.rescates_red_hd || 0, total,
        datos.traslados_desde_uea || 0, datos.traslados_red_desde_serv || 0,
        datos.traslados_hd_desde_ue || 0, datos.traslado_hd_desde_serv || 0,
        datos.fallecidos || 0, datos.altas_desde_urgencia || 0,
        datos.pacientes_entregados_urgencia || 0, datos.traslados_ugcc || 0, datos.pacientes_fugados || 0,
        req.user.id
      ]
    );

    await registrarEvolucion(
      'entregas_camas',
      result.rows[0].id,
      'CREATE',
      null,
      result.rows[0],
      req.user.id
    );

    res.status(201).json({ success: true, data: result.rows[0] });
  } catch (error) {
    console.error('Error al crear entrega:', error);
    res.status(500).json({ success: false, message: 'Error al crear entrega' });
  }
});

module.exports = router;


