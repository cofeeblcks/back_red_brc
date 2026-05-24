# Back Red BRC 🚀

<p align="center">
  <a href="http://nestjs.com/" target="blank"><img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" /></a>
</p>

Un framework progresivo de [Node.js](http://nodejs.org) para construir aplicaciones del lado del servidor eficientes, confiables y escalables. Este repositorio contiene el backend inicial desarrollado bajo la arquitectura y estructura robusta de **NestJS**.

---

## 🛠️ Stack Tecnológico y Versiones

El proyecto está configurado con tecnologías modernas y herramientas optimizadas para asegurar la calidad de código y un flujo de desarrollo ágil:

| Componente / Herramienta | Tecnología | Versión | Descripción |
| :--- | :--- | :--- | :--- |
| **Framework Principal** | [NestJS](https://nestjs.com/) | `^11.0.1` | Arquitectura modular y escalable para aplicaciones backend. |
| **Plataforma de Ejecución** | [Node.js](https://nodejs.org/) | `>= 22.0.0` | Entorno de ejecución de JavaScript del lado del servidor (Recomendado v22). |
| **Lenguaje de Programación** | [TypeScript](https://www.typescriptlang.org/) | `^5.7.3` | Superset de JavaScript con tipado estático fuerte. |
| **Gestor de Paquetes** | [npm](https://www.npmjs.com/) | Incorporado | Gestión de dependencias y scripts del proyecto. |
| **Motor de Pruebas** | [Jest](https://jestjs.io/) | `^30.0.0` | Framework de pruebas para unitarias y de integración. |
| **Linter de Código** | [ESLint](https://eslint.org/) | `^9.18.0` | Análisis estático para detectar y corregir problemas de estilo. |
| **Formateador de Código** | [Prettier](https://prettier.io/) | `^3.4.2` | Formateo consistente y automatizado del código fuente. |

---

## ⚙️ Requisitos Previos

Antes de comenzar, asegúrate de tener instalado en tu máquina local:
- **Node.js** (versión recomendada `v22.x` o superior)
- **npm** (gestor de paquetes de Node.js)

---

## 🚀 Instalación y Configuración

Sigue estos pasos para clonar e instalar las dependencias del proyecto de forma local:

```bash
# 1. Clonar el repositorio (si aún no lo has hecho)
$ git clone <url-del-repositorio>
$ cd back_red_brc

# 2. Instalar dependencias del proyecto
$ npm install
```

---

## 💻 Desarrollo y Ejecución

Puedes ejecutar el servidor de desarrollo utilizando los siguientes comandos adaptados a tu flujo:

```bash
# Iniciar en modo desarrollo convencional
$ npm run start

# Iniciar en modo desarrollo con recarga en vivo (Watch Mode - Recomendado)
$ npm run start:dev

# Iniciar en modo debug para depuración paso a paso
$ npm run start:debug

# Iniciar en modo producción (después de compilar)
$ npm run start:prod
```

> [!NOTE]
> Por defecto, el servidor se iniciará escuchando en el puerto `3000` (o el puerto configurado en las variables de entorno `process.env.PORT`).

---

## 🧪 Suite de Pruebas

El proyecto cuenta con una configuración completa de pruebas automatizadas integradas con Jest:

```bash
# Ejecutar todas las pruebas unitarias
$ npm run test

# Ejecutar las pruebas en modo interactivo (Watch Mode)
$ npm run test:watch

# Ejecutar pruebas y generar un reporte de cobertura (Coverage)
$ npm run test:cov

# Ejecutar pruebas integrales de extremo a extremo (E2E)
$ npm run test:e2e
```

---

## 🔄 Flujo de Integración Continua (Workflows)

El repositorio incluye un workflow de integración continua automatizado utilizando **GitHub Actions**.

### Configuración del Workflow (`.github/workflows/ci.yml`)

Este flujo se activa automáticamente en cada **Push** o **Pull Request** hacia la rama `main` (o manualmente mediante `workflow_dispatch`).

```yaml
name: CI

on:
  push:
    branches: [ "main" ]
  pull_request:
    branches: [ "main" ]
  workflow_dispatch:

jobs:
  build:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout del código
        uses: actions/checkout@v4

      - name: Configurar Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '22'
          cache: 'npm'

      - name: Instalar dependencias
        run: npm install

      - name: Ejecutar pruebas
        run: npm test

      - name: Construir proyecto
        run: npm run build
```

### 📋 Pasos del Workflow CI:
1. **Checkout del código**: Clona el código fuente en el contenedor virtual.
2. **Configuración de Node.js**: Instala **Node.js v22** y configura la caché de `npm` para acelerar las ejecuciones.
3. **Instalación de dependencias**: Ejecuta `npm install` de forma limpia y controlada.
4. **Verificación de calidad (Pruebas)**: Corre todas las pruebas unitarias con `npm test` para asegurar que ningún cambio rompa el sistema.
5. **Compilación (Build)**: Genera el entregable para producción asegurando que no existan errores de compilación de TypeScript.

---

## 📦 Despliegue en Producción (Deployment)

Para preparar el backend y llevarlo a producción, sigue los siguientes pasos estándar:

### 1. Compilación del código
Compila el código TypeScript a JavaScript altamente optimizado dentro del directorio `/dist`:
```bash
$ npm run build
```

### 2. Ejecutar el servidor compilado
Inicia el servidor backend utilizando la versión optimizada generada en el paso anterior:
```bash
$ npm run start:prod
```

### 3. Consideraciones de Producción
> [!IMPORTANT]
> - Asegúrate de configurar correctamente las variables de entorno (`.env`) en tu servidor de producción (como puertos, conexiones de base de datos, llaves secretas).
> - Se recomienda usar administradores de procesos como **PM2** para mantener la aplicación activa o ejecutarla bajo contenedores **Docker**.
> - También puedes usar plataformas integradas sugeridas por NestJS como **Mau** (para despliegues simplificados en AWS):
>   ```bash
>   $ npm install -g @nestjs/mau
>   $ mau deploy
>   ```

---

## 📄 Licencia

Este proyecto está bajo la licencia **MIT** (o la licencia especificada por el autor en `package.json`).
