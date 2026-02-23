const express = require('express');
const db = require('../config/database');
const { authenticateToken } = require('../middleware/auth');
const XLSX = require('xlsx');

const router = express.Router();

function rowsToSheet(rows) {
  if (!rows || rows.length === 0) {
    return XLSX.utils.aoa_to_sheet([['(Sin datos)']]);
  }
  const omitKeys = ['usuario_id'];
  // Recolectar todas las columnas de todas las filas para que las cabeceras siempre aparezcan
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

function addSheetSafe(workbook, result, sheetName) {
  try {
    const rows = result && result.rows ? result.rows : [];
    const sheet = rowsToSheet(rows);
    XLSX.utils.book_append_sheet(workbook, sheet, sheetName);
    return true;
  } catch (err) {
    console.error(`Error al crear hoja "${sheetName}":`, err.message);
    const errSheet = XLSX.utils.aoa_to_sheet([['(Error al cargar esta sección)'], [err.message]]);
    XLSX.utils.book_append_sheet(workbook, errSheet, sheetName);
    return false;
  }
}

// GET /api/export/excel - Descarga un Excel con todas las secciones del sidebar, ordenadas
router.get('/excel', authenticateToken, async (req, res) => {
  try {
    const workbook = XLSX.utils.book_new();

    // 1. Entregas de Camas
    try {
      const r = await db.query(
        'SELECT * FROM entregas_camas ORDER BY fecha DESC LIMIT 60'
      );
      addSheetSafe(workbook, r, 'Entregas Camas');
    } catch (e) {
      console.error('Export Entregas Camas:', e.message);
      addSheetSafe(workbook, null, 'Entregas Camas');
    }

    // 2. Altas por Servicio
    try {
      const r = await db.query(
        'SELECT * FROM altas_por_servicio ORDER BY fecha DESC LIMIT 60'
      );
      addSheetSafe(workbook, r, 'Altas por Servicio');
    } catch (e) {
      console.error('Export Altas por Servicio:', e.message);
      addSheetSafe(workbook, null, 'Altas por Servicio');
    }

    // 3. Traslados: todos los registros (sin filtro de fecha) para que siempre salgan datos
    try {
      const r = await db.query(
        `SELECT * FROM traslados ORDER BY fecha DESC, created_at DESC`
      );
      addSheetSafe(workbook, r, 'Traslados');
    } catch (e) {
      console.error('Export Traslados:', e.message);
      addSheetSafe(workbook, null, 'Traslados');
    }

    // 4. Turnos
    try {
      const r = await db.query(
        `SELECT * FROM turnos WHERE fecha >= CURRENT_DATE - INTERVAL '30 days' ORDER BY fecha DESC, tipo, categoria, id`
      );
      addSheetSafe(workbook, r, 'Turnos');
    } catch (e) {
      console.error('Export Turnos:', e.message);
      addSheetSafe(workbook, null, 'Turnos');
    }

    // 5. Disponibilidad
    try {
      const r = await db.query(
        'SELECT * FROM disponibilidad_camas ORDER BY servicio'
      );
      addSheetSafe(workbook, r, 'Disponibilidad');
    } catch (e) {
      console.error('Export Disponibilidad:', e.message);
      addSheetSafe(workbook, null, 'Disponibilidad');
    }

    // 6. Camas Bloqueadas
    try {
      const r = await db.query(
        `SELECT * FROM camas_bloqueadas WHERE fecha_desbloqueo IS NULL OR fecha_desbloqueo > CURRENT_DATE ORDER BY fecha_bloqueo DESC`
      );
      addSheetSafe(workbook, r, 'Camas Bloqueadas');
    } catch (e) {
      console.error('Export Camas Bloqueadas:', e.message);
      addSheetSafe(workbook, null, 'Camas Bloqueadas');
    }

    // 7. UCI/UTI
    try {
      const r = await db.query(
        'SELECT * FROM pacientes_uci_uti ORDER BY unidad, numero_cama'
      );
      addSheetSafe(workbook, r, 'UCI-UTI');
    } catch (e) {
      console.error('Export UCI-UTI:', e.message);
      addSheetSafe(workbook, null, 'UCI-UTI');
    }

    // 8. COVID-19 (individuales)
    try {
      const r = await db.query(
        'SELECT * FROM pacientes_covid_individuales ORDER BY servicio, numero_cama'
      );
      addSheetSafe(workbook, r, 'COVID-19');
    } catch (e) {
      console.error('Export COVID-19:', e.message);
      addSheetSafe(workbook, null, 'COVID-19');
    }

    // 9. Salud Mental
    try {
      const r = await db.query(
        'SELECT * FROM pacientes_salud_mental ORDER BY created_at DESC'
      );
      addSheetSafe(workbook, r, 'Salud Mental');
    } catch (e) {
      console.error('Export Salud Mental:', e.message);
      addSheetSafe(workbook, null, 'Salud Mental');
    }

    // 10. Maternidad
    try {
      const r = await db.query(
        'SELECT * FROM pacientes_maternidad ORDER BY numero_cama'
      );
      addSheetSafe(workbook, r, 'Maternidad');
    } catch (e) {
      console.error('Export Maternidad:', e.message);
      addSheetSafe(workbook, null, 'Maternidad');
    }

    // 11. Hemodinamia (datos en pacientes_por_servicio con servicio = HEMODINAMIA)
    try {
      const r = await db.query(
        "SELECT * FROM pacientes_por_servicio WHERE servicio = 'HEMODINAMIA' ORDER BY created_at DESC"
      );
      addSheetSafe(workbook, r, 'Hemodinamia');
    } catch (e) {
      console.error('Export Hemodinamia:', e.message);
      addSheetSafe(workbook, null, 'Hemodinamia');
    }

    // 12. Información General
    try {
      const r = await db.query(
        'SELECT * FROM informacion_general ORDER BY categoria, created_at DESC'
      );
      addSheetSafe(workbook, r, 'Información General');
    } catch (e) {
      console.error('Export Información General:', e.message);
      addSheetSafe(workbook, null, 'Información General');
    }

    // 13. Evolución
    try {
      const r = await db.query(
        `SELECT e.id, e.tabla, e.registro_id, e.accion, e.created_at, u.nombre as usuario_nombre, u.username
         FROM evolucion e LEFT JOIN usuarios u ON e.usuario_id = u.id
         ORDER BY e.created_at DESC LIMIT 500`
      );
      addSheetSafe(workbook, r, 'Evolución');
    } catch (e) {
      console.error('Export Evolución:', e.message);
      addSheetSafe(workbook, null, 'Evolución');
    }

    // 14. Altas UEA/CMA/Maternidad (resumen)
    try {
      const r = await db.query(
        'SELECT * FROM altas_uea_cma_maternidad ORDER BY fecha DESC LIMIT 60'
      );
      addSheetSafe(workbook, r, 'Altas UEA-CMA-Maternidad');
    } catch (e) {
      console.error('Export Altas UEA:', e.message);
      addSheetSafe(workbook, null, 'Altas UEA-CMA-Maternidad');
    }

    // 15. Total Egresos
    try {
      const r = await db.query(
        'SELECT * FROM total_egresos ORDER BY fecha DESC LIMIT 60'
      );
      addSheetSafe(workbook, r, 'Total Egresos');
    } catch (e) {
      console.error('Export Total Egresos:', e.message);
      addSheetSafe(workbook, null, 'Total Egresos');
    }

    // 16. Pacientes por Servicio (Hemodinamia u otros usan esto a veces)
    try {
      const r = await db.query(
        'SELECT * FROM pacientes_por_servicio ORDER BY servicio, created_at DESC'
      );
      addSheetSafe(workbook, r, 'Pacientes por Servicio');
    } catch (e) {
      console.error('Export Pacientes por Servicio:', e.message);
      addSheetSafe(workbook, null, 'Pacientes por Servicio');
    }

    // 17. COVID Resumen (sistema antiguo)
    try {
      const r = await db.query(
        'SELECT * FROM pacientes_covid ORDER BY categoria'
      );
      addSheetSafe(workbook, r, 'COVID Resumen');
    } catch (e) {
      console.error('Export COVID Resumen:', e.message);
      addSheetSafe(workbook, null, 'COVID Resumen');
    }

    const buffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
    const filename = `gestion_camas_${new Date().toISOString().slice(0, 10)}.xlsx`;

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(buffer);
  } catch (error) {
    console.error('Error al exportar Excel:', error);
    res.status(500).json({ success: false, message: 'Error al generar el archivo Excel' });
  }
});

module.exports = router;
