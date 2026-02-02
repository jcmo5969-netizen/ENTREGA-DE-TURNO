# Instrucciones para Crear la Base de Datos "camas"

## Paso 1: Crear la Base de Datos en PostgreSQL

### Opción A: Usando pgAdmin (Interfaz Gráfica)

1. Abre **pgAdmin**
2. Conéctate a tu servidor PostgreSQL (normalmente "PostgreSQL 14" o similar)
3. Haz clic derecho en **"Databases"** → **"Create"** → **"Database..."**
4. En el campo **"Database"** escribe: `camas`
5. Haz clic en **"Save"**

### Opción B: Usando SQL Shell (psql) o línea de comandos

1. Abre **SQL Shell (psql)** o una terminal
2. Conéctate a PostgreSQL (presiona Enter para usar valores por defecto)
3. Ejecuta:
```sql
CREATE DATABASE camas;
```

## Paso 2: Ejecutar el Script de Creación de Tablas

### Opción A: Usando pgAdmin

1. En pgAdmin, haz clic derecho en la base de datos **"camas"** → **"Query Tool"**
2. Abre el archivo: `server/database/crear_base_camas.sql`
3. Copia todo el contenido y pégalo en el Query Tool
4. Haz clic en el botón **"Execute"** (⚡) o presiona F5

### Opción B: Usando psql desde la línea de comandos

```bash
psql -U postgres -d camas -f server/database/crear_base_camas.sql
```

O manualmente:
```bash
psql -U postgres -d camas
```
Luego copia y pega el contenido del archivo `crear_base_camas.sql`

## Paso 3: Actualizar la Configuración

El archivo `server/.env` ya está configurado para usar la base de datos "camas".

Verifica que tenga:
```
DB_NAME=camas
DB_USER=postgres
DB_PASSWORD=tu_contraseña_postgres
```

## Paso 4: Reiniciar el Backend

Una vez creada la base de datos y ejecutado el script:
1. El backend se conectará automáticamente
2. Si hay errores, verifica las credenciales en `server/.env`

## Verificación

Para verificar que todo está correcto:

```sql
-- Conectarte a la base de datos camas
\c camas

-- Ver todas las tablas
\dt

-- Verificar que el usuario admin existe
SELECT * FROM usuarios WHERE username = 'admin';
```

## Credenciales por Defecto

Después de ejecutar el script, puedes iniciar sesión con:
- **Usuario:** `admin`
- **Contraseña:** `admin123`



