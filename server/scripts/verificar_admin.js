const { Client } = require('pg');
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

const config = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'camas1',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'kokito123',
};

async function verificarAdmin() {
  const client = new Client(config);
  
  try {
    await client.connect();
    console.log('✓ Conectado a la base de datos');
    
    // Verificar si existe el usuario admin
    const result = await client.query(
      "SELECT id, username, nombre, rol FROM usuarios WHERE username = 'admin'"
    );
    
    if (result.rows.length === 0) {
      console.log('\n⚠ Usuario admin no existe. Creando...');
      const bcrypt = require('bcryptjs');
      const hashedPassword = await bcrypt.hash('admin123', 10);
      
      await client.query(
        'INSERT INTO usuarios (username, password, nombre, rol) VALUES ($1, $2, $3, $4)',
        ['admin', hashedPassword, 'Administrador', 'admin']
      );
      console.log('✓ Usuario admin creado');
    } else {
      console.log('\n✓ Usuario admin existe:');
      console.log(`  - ID: ${result.rows[0].id}`);
      console.log(`  - Usuario: ${result.rows[0].username}`);
      console.log(`  - Nombre: ${result.rows[0].nombre}`);
      console.log(`  - Rol: ${result.rows[0].rol}`);
      
      // Verificar contraseña
      const passwordCheck = await client.query(
        "SELECT password FROM usuarios WHERE username = 'admin'"
      );
      if (passwordCheck.rows.length > 0) {
        const bcrypt = require('bcryptjs');
        const isValid = await bcrypt.compare('admin123', passwordCheck.rows[0].password);
        if (!isValid) {
          console.log('\n⚠ Contraseña incorrecta. Actualizando...');
          const newHash = await bcrypt.hash('admin123', 10);
          await client.query(
            "UPDATE usuarios SET password = $1 WHERE username = 'admin'",
            [newHash]
          );
          console.log('✓ Contraseña actualizada');
        } else {
          console.log('✓ Contraseña correcta');
        }
      }
    }
    
    await client.end();
    console.log('\n=== VERIFICACION COMPLETA ===');
    
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

verificarAdmin();


