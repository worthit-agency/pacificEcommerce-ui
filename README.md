# Pacific Ecommerce UI

* [Información](#información)
* [Requisitos](#requisitos)
* [Tecnologías](#tecnologías)
* [Librerías](#librerías)
* [Estructura del proyecto](#estructura-del-proyecto)
* [Variables de entorno](#variables-de-entorno)
* [Instalación](#instalación)
* [Ejecución](#ejecución)
* [Build](#build)
* [Despliegue](#despliegue)
* [Scripts disponibles](#scripts-disponibles)
* [Buenas prácticas](#buenas-prácticas)
* [Firma](#firma)
* [Documentación](#documentación)

---

## Información

Proyecto **frontend** desarrollado con **React + Vite + TypeScript**, encargado de la interfaz de usuario del sistema **Pacific Ecommerce**.  
El sistema consume servicios REST desde el backend, gestiona autenticación, permisos y muestra información comercial a los usuarios finales.

---

## Requisitos

- Node.js **22.22+** o **24.15+** (lo exigen las pruebas)
- npm **9+** (o yarn / pnpm)
- Git

Verificar versiones:

```bash
node -v
npm -v
```

## Tecnologías

- React 18
- Vite
- TypeScript
- Tailwind CSS / CSS Modules
- Axios / Fetch API
- React Router
- Zustand / Redux Toolkit
- Vitest / Testing Library
- ESLint + Prettier

## Librerías

Las principales **librerías** utilizadas en el proyecto son:

- react
- react-dom
- react-router-dom
- axios
- zustand
- classnames
- date-fns
- zod

Para instalar todas las dependencias:

```bash
npm install
```

## Estructura del Proyecto 

```bash
src/
 ├─ assets/              # Imágenes, íconos, fuentes
 ├─ components/          # Componentes reutilizables
 ├─ pages/               # Páginas del sistema
 ├─ layouts/             # Layouts generales
 ├─ hooks/               # Hooks personalizados
 ├─ services/            # Consumo de APIs
 ├─ store/               # Estado global
 ├─ utils/               # Funciones utilitarias
 ├─ types/               # Tipos TypeScript
 ├─ routes/              # Definición de rutas
 ├─ App.tsx
 ├─ main.tsx
```

## Ejecución

Ejecutar en modo desarrollo:

```bash
npm run dev
```

El proyecto se ejecutará en:

```bash
http://localhost:5173
```

## Build

Generar build de producción:

```bash
npm run build
```

Archivos generados en:

```bash
dist/
```

Preview del build:

```bash
npm run preview
```

## Despliegue

El proyecto puede ser desplegado en los siguientes entornos:

- Nginx
- Apache
- Docker
- Vercel
- Netlify
- Servidor on-premise

Ejemplo Nginx:

```bash
location / {
  root /var/www/pacific-ecommerce/dist;
  index index.html;
  try_files $uri /index.html;
}
```

## Scripts disponibles

| Script | Descripción |
|--------|------------|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Build producción |
| `npm run preview` | Preview producción |
| `npm run lint` | Análisis de código |
| `npm run test` | Ejecución de tests |
| `npm run format` | Formateo automático |

## Pruebas

| Comando | Qué comprueba |
|--------|------------|
| `npm test` | Componentes, con Vitest |
| `npm run test:e2e` | Navegador y accesibilidad, con respuestas simuladas. No necesita backend |
| `npm run test:e2e:full` | Navegador con el backend real |
| `npm run lint` | Código. Falla solo con problemas nuevos |

La primera vez, instalar el navegador de las pruebas:

```bash
npx playwright install --only-shell chromium
```

`test:e2e:full` usa el backend de `../pacificEcommerce` (otra ruta: variable `BACKEND_DIR`), con sus dependencias instaladas. Crea una base de datos y una carpeta de archivos temporales: no toca los datos de desarrollo.

Los problemas de ESLint que ya existían están en `eslint-suppressions.json`. Al corregir alguno, actualizar el archivo con `npx eslint . --prune-suppressions`.

`.github/workflows/tests.yml` ejecuta el lint, el build y las pruebas (excepto `test:e2e:full`) en cada pull request hacia `develop` o `main`.

## Buenas prácticas

- Tipado estricto con TypeScript
- Componentes pequeños y reutilizables
- Separación de responsabilidades
- Uso de hooks personalizados
- Estado global centralizado
- Manejo de errores con interceptores
- Variables de entorno para configuración
- Convenciones de nombres estandarizadas
- Linting y formatting automáticos

## Firma

El frontend soporta integración con servicios de firma digital a través del backend.
La lógica de firma **no se ejecuta en el frontend**, únicamente se orquesta mediante APIs REST.

## Documentación

La documentación del proyecto incluye:

- Arquitectura general
- Flujo de autenticación
- Manejo de permisos y roles
- Consumo de APIs
- Convenciones de desarrollo
- Estrategia de despliegue