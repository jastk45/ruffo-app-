# Ruffo App — Registro de Clientes y Mascotas

Mini-módulo funcional para **Ruffo App**, una plataforma SaaS para peluquerías caninas. Permite registrar clientes y sus mascotas, con autenticación y protección de rutas.

## Demo

**URL de deploy:** _(pendiente)_

### Credenciales de prueba

| Campo      | Valor             |
|------------|-------------------|
| Email      | `test@ruffo.app`  |
| Contraseña | `test1234`        |

## Tech Stack

| Tecnología       | Uso                                    |
|------------------|----------------------------------------|
| Next.js 16       | Framework (App Router)                 |
| TypeScript       | Tipado estricto, sin uso de `any`      |
| Supabase         | Auth + Postgres + RLS                  |
| shadcn/ui        | Componentes UI (Table, Form, Card...) |
| react-hook-form  | Manejo de formularios                  |
| zod v4           | Validación de schemas                  |
| pnpm             | Gestor de paquetes                     |

## Configuración Local

### 1. Clonar e instalar

```bash
git clone <repo-url>
cd ruffo-app
pnpm install
```

### 2. Variables de entorno

```bash
cp .env.local.example .env.local
```

Completar `.env.local` con las credenciales del proyecto Supabase:

```
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-anon-key
```

> Las claves se encuentran en **Supabase Dashboard > Project Settings > API**.

### 3. Crear las tablas en Supabase

Ejecutar el siguiente SQL en **SQL Editor** del dashboard de Supabase:

```sql
CREATE TABLE clients (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nombre_completo TEXT NOT NULL,
  telefono TEXT NOT NULL,
  email TEXT,
  notas TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE pets (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  client_id UUID REFERENCES clients(id) ON DELETE CASCADE NOT NULL,
  nombre TEXT NOT NULL,
  especie TEXT NOT NULL CHECK (especie IN ('canino', 'felino', 'otro')),
  raza TEXT,
  notas_comportamiento TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE pets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "auth_all_clients" ON clients FOR ALL
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "auth_all_pets" ON pets FOR ALL
  USING (auth.role() = 'authenticated')
  WITH CHECK (auth.role() = 'authenticated');
```

### 4. Crear usuario de prueba

En **Supabase Dashboard > Authentication > Users > Add user > Create new user**:

- Email: `test@ruffo.app`
- Password: `test1234`

### 5. Ejecutar

```bash
pnpm dev
```

Abrir [http://localhost:3000](http://localhost:3000). La app redirige automáticamente a `/login`.

## Funcionalidades Implementadas

| Req.   | Funcionalidad                                    | Estado |
|--------|--------------------------------------------------|--------|
| RF-01  | Login con email/contraseña + cierre de sesión    | Hecho  |
| RF-02  | Listado de clientes con búsqueda (nombre/tel.)   | Hecho  |
| RF-03  | Registro de cliente con validación                | Hecho  |
| RF-04  | Detalle del cliente + listado de mascotas         | Hecho  |
| RF-05  | Registro de mascota asociada a un cliente         | Hecho  |

## Estructura del Proyecto

```
ruffo-app/
├── app/
│   ├── layout.tsx                  # Layout raíz con navbar y Toaster
│   ├── page.tsx                    # Redirect → /clientes
│   ├── login/page.tsx              # Página de login (RF-01)
│   └── clientes/
│       ├── page.tsx                # Lista de clientes (RF-02)
│       ├── error.tsx               # Error boundary para fallos de BD
│       ├── nuevo/page.tsx          # Formulario nuevo cliente (RF-03)
│       └── [id]/
│           ├── page.tsx            # Detalle cliente + mascotas (RF-04)
│           ├── error.tsx           # Error boundary para detalle
│           └── nueva-mascota/page.tsx  # Formulario nueva mascota (RF-05)
├── components/
│   ├── ui/                         # Componentes shadcn/ui (auto-generados)
│   ├── clientes/
│   │   ├── clients-table.tsx       # Tabla con filtro de búsqueda
│   │   └── client-form.tsx         # Formulario con react-hook-form + zod
│   ├── mascotas/
│   │   ├── pets-list.tsx           # Tabla de mascotas
│   │   └── pet-form.tsx            # Formulario con react-hook-form + zod
│   ├── login-form.tsx              # Formulario de login
│   ├── logout-button.tsx           # Botón cerrar sesión
│   └── navbar.tsx                  # Barra de navegación (server component)
├── actions/
│   ├── auth.ts                     # Server Actions: login, logout
│   ├── clients.ts                  # Server Actions: getClients, getClientById, createClient
│   └── pets.ts                     # Server Actions: getPetsByClient, createPet
├── lib/
│   ├── supabase/
│   │   ├── client.ts               # createBrowserClient (client components)
│   │   ├── server.ts               # createServerClient (server components)
│   │   └── middleware.ts           # Helper para refrescar sesión
│   ├── types.ts                    # Interfaces: Client, Pet
│   └── utils.ts                    # Utilidad cn() de shadcn
├── middleware.ts                   # Protección de rutas /clientes/*
├── .env.local.example
└── README.md
```

## Decisiones Técnicas

### Server Actions en lugar de API Routes
Elegí Server Actions para las mutaciones (crear cliente, crear mascota, login) porque simplifican el flujo: no hay que crear endpoints REST separados, el formulario llama directamente a la función del servidor. Esto reduce boilerplate y mantiene la lógica colocalizada.

### Server Components para lectura, Client Components para interacción
Las páginas de listado (`/clientes`) y detalle (`/clientes/[id]`) son **Server Components** que hacen fetch directo a Supabase sin pasar por el cliente. Los formularios y la tabla con búsqueda son **Client Components** porque necesitan estado e interactividad. Esto optimiza el rendimiento al enviar menos JavaScript al navegador.

### Supabase con @supabase/ssr
Usé `@supabase/ssr` para el manejo de sesión con cookies, que es el enfoque recomendado para Next.js App Router. Hay dos clientes: uno para el browser (client components) y otro para el servidor (server components y actions), cada uno con su manejo de cookies apropiado.

### Middleware para protección de rutas
El middleware intercepta todas las peticiones a `/clientes/*` y verifica la sesión. Si no hay usuario autenticado, redirige a `/login`. También redirige usuarios autenticados que visitan `/login` de vuelta a `/clientes`.

### Validación con Zod v4 + react-hook-form
Los formularios validan en el cliente antes de enviar. Campos obligatorios marcados con asterisco. Si la inserción en Supabase falla, se muestra un toast con el error.

### Error Boundaries
Cada sección tiene un `error.tsx` que captura fallos de base de datos y muestra un mensaje amigable con botón "Reintentar", en lugar de romper la página.

### Row Level Security (RLS)
Ambas tablas tienen RLS habilitado con políticas que permiten todas las operaciones solo a usuarios autenticados. Esto garantiza que sin sesión no se puede acceder a los datos ni desde la API REST de Supabase.

## Qué mejoraría con más tiempo

- **Editar y eliminar** clientes y mascotas (actualmente solo se pueden crear)
- **Paginación** en la tabla de clientes para manejar volúmenes grandes
- **Tests unitarios** con Vitest para los server actions y tests de integración con Playwright
- **Optimistic updates** para que la UI responda instantáneamente al crear registros
- **Upload de foto** de mascota usando Supabase Storage
- **Historial de servicios/turnos** por mascota con fechas y observaciones
- **Búsqueda server-side** con `ilike` en Supabase para mejor rendimiento con muchos registros
- **Roles de usuario** (admin, empleado) con políticas RLS diferenciadas
