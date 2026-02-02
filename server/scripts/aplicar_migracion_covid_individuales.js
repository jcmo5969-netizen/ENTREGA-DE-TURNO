const { Client } = require('pg');
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const fs = require('fs');
const path = require('path');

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
    
    // Leer y ejecutar el script de migración
    const scriptPath = path.join(__dirname, '../database/migracion_pacientes_covid_individuales.sql');
    const script = fs.readFileSync(scriptPath, 'utf8');
    
    console.log('Ejecutando migración para pacientes_covid_individuales...');
    await client.query(script);
    console.log('✓ Tabla pacientes_covid_individuales creada exitosamente');
    
    await client.end();
    console.log('\n=== MIGRACION COMPLETA ===');
    
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

aplicarMigracion();


