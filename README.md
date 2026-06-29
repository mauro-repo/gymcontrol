# GymControl

Sistema de gestión integral para gimnasios. Permite administrar actividades, inscripciones, asistencias, pagos de mensualidades y una tienda de suplementos y productos, con soporte para múltiples roles de usuario.

---

## Tabla de contenidos

- [Características](#características)
- [Tecnologías](#tecnologías)
- [Estructura del repositorio](#estructura-del-repositorio)
- [Base de datos](#base-de-datos)
- [Instalación y configuración](#instalación-y-configuración)
- [Variables de entorno](#variables-de-entorno)
- [Roles de usuario](#roles-de-usuario)
- [API — Endpoints](#api--endpoints)
- [Vistas del frontend](#vistas-del-frontend)
- [Arquitectura del backend](#arquitectura-del-backend)
- [Arquitectura del frontend](#arquitectura-del-frontend)
- [Diagrama de base de datos](#diagrama-de-base-de-datos)

---

## Características

- Registro y autenticación de usuarios con JWT (access token + refresh token).
- Sistema de roles: **Administrador**, **Staff** (profesor / personal), **Cliente**.
- Gestión de actividades con profesores asignados, precio mensual, horarios y días.
- Inscripción de clientes a actividades y control de aptitud física.
- Control de asistencias con flujo de aprobación: solicitud → admisión/denegación → salida.
- Pagos de mensualidades e inscripciones vía **Mercado Pago** (con webhook automático).
- Tienda de productos con categorías, subcategorías, carrito y checkout integrado a Mercado Pago.
- Gestión de pedidos por el administrador (aprobar, rechazar, marcar como enviado/entregado).
- **Chatbot IA** (OpenRouter / LLaMA 3) especializado en fitness y suplementación.
- Notificaciones en tiempo real mediante **Socket.io**.
- Panel de administración con dashboard, gestión de usuarios, staff, configuración y logos.
- Soporte para modo oscuro / claro.
- Tour guiado para nuevos usuarios.
- Upload y redimensionado automático de imágenes (perfiles, actividades, productos, logos) con **Sharp**.

---

## Tecnologías

### Backend

| Tecnología | Uso |
|---|---|
| Node.js + Express | Servidor HTTP y API REST |
| MySQL 2 | Base de datos relacional |
| JWT (jsonwebtoken) | Autenticación y autorización |
| bcryptjs | Hash de contraseñas |
| Socket.io | Notificaciones en tiempo real |
| Multer + Sharp | Upload y procesado de imágenes |
| Mercado Pago SDK | Pagos online |
| express-rate-limit | Limitación de peticiones |
| express-validator | Validación de entradas |
| dotenv | Variables de entorno |

### Frontend

| Tecnología | Uso |
|---|---|
| Vanilla JS (ES Modules) | Sin frameworks, Web Components nativos |
| Vite 5 | Bundler y servidor de desarrollo |
| Socket.io-client | Comunicación en tiempo real |
| CSS Variables | Theming y modo oscuro |
| Google Fonts (Inter) | Tipografía |

---

## Estructura del repositorio

```
gymcontrol/
├── backend/
│   ├── src/
│   │   ├── app.js                  # Entry point, configuración Express y Socket.io
│   │   ├── config/
│   │   │   └── database.js         # Pool de conexiones MySQL (singleton)
│   │   ├── controllers/            # Lógica de cada ruta
│   │   │   ├── ActividadController.js
│   │   │   ├── AdminController.js
│   │   │   ├── AsistenciaController.js
│   │   │   ├── AuthController.js
│   │   │   ├── ChatController.js
│   │   │   ├── PagoController.js
│   │   │   ├── PedidoController.js
│   │   │   ├── StaffController.js
│   │   │   ├── TiendaController.js
│   │   │   └── UsuarioController.js
│   │   ├── entities/               # Clases de dominio
│   │   │   ├── Actividad.js
│   │   │   ├── Asistencia.js
│   │   │   ├── Notificacion.js
│   │   │   ├── Pedido.js
│   │   │   ├── Producto.js
│   │   │   └── Usuario.js
│   │   ├── middlewares/
│   │   │   ├── auth.middleware.js       # Verificación JWT
│   │   │   ├── error.middleware.js      # Handler global de errores
│   │   │   ├── rateLimit.middleware.js  # Rate limiting (login + API)
│   │   │   ├── role.middleware.js       # Control de roles
│   │   │   └── upload.middleware.js     # Multer + Sharp (resize y WebP)
│   │   ├── repositories/           # Acceso a datos (queries SQL)
│   │   │   ├── ActividadRepository.js
│   │   │   ├── AsistenciaRepository.js
│   │   │   ├── ClienteRepository.js
│   │   │   ├── PedidoRepository.js
│   │   │   ├── ProductoRepository.js
│   │   │   ├── StaffRepository.js
│   │   │   └── UsuarioRepository.js
│   │   ├── routes/                 # Definición de rutas Express
│   │   │   ├── actividad.routes.js
│   │   │   ├── admin.routes.js
│   │   │   ├── asistencia.routes.js
│   │   │   ├── auth.routes.js
│   │   │   ├── chat.routes.js
│   │   │   ├── pago.routes.js
│   │   │   ├── pedido.routes.js
│   │   │   ├── staff.routes.js
│   │   │   ├── tienda.routes.js
│   │   │   └── usuario.routes.js
│   │   ├── services/               # Lógica de negocio
│   │   │   ├── ActividadService.js
│   │   │   ├── AsistenciaService.js
│   │   │   └── UsuarioService.js
│   │   └── utils/
│   │       ├── jwt.utils.js        # Generación y verificación de tokens
│   │       ├── password.utils.js   # Hash y comparación de contraseñas
│   │       └── response.utils.js   # Respuestas HTTP estandarizadas
│   ├── uploads/                    # Imágenes subidas (generada en runtime)
│   │   ├── profiles/
│   │   ├── products/
│   │   ├── categories/
│   │   ├── activities/
│   │   └── logo/
│   ├── .env                        # Variables de entorno (no incluir en git)
│   └── package.json
│
├── frontend/
│   ├── index.html
│   ├── vite.config.js
│   ├── package.json
│   └── src/
│       ├── main.js                 # Bootstrap de la app
│       ├── components/             # Web Components reutilizables
│       │   ├── gc-header.js
│       │   ├── gc-footer.js
│       │   ├── gc-sidebar.js
│       │   ├── gc-toast.js
│       │   ├── gc-chatbot.js
│       │   ├── gc-activity-card.js
│       │   ├── gc-staff-card.js
│       │   └── gc-product-card.js
│       ├── core/
│       │   ├── router.js           # SPA router con parámetros dinámicos
│       │   ├── store.js            # Estado reactivo (authStore, cartStore, uiStore)
│       │   └── events.js           # Bus de eventos (EventTarget)
│       ├── services/
│       │   ├── api.service.js      # Fetch wrapper con JWT y auto-refresh
│       │   ├── auth.service.js     # Login, logout, restore session
│       │   └── cart.service.js     # Carrito con persistencia en localStorage
│       ├── views/                  # Páginas de la aplicación
│       │   ├── home/
│       │   ├── auth/               # login.js, signup.js
│       │   ├── actividades/        # index.js, detalle.js
│       │   ├── staff/
│       │   ├── tienda/             # index.js, categoria.js, producto.js, carrito.js, checkout.js
│       │   ├── perfil/
│       │   ├── admin/              # index.js, usuarios.js, actividades.js, tienda.js,
│       │   │                       # asistencias.js, staff.js, pedidos.js, configuracion.js
│       │   └── not-found.js
│       └── styles/
│           ├── variables.css       # Design tokens y CSS variables
│           ├── main.css
│           ├── components.css
│           └── dark-mode.css
│
├── database/
│   ├── gymcontrol.sql              # Estructura de la base de datos (vacía)
│   └── demo_data.sql               # Datos de ejemplo para desarrollo
│
└── docs/
    └── diagrama-der.png            # Diagrama entidad-relación
```

---

## Base de datos

La base de datos se llama `gymcontrol` y se crea automáticamente al importar el script SQL.

### Tablas principales

| Tabla | Descripción |
|---|---|
| `usuario` | Datos personales, credenciales y estado de todos los usuarios |
| `rol` | Roles disponibles: `ADMINISTRADOR`, `STAFF`, `CLIENTE` |
| `usuario_rol` | Relación N:M entre usuarios y roles |
| `actividad` | Actividades del gimnasio con precio, horario, días y duración |
| `actividad_profesor` | Relación N:M entre actividades y profesores del staff |
| `cliente` | Inscripciones de clientes a actividades, pago mensual y aptitud física |
| `staff` | Datos del personal (sueldo por hora, tipo: profesor / personal) |
| `asistencia` | Registro de entradas y salidas con estados de aprobación |
| `producto` | Catálogo de productos de la tienda |
| `categoria` | Categorías de productos |
| `subcategoria` | Subcategorías de productos, vinculadas a categoría |
| `pedido` | Órdenes de compra de la tienda |
| `detalle_pedido` | Líneas de cada pedido (producto, cantidad, precio) |
| `notificacion` | Notificaciones por usuario |
| `chat_ia` | Historial de conversaciones con el chatbot IA |
| `refresh_token` | Tokens de refresco JWT |
| `configuracion` | Configuración global del gimnasio (nombre, contacto, logos, etc.) |
| `tour_usuario` | Estado del tour guiado por rol y usuario |

---

## Instalación y configuración

### Requisitos previos

- Node.js 18 o superior
- MySQL 8 o superior
- npm

### 1. Clonar el repositorio

```bash
git clone <url-del-repositorio>
cd gymcontrol
```

### 2. Configurar la base de datos

Importar la estructura de la base de datos:

```bash
mysql -u root -p < database/gymcontrol.sql
```

Opcionalmente, cargar los datos de ejemplo:

```bash
mysql -u root -p gymcontrol < database/demo_data.sql
```

### 3. Configurar el backend

```bash
cd backend
npm install
cp .env.example .env   # o crear el archivo .env manualmente (ver sección siguiente)
npm run dev
```

El servidor queda disponible en `http://localhost:3000`.

### 4. Configurar el frontend

```bash
cd frontend
npm install
npm run dev
```

La aplicación queda disponible en `http://localhost:5173`.

---

## Variables de entorno

Crear el archivo `backend/.env` con el siguiente contenido:

```env
# Base de datos
DB_HOST=localhost
DB_PORT=3306
DB_USER=tu_usuario_mysql
DB_PASS=tu_contraseña_mysql
DB_NAME=gymcontrol

# JWT
JWT_SECRET=un_secreto_seguro_largo
JWT_EXPIRES=15m
JWT_REFRESH_SECRET=otro_secreto_para_refresh
JWT_REFRESH_EXPIRES=7d

# Servidor
PORT=3000
FRONTEND_URL=http://localhost:5173
BACKEND_URL=http://localhost:3000
UPLOAD_DIR=uploads

# Chatbot IA (OpenRouter)
OPENROUTER_API_KEY=tu_api_key_de_openrouter

# Mercado Pago (usar credenciales de prueba para desarrollo)
MP_ACCESS_TOKEN=TEST-tu_access_token
MP_PUBLIC_KEY=TEST-tu_public_key
```

> **Importante:** nunca subas el archivo `.env` al repositorio. Asegúrate de que esté incluido en `.gitignore`.

---

## Roles de usuario

| Rol | Descripción | Accesos principales |
|---|---|---|
| `ADMINISTRADOR` | Control total del sistema | Panel de administración, gestión de usuarios, actividades, tienda, asistencias, staff, configuración |
| `STAFF` | Personal del gimnasio | Puede ser marcado como profesor (asignado a actividades) y/o personal. Gestión de asistencias |
| `CLIENTE` | Miembro del gimnasio | Inscripción a actividades, pago de mensualidad, asistencias, tienda, chatbot IA |

Un usuario puede tener más de un rol simultáneamente. Los nuevos registros quedan en estado `PENDIENTE` hasta ser aprobados por el administrador.

---

## API — Endpoints

La base URL de la API es `/api`. Todos los endpoints devuelven respuestas en formato:

```json
{
  "success": true | false,
  "message": "Descripción",
  "data": { ... }
}
```

### Autenticación — `/api/auth`

| Método | Ruta | Descripción | Auth |
|---|---|---|---|
| POST | `/register` | Registro de nuevo usuario | No |
| POST | `/login` | Login, devuelve `accessToken` y `refreshToken` | No |
| POST | `/refresh` | Renueva el access token | No |
| POST | `/logout` | Invalida el refresh token | No |

### Usuarios — `/api/usuarios`

| Método | Ruta | Descripción | Auth |
|---|---|---|---|
| GET | `/perfil` | Datos del usuario autenticado | Sí |
| PUT | `/:id` | Actualizar perfil (foto, email, teléfono, etc.) | Sí |
| PUT | `/:id/password` | Cambiar contraseña | Sí |
| DELETE | `/:id` | Dar de baja la cuenta | Sí |
| GET | `/perfil/actividades` | Actividades en las que está inscripto | Sí |
| POST | `/perfil/inscribir` | Inscribirse en una actividad | Sí |
| POST | `/perfil/pagar-mensualidad` | Pagar mensualidad de una actividad | Sí |
| GET | `/notificaciones` | Listar notificaciones | Sí |
| PUT | `/notificaciones/:id/leida` | Marcar notificación como leída | Sí |
| GET | `/tour/status` | Estado del tour guiado | Sí |
| POST | `/tour/status` | Actualizar estado del tour | Sí |

### Actividades — `/api/actividades`

| Método | Ruta | Descripción | Auth |
|---|---|---|---|
| GET | `/` | Listar todas las actividades | No |
| GET | `/:id` | Detalle de una actividad con profesores | No |
| POST | `/` | Crear actividad (con imagen) | Admin |
| PUT | `/:id` | Actualizar actividad (con imagen) | Admin |
| DELETE | `/:id` | Eliminar actividad | Admin |
| POST | `/:id/profesores` | Vincular profesor a una actividad | Admin |
| DELETE | `/:id/profesores/:profId` | Desvincular profesor | Admin |

### Asistencias — `/api/asistencias`

| Método | Ruta | Descripción | Auth |
|---|---|---|---|
| POST | `/entrada` | Solicitar entrada al gimnasio | Sí |
| GET | `/mis-asistencias` | Historial de asistencias propias | Sí |
| GET | `/pendientes` | Listar solicitudes pendientes | Admin |
| PUT | `/:id/admitir` | Admitir solicitud de entrada | Admin |
| PUT | `/:id/denegar` | Denegar solicitud de entrada | Admin |
| POST | `/salida` | Solicitar salida (staff) | Staff |
| PUT | `/:id/salida/registrar` | Registrar salida | Admin |
| PUT | `/:id/salida/rechazar` | Rechazar salida | Admin |
| GET | `/usuario/:id` | Asistencias de un usuario específico | Admin |
| POST | `/admin/registro` | Registrar entrada manualmente | Admin |
| POST | `/admin/salida-manual` | Registrar salida manualmente | Admin |

### Tienda — `/api/tienda`

| Método | Ruta | Descripción | Auth |
|---|---|---|---|
| GET | `/estado` | Estado de activación de la tienda | No |
| GET | `/categorias` | Listar categorías | No |
| GET | `/subcategorias` | Listar subcategorías | No |
| GET | `/productos` | Listar productos activos | No |
| GET | `/productos/:id` | Detalle de producto | No |
| GET | `/productos/categoria/:id` | Productos por categoría | No |
| GET | `/productos/buscar` | Búsqueda de productos | No |
| POST | `/categorias` | Crear categoría (con imagen) | Admin |
| PUT | `/categorias/:id` | Actualizar categoría | Admin |
| DELETE | `/categorias/:id` | Eliminar categoría | Admin |
| POST | `/subcategorias` | Crear subcategoría | Admin |
| PUT | `/subcategorias/:id` | Actualizar subcategoría | Admin |
| DELETE | `/subcategorias/:id` | Eliminar subcategoría | Admin |
| POST | `/productos` | Crear producto (con imagen) | Admin |
| PUT | `/productos/:id` | Actualizar producto | Admin |
| DELETE | `/productos/:id` | Eliminar producto (soft delete) | Admin |
| PUT | `/estado` | Activar / desactivar tienda | Admin |

### Pedidos — `/api/pedidos`

| Método | Ruta | Descripción | Auth |
|---|---|---|---|
| POST | `/` | Crear pedido (pago sin Mercado Pago) | Opcional |
| GET | `/mis-pedidos` | Pedidos del usuario autenticado | Sí |

### Pagos — `/api/pagos`

| Método | Ruta | Descripción | Auth |
|---|---|---|---|
| GET | `/config` | Devuelve la Public Key de Mercado Pago | No |
| POST | `/preferencia` | Crear preferencia para la tienda | Opcional |
| POST | `/preferencia-actividad` | Crear preferencia para mensualidad | Sí (Cliente) |
| POST | `/webhook` | Webhook de notificaciones de Mercado Pago | No |

### Staff — `/api/staff`

| Método | Ruta | Descripción | Auth |
|---|---|---|---|
| GET | `/` | Listar staff activo con actividades | No |
| GET | `/:id` | Detalle de un miembro del staff | No |

### Administración — `/api/admin`

| Método | Ruta | Descripción | Auth |
|---|---|---|---|
| GET | `/dashboard` | Métricas generales | Admin |
| GET | `/usuarios` | Listar todos los usuarios | Admin |
| GET | `/usuarios/pendientes` | Usuarios pendientes de aprobación | Admin |
| PUT | `/usuarios/:id/estado` | Cambiar estado de un usuario | Admin |
| PUT | `/usuarios/:id/roles` | Asignar roles a un usuario | Admin |
| PUT | `/usuarios/:id/datos` | Editar datos sensibles (nombre, DNI) | Admin |
| POST | `/usuarios/:id/staff` | Asignar como staff | Admin |
| PUT | `/staff/:id` | Actualizar datos de staff | Admin |
| GET | `/usuarios/:id/apto` | Consultar aptitud física | Admin |
| PUT | `/usuarios/:id/apto` | Actualizar aptitud física | Admin |
| GET | `/pedidos` | Listar todos los pedidos | Admin |
| PUT | `/pedidos/:id/estado` | Cambiar estado de un pedido | Admin |
| DELETE | `/pedidos/:id` | Eliminar pedido | Admin |
| GET | `/configuracion` | Obtener configuración del gimnasio | Admin |
| PUT | `/configuracion` | Guardar configuración (con logos) | Admin |
| GET | `/roles` | Listar roles disponibles | Admin |

### Chat IA — `/api/chat`

| Método | Ruta | Descripción | Auth |
|---|---|---|---|
| POST | `/` | Enviar mensaje al chatbot | Sí |
| GET | `/historial` | Historial de la conversación | Sí |
| DELETE | `/historial` | Limpiar historial | Sí |

### Configuración pública — `/api/configuracion/publica`

| Método | Ruta | Descripción | Auth |
|---|---|---|---|
| GET | `/api/configuracion/publica` | Datos públicos del gimnasio (nombre, redes, logos) | No |

---

## Vistas del frontend

| Ruta | Vista | Acceso |
|---|---|---|
| `/` | Inicio (home) | Público |
| `/login` | Login | Público |
| `/signup` | Registro | Público |
| `/actividades` | Listado de actividades | Público |
| `/actividades/:id` | Detalle de una actividad | Público |
| `/staff` | Equipo / profesores | Público |
| `/tienda` | Tienda de productos | Público |
| `/tienda/categoria/:id` | Productos de una categoría | Público |
| `/tienda/producto/:id` | Detalle de producto | Público |
| `/tienda/carrito` | Carrito de compras | Público |
| `/tienda/checkout` | Checkout y pago | Público |
| `/perfil` | Perfil del usuario, actividades e historial | Autenticado |
| `/admin` | Dashboard de administración | Admin |
| `/admin/usuarios` | Gestión de usuarios | Admin |
| `/admin/actividades` | Gestión de actividades | Admin |
| `/admin/tienda` | Gestión de tienda (productos, categorías) | Admin |
| `/admin/asistencias` | Control de asistencias en tiempo real | Admin |
| `/admin/staff` | Gestión del staff | Admin |
| `/admin/pedidos` | Gestión de pedidos | Admin |
| `/admin/config` | Configuración del gimnasio | Admin |

---

## Arquitectura del backend

El backend sigue un patrón de capas:

```
Request → Route → Middleware (auth / role / upload) → Controller → Service / Repository → Database
                                                            ↓
                                                      ResponseUtils
```

- **Routes** definen los endpoints y aplican middlewares.
- **Controllers** reciben la request, delegan al servicio o repositorio y devuelven la respuesta usando `ResponseUtils`.
- **Services** contienen lógica de negocio compleja (validaciones cruzadas, reglas de dominio).
- **Repositories** encapsulan todas las queries SQL.
- **Entities** son clases de dominio que modelan los objetos del sistema.
- **Middlewares** se encargan de autenticación JWT, autorización por rol, rate limiting y procesado de imágenes.

### Procesado de imágenes

Todas las imágenes se suben a través de **Multer** (en memoria) y se procesan con **Sharp** antes de guardarse en disco:

| Tipo | Dimensiones | Formato |
|---|---|---|
| Avatar / perfil | 300 × 300 px (cover) | WebP |
| Producto | 800 × 800 px (cover) | WebP |
| Categoría | 600 × 400 px (cover) | WebP |
| Actividad | 900 × 600 px (cover) | WebP |
| Logo | 400 × 150 px (contain, fondo transparente) | WebP |

### Seguridad

- Contraseñas hasheadas con **bcryptjs** (salt rounds: 10).
- Access token con expiración corta (15 min) y refresh token de 7 días.
- Rate limiting en login (10 intentos por 15 min) y en la API general (100 req/min).
- Validación de aptitud física antes de permitir inscripciones o pagos de actividades.
- Roles verificados en cada endpoint protegido.

---

## Arquitectura del frontend

El frontend está construido con **Vanilla JavaScript** sin frameworks, usando características modernas del navegador:

- **Web Components** (`customElements`) para componentes reutilizables (`gc-header`, `gc-footer`, `gc-chatbot`, `gc-activity-card`, etc.).
- **SPA Router** propio con soporte de rutas dinámicas (`:id`), rutas protegidas y redirección por rol.
- **Store reactivo** basado en un patrón publicador/suscriptor con `EventTarget` (`authStore`, `cartStore`, `uiStore`).
- **Bus de eventos** (`bus`) para comunicación desacoplada entre componentes.
- **ApiService** wrapper sobre `fetch` con inyección automática de token JWT y renovación transparente con refresh token.
- **CartService** con persistencia en `localStorage`.
- **Socket.io** para recibir actualizaciones en tiempo real (estado de tienda, notificaciones).

---

## Diagrama de base de datos

![Diagrama Entidad-Relación](docs/diagrama-der.png)

---

## Licencia

Este proyecto fue desarrollado con fines educativos.
