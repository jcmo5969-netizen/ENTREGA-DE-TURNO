const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');

// Asegurar que las variables de entorno estén cargadas
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });

let pool;

function getPool() {
  if (!pool) {
    // pg ignora password vacío (''), hay que pasar un string no vacío para que no sea null
    const pwd = process.env.DB_PASSWORD;
    const password = (typeof pwd === 'string' && pwd.trim() !== '') ? pwd : ' ';
    pool = new Pool({
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT, 10) || 5432,
      database: process.env.DB_NAME || 'camas',
      user: process.env.DB_USER || 'postgres',
      password,
    });
  }
  return pool;
}

// Initialize database schema
const init = async () => {
  const pool = getPool();
  try {
    // Verificar conexión a la base de datos
    await pool.query('SELECT 1');
    console.log('✓ Conectado a la base de datos');
    
    // Verificar que las tablas existan
    const checkTables = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' AND table_name = 'usuarios'
    `);
    
    if (checkTables.rows.length === 0) {
      // Si no existen tablas, leer y ejecutar el script de creación
      const schemaPath = path.join(__dirname, '../database/crear_base_camas.sql');
      if (fs.existsSync(schemaPath)) {
        const schema = fs.readFileSync(schemaPath, 'utf8');
        await pool.query(schema);
        console.log('✓ Base de datos inicializada correctamente');
      } else {
        // Fallback al schema.sql original
        const schemaPath2 = path.join(__dirname, '../database/schema.sql');
        const schema = fs.readFileSync(schemaPath2, 'utf8');
        await pool.query(schema);
        console.log('✓ Base de datos inicializada correctamente');
      }
    } else {
      console.log('✓ Base de datos ya inicializada');
      
      // Verificar y agregar columna categoria_egreso si no existe
      try {
        const checkColumn = await pool.query(`
          SELECT column_name 
          FROM information_schema.columns 
          WHERE table_name = 'pacientes_uci_uti' AND column_name = 'categoria_egreso'
        `);
        
        if (checkColumn.rows.length === 0) {
          console.log('Agregando columna categoria_egreso a pacientes_uci_uti...');
          await pool.query(`
            ALTER TABLE pacientes_uci_uti 
            ADD COLUMN categoria_egreso VARCHAR(100)
          `);
          console.log('✓ Columna categoria_egreso agregada');
        }
      } catch (migrationError) {
        console.warn('Advertencia al verificar migración:', migrationError.message);
      }

      // Verificar y agregar columna diagnostico a traslados si no existe
      try {
        const checkDiagnostico = await pool.query(`
          SELECT column_name 
          FROM information_schema.columns 
          WHERE table_name = 'traslados' AND column_name = 'diagnostico'
        `);
        
        if (checkDiagnostico.rows.length === 0) {
          console.log('Agregando columna diagnostico a traslados...');
          await pool.query(`
            ALTER TABLE traslados 
            ADD COLUMN diagnostico TEXT
          `);
          console.log('✓ Columna diagnostico agregada a traslados');
        }
      } catch (migrationError) {
        console.warn('Advertencia al verificar migración diagnostico:', migrationError.message);
      }

      // Verificar y crear tabla pacientes_covid_individuales si no existe
      try {
        const checkCovidTable = await pool.query(`
          SELECT table_name 
          FROM information_schema.tables 
          WHERE table_schema = 'public' AND table_name = 'pacientes_covid_individuales'
        `);
        
        if (checkCovidTable.rows.length === 0) {
          console.log('Creando tabla pacientes_covid_individuales...');
          const migracionPath = path.join(__dirname, '../database/migracion_pacientes_covid_individuales.sql');
          if (fs.existsSync(migracionPath)) {
            const migracionScript = fs.readFileSync(migracionPath, 'utf8');
            await pool.query(migracionScript);
            console.log('✓ Tabla pacientes_covid_individuales creada');
          }
        }
      } catch (migrationError) {
        console.warn('Advertencia al verificar tabla COVID:', migrationError.message);
      }

      // Verificar y crear tabla historico_turno (entrega de turno)
      try {
        const checkHistorico = await pool.query(`
          SELECT table_name FROM information_schema.tables
          WHERE table_schema = 'public' AND table_name = 'historico_turno'
        `);
        if (checkHistorico.rows.length === 0) {
          console.log('Creando tabla historico_turno...');
          await pool.query(`
            CREATE TABLE historico_turno (
              id SERIAL PRIMARY KEY,
              fecha_turno DATE NOT NULL,
              fecha_entrega TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
              usuario_id INTEGER REFERENCES usuarios(id),
              datos_json JSONB NOT NULL,
              nombre_excel VARCHAR(255)
            );
            CREATE INDEX idx_historico_turno_fecha ON historico_turno(fecha_turno);
            CREATE INDEX idx_historico_turno_entrega ON historico_turno(fecha_entrega);
          `);
          console.log('✓ Tabla historico_turno creada');
        }
      } catch (migrationError) {
        console.warn('Advertencia al verificar tabla historico_turno:', migrationError.message);
      }
    }
    
    // Create default admin user if not exists
    const checkAdmin = await pool.query('SELECT * FROM usuarios WHERE username = $1', ['admin']);
    if (checkAdmin.rows.length === 0) {
      const bcrypt = require('bcryptjs');
      const hashedPassword = await bcrypt.hash('admin123', 10);
      await pool.query(
        'INSERT INTO usuarios (username, password, nombre, rol) VALUES ($1, $2, $3, $4)',
        ['admin', hashedPassword, 'Administrador', 'admin']
      );
      console.log('Usuario administrador creado (username: admin, password: admin123)');
    }
  } catch (error) {
    console.error('Error al inicializar base de datos:', error.message);
    console.error('Revisa que PostgreSQL esté corriendo y que server/.env tenga DB_PASSWORD (y DB_NAME si usas otro nombre).');
    throw error;
  }
};

module.exports = {
  get pool() { return getPool(); },
  init,
  query: (text, params) => getPool().query(text, params),
};


