# Guía de Instalación - Sistema de Gestión de Camas

## Paso 1: Instalar PostgreSQL

1. Descargar e instalar PostgreSQL desde https://www.postgresql.org/download/
2. Durante la instalación, recordar la contraseña del usuario `postgres`
3. Verificar que el servicio de PostgreSQL esté corriendo

## Paso 2: Crear la Base de Datos

1. Abrir pgAdmin o usar la línea de comandos
2. Crear una nueva base de datos llamada `gestion_camas_quilpue`:

```sql
CREATE DATABASE gestion_camas_quilpue;
```

## Paso 3: Configurar Variables de Entorno

1. Navegar a la carpeta `server`
2. Crear un archivo `.env` (copiar de `.env.example` si existe)
3. Configurar las siguientes variables:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=gestion_camas_quilpue
DB_USER=postgres
DB_PASSWORD=tu_contraseña_postgres
JWT_SECRET=tu_secreto_jwt_muy_seguro_cambiar_en_produccion
JWT_EXPIRE=7d
NODE_ENV=development
```

**IMPORTANTE:** Reemplazar `tu_contraseña_postgres` con la contraseña real de PostgreSQL.

## Paso 4: Instalar Dependencias

Desde la raíz del proyecto:

```bash
npm run install-all
```

O manualmente:

```bash
# Instalar dependencias del proyecto raíz
npm install

# Instalar dependencias del servidor
cd server
npm install

# Instalar dependencias del cliente
cd ../client
npm install
```

## Paso 5: Iniciar el Sistema

### Opción 1: Iniciar ambos servidores simultáneamente

```bash
npm run dev
```

### Opción 2: Iniciar por separado

**Terminal 1 - Backend:**
```bash
cd server
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd client
npm start
```

## Paso 6: Acceder al Sistema

1. Abrir el navegador en `http://localhost:3000`
2. Usar las credenciales por defecto:
   - **Usuario:** `admin`
   - **Contraseña:** `admin123`

## Paso 7: Cambiar Contraseña del Administrador (Recomendado)

1. Iniciar sesión con el usuario administrador
2. (Opcional) Crear un nuevo usuario administrador desde el código o directamente en la base de datos
3. Cambiar la contraseña del usuario `admin` en la base de datos:

```sql
-- Conectar a la base de datos gestion_camas_quilpue
-- Ejecutar (la contraseña será hasheada automáticamente)
UPDATE usuarios SET password = '$2a$10$nOUIs5kJ7naTuTFkBy1veuK0kSxUFXfuaOKdOKf9xYT0KKIGSJwFa' WHERE username = 'admin';
-- Esta es la contraseña "nueva_contraseña_segura" hasheada
```

O mejor aún, crear un script para cambiar la contraseña desde la aplicación.

## Solución de Problemas

### Error: "Cannot connect to database"
- Verificar que PostgreSQL esté corriendo
- Verificar las credenciales en el archivo `.env`
- Verificar que la base de datos `gestion_camas_quilpue` exista

### Error: "Port 5000 already in use"
- Cambiar el puerto en `server/.env` (ej: `PORT=5001`)
- Actualizar la URL en `client/src/config/api.js` si es necesario

### Error: "Port 3000 already in use"
- El sistema preguntará si desea usar otro puerto
- O cambiar el puerto manualmente en `client/package.json`

### Error al instalar dependencias
- Verificar que Node.js esté instalado (versión 14 o superior)
- Limpiar caché: `npm cache clean --force`
- Eliminar `node_modules` y `package-lock.json` y reinstalar

## Estructura de Archivos Creados

```
ENTREGA DE TURNO/
├── server/
│   ├── config/
│   │   └── database.js
│   ├── database/
│   │   └── schema.sql
│   ├── middleware/
│   │   └── auth.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── entregas.js
│   │   ├── altas.js
│   │   ├── traslados.js
│   │   ├── turnos.js
│   │   ├── camas.js
│   │   ├── pacientes.js
│   │   └── evolucion.js
│   ├── utils/
│   │   └── evolucion.js
│   ├── index.js
│   └── package.json
│
├── client/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/
│   │   │   ├── Auth/
│   │   │   │   ├── Login.js
│   │   │   │   └── Login.css
│   │   │   ├── Dashboard/
│   │   │   │   ├── Dashboard.js
│   │   │   │   ├── Dashboard.css
│   │   │   │   ├── Sidebar.js
│   │   │   │   ├── Sidebar.css
│   │   │   │   └── MainContent.js
│   │   │   └── Modales/
│   │   │       ├── EntregasCamas.js
│   │   │       ├── AltasPorServicio.js
│   │   │       ├── Traslados.js
│   │   │       ├── Turnos.js
│   │   │       ├── Disponibilidad.js
│   │   │       ├── CamasBloqueadas.js
│   │   │       ├── UCIUTI.js
│   │   │       ├── COVID.js
│   │   │       ├── SaludMental.js
│   │   │       ├── Maternidad.js
│   │   │       ├── Hemodinamia.js
│   │   │       ├── InformacionGeneral.js
│   │   │       ├── Evolucion.js
│   │   │       └── ModalStyles.css
│   │   ├── context/
│   │   │   └── AuthContext.js
│   │   ├── config/
│   │   │   └── api.js
│   │   ├── App.js
│   │   ├── App.css
│   │   ├── index.js
│   │   └── index.css
│   └── package.json
│
├── package.json
├── README.md
└── INSTALACION.md
```

## Próximos Pasos

1. Personalizar los colores y estilos según las necesidades del hospital
2. Configurar notificaciones para camas disponibles
3. Agregar reportes y exportación de datos
4. Implementar backups automáticos de la base de datos
5. Configurar HTTPS para producción

## Soporte

Para problemas técnicos, revisar:
- Logs del servidor en la consola
- Logs del cliente en la consola del navegador (F12)
- Logs de PostgreSQL en pgAdmin



