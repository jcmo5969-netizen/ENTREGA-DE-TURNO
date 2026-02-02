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
    tipo VARCHAR(20) NOT NULL, -- 'medico' o 'enfermero'
    categoria VARCHAR(100) NOT NULL, -- 'JEFE UEA', 'MEDICOS DE TURNO', etc.
    nombre VARCHAR(200),
    usuario_id INTEGER REFERENCES usuarios(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Traslados
CREATE TABLE IF NOT EXISTS traslados (
    id SERIAL PRIMARY KEY,
    fecha DATE NOT NULL DEFAULT CURRENT_DATE,
    tipo VARCHAR(50) NOT NULL, -- 'interno', 'externo', 'pediatria'
    origen VARCHAR(100) NOT NULL, -- 'EXTRASISTEMA', 'PABELLON', 'UEA', 'HD', etc.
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
    unidad VARCHAR(10) NOT NULL, -- 'UCI' o 'UTI'
    numero_cama VARCHAR(10) NOT NULL,
    paciente_nombre VARCHAR(200),
    paciente_edad INTEGER,
    paciente_rut VARCHAR(20),
    estado VARCHAR(50), -- 'AMBIENTAL', 'CNAF', 'VMI', 'CUPO DISPONIBLE', etc.
    diagnostico TEXT,
    categoria_egreso VARCHAR(100), -- 'EGRESABLE_PATOLOGIA_RESPIRATORIA', 'EGRESABLE_UTI', o NULL
    usuario_id INTEGER REFERENCES usuarios(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Pacientes COVID
CREATE TABLE IF NOT EXISTS pacientes_covid (
    id SERIAL PRIMARY KEY,
    categoria VARCHAR(50) NOT NULL, -- 'PATOLOGIAS RESPIRATORIAS', 'TRASLADO A UTI', etc.
    cantidad INTEGER DEFAULT 0,
    observaciones TEXT,
    usuario_id INTEGER REFERENCES usuarios(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Pacientes salud mental
CREATE TABLE IF NOT EXISTS pacientes_salud_mental (
    id SERIAL PRIMARY KEY,
    unidad_cama VARCHAR(50) NOT NULL, -- 'UTI-09', 'UEA B4', etc.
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
    servicio VARCHAR(50) NOT NULL, -- 'PABELLON', 'UGCC', 'CMA', 'PEDIATRIA', 'TRAUMATOLOGIA', 'HEMODINAMIA'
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
    color VARCHAR(20) DEFAULT 'blue', -- Para letras azules editables
    usuario_id INTEGER REFERENCES usuarios(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Evolución (historial de cambios)
CREATE TABLE IF NOT EXISTS evolucion (
    id SERIAL PRIMARY KEY,
    tabla VARCHAR(50) NOT NULL, -- Nombre de la tabla modificada
    registro_id INTEGER NOT NULL, -- ID del registro modificado
    accion VARCHAR(20) NOT NULL, -- 'CREATE', 'UPDATE', 'DELETE'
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


