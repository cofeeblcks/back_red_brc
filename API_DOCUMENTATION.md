# Documentación API — Red Solidaria BRC

Backend NestJS para la **Plataforma de Gestión de Habitantes de Calle y Seguridad (Red Solidaria BRC)**.

## Información general

| Concepto | Valor |
|----------|--------|
| **Base URL** | `http://localhost:3000` (configurable con `PORT`) |
| **Prefijo global** | `/api` |
| **Documentación interactiva** | [Swagger UI](http://localhost:3000/api/docs) |
| **Colección Postman** | [back_red_brc_postman.json](./back_red_brc_postman.json) |
| **Autenticación** | JWT Bearer (`Authorization: Bearer <token>`) |
| **Duración del token** | 8 horas (`JWT_EXPIRES_IN`) |

### Cómo empezar

1. Configurar `.env` con `DATABASE_URL` y `JWT_SECRET`.
2. Ejecutar migraciones y seed: `npm run db:migrate` y `npm run db:seed`.
3. Iniciar el servidor: `npm run start:dev`.
4. Importar `back_red_brc_postman.json` en Postman.
5. Ejecutar la petición **Auth → Login** (guarda el token automáticamente).

### Usuario administrador por defecto (seed)

| Campo | Valor |
|-------|--------|
| Email | `admin@redsolidariabrc.org` |
| Contraseña | `BRCadmin2026!` |
| Rol | `ADMIN` |

### Roles del sistema

| ID (aprox. seed) | Rol | Descripción |
|------------------|-----|-------------|
| 1 | `ADMIN` | Acceso total |
| 2 | `COORDINADOR` | Brigadas, casos, bonos |
| 3 | `OPERADOR` | Campo, habitantes, puntos críticos |
| 4 | `FUNDACION` | Consulta fundaciones y redención de bonos |
| 5 | `CIUDADANO` | Reportes ciudadanos y donantes |

> Los IDs numéricos dependen del orden del seed; consulte `GET /api/catalogs/roles`.

### Códigos HTTP habituales

| Código | Significado |
|--------|-------------|
| `200` | OK |
| `201` | Creado |
| `400` | Datos inválidos |
| `401` | No autenticado o token inválido |
| `403` | Rol insuficiente |
| `404` | Recurso no encontrado |
| `409` | Conflicto (ej. duplicado biométrico o bono ya redimido) |

### Notas técnicas

- Los identificadores `BigInt` se serializan como **string** en JSON.
- Código de habitante: `BRC-00001` (5 dígitos).
- Código de bono: `BRC-0001` (4 dígitos).
- Fotos: `POST .../photo` con `multipart/form-data`, campo `photo`.
- AWS: con `AWS_ENABLED=true` se usa S3 y Rekognition; si es `false`, modo local sin subida real.

---

## 1. Sistema

### `GET /api`

Health check del servicio.

| Auth | Roles |
|------|-------|
| No | — |

**Respuesta:** texto de bienvenida.

---

## 2. Autenticación (`/api/auth`)

### `POST /api/auth/login`

Inicia sesión y obtiene JWT.

| Auth | Roles |
|------|-------|
| No | — |

**Body (JSON):**

```json
{
  "email": "admin@redsolidariabrc.org",
  "password": "BRCadmin2026!"
}
```

**Respuesta 200:**

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "1",
    "first_name": "Administrador",
    "last_name": "Principal",
    "email": "admin@redsolidariabrc.org",
    "role": "ADMIN"
  }
}
```

---

### `POST /api/auth/register`

Registra un usuario interno.

| Auth | Roles |
|------|-------|
| Sí | `ADMIN` |

**Body (JSON):**

```json
{
  "first_name": "María",
  "last_name": "García",
  "email": "maria@example.com",
  "password": "SecurePass123!",
  "role_id": 3
}
```

---

### `GET /api/auth/me`

Perfil del usuario autenticado.

| Auth | Roles |
|------|-------|
| Sí | Cualquiera autenticado |

---

## 3. Usuarios (`/api/users`)

| Método | Ruta | Roles | Descripción |
|--------|------|-------|-------------|
| `GET` | `/api/users` | ADMIN, COORDINADOR | Listar usuarios. Query: `role_id` |
| `GET` | `/api/users/:id` | ADMIN, COORDINADOR | Detalle de usuario |
| `POST` | `/api/users` | ADMIN | Crear usuario |
| `PATCH` | `/api/users/:id` | ADMIN | Actualizar usuario |
| `DELETE` | `/api/users/:id` | ADMIN | Eliminación lógica |

**Body crear/actualizar (ejemplo):**

```json
{
  "first_name": "Pedro",
  "last_name": "López",
  "email": "pedro@example.com",
  "password": "NuevaClave123!",
  "role_id": 3,
  "is_active": true
}
```

---

## 4. Catálogos (`/api/catalogs`)

Gestión unificada de tablas de referencia.

### Nombres de catálogo válidos (`:catalogName`)

| Slug | Tabla |
|------|--------|
| `document-types` | Tipos de documento |
| `genders` | Géneros |
| `health-statuses` | Estados de salud |
| `case-statuses` | Estados de caso |
| `followup-types` | Tipos de seguimiento |
| `report-types` | Tipos de reporte (mapa) |
| `severity-levels` | Niveles de severidad |
| `foundation-statuses` | Estados de fundación |
| `voucher-statuses` | Estados de bono |
| `roles` | Roles de usuario |

| Método | Ruta | Roles | Descripción |
|--------|------|-------|-------------|
| `GET` | `/api/catalogs/:catalogName` | Autenticado | Listar ítems |
| `POST` | `/api/catalogs/:catalogName` | ADMIN | Crear ítem |
| `PATCH` | `/api/catalogs/:catalogName/:id` | ADMIN | Actualizar ítem |

**Ejemplo:** `GET /api/catalogs/genders`

---

## 5. Habitantes de calle (`/api/street-inhabitants`)

| Método | Ruta | Roles | Descripción |
|--------|------|-------|-------------|
| `GET` | `/api/street-inhabitants` | ADMIN, COORDINADOR, OPERADOR | Listar. Query: `search`, `gender_id` |
| `POST` | `/api/street-inhabitants` | ADMIN, COORDINADOR, OPERADOR | Crear (genera código `BRC-XXXXX`) |
| `GET` | `/api/street-inhabitants/:id` | ADMIN, COORDINADOR, OPERADOR | Detalle |
| `PATCH` | `/api/street-inhabitants/:id` | ADMIN, COORDINADOR, OPERADOR | Actualizar |
| `DELETE` | `/api/street-inhabitants/:id` | ADMIN, COORDINADOR | Soft delete |
| `GET` | `/api/street-inhabitants/:id/health-records` | ADMIN, COORDINADOR, OPERADOR | Historial de salud |
| `POST` | `/api/street-inhabitants/:id/health-records` | ADMIN, COORDINADOR, OPERADOR | Nueva evaluación |
| `GET` | `/api/street-inhabitants/:id/family-contacts` | ADMIN, COORDINADOR, OPERADOR | Red de apoyo |
| `POST` | `/api/street-inhabitants/:id/family-contacts` | ADMIN, COORDINADOR, OPERADOR | Nuevo contacto |
| `POST` | `/api/street-inhabitants/:id/photo` | ADMIN, COORDINADOR, OPERADOR | Subir foto (biometría) |

**Body crear habitante:**

```json
{
  "first_name": "Juan",
  "last_name": "Pérez",
  "document_type_id": 1,
  "document_number": "12345678",
  "gender_id": 1,
  "estimated_age": 45
}
```

**Body registro de salud:**

```json
{
  "health_status_id": 1,
  "observations": "Estable, requiere seguimiento",
  "has_criminal_record": false,
  "eligible_for_return": true,
  "recorded_at": "2026-06-01T10:00:00.000Z"
}
```

**Body contacto familiar:**

```json
{
  "full_name": "Ana Pérez",
  "relationship": "Hermana",
  "phone": "3001234567",
  "address": "Calle 10 #5-20",
  "is_primary": true
}
```

**Subir foto:** `multipart/form-data`, campo `photo` (imagen JPEG/PNG).

---

## 6. Brigadas (`/api/brigades`)

| Método | Ruta | Roles | Descripción |
|--------|------|-------|-------------|
| `GET` | `/api/brigades` | ADMIN, COORDINADOR, OPERADOR | Listar brigadas y miembros activos |
| `POST` | `/api/brigades` | ADMIN, COORDINADOR | Crear brigada |
| `PATCH` | `/api/brigades/:id` | ADMIN, COORDINADOR | Actualizar brigada |
| `POST` | `/api/brigades/:id/members` | ADMIN, COORDINADOR | Agregar miembro |
| `DELETE` | `/api/brigades/:id/members/:userId` | ADMIN, COORDINADOR | Dar de baja miembro |

**Body crear brigada:**

```json
{
  "name": "Brigada Norte",
  "zone": "Sector centro - Piedecuesta",
  "coordinator_id": 2,
  "is_active": true
}
```

**Body agregar miembro:**

```json
{
  "user_id": 3
}
```

---

## 7. Casos sociales (`/api/cases`)

| Método | Ruta | Roles | Descripción |
|--------|------|-------|-------------|
| `GET` | `/api/cases` | ADMIN, COORDINADOR, OPERADOR | Listar. Query: `case_status_id`, `assigned_to` |
| `POST` | `/api/cases` | ADMIN, COORDINADOR | Abrir caso |
| `PATCH` | `/api/cases/:id` | ADMIN, COORDINADOR, OPERADOR | Actualizar estado/asignación |
| `GET` | `/api/cases/:id/followups` | ADMIN, COORDINADOR, OPERADOR | Seguimientos del caso |
| `POST` | `/api/cases/:id/followups` | ADMIN, COORDINADOR, OPERADOR | Programar seguimiento |
| `PATCH` | `/api/cases/followups/:followupId` | ADMIN, COORDINADOR, OPERADOR | Completar seguimiento |

**Body abrir caso:**

```json
{
  "street_inhabitant_id": 1,
  "case_status_id": 1,
  "assigned_to": 3,
  "brigade_id": 1,
  "notes": "Primer contacto en calle"
}
```

**Body seguimiento:**

```json
{
  "followup_type_id": 1,
  "description": "Visita psicosocial",
  "scheduled_at": "2026-06-05T14:00:00.000Z"
}
```

**Body completar seguimiento:**

```json
{
  "description": "Visita realizada, habitante estable"
}
```

---

## 8. Puntos críticos / Mapa de calor (`/api/critical-points`)

| Método | Ruta | Auth | Roles | Descripción |
|--------|------|------|-------|-------------|
| `GET` | `/api/critical-points` | Sí | Autenticado | Listar. Query: `resolved=true\|false` |
| `GET` | `/api/critical-points/:id` | Sí | Autenticado | Detalle |
| `POST` | `/api/critical-points` | Opcional | — | Reporte (anónimo si `is_anonymous: true`) |
| `POST` | `/api/critical-points/authenticated` | Sí | CIUDADANO, ADMIN, COORDINADOR, OPERADOR, FUNDACION | Reporte identificado |
| `PATCH` | `/api/critical-points/:id/resolve` | Sí | ADMIN, COORDINADOR, OPERADOR | Marcar como resuelto |

**Body reporte:**

```json
{
  "report_type_id": 1,
  "severity_level_id": 2,
  "latitude": 7.0833,
  "longitude": -73.05,
  "address_description": "Cerca al parque principal",
  "description": "Acumulación de residuos",
  "is_anonymous": true
}
```

> Si `is_anonymous` es `false`, debe enviarse el header `Authorization` con JWT válido.

---

## 9. Fundaciones (`/api/foundations`)

| Método | Ruta | Roles | Descripción |
|--------|------|-------|-------------|
| `GET` | `/api/foundations` | ADMIN, COORDINADOR, OPERADOR, FUNDACION | Listar |
| `GET` | `/api/foundations/:id` | ADMIN, COORDINADOR, OPERADOR, FUNDACION | Detalle |
| `POST` | `/api/foundations` | ADMIN, COORDINADOR | Registrar fundación |
| `PATCH` | `/api/foundations/:id` | ADMIN, COORDINADOR | Actualizar |
| `DELETE` | `/api/foundations/:id` | ADMIN | Soft delete |
| `POST` | `/api/foundations/:id/voucher-stock` | ADMIN, COORDINADOR | Configurar stock de bonos |

**Body crear fundación:**

```json
{
  "name": "Fundación Esperanza",
  "address": "Carrera 15 #20-10",
  "latitude": 7.08,
  "longitude": -73.04,
  "phone": "6071234567",
  "email": "contacto@esperanza.org",
  "foundation_status_id": 1
}
```

**Body stock:**

```json
{
  "voucher_type_id": 1,
  "available_stock": 50
}
```

---

## 10. Bonos (`/api/vouchers`)

| Método | Ruta | Roles | Descripción |
|--------|------|-------|-------------|
| `GET` | `/api/vouchers` | ADMIN, COORDINADOR, OPERADOR, FUNDACION | Listar. Query: `foundation_id`, `status_id` |
| `GET` | `/api/vouchers/code/:code` | ADMIN, COORDINADOR, OPERADOR, FUNDACION | Buscar por código |
| `POST` | `/api/vouchers` | ADMIN, COORDINADOR | Emitir bono (descuenta stock) |
| `POST` | `/api/vouchers/code/:code/redeem` | ADMIN, COORDINADOR, FUNDACION | Redimir bono |

**Body emitir bono:**

```json
{
  "voucher_type_id": 1,
  "street_inhabitant_id": 1,
  "foundation_id": 1,
  "expires_at": "2026-12-31T23:59:59.000Z"
}
```

---

## 11. Donaciones (`/api/donations`)

| Método | Ruta | Roles | Descripción |
|--------|------|-------|-------------|
| `GET` | `/api/donations` | ADMIN, COORDINADOR | Listar donaciones |
| `GET` | `/api/donations/metrics` | ADMIN, COORDINADOR | Métricas de impacto |
| `POST` | `/api/donations/donors` | ADMIN, COORDINADOR, CIUDADANO | Registrar donante |
| `POST` | `/api/donations` | ADMIN, COORDINADOR | Registrar donación |

**Body donante:**

```json
{
  "full_name": "Empresa Solidaria S.A.S.",
  "organization_name": "Empresa Solidaria",
  "email": "donaciones@empresa.com",
  "phone": "3009876543",
  "is_corporate": true
}
```

**Body donación:**

```json
{
  "donor_id": 1,
  "voucher_type_id": 1,
  "quantity": 100,
  "total_value": 2500000,
  "notes": "Donación mensual alimentación",
  "donated_at": "2026-06-01T12:00:00.000Z"
}
```

**Respuesta métricas (`GET /api/donations/metrics`):**

```json
{
  "total_donations": 10,
  "total_quantity": 500,
  "total_value": "12500000",
  "vouchers_issued": 120,
  "vouchers_redeemed": 85,
  "redemption_rate": 70.83
}
```

---

## Variables de entorno

| Variable | Descripción |
|----------|-------------|
| `DATABASE_URL` | Conexión MySQL |
| `JWT_SECRET` | Secreto para firmar JWT |
| `JWT_EXPIRES_IN` | Expiración del token (ej. `8h`) |
| `PORT` | Puerto del servidor (default `3000`) |
| `AWS_ENABLED` | `true` para activar S3/Rekognition |
| `AWS_REGION` | Región AWS |
| `AWS_S3_BUCKET` | Bucket de fotos |
| `AWS_REKOGNITION_COLLECTION_ID` | Colección de rostros |
| `AWS_REKOGNITION_MATCH_THRESHOLD` | Umbral duplicados (default `85`) |

---

## Importar en Postman

1. Abrir Postman → **Import** → seleccionar `back_red_brc_postman.json`.
2. Verificar variables de colección: `baseUrl` = `http://localhost:3000`.
3. Ejecutar **Auth → Login**; el script guarda `token` automáticamente.
4. El resto de peticiones usan Bearer auth desde la variable `token`.
