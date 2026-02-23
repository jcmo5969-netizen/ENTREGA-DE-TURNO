const express = require('express');
const db = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const XLSX = require('xlsx');

const router = express.Router();

// GET /api/entregar-turno/historico - Listar entregas de turno guardadas (para consulta / histórico)
router.get('/historico', authenticateToken, async (req, res) => {
  try {
    const { limit = 50 } = req.query;
    const result = await db.pool.query(
      `SELECT h.id, h.fecha_turno, h.fecha_entrega, h.nombre_excel, u.nombre as usuario_nombre, u.username
       FROM historico_turno h
       LEFT JOIN usuarios u ON h.usuario_id = u.id
       ORDER BY h.fecha_entrega DESC
       LIMIT $1`,
      [Math.min(parseInt(limit, 10) || 50, 200)]
    );
    res.json({ success: true, data: result.rows });
  } catch (err) {
    console.error('Error al listar histórico:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

function rowsToSheet(rows) {
  if (!rows || rows.length === 0) {
    return XLSX.utils.aoa_to_sheet([['(Sin datos)']]);
  }
  const omitKeys = ['usuario_id'];
  const allKeys = [];
  const seen = {};
  rows.forEach(row => {
    Object.keys(row).forEach(k => {
      if (!omitKeys.includes(k) && !seen[k]) { seen[k] = true; allKeys.push(k); }
    });
  });
  const clean = rows.map(row => {
    const obj = {};
    allKeys.forEach(k => {
      const v = row[k];
      obj[k] = v === undefined || v === null ? '' : v;
    });
    return obj;
  });
  return XLSX.utils.json_to_sheet(clean);
}

function addSheet(workbook, rows, sheetName) {
  const sheet = rowsToSheet(rows);
  XLSX.utils.book_append_sheet(workbook, sheet, sheetName.substring(0, 31));
}

// POST /api/entregar-turno
// 1. Recoge todos los datos del día
// 2. Guarda en historico_turno (PostgreSQL)
// 3. Genera Excel y lo devuelve para descarga
// 4. Borra los datos del día para que el siguiente turno pueda cargar los suyos
router.post('/', authenticateToken, async (req, res) => {
  try {
    const pool = db.pool;
    const fechaHoy = new Date().toISOString().slice(0, 10);

    const [
      entregasCamas,
      traslados,
      turnos,
      altasPorServicio,
      altasUeaCmaMaternidad,
      totalEgresos
    ] = await Promise.all([
      pool.query('SELECT * FROM entregas_camas WHERE fecha = CURRENT_DATE'),
      pool.query('SELECT * FROM traslados WHERE fecha = CURRENT_DATE ORDER BY created_at DESC'),
      pool.query('SELECT * FROM turnos WHERE fecha = CURRENT_DATE ORDER BY tipo, categoria, id'),
      pool.query('SELECT * FROM altas_por_servicio WHERE fecha = CURRENT_DATE'),
      pool.query('SELECT * FROM altas_uea_cma_maternidad WHERE fecha = CURRENT_DATE'),
      pool.query('SELECT * FROM total_egresos WHERE fecha = CURRENT_DATE')
    ]);

    const datosJson = {
      fecha_turno: fechaHoy,
      entregas_camas: entregasCamas.rows,
      traslados: traslados.rows,
      turnos: turnos.rows,
      altas_por_servicio: altasPorServicio.rows,
      altas_uea_cma_maternidad: altasUeaCmaMaternidad.rows,
      total_egresos: totalEgresos.rows
    };

    const nombreExcel = `entrega_turno_${fechaHoy}_${Date.now()}.xlsx`;

    await pool.query(
      `INSERT INTO historico_turno (fecha_turno, usuario_id, datos_json, nombre_excel)
       VALUES (CURRENT_DATE, $1, $2, $3)`,
      [req.user.id, JSON.stringify(datosJson), nombreExcel]
    );

    const workbook = XLSX.utils.book_new();
    addSheet(workbook, entregasCamas.rows, 'Entregas Camas');
    addSheet(workbook, traslados.rows, 'Traslados');
    addSheet(workbook, turnos.rows, 'Turnos');
    addSheet(workbook, altasPorServicio.rows, 'Altas por Servicio');
    addSheet(workbook, altasUeaCmaMaternidad.rows, 'Altas UEA-CMA-Maternidad');
    addSheet(workbook, totalEgresos.rows, 'Total Egresos');

    const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });

    await Promise.all([
      pool.query('DELETE FROM entregas_camas WHERE fecha = CURRENT_DATE'),
      pool.query('DELETE FROM traslados WHERE fecha = CURRENT_DATE'),
      pool.query('DELETE FROM turnos WHERE fecha = CURRENT_DATE'),
      pool.query('DELETE FROM altas_por_servicio WHERE fecha = CURRENT_DATE'),
      pool.query('DELETE FROM altas_uea_cma_maternidad WHERE fecha = CURRENT_DATE'),
      pool.query('DELETE FROM total_egresos WHERE fecha = CURRENT_DATE')
    ]);

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${nombreExcel}"`);
    res.send(buffer);
  } catch (error) {
    console.error('Error al entregar turno:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Error al entregar turno'
    });
  }
});

module.exports = router;
