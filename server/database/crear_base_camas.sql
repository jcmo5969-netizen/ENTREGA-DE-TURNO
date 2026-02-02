-- Script para crear la base de datos 'camas' y todas las tablas
-- Ejecutar este script en PostgreSQL después de crear la base de datos

-- Usuarios
CREATE TABLE IF NOT EXISTS usuarios (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    nombre VARCHAR(100) NOT NULL,
    rol VARCHAR(20) DEFAULT 'usuario',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Entregas de camas
CREATE TABLE IF NOT EXISTS entregas_camas (
    id SERIAL PRIMARY KEY,
    fecha DATE NOT NULL DEFAULT CURRENT_DATE,
    uea INTEGER DEFAULT 0,
    uei INTEGER DEFAULT 0,
    uci INTEGER DEFAULT 0,
    uti INTEGER DEFAULT 0,
    uea_cma INTEGER DEFAULT 0,
    uea_mater_gine INTEGER DEFAULT 0,
    egreso_cma_mater_ped INTEGER DEFAULT 0,
    rescates_lu_ugcc INTEGER DEFAULT 0,
    rescates_red_hd INTEGER DEFAULT 0,
    total_camas_entregadas INTEGER DEFAULT 0,
    traslados_desde_uea INTEGER DEFAULT 0,
    traslados_red_desde_serv INTEGER DEFAULT 0,
    traslados_hd_desde_ue INTEGER DEFAULT 0,
    traslado_hd_desde_serv INTEGER DEFAULT 0,
    fallecidos INTEGER DEFAULT 0,
    altas_desde_urgencia INTEGER DEFAULT 0,
    pacientes_entregados_urgencia INTEGER DEFAULT 0,
    traslados_ugcc INTEGER DEFAULT 0,
    pacientes_fugados INTEGER DEFAULT 0,
    usuario_id INTEGER REFERENCES usuarios(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Altas por servicio
CREATE TABLE IF NOT EXISTS altas_por_servicio (
    id SERIAL PRIMARY KEY,
    fecha DATE NOT NULL DEFAULT CURRENT_DATE,
    mq1 INTEGER DEFAULT 0,
    mq2 INTEGER DEFAULT 0,
    mq3 INTEGER DEFAULT 0,
    ce_150_157 INTEGER DEFAULT 0,
    gine_41_48 INTEGER DEFAULT 0,
    uti_uci INTEGER DEFAULT 0,
    pediatria INTEGER DEFAULT 0,
    usuario_id INTEGER REFERENCES usuarios(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Altas UEA/CMA/Maternidad
CREATE TABLE IF NOT EXISTS altas_uea_cma_maternidad (
    id SERIAL PRIMARY KEY,
    fecha DATE NOT NULL DEFAULT CURRENT_DATE,
    uea INTEGER DEFAULT 0,
    cma_m1_m6 INTEGER DEFAULT 0,
    maternidad INTEGER DEFAULT 0,
    usuario_id INTEGER REFERENCES usuarios(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Total de egresos
CREATE TABLE IF NOT EXISTS total_egresos (
    id SERIAL PRIMARY KEY,
    fecha DATE NOT NULL DEFAULT CURRENT_DATE,
    medicina INTEGER DEFAULT 0,
    quirurgico INTEGER DEFAULT 0,
    urologia INTEGER DEFAULT 0,
    traumatologia INTEGER DEFAULT 0,
    mater_gine INTEGER DEFAULT 0,
    total INTEGER DEFAULT 0,
    usuario_id INTEGER REFERENCES usuarios(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Turnos (médicos y enfermeros)
CREATE TABLE IF NOT EXISTS turnos (
    id SERIAL PRIMARY KEY,
    fecha DATE NOT NULL DEFAULT CURRENT_DATE,
    tipo VARCHAR(20) NOT NULL,
    categoria VARCHAR(100) NOT NULL,
    nombre VARCHAR(200),
    usuario_id INTEGER REFERENCES usuarios(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Traslados
CREATE TABLE IF NOT EXISTS traslados (
    id SERIAL PRIMARY KEY,
    fecha DATE NOT NULL DEFAULT CURRENT_DATE,
    tipo VARCHAR(50) NOT NULL,
    origen VARCHAR(100) NOT NULL,
    destino VARCHAR(100) NOT NULL,
    cama_destino VARCHAR(50),
    paciente_nombre VARCHAR(200),
    paciente_rut VARCHAR(20),
    observaciones TEXT,
    usuario_id INTEGER REFERENCES usuarios(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Camas bloqueadas
CREATE TABLE IF NOT EXISTS camas_bloqueadas (
    id SERIAL PRIMARY KEY,
    numero_cama VARCHAR(50) NOT NULL,
    fecha_bloqueo DATE NOT NULL,
    fecha_desbloqueo DATE,
    motivo TEXT NOT NULL,
    usuario_id INTEGER REFERENCES usuarios(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Disponibilidad de camas
CREATE TABLE IF NOT EXISTS disponibilidad_camas (
    id SERIAL PRIMARY KEY,
    servicio VARCHAR(50) NOT NULL,
    disponible INTEGER DEFAULT 0,
    observaciones TEXT,
    notificar BOOLEAN DEFAULT false,
    usuario_id INTEGER REFERENCES usuarios(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Pacientes UCI/UTI
CREATE TABLE IF NOT EXISTS pacientes_uci_uti (
    id SERIAL PRIMARY KEY,
    unidad VARCHAR(10) NOT NULL,
    numero_cama VARCHAR(10) NOT NULL,
    paciente_nombre VARCHAR(200),
    paciente_edad INTEGER,
    paciente_rut VARCHAR(20),
    estado VARCHAR(50),
    diagnostico TEXT,
    categoria_egreso VARCHAR(100),
    usuario_id INTEGER REFERENCES usuarios(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Agregar columna categoria_egreso si no existe (para bases de datos existentes)
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'pacientes_uci_uti' AND column_name = 'categoria_egreso'
    ) THEN
        ALTER TABLE pacientes_uci_uti ADD COLUMN categoria_egreso VARCHAR(100);
    END IF;
END $$;

-- Pacientes COVID (sistema antiguo - mantener para compatibilidad)
CREATE TABLE IF NOT EXISTS pacientes_covid (
    id SERIAL PRIMARY KEY,
    categoria VARCHAR(50) NOT NULL,
    cantidad INTEGER DEFAULT 0,
    observaciones TEXT,
    usuario_id INTEGER REFERENCES usuarios(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Pacientes COVID Individuales (nuevo sistema - similar a UCI/UTI)
CREATE TABLE IF NOT EXISTS pacientes_covid_individuales (
    id SERIAL PRIMARY KEY,
    servicio VARCHAR(50) NOT NULL, -- 'MQ1', 'MQ2', 'MQ3', 'CE', 'GINE', 'UEA', 'CMA', etc.
    numero_cama VARCHAR(10) NOT NULL,
    paciente_nombre VARCHAR(200),
    paciente_edad INTEGER,
    paciente_rut VARCHAR(20),
    estado VARCHAR(50),
    diagnostico TEXT,
    categoria VARCHAR(50) NOT NULL DEFAULT 'COVID', -- 'COVID' o 'COVID RECUPERADOS'
    usuario_id INTEGER REFERENCES usuarios(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Índices para mejorar búsquedas por servicio y categoría
CREATE INDEX IF NOT EXISTS idx_pacientes_covid_servicio ON pacientes_covid_individuales(servicio);
CREATE INDEX IF NOT EXISTS idx_pacientes_covid_categoria ON pacientes_covid_individuales(categoria);

-- Pacientes salud mental
CREATE TABLE IF NOT EXISTS pacientes_salud_mental (
    id SERIAL PRIMARY KEY,
    unidad_cama VARCHAR(50) NOT NULL,
    paciente_nombre VARCHAR(200) NOT NULL,
    diagnostico TEXT NOT NULL,
    fecha_ingreso DATE,
    edad INTEGER,
    observaciones TEXT,
    usuario_id INTEGER REFERENCES usuarios(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Pacientes maternidad
CREATE TABLE IF NOT EXISTS pacientes_maternidad (
    id SERIAL PRIMARY KEY,
    numero_cama VARCHAR(50) NOT NULL,
    paciente_nombre VARCHAR(200) NOT NULL,
    diagnostico TEXT NOT NULL,
    edad INTEGER,
    seguimiento TEXT,
    usuario_id INTEGER REFERENCES usuarios(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Pacientes por servicio
CREATE TABLE IF NOT EXISTS pacientes_por_servicio (
    id SERIAL PRIMARY KEY,
    servicio VARCHAR(50) NOT NULL,
    paciente_nombre VARCHAR(200),
    diagnostico TEXT,
    edad INTEGER,
    fecha_ingreso DATE,
    seguimiento TEXT,
    observaciones TEXT,
    usuario_id INTEGER REFERENCES usuarios(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Información general
CREATE TABLE IF NOT EXISTS informacion_general (
    id SERIAL PRIMARY KEY,
    categoria VARCHAR(100) NOT NULL,
    titulo VARCHAR(200),
    contenido TEXT,
    color VARCHAR(20) DEFAULT 'blue',
    usuario_id INTEGER REFERENCES usuarios(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Evolución (historial de cambios)
CREATE TABLE IF NOT EXISTS evolucion (
    id SERIAL PRIMARY KEY,
    tabla VARCHAR(50) NOT NULL,
    registro_id INTEGER NOT NULL,
    accion VARCHAR(20) NOT NULL,
    datos_anteriores JSONB,
    datos_nuevos JSONB,
    usuario_id INTEGER REFERENCES usuarios(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Índices para mejorar rendimiento
CREATE INDEX IF NOT EXISTS idx_entregas_camas_fecha ON entregas_camas(fecha);
CREATE INDEX IF NOT EXISTS idx_altas_por_servicio_fecha ON altas_por_servicio(fecha);
CREATE INDEX IF NOT EXISTS idx_traslados_fecha ON traslados(fecha);
CREATE INDEX IF NOT EXISTS idx_evolucion_tabla_registro ON evolucion(tabla, registro_id);
CREATE INDEX IF NOT EXISTS idx_evolucion_fecha ON evolucion(created_at);

-- Crear usuario administrador por defecto
-- La contraseña es 'admin123' hasheada con bcrypt
INSERT INTO usuarios (username, password, nombre, rol) 
VALUES ('admin', '$2a$10$nOUIs5kJ7naTuTFkBy1veuK0kSxUFXfuaOKdOKf9xYT0KKIGSJwFa', 'Administrador', 'admin')
ON CONFLICT (username) DO NOTHING;


