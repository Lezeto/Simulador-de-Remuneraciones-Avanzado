# Simulador de Remuneraciones

Aplicacion web que simula el calculo de una liquidacion de sueldo bajo la normativa laboral chilena. Permite ingresar datos personales, haberes imponibles y no imponibles, y genera una liquidacion detallada con todos los descuentos legales. Los usuarios pueden registrarse con email, guardar sus liquidaciones, editarlas, eliminarlas y descargarlas como PDF.

## Tecnologias

- HTML5
- CSS3 (Grid Layout, responsive)
- JavaScript vanilla (sin frameworks ni build tools)
- **Supabase** (autenticacion por email y base de datos PostgreSQL con RLS)
- **Vercel** (hosting de archivos estaticos)
- **html2canvas + jsPDF** (generacion de PDF en el cliente, via CDN)

## Estructura del proyecto

```
Simulador-Remuneraciones/
├── index.html            # Pagina principal: formulario, auth bar, historial
├── script.js             # Logica de calculo, renderizado y handler del formulario
├── style.css             # Estilos responsivos: layout, auth, historial, toast
├── supabase-client.js    # Inicializacion de Supabase, helpers de auth, fmt()
├── auth-ui.js            # UI de autenticacion (login, registro, logout, estado)
├── liquidaciones-db.js   # CRUD Supabase: save, update, load, delete liquidaciones
├── history-ui.js         # Renderizado del historial, editar, PDF, eliminar
└── CLAUDE.md
```

## Arquitectura

### Autenticacion (Supabase Auth)

- Login y registro por email/password directamente en el header de la pagina
- Supabase JS v2 cargado via CDN, sesion persistida en localStorage
- `supabase-client.js` dispara un custom event `'auth-state-change'` en `document`
- `auth-ui.js` escucha ese evento y alterna entre UI de login y UI de usuario logueado
- El calculador funciona sin cuenta; guardar/editar/historial requiere sesion

### Base de datos (Supabase PostgreSQL)

- Tabla `liquidaciones` con todos los campos de la liquidacion (inputs + valores calculados)
- Los valores monetarios son `int4` (pesos chilenos sin decimales, se usa `Math.round`)
- **Row Level Security (RLS)** habilitado: cada usuario solo puede SELECT, INSERT, UPDATE y DELETE sus propias filas (`auth.uid() = user_id`)
- La anon key es publica y segura en el frontend; toda la seguridad la da RLS

### Flujo del formulario (script.js)

- `calcularLiquidacion()` lee el formulario y retorna un objeto con todos los datos
- `renderLiquidacion(data)` genera el HTML de la liquidacion (reutilizado por historial)
- `window.editingId` controla si se esta creando (null) o editando (UUID) una liquidacion
- Al hacer submit: renderiza, y si hay sesion activa guarda (insert) o actualiza (update)
- Despues de actualizar, vuelve al modo "Calcular"

### Historial (history-ui.js)

- `loadHistory()` se llama al login y despues de cada guardado/actualizacion
- Cada item muestra: fecha, nombre, cargo, liquido a pago
- Click en un item expande/colapsa el detalle completo de la liquidacion
- **Descargar PDF**: usa html2canvas para capturar el detalle y jsPDF para generar el archivo
- **Editar**: carga los datos de la liquidacion en el formulario y cambia el boton a "Actualizar"
- **Eliminar**: pide confirmacion y borra la fila en Supabase

## Configuracion

### Supabase

Las credenciales estan en `supabase-client.js` (lineas 6-7):
- `SUPABASE_URL` — URL del proyecto
- `SUPABASE_ANON_KEY` — clave publica (anon)

Politicas RLS necesarias en la tabla `liquidaciones`:
- SELECT: `auth.uid() = user_id`
- INSERT: `auth.uid() = user_id`
- UPDATE: `auth.uid() = user_id` (USING y WITH CHECK)
- DELETE: `auth.uid() = user_id`

### Vercel

Deploy como sitio estatico: framework `Other`, sin build command, output directory `.`. Configurar en Supabase Authentication > URL Configuration la URL de Vercel como Site URL y Redirect URL.

## Funcionalidades

### Formulario de ingreso

- **Datos personales**: nombre, RUT, cargo, fecha de ingreso y fecha de liquidacion
- **Haberes imponibles**: sueldo base, comisiones, semana corrida y gratificacion legal (calculada automaticamente al 25%)
- **Prevision y salud**:
  - AFP: Uno (0.46%), Capital (1.44%), Cuprum (1.44%), Habitat (1.27%), Modelo (0.58%), Planvital (1.16%), Provida (1.45%)
  - Salud: Fonasa (7%) o Isapre (10%)
- **Haberes no imponibles**: movilizacion y colacion

### Calculos automaticos

| Concepto | Calculo |
|---|---|
| Gratificacion legal | 25% de (sueldo base + comisiones + semana corrida) |
| AFP obligatorio | 10% del total imponible |
| Comision AFP | Porcentaje variable segun la AFP seleccionada |
| Salud | 7% (Fonasa) o 10% (Isapre) del total imponible |
| Seguro de cesantia | 3% del total imponible |
| Sueldo bruto | Total imponible + haberes no imponibles |
| Liquido a pago | Sueldo bruto - total descuentos |

Todos los calculos se redondean con `Math.round` para evitar decimales (la tabla usa `int4`).

### CRUD de liquidaciones

- **Crear**: al calcular con sesion activa, se guarda automaticamente
- **Leer**: historial con lista expandible al iniciar sesion
- **Actualizar**: boton "Editar" carga datos al formulario, submit actualiza en vez de crear
- **Eliminar**: boton "x" con confirmacion

### Descarga PDF

Cada liquidacion en el historial tiene un link "Descargar PDF" que genera un archivo PDF usando html2canvas + jsPDF.

## Desarrollo local

Servir la app via HTTP (Live Server de VS Code o `python -m http.server`). No funciona correctamente con `file://` porque localStorage puede fallar en algunos navegadores.

## Contexto

Proyecto desarrollado como parte del Taller de Simulador de Remuneraciones. Implementa las reglas de calculo de remuneraciones segun la legislacion laboral chilena vigente (AFP, Fonasa/Isapre, seguro de cesantia, gratificacion legal).
