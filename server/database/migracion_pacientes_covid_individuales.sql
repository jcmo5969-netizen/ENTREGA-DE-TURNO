-- Script de migración para crear tabla de pacientes COVID individuales
-- Similar a pacientes_uci_uti pero para pacientes COVID por servicio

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

-- Índice para mejorar búsquedas por servicio y categoría
CREATE INDEX IF NOT EXISTS idx_pacientes_covid_servicio ON pacientes_covid_individuales(servicio);
CREATE INDEX IF NOT EXISTS idx_pacientes_covid_categoria ON pacientes_covid_individuales(categoria);


