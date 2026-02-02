const db = require('../config/database');

const registrarEvolucion = async (tabla, registroId, accion, datosAnteriores, datosNuevos, usuarioId) => {
  try {
    await db.query(
      `INSERT INTO evolucion (tabla, registro_id, accion, datos_anteriores, datos_nuevos, usuario_id)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        tabla,
        registroId,
        accion,
        datosAnteriores ? JSON.stringify(datosAnteriores) : null,
        datosNuevos ? JSON.stringify(datosNuevos) : null,
        usuarioId
      ]
    );
  } catch (error) {
    console.error('Error al registrar evolución:', error);
    // No lanzar error para no interrumpir la operación principal
  }
};

const obtenerEvolucion = async (tabla, registroId) => {
  try {
    const result = await db.query(
      `SELECT e.*, u.nombre as usuario_nombre, u.username
       FROM evolucion e
       JOIN usuarios u ON e.usuario_id = u.id
       WHERE e.tabla = $1 AND e.registro_id = $2
       ORDER BY e.created_at DESC`,
      [tabla, registroId]
    );
    return result.rows;
  } catch (error) {
    console.error('Error al obtener evolución:', error);
    return [];
  }
};

module.exports = {
  registrarEvolucion,
  obtenerEvolucion
};



