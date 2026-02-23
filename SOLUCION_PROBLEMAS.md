# Solución a los Problemas Actuales

## Problema: "client password must be a string" (backend no inicia)

El servidor necesita un archivo `server/.env` con las variables de la base de datos. Si falta o `DB_PASSWORD` no está definido, puede aparecer este error.

**Solución:**
1. Copia `server/.env.example` a `server/.env` (o crea `server/.env`).
2. En `server/.env` define al menos: `DB_PASSWORD=tu_contraseña_postgres` (si PostgreSQL tiene contraseña; si no, deja `DB_PASSWORD=` vacío).
3. Asegúrate de que exista la base de datos: `CREATE DATABASE gestion_camas_quilpue;` en PostgreSQL.

## Problema: "Something is already running on port 3000" (frontend)

Otro proceso está usando el puerto 3000 (por ejemplo, otra instancia del cliente o otra app).

**Solución:**
- Cierra la otra aplicación que use el puerto 3000, o
- Ejecuta el cliente en otro puerto: en la carpeta `client` crea un archivo `.env` con la línea `PORT=3001` y luego ejecuta `npm start`.

## Problema 1: Frontend - Módulo 'ajv/dist/compile/codegen' faltante

**Solución:**
```powershell
cd client
npm install ajv@^8.12.0 --legacy-peer-deps
npm start
```

## Problema 2: Backend - Error de conexión a PostgreSQL

El error `ECONNREFUSED` significa que PostgreSQL no está corriendo o no está accesible.

### Solución 1: Iniciar el servicio de PostgreSQL

1. **Abrir Servicios de Windows:**
   - Presiona `Win + R`
   - Escribe `services.msc` y presiona Enter
   - Busca un servicio que contenga "postgresql" o "PostgreSQL"
   - Si está "Detenido", haz clic derecho → "Iniciar"

2. **O desde PowerShell (como Administrador):**
   ```powershell
   # Buscar el nombre exacto del servicio
   Get-Service | Where-Object {$_.Name -like "*postgres*"}
   
   # Iniciar el servicio (reemplaza con el nombre real)
   Start-Service postgresql-x64-14  # o el nombre que encuentres
   ```

### Solución 2: Verificar que PostgreSQL esté instalado

Si no tienes PostgreSQL instalado:
1. Descarga desde: https://www.postgresql.org/download/windows/
2. Instala PostgreSQL
3. Durante la instalación, recuerda la contraseña que configures para el usuario `postgres`

### Solución 3: Crear la base de datos

Una vez que PostgreSQL esté corriendo:

1. **Abrir pgAdmin o SQL Shell (psql)**

2. **Conectarte a PostgreSQL:**
   - Usuario: `postgres`
   - Contraseña: (la que configuraste durante la instalación)

3. **Crear la base de datos:**
   ```sql
   CREATE DATABASE gestion_camas_quilpue;
   ```

4. **Verificar las credenciales en `server/.env`:**
   ```
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=gestion_camas_quilpue
   DB_USER=postgres
   DB_PASSWORD=tu_contraseña_aqui
   ```

### Solución 4: Si PostgreSQL está en otro puerto

Si PostgreSQL está en un puerto diferente al 5432, actualiza `server/.env`:
```
DB_PORT=5433  # o el puerto que uses
```

## Verificación Rápida

Para verificar si PostgreSQL está corriendo:
```powershell
# Verificar si el puerto 5432 está en uso
netstat -an | findstr "5432"
```

Si no aparece nada, PostgreSQL no está corriendo.

## Después de resolver los problemas

1. Reinicia el backend (debería conectarse ahora)
2. El frontend debería compilar correctamente después de instalar ajv
3. Accede a http://localhost:3000



