-- Script de migración para agregar campo categoria_egreso a pacientes_uci_uti
-- Ejecutar este script si la base de datos ya existe

-- Agregar columna categoria_egreso si no existe
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'pacientes_uci_uti' AND column_name = 'categoria_egreso'
    ) THEN
        ALTER TABLE pacientes_uci_uti ADD COLUMN categoria_egreso VARCHAR(100);
        RAISE NOTICE 'Columna categoria_egreso agregada exitosamente';
    ELSE
        RAISE NOTICE 'La columna categoria_egreso ya existe';
    END IF;
END $$;


