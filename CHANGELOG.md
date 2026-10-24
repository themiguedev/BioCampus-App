# 🌿 HISTORIAL DE VERSIONES Y REGISTRO DE CAMBIOS (CHANGELOG)
## PROYECTO BIOCAMPUS — APLICACIÓN MÓVIL UI GREENMETRIC

> **Institución:** Universidad Privada Dr. Rafael Belloso Chacín (URBE)  
> **Facultad:** Ingeniería — Escuela de Computación / Informática  
> **Trabajo Especial de Grado:** Aplicación móvil híbrida y gamificada para el fomento, registro y premiación de prácticas sustentables en el campus universitario bajo los ejes UI GreenMetric.  
> **Autores:**  
> - González Chacón, Diego Enrique  
> - Barboza Jordán, Jesús Enrique  
> - Contreras Guillen, Miguelangel  
> **Versión Actual:** **v1.0.23** (Código de Compilación: `2610241437`)  
> **Última Actualización:** 24 de Octubre de 2026 (14:44)  
> **Repositorio de la Aplicación:** `https://github.com/themiguedev/BioCampusAppUIDesign`  
> **Página Web y Centro de Descarga:** `https://themiguedev.github.io/biocampus-download/`  

---

## 📑 ÍNDICE DE CONTENIDOS

1. [Resumen Ejecutivo de Versiones](#1-resumen-ejecutivo-de-versiones)
2. [Historial Cronológico Detallado de Versiones](#2-historial-cronológico-detallado-de-versiones)
   - [Versión 1.0.11 — Perfiles Completos de Autores con Foto y ORCID Verificado](#versión-1011-08-de-octubre-de-2026)
   - [Versión 1.0.10 — Manual de Usuario Interactivo Web y Documentación Formal](#versión-1010-08-de-octubre-de-2026)
   - [Versión 1.0.9 — Perfil de Creadores, Historial CHANGELOG y Refinamientos de UI](#versión-109-08-de-octubre-de-2026)
   - [Versión 1.0.8 — Publicaciones Comunitarias en Tiempo Real y Reacciones Sociales](#versión-108-08-de-octubre-de-2026)
   - [Versión 1.0.7 — Recuperación Segura de Contraseñas (Web y App Móvil)](#versión-107-08-de-octubre-de-2026)
   - [Mantenimiento de Seguridad — Blindaje de Variables de Entorno](#mantenimiento-de-seguridad-04-de-octubre-de-2026)
   - [Versión 1.0.6 — Gestión y Apertura Nativa de Reportes PDF en Android](#versión-106-03-de-octubre-de-2026)
   - [Versión 1.0.5 — Mapa Interactivo sobre Plano Oficial y Croquis URBE](#versión-105-03-de-octubre-de-2026)
   - [Versión 1.0.4 — Ejes GreenMetric, Estadísticas Gráficas y Check-in de Bloques](#versión-104-03-de-octubre-de-2026)
   - [Versión 1.0.3 — Saneamiento y Vinculación Estricta con Usuarios Reales de Supabase](#versión-103-30-de-septiembre-de-2026)
   - [Versión 1.0.2 — Perfiles y Publicaciones de la Comunidad Universitaria URBE](#versión-102-30-de-septiembre-de-2026)
   - [Parche de Consistencia — Cálculo de XP Global y Espaciado de Navegación](#parche-de-consistencia-28-de-septiembre-de-2026)
   - [Versión 1.0.1 — Gamificación Avanzada, Mascotas de Podio y Actualizador In-App](#versión-101-19-de-septiembre-de-2026)
   - [Versión 1.0.0 — Arquitectura Base, Prototipo Funcional y Pipeline de Despliegue](#versión-100-25-de-junio-al-05-de-septiembre-de-2026)
3. [Matriz de Trazabilidad por Módulo y Eje GreenMetric](#3-matriz-de-trazabilidad-por-módulo-y-eje-greenmetric)
4. [Stack Tecnológico y Dependencias por Versión](#4-stack-tecnológico-y-dependencias-por-versión)
5. [Procedimiento de Compilación y Publicación Automatizada](#5-procedimiento-de-compilación-y-publicación-automatizada)

---

## 1. RESUMEN EJECUTIVO DE VERSIONES

La siguiente tabla resume la evolución del ciclo de vida del software, detallando los identificadores de versión semántica, códigos de compilación (`versionCode`), fechas de publicación y focos principales:

| Versión | Version Code | Fecha de Lanzamiento | Commit App | Commit Web | Enfoque Principal / Novedad Destacada |
| :---: | :---: | :---: | :---: | :---: | :--- |
| **v1.0.23** | `2610241437` | 24/10/2026 14:44 | `PENDIENTE` | `PENDIENTE` | **Solución al error de generación PDF**: soporte nativo para funciones de color `oklch` de Tailwind v4 vía `html2canvas-pro` y guardado nativo seguro con fallback (`Directory.Cache`/`Documents`/`Data`) en Android. |
| **v1.0.11** | `2610082257` | 08/10/2026 22:57 | `31b2f3f` | `7e3688c` | **Perfiles de autores completos**: fotos oficiales de Diego, Jesús y Miguelangel con enlaces ORCID verificados en panel Nosotros. |
| **v1.0.10** | `2610082244` | 08/10/2026 22:44 | `cb62b7d` | `e0c7cd1` | **Manual de Usuario interactivo** (`MANUAL_DE_USUARIO.html`) en el portal web de descargas y documentación formal `.md`. |
| **v1.0.9** | `2610082239` | 08/10/2026 22:39 | `cdf5ee0` | `9792325` | **Perfil de creadores**, registro histórico CHANGELOG y refinamientos de UI en áreas verdes, reciclaje y métricas. |
| **v1.0.8** | `2610082134` | 08/10/2026 21:34 | `3a90d81` | `3b60ef0` | Publicaciones en tiempo real en Supabase, reacciones dinámicas (likes, aplausos, hojas ecológicas) y toasts Sonner. |
| **v1.0.7** | `2610082048` | 08/10/2026 20:48 | `0cbfca1` | `8b09fb0` | Restablecimiento de contraseña integral en Web de descarga y App móvil, validación de 6 caracteres y gestión de tokens. |
| **Seguridad** | *N/A* | 04/10/2026 14:11 | `8848509` | `b603fa6` | Depuración de archivos `.env.example`, endurecimiento de `.gitignore` para salvaguarda de credenciales de Supabase. |
| **v1.0.6** | `2610032058` | 03/10/2026 20:58 | `e6084c6` | `fc47fab` | Apertura y compartición nativa de reportes PDF en Android con Capacitor Filesystem, Share y FileProvider. |
| **v1.0.5** | `2610032036` | 03/10/2026 20:36 | `c4cf93a` | `aab8480` | Mapa interactivo de reciclaje sobre el croquis arquitectónico oficial de URBE con pines destacados por bloque. |
| **v1.0.4** | `2610032015` | 03/10/2026 20:20 | `5a34534` | `2bc69dc` | Integración de indicadores UI GreenMetric, gráficas estadísticas Recharts, generación de PDF y Check-in de bloques. |
| **v1.0.3** | `2609302104` | 30/09/2026 21:04 | `2b706a5` | `0a5ebdb` | Depuración y erradicación de datos ficticios en Comunidad, vinculación estricta a usuarios reales en Supabase. |
| **v1.0.2** | `2609302057` | 30/09/2026 20:57 | `eb2e648` | `b3fc62d` | Incorporación de perfiles auténticos de facultades y escuelas de URBE en el muro comunitario (`CommunityFeed`). |
| **Parche** | `2609281807` | 28/09/2026 18:07 | `f23bb1d` | `f0a2fa5` | Corrección de cálculo de XP global en Leaderboard, padding inferior en barras de navegación y sincronización. |
| **v1.0.1** | `2609192008` | 19/09/2026 20:07 | `015754b` | `10be818` | Gamificación avanzada: mascotas de podio, títulos, clima URBE, actualización in-app, feedback háptico y duelos. |
| **v1.0.0** | `2609052035` | 25/06 al 05/09/2026 | `70a6cb8` | `9d55e16` | Prototipo inicial funcional: login Supabase, módulos de reciclaje, áreas verdes, rutas con sombra, tienda y ranking. |

---

## 2. HISTORIAL CRONOLÓGICO DETALLADO DE VERSIONES

### Versión 1.0.11 (08 de Octubre de 2026)
* **Código de Compilación (`versionCode`):** `2610082257`
* **Etiqueta / Tag:** `v1.0.11`
* **Identificadores Git:** App `31b2f3f` | Web `7e3688c`
* **Tamaño del APK Final:** `10.19 MB` (`BioCampus-Latest.apk`)
* **Componentes Afectados:** `SettingsPanel.tsx`, `version.ts`, `assets/diegogonzales.png`, `assets/jesusbarboza.png`, `assets/miguelangel.png`.

#### 🚀 Principales Novedades
1. **Perfiles Completos de Todos los Autores del Proyecto:**
   - Incorporación de retratos fotográficos oficiales y credenciales institucionales de los tres autores:
     - **Diego Enrique González Chacón** (`diegogonzales.png`)
     - **Jesús Enrique Barboza Jordán** (`jesusbarboza.png`)
     - **Miguelangel Contreras Guillen** (`miguelangel.png`)
2. **Identificación ORCID Verificada:**
   - Cada perfil en la sección *"Acerca de Nosotros"* de `SettingsPanel.tsx` cuenta con una tarjeta interactiva detallando su rol en el Trabajo Especial de Grado y botón de redirección segura a sus identificadores de investigación científica **ORCID**.
3. **Distribución Sincronizada:**
   - Actualización del binario APK de producción distribuido en GitHub Pages y copiado al Escritorio del sistema.

---

### Versión 1.0.10 (08 de Octubre de 2026)
* **Código de Compilación (`versionCode`):** `2610082244`
* **Etiqueta / Tag:** `v1.0.10`
* **Identificadores Git:** App `cb62b7d` | Web `e0c7cd1`
* **Componentes Afectados:** `MANUAL_DE_USUARIO.md`, `download-page/MANUAL_DE_USUARIO.html`, `download-page/index.html`.

#### 🚀 Principales Novedades
1. **Manual de Usuario Interactivo en la Web:**
   - Despliegue de `MANUAL_DE_USUARIO.html` en el portal web oficial (`biocampus-download`).
   - Interfaz web interactiva con estética Glassmorphism verde esmeralda, tabla de contenidos flotante con scroll suave y buscador integrado de secciones.
2. **Acceso Directo desde la Página de Descargas:**
   - Adición del enlace *"📖 Manual de Usuario"* en la barra de navegación superior de `index.html`.
3. **Documentación Formal de Grado:**
   - Integración formal del archivo `MANUAL_DE_USUARIO.md` en el repositorio principal, estructurando los requisitos técnicos mínimos (Android 8.0+), guía paso a paso de cada módulo, preguntas frecuentes y solución de incidencias.

---

### Versión 1.0.9 (08 de Octubre de 2026)
* **Código de Compilación (`versionCode`):** `2610082239`
* **Etiqueta / Tag:** `v1.0.9`
* **Identificadores Git:** App `cdf5ee0` | Web `9792325`
* **Componentes Afectados:** `SettingsPanel.tsx`, `CHANGELOG.md`, `GreenAreas.tsx`, `Recycling.tsx`, `PersonalStatsCharts.tsx`, `RecyclingChartsSection.tsx`, `Dashboard.tsx`.

#### 🚀 Principales Novedades
1. **Historial de Versiones CHANGELOG Formal:**
   - Creación del archivo de registro histórico de versiones en el repositorio raíz del proyecto.
2. **Refinamientos Visuales y Ajustes de UI:**
   - **Áreas Verdes (`GreenAreas.tsx`):** Ajuste en las fichas botánicas universitarias, visualización de estado hídrico y optimización de renderizado.
   - **Reciclaje (`Recycling.tsx`):** Mejora en los selectores de materiales y visualización compacta de pesajes.
   - **Gráficos Estadísticos (`PersonalStatsCharts.tsx` y `RecyclingChartsSection.tsx`):** Calibración de viewBox SVG y compatibilidad con pantallas estrechas.
3. **Módulo Inicial de Creadores:**
   - Estructuración inicial de tarjetas biográficas en el panel de Ajustes.

---

### Versión 1.0.8 (08 de Octubre de 2026)
* **Código de Compilación (`versionCode`):** `2610082134`
* **Etiqueta / Tag:** `v1.0.8`
* **Identificadores Git:** App `3a90d81` | Web `3b60ef0`
* **Componentes Afectados:** `CommunityFeed.tsx`, `EcoTooltip.tsx`, `Profile.tsx`, `confetti.ts`, `supabase.ts`, `supabase_community_posts.sql`, `sonner.tsx`.

#### 🚀 Principales Novedades
1. **Publicaciones Comunitarias en Tiempo Real (Supabase Realtime):**
   - Esquema relacional `community_posts` con políticas de seguridad a nivel de fila (RLS).
   - Capacidad para que los usuarios autenticados redacten experiencias ecológicas y compartan fotos con persistencia inmediata.
2. **Sistema Interactivo de Reacciones Sociales:**
   - Interacciones ecológicas: 💚 Me Gusta (`react_like`), 👏 Aplausos (`react_applause`), 🌿 Hoja Ecológica (`react_leaf`).
   - Contadores sincronizados bidireccionalmente con la base de datos en tiempo real.
3. **Retroalimentación y Microinteracciones:**
   - Alertas toast con biblioteca `Sonner` y efecto dinámico de confeti al interactuar.

---

### Versión 1.0.7 (08 de Octubre de 2026)
* **Código de Compilación (`versionCode`):** `2610082048`
* **Etiqueta / Tag:** `v1.0.7`
* **Identificadores Git:** App `0cbfca1` | Web `8b09fb0`
* **Componentes Afectados:** `Login.tsx`, `CommunityFeed.tsx`, `download-page/index.html`.

#### 🚀 Principales Novedades
1. **Flujo Integral de Restablecimiento de Contraseñas:**
   - Implementación del enlace "¿Olvidaste tu contraseña?" tanto en la app Android como en la web de descarga.
2. **Modal Interactivo de Recuperación con Validación en Tiempo Real:**
   - Validación obligatoria de 6 caracteres con indicador cromático y comprobación de coincidencia.
   - Control de visibilidad de contraseñas (icono de ojo / ocultar).

---

### Mantenimiento de Seguridad (04 de Octubre de 2026)
* **Identificadores Git:** App `8848509` | Web `b603fa6`
* **Componentes Afectados:** `.gitignore`, `.env.example`, `supabase.ts`.

#### 🛡️ Acciones de Seguridad
- Eliminación de plantillas `.env.example` y blindaje estricto de `.gitignore` en ambos repositorios para prevenir divulgación accidental de claves de API de Supabase.

---

### Versión 1.0.6 (03 de Octubre de 2026)
* **Código de Compilación (`versionCode`):** `2610032058`
* **Etiqueta / Tag:** `v1.0.6`
* **Identificadores Git:** App `e6084c6` | Web `fc47fab`
* **Componentes Afectados:** `recyclingReportPdf.ts`, `RecyclingChartsSection.tsx`, `AndroidManifest.xml`, `file_paths.xml`.

#### 🚀 Principales Novedades
1. **Almacenamiento Nativo y Compartición en Android:**
   - Integración de `@capacitor/filesystem` y `@capacitor/share`.
   - Conversión de reportes PDF generados con jsPDF a Base64 para almacenamiento en el dispositivo.
2. **Apertura Inmediata con FileProvider:**
   - Configuración de `androidx.core.content.FileProvider` en `AndroidManifest.xml`.
   - Apertura en visores nativos y envío directo mediante WhatsApp, correo o Google Drive.

---

### Versión 1.0.5 (03 de Octubre de 2026)
* **Código de Compilación (`versionCode`):** `2610032036`
* **Etiqueta / Tag:** `v1.0.5`
* **Identificadores Git:** App `c4cf93a` | Web `aab8480`
* **Componentes Afectados:** `RecyclingMapModal.tsx`, `mapa_urbe_croquis.png`.

#### 🚀 Principales Novedades
1. **Plano Oficial Arquitectónico de la URBE:**
   - Integración del mapa y croquis oficial del campus universitario.
2. **Georreferenciación de Puntos Limpios:**
   - Pines temáticos clasificados por tipo de residuo: plástico, papel, aluminio y electrónicos.
   - Controles de zoom táctil y navegación panorámica.

---

### Versión 1.0.4 (03 de Octubre de 2026)
* **Código de Compilación (`versionCode`):** `2610032015`
* **Etiqueta / Tag:** `v1.0.4`
* **Identificadores Git:** App `5a34534` | Web `2bc69dc`
* **Componentes Afectados:** `GreenMetricCard.tsx`, `PersonalStatsCharts.tsx`, `RecyclingChartsSection.tsx`, `BlockRecognitionModal.tsx`, `recyclingReportPdf.ts`, Carpeta nativa `android/`.

#### 🚀 Principales Novedades
1. **Alineación Oficial UI GreenMetric:**
   - Indicadores categorizados bajo los 6 ejes: SI, EC, WS, WR, TR y ED en `GreenMetricCard.tsx`.
2. **Generación de Reportes y Certificados en PDF:**
   - Motor en cliente con `jspdf` y `jspdf-autotable`: árboles salvados, CO₂ evitado y agua conservada.
3. **Módulo de Check-in de Bloques Universitarios:**
   - Registro presencial en bloques A-F y Rectorado (`BlockRecognitionModal.tsx`).
4. **Configuración Nativa Android:**
   - Iconos adaptativos `mipmap` completos y splash screens responsivos diurnos y nocturnos.

---

### Versión 1.0.3 (30 de Septiembre de 2026)
* **Código de Compilación (`versionCode`):** `2609302104`
* **Identificadores Git:** App `2b706a5` | Web `0a5ebdb`
- Purga completa de datos simulados y vinculación estricta a usuarios reales de Supabase.

---

### Versión 1.0.2 (30 de Septiembre de 2026)
* **Código de Compilación (`versionCode`):** `2609302057`
* **Identificadores Git:** App `eb2e648` | Web `b3fc62d`
- Incorporación de perfiles auténticos y contenidos representativos de las facultades de URBE en `CommunityFeed.tsx`.

---

### Parche de Consistencia (28 de Septiembre de 2026)
* **Código de Compilación (`versionCode`):** `2609281807`
* **Identificadores Git:** App `f23bb1d` | Web `f0a2fa5`
- Corrección de cálculo de XP global en ranking y ajuste de márgenes seguros en barras de navegación para terminales con notch.

---

### Versión 1.0.1 (19 de Septiembre de 2026)
* **Código de Compilación (`versionCode`):** `2609192008`
* **Identificadores Git:** App `015754b`, `310910c`, `fa558bb` | Web `10be818`, `67739ce`
- **Actualizador Autónomo In-App:** Detección automática de nuevas versiones mediante `version.json`.
- **Gamificación Avanzada:** Mascotas dinámicas de líderes en podio, títulos honoríficos, clima en vivo URBE, duelos ecológicos QR y feedback háptico.

---

### Versión 1.0.0 (25 de Junio al 05 de Septiembre de 2026)
* **Código de Compilación (`versionCode`):** `2609052035`
* **Identificadores Git:** App `774d394`, `b08ef20`, `d19afed`, `2be6ae9`, `3358c40`, `70a6cb8` | Web `9d55e16`
- Configuración de la arquitectura base React 18 + Vite + TypeScript + Tailwind CSS + Capacitor 6.
- Módulos base: Reciclaje, Áreas Verdes, Rutas con Sombra, Tienda de Recompensas, Ranking y Autenticación con Supabase.
- Creación de la página oficial de descarga alojada en GitHub Pages con código QR de acceso rápido.

---

## 3. MATRIZ DE TRAZABILIDAD POR MÓDULO Y EJE GREENMETRIC

| Módulo de BioCampus | Eje UI GreenMetric | Funcionalidad Implementada | Versión de Introducción | Versión Consolidada |
| :--- | :--- | :--- | :---: | :---: |
| **Reciclaje y Puntos Limpios** | **WS** (Waste / Residuos) | Registro de pesaje, cálculo de puntos, tipos de material | v1.0.0 | v1.0.4 (Gráficas) / v1.0.9 |
| **Plano y Mapa de Estaciones** | **WS** (Waste) & **SI** (Infraestructura) | Croquis arquitectónico URBE con pines de ubicación | v1.0.5 | v1.0.5 |
| **Certificados y Reportes PDF** | **WS** (Waste) & **ED** (Educación) | Generación foliada, guardado y compartición nativa | v1.0.4 | v1.0.6 (Capacitor Share) |
| **Áreas Verdes del Campus** | **SI** (Setting & Infrastructure) | Catálogo de flora, fichas botánicas y cuidado | v1.0.0 | v1.0.4 / v1.0.9 |
| **Reconocimiento de Bloques** | **SI** (Infraestructura) | Check-in presencial en Bloques A-F y Rectorado | v1.0.4 | v1.0.4 |
| **Rutas con Sombra y Clima** | **EC** (Energy & Climate Change) | Monitoreo meteorológico, índice UV y rutas protegidas | v1.0.0 | v1.0.1 (Clima en vivo) |
| **Feed Comunitario y Muro** | **ED** (Education) & Social | Publicaciones en tiempo real, fotos y reacciones | v1.0.2 | v1.0.8 (Supabase Realtime) |
| **Gamificación y Ranking** | **ED** (Education) | Sistema de XP, niveles, mascotas de podio, duelos QR | v1.0.0 | v1.0.1 (Duelos y Podio) |
| **Tienda Ecológica y Premios** | Transversal | Canje de EcoCoins por avatares y títulos de honor | v1.0.0 | v1.0.1 (XP histórica) |
| **Recuperación de Contraseña** | Seguridad y Plataforma | Flujo desatendido de reseteo en App y Web | v1.0.7 | v1.0.7 |
| **Manual de Usuario Interactivo** | **ED** (Education) / Documentación | Visualizador web responsive y guía de referencia | v1.0.10 | v1.0.10 |
| **Panel Nosotros y Autores** | Institucional y Autoría | Retratos fotográficos y perfiles ORCID verificados | v1.0.9 | v1.0.11 (3 autores completos) |
| **Actualizador Autónomo** | Mantenimiento y Calidad | Verificación automática de APKs con `version.json` | v1.0.1 | v1.0.11 |

---

## 4. STACK TECNOLÓGICO Y DEPENDENCIAS POR VERSIÓN

### Frontend y Lógica de Aplicación
- **React:** `18.3.1` (Arquitectura basada en componentes funcionales y Hooks reactivos).
- **TypeScript:** `5.6.x` (Tipado estricto para modelos de datos ecológicos y DTOs).
- **Vite:** `6.x` (Entorno de construcción ultrarrápido con empaquetado optimizado).
- **Tailwind CSS:** `3.4.x` (Diseño atómico, utilidades de espaciado y estilos Glassmorphism).
- **Radix UI:** Primitivas accesibles para modales, tooltips, diálogos y acordeones.
- **Lucide React:** Iconografía vectorial estilizada y consistente.
- **Recharts:** Renderizado interactivo SVG de gráficos de barras y líneas para estadísticas.
- **jsPDF & jsPDF-AutoTable:** Motor cliente de renderizado vectorial de documentos PDF.
- **Canvas-Confetti & Sonner:** Microinteracciones visuales y notificaciones toast.

### Runtime Móvil Nativo Android
- **Capacitor Core & Android:** `6.2.x` (Capa de enlace entre el WebView moderno y el hardware de Android).
- **@capacitor/filesystem:** `6.0.x` (Gestión de lectura y escritura en almacenamiento local).
- **@capacitor/share:** `6.0.x` (Invocación del selector nativo de compartir de Android mediante FileProvider).
- **@capacitor/haptics:** `6.0.x` (Vibraciones de retroalimentación física).
- **Android SDK:** Compile SDK 34 / Target SDK 34 (Android 14) / Min SDK 26 (Android 8.0 Oreo).
- **Gradle:** `8.2.1` con Gradle Wrapper integrado.

### Backend, Base de Datos y Servicios en la Nube
- **Supabase PostgreSQL:** Base de datos relacional con esquema normalizado para usuarios, perfiles, publicaciones y registros de reciclaje.
- **Supabase Auth:** Autenticación segura mediante JSON Web Tokens (JWT) y flujos de recuperación de contraseñas.
- **Supabase Realtime:** Sincronización bidireccional mediante WebSockets para publicaciones y reacciones.
- **GitHub Pages:** Infraestructura de alojamiento estático distribuido para la página de descarga y la entrega de actualizaciones OTA.

---

## 5. PROCEDIMIENTO DE COMPILACIÓN Y PUBLICACIÓN AUTOMATIZADA

Para garantizar la reproducibilidad y entrega continua, el proyecto dispone de un script centralizado en PowerShell:
`C:\Users\migue\Documents\APP Tesis\.agents\skills\update\scripts\update.ps1`

### Flujo de Ejecución del Pipeline:
1. **Incremento de Versión:** Actualiza la constante `APP_VERSION` y genera el código de compilación temporal `APP_VERSION_CODE` (formato `yyMMddHHmm`).
2. **Empaquetado Web:** Ejecuta `npm run build` en el entorno Vite generando los activos estáticos minificados en `dist/`.
3. **Sincronización Capacitor:** Ejecuta `npx cap sync android` actualizando plugins y activos en el proyecto nativo.
4. **Compilación de APK con Gradle:** Invoca Gradle en WSL o Windows (`./gradlew assembleDebug`).
5. **Distribución Automática:**
   - Copia el archivo `app-debug.apk` a `C:\Users\migue\Desktop\BioCampus-Latest.apk`.
   - Copia el binario a `download-page/BioCampus-Latest.apk`.
   - Actualiza `download-page/version.json` con la versión, fecha, hash y notas del release.
6. **Sincronización Git:** Confirma y publica los cambios de forma simultánea en:
   - Repositorio del Portal Web: `themiguedev/biocampus-download` (rama `main`).
   - Repositorio de la Aplicación: `themiguedev/BioCampusAppUIDesign` (rama `main`).

---

*Documento técnico formal generado para fines de evaluación académica, soporte técnico y control de versiones.*  
**Universidad Privada Dr. Rafael Belloso Chacín (URBE) — Maracaibo, Zulia, Venezuela.**
