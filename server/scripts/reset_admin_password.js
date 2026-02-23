/**
 * Restablece la contraseña del usuario admin a 'admin123'.
 * Ejecutar: node server/scripts/reset_admin_password.js
 */
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const { Client } = require('pg');
const bcrypt = require('bcryptjs');

const config = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT, 10) || 5432,
  database: process.env.DB_NAME || 'gestion_camas_quilpue',
  user: process.env.DB_USER || 'postgres',
  password: (typeof process.env.DB_PASSWORD === 'string' && process.env.DB_PASSWORD.trim() !== '') ? process.env.DB_PASSWORD : ' ',
};

async function resetAdmin() {
  const client = new Client(config);
  try {
    await client.connect();
    const hashedPassword = await bcrypt.hash('admin123', 10);

    const update = await client.query(
      `UPDATE usuarios SET password = $1, nombre = $2, rol = $3 WHERE username = 'admin' RETURNING id, username, nombre, rol`,
      [hashedPassword, 'Administrador', 'admin']
    );

    if (update.rowCount > 0) {
      console.log('✓ Contraseña del usuario "admin" restablecida a: admin123');
    } else {
      await client.query(
        `INSERT INTO usuarios (username, password, nombre, rol) VALUES ('admin', $1, 'Administrador', 'admin') ON CONFLICT (username) DO UPDATE SET password = $1`,
        [hashedPassword]
      );
      console.log('✓ Usuario "admin" creado/actualizado. Contraseña: admin123');
    }
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

resetAdmin();
