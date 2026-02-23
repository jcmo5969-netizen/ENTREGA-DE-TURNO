const { Client } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

const config = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'kokito123',
  database: 'postgres' // Conectamos primero a postgres para crear la base
};

const DB_NAME = process.env.DB_NAME || 'gestion_camas_quilpue';

async function crearBaseDatos() {
  const client = new Client(config);
  
  try {
    console.log('Conectando a PostgreSQL...');
    await client.connect();
    console.log('✓ Conectado a PostgreSQL');
    
    // Verificar si la base de datos ya existe
    const checkDb = await client.query(
      `SELECT 1 FROM pg_database WHERE datname = '${DB_NAME}'`
    );
    
    if (checkDb.rows.length === 0) {
      console.log(`Creando base de datos "${DB_NAME}"...`);
      await client.query(`CREATE DATABASE ${DB_NAME}`);
      console.log(`✓ Base de datos "${DB_NAME}" creada`);
    } else {
      console.log(`✓ Base de datos "${DB_NAME}" ya existe`);
    }
    
    await client.end();
    
    // Ahora conectamos a la base de datos para crear las tablas
    const camasConfig = {
      ...config,
      database: DB_NAME
    };
    
    const camasClient = new Client(camasConfig);
    await camasClient.connect();
    console.log(`✓ Conectado a la base de datos "${DB_NAME}"`);
    
    // Leer y ejecutar el script SQL
    const scriptPath = path.join(__dirname, '../database/crear_base_camas.sql');
    const script = fs.readFileSync(scriptPath, 'utf8');
    
    console.log('Ejecutando script SQL para crear tablas...');
    await camasClient.query(script);
    console.log('✓ Todas las tablas creadas correctamente');
    
    // Verificar tablas creadas
    const tables = await camasClient.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name
    `);
    
    console.log(`\n✓ Tablas creadas: ${tables.rows.length}`);
    tables.rows.forEach(row => {
      console.log(`  - ${row.table_name}`);
    });
    
    // Verificar usuario admin
    const admin = await camasClient.query(
      "SELECT username, nombre, rol FROM usuarios WHERE username = 'admin'"
    );
    
    if (admin.rows.length > 0) {
      console.log('\n✓ Usuario administrador creado:');
      console.log(`  - Usuario: ${admin.rows[0].username}`);
      console.log(`  - Nombre: ${admin.rows[0].nombre}`);
      console.log(`  - Rol: ${admin.rows[0].rol}`);
    }
    
    await camasClient.end();
    
    console.log('\n=== BASE DE DATOS LISTA ===');
    console.log('El backend puede conectarse ahora.');
    
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

crearBaseDatos();

