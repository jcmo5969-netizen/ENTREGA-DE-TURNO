# Sistema de Gestión de Camas - Hospital de Quilpué

Sistema full stack para la gestión de camas y turnos del Hospital de Quilpué, desarrollado con Node.js, React y PostgreSQL.

## Características

- ✅ Autenticación con JWT
- ✅ Sistema de evolución/historial de cambios
- ✅ Gestión completa de entregas de camas
- ✅ Altas por servicio
- ✅ Traslados internos y externos
- ✅ Gestión de turnos (médicos y enfermeros)
- ✅ Disponibilidad de camas
- ✅ Camas bloqueadas
- ✅ Pacientes UCI/UTI
- ✅ Seguimiento COVID-19
- ✅ Pacientes de salud mental
- ✅ Maternidad
- ✅ Hemodinamia
- ✅ Información general editable

## Requisitos Previos

- Node.js (v14 o superior)
- PostgreSQL (v12 o superior)
- npm o yarn

## Instalación

1. Clonar el repositorio o descargar los archivos

2. Instalar dependencias:
```bash
npm run install-all
```

3. Configurar la base de datos:
   - Crear una base de datos PostgreSQL llamada `gestion_camas_quilpue`
   - Copiar `server/.env.example` a `server/.env` y configurar las variables:
   ```
   PORT=5000
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=gestion_camas_quilpue
   DB_USER=postgres
   DB_PASSWORD=tu_contraseña
   JWT_SECRET=tu_secreto_jwt_muy_seguro
   JWT_EXPIRE=7d
   NODE_ENV=development
   ```

4. Inicializar la base de datos:
   - El esquema se creará automáticamente al iniciar el servidor por primera vez
   - Se creará un usuario administrador por defecto:
     - Usuario: `admin`
     - Contraseña: `admin123`

## Ejecución

### Desarrollo (ambos servidores simultáneamente):
```bash
npm run dev
```

### Por separado:

**Backend:**
```bash
cd server
npm run dev
```

**Frontend:**
```bash
cd client
npm start
```

El backend estará disponible en `http://localhost:5000`
El frontend estará disponible en `http://localhost:3000`

## Estructura del Proyecto

```
├── server/                 # Backend Node.js
│   ├── config/            # Configuración (base de datos)
│   ├── database/          # Esquema SQL
│   ├── middleware/        # Middleware (autenticación)
│   ├── routes/            # Rutas API
│   ├── utils/             # Utilidades (evolución)
│   └── index.js           # Punto de entrada
│
├── client/                # Frontend React
│   ├── public/
│   └── src/
│       ├── components/    # Componentes React
│       ├── context/       # Context API (autenticación)
│       └── config/        # Configuración (API)
│
└── package.json           # Scripts principales
```

## API Endpoints

### Autenticación
- `POST /api/auth/login` - Iniciar sesión
- `POST /api/auth/register` - Registrar usuario (solo admin)
- `GET /api/auth/me` - Obtener usuario actual

### Entregas
- `GET /api/entregas/hoy` - Obtener entrega del día
- `PUT /api/entregas/:id` - Actualizar entrega
- `POST /api/entregas` - Crear entrega

### Altas
- `GET /api/altas/por-servicio/hoy` - Altas por servicio
- `GET /api/altas/uea-cma-maternidad/hoy` - Altas UEA/CMA/Maternidad
- `GET /api/altas/total-egresos/hoy` - Total de egresos

### Traslados
- `GET /api/traslados/hoy` - Listar traslados
- `POST /api/traslados` - Crear traslado
- `PUT /api/traslados/:id` - Actualizar traslado
- `DELETE /api/traslados/:id` - Eliminar traslado

### Turnos
- `GET /api/turnos/hoy` - Listar turnos
- `POST /api/turnos` - Crear/actualizar turno

### Camas
- `GET /api/camas/bloqueadas` - Camas bloqueadas
- `POST /api/camas/bloqueadas` - Bloquear cama
- `GET /api/camas/disponibilidad` - Disponibilidad
- `GET /api/camas/uci-uti` - Pacientes UCI/UTI

### Pacientes
- `GET /api/pacientes/covid` - Pacientes COVID
- `GET /api/pacientes/salud-mental` - Salud mental
- `GET /api/pacientes/maternidad` - Maternidad
- `GET /api/pacientes/por-servicio` - Por servicio

### Evolución
- `GET /api/evolucion` - Listar todas las evoluciones
- `GET /api/evolucion/:tabla/:id` - Evolución de un registro

## Notas Importantes

- El sistema calcula automáticamente el total de camas entregadas
- Los campos con fondo verde en "Entregas de Camas" representan cómo se recibió la urgencia
- Todos los cambios se registran en el sistema de evolución
- El sistema de notificaciones para camas disponibles está implementado pero requiere configuración adicional

## Seguridad

- Cambiar la contraseña del usuario administrador después de la primera instalación
- Configurar un `JWT_SECRET` seguro en producción
- No exponer el archivo `.env` en el repositorio

## Soporte

Para problemas o consultas, revisar los logs del servidor y del cliente en la consola.



