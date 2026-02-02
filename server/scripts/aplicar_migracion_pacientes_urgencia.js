const { Client } = require('pg');
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

const config = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'camas1',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'kokito123',
};

async function aplicarMigracion() {
  const client = new Client(config);
  
  try {
    console.log('Conectando a la base de datos...');
    await client.connect();
    console.log('✓ Conectado a la base de datos');
    
    // Verificar si la columna ya existe
    const checkColumn = await client.query(`
      SELECT column_name 
      FROM information_schema.columns 
      WHERE table_name = 'entregas_camas' AND column_name = 'pacientes_entregados_urgencia'
    `);
    
    if (checkColumn.rows.length > 0) {
      console.log('✓ La columna pacientes_entregados_urgencia ya existe');
    } else {
      console.log('Agregando columna pacientes_entregados_urgencia...');
      await client.query(`
        ALTER TABLE entregas_camas 
        ADD COLUMN pacientes_entregados_urgencia INTEGER DEFAULT 0
      `);
      console.log('✓ Columna pacientes_entregados_urgencia agregada exitosamente');
    }
    
    await client.end();
    console.log('\n=== MIGRACION COMPLETA ===');
    
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

aplicarMigracion();


