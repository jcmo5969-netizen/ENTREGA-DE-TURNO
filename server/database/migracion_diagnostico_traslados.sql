-- Agregar columna diagnostico a la tabla traslados si no existe
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_name = 'traslados' AND column_name = 'diagnostico'
    ) THEN
        ALTER TABLE traslados ADD COLUMN diagnostico TEXT;
        RAISE NOTICE 'Columna diagnostico agregada a traslados';
    ELSE
        RAISE NOTICE 'Columna diagnostico ya existe en traslados';
    END IF;
END $$;


