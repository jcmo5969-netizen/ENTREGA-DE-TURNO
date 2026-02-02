-- Script de migración para agregar campo pacientes_entregados_urgencia
-- Indica con cuántos pacientes se entregó la urgencia

-- Agregar columna pacientes_entregados_urgencia si no existe
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'entregas_camas' AND column_name = 'pacientes_entregados_urgencia'
    ) THEN
        ALTER TABLE entregas_camas ADD COLUMN pacientes_entregados_urgencia INTEGER DEFAULT 0;
        RAISE NOTICE 'Columna pacientes_entregados_urgencia agregada exitosamente';
    ELSE
        RAISE NOTICE 'La columna pacientes_entregados_urgencia ya existe';
    END IF;
END $$;


