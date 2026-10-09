# 🌿 HISTORIAL DE VERSIONES Y REGISTRO DE CAMBIOS (CHANGELOG)
## PROYECTO BIOCAMPUS (EcoURBE) — APLICACIÓN MÓVIL UI GREENMETRIC

> **Institución:** Universidad Privada Dr. Rafael Belloso Chacín (URBE)  
> **Facultad:** Ingeniería — Escuela de Computación / Informática  
> **Trabajo Especial de Grado:** Aplicación móvil híbrida y gamificada para el fomento, registro y premiación de prácticas sustentables en el campus universitario bajo los ejes UI GreenMetric.  
> **Autores:**  
> - González Chacón, Diego Enrique  
> - Barboza Jordán, Jesús Enrique  
> - Contreras Guillen, Miguelangel  
> **Versión Actual:** **v1.0.8** (Código de Compilación: `2610082134`)  
> **Última Actualización:** 08 de Octubre de 2026  
> **Repositorio de la Aplicación:** `https://github.com/themiguedev/BioCampusAppUIDesign`  
> **Página Web y Centro de Descarga:** `https://themiguedev.github.io/biocampus-download/`  

---

## 📑 ÍNDICE DE CONTENIDOS

1. [Resumen Ejecutivo de Versiones](#1-resumen-ejecutivo-de-versiones)
2. [Historial Cronológico Detallado de Versiones](#2-historial-cronológico-detallado-de-versiones)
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

### Versión 1.0.8 (08 de Octubre de 2026)
* **Código de Compilación (`versionCode`):** `2610082134`
* **Etiqueta / Tag:** `v1.0.8`
* **Identificadores Git:** App `3a90d81` | Web `3b60ef0`
* **Componentes Afectados:** `CommunityFeed.tsx`, `EcoTooltip.tsx`, `Profile.tsx`, `confetti.ts`, `supabase.ts`, `supabase_community_posts.sql`, `sonner.tsx`.

#### 🚀 Principales Novedades
1. **Publicaciones Comunitarias en Tiempo Real (Supabase Realtime):**
   - Creación del esquema relacional `community_posts` con políticas de seguridad a nivel de fila (RLS - Row Level Security).
   - Capacidad para que los usuarios autenticados redacten y publiquen experiencias ecológicas, consejos y fotografías con persistencia inmediata en la nube.
2. **Sistema Interactivo de Reacciones Sociales:**
   - Incorporación de tres tipos de interacción ecológica:
     - 💚 **Me Gusta** (`react_like`)
     - 👏 **Aplausos** (`react_applause`)
     - 🌿 **Hoja Ecológica** (`react_leaf`)
   - Contadores en tiempo real que reflejan el respaldo de la comunidad a cada aporte.
3. **Mejoras Visuales y Retroalimentación (UI/UX):**
   - Integración de la biblioteca de notificaciones toast `Sonner` para alertar al usuario sobre el éxito en sus publicaciones.
   - Efecto dinámico de lluvia de confeti ecológico al interactuar o publicar.
   - Refactorización de tooltips dinámicos con `EcoTooltip` para evitar interferencias visuales en pantallas pequeñas.

---

### Versión 1.0.7 (08 de Octubre de 2026)
* **Código de Compilación (`versionCode`):** `2610082048`
* **Etiqueta / Tag:** `v1.0.7`
* **Identificadores Git:** App `0cbfca1` | Web `8b09fb0`
* **Componentes Afectados:** `Login.tsx`, `CommunityFeed.tsx`, `download-page/index.html`.

#### 🚀 Principales Novedades
1. **Flujo Integral de Restablecimiento de Contraseñas:**
   - Implementación completa del enlace "¿Olvidaste tu contraseña?" para recuperación desatendida.
   - Soporte tanto en la aplicación nativa Android como en la página web oficial alojada en GitHub Pages.
2. **Modal Interactivo de Recuperación con Validación en Tiempo Real:**
   - Captura de credenciales temporales emitidas por Supabase Auth (`access_token`, `refresh_token`).
   - Validación interactiva de seguridad:
     - Longitud mínima de 6 caracteres con indicador visual tipo semáforo.
     - Comprobación automática de coincidencia exacta entre la nueva contraseña y su confirmación.
     - Botón de alternancia de visibilidad (icono de ojo / ojo tachado) para verificación del texto.
3. **Estabilidad en Autenticación:**
   - Prevención de desincronización de sesiones previas al forzar el cierre de tokens caducados tras el cambio exitoso de credenciales.

---

### Mantenimiento de Seguridad (04 de Octubre de 2026)
* **Identificadores Git:** App `8848509` | Web `b603fa6`
* **Componentes Afectados:** `.gitignore`, `.env.example`, `supabase.ts`.

#### 🛡️ Acciones de Seguridad
- Eliminación de plantillas `.env.example` para prevenir la divulgación accidental de claves de API en repositorios públicos.
- Blindaje de las reglas de `.gitignore` en ambos proyectos (App móvil y Portal web de descarga) garantizando que ningún secreto de conexión a bases de datos o servicios de terceros sea indexado.

---

### Versión 1.0.6 (03 de Octubre de 2026)
* **Código de Compilación (`versionCode`):** `2610032058`
* **Etiqueta / Tag:** `v1.0.6`
* **Identificadores Git:** App `e6084c6` | Web `fc47fab`
* **Componentes Afectados:** `recyclingReportPdf.ts`, `RecyclingChartsSection.tsx`, `AndroidManifest.xml`, `file_paths.xml`.

#### 🚀 Principales Novedades
1. **Almacenamiento y Acceso Nativo al Sistema de Archivos Android:**
   - Integración de los plugins oficiales `@capacitor/filesystem` y `@capacitor/share`.
   - Conversión de reportes generados con `jsPDF` a formato Base64 para escritura directa en el almacenamiento privado del dispositivo (`Directory.Cache` / `Directory.Documents`).
2. **Apertura y Compartición mediante FileProvider:**
   - Configuración de `<provider>` con `androidx.core.content.FileProvider` en el manifiesto de Android.
   - Apertura automática del visor de PDF nativo del teléfono (Google Drive, Adobe Acrobat, visores de Samsung/Xiaomi) sin necesidad de exploradores de archivos externos.
   - Permite compartir el certificado ecológico directamente por WhatsApp, Correo Institucional, Telegram o Bluetooth.

---

### Versión 1.0.5 (03 de Octubre de 2026)
* **Código de Compilación (`versionCode`):** `2610032036`
* **Etiqueta / Tag:** `v1.0.5`
* **Identificadores Git:** App `c4cf93a` | Web `aab8480`
* **Componentes Afectados:** `RecyclingMapModal.tsx`, `mapa_urbe_croquis.png`.

#### 🚀 Principales Novedades
1. **Plano Oficial Arquitectónico de la URBE:**
   - Integración del mapa y croquis oficial de distribución del campus universitario de la Universidad Privada Dr. Rafael Belloso Chacín.
2. **Georreferenciación de Puntos Limpios:**
   - Visualización interactiva con pines de colores temáticos según el tipo de residuo:
     - 🟡 **Plásticos (PET):** Estaciones en Cafetería, Planta Baja de Bloques A y B.
     - 🔵 **Papel y Cartón:** Puntos en Biblioteca Central, Bloque C y Sala de Profesores.
     - ⚪ **Aluminio y Latas:** Pasillos centrales y cafetines secundarios.
     - 🔴 **Desechos Electrónicos:** Laboratorios de Informática y Bloque F.
   - Controles táctiles de acercamiento (zoom), desplazamiento panorámico y centrado sobre la ubicación seleccionada.

---

### Versión 1.0.4 (03 de Octubre de 2026)
* **Código de Compilación (`versionCode`):** `2610032015`
* **Etiqueta / Tag:** `v1.0.4`
* **Identificadores Git:** App `5a34534` | Web `2bc69dc`
* **Componentes Afectados:** `GreenMetricCard.tsx`, `PersonalStatsCharts.tsx`, `RecyclingChartsSection.tsx`, `BlockRecognitionModal.tsx`, `recyclingReportPdf.ts`, Carpeta nativa `android/`.

#### 🚀 Principales Novedades
1. **Alineación con Estándares UI GreenMetric:**
   - Módulo formal de indicadores ecológicos categorizados bajo los ejes oficiales del ranking mundial:
     - **SI (Setting & Infrastructure):** Conservación del entorno y espacios abiertos.
     - **EC (Energy & Climate Change):** Eficiencia energética y mitigación térmica.
     - **WS (Waste):** Reciclaje y gestión integral de residuos sólidos.
     - **WR (Water):** Preservación de recursos hídricos.
     - **TR (Transportation):** Movilidad peatonal y reducción de huella vehicular.
     - **ED (Education):** Fomento de la cultura ambiental estudiantil.
2. **Generación de Reportes y Certificados en PDF:**
   - Módulo autónomo en cliente mediante `jspdf` y `jspdf-autotable`.
   - Generación de informe foliado con datos del estudiante, total de kilogramos reciclados, equivalente en árboles salvados, CO₂ evitado y huella hídrica compensada.
3. **Módulo de Check-in y Reconocimiento de Bloques Universitarios:**
   - Sistema de registro de visitas a los diferentes bloques del campus (A, B, C, D, E, F y Rectorado).
   - Bonificación de puntos y experiencia al certificar presencia en zonas de bajo consumo energético.
4. **Gráficos Estadísticos Dinámicos:**
   - Visualización analítica con gráficos de barras, líneas y radar para comparar el reciclaje semanal, mensual y por tipo de material.
5. **Configuración Nativa Completa del Proyecto Android:**
   - Estructuración de paquetes nativos `com.ecourbe.biocampus`.
   - Generación de iconos adaptativos (`mipmap` ldpi, mdpi, hdpi, xhdpi, xxhdpi, xxxhdpi).
   - Pantallas de bienvenida (Splash Screens) responsivas diurnas y nocturnas.

---

### Versión 1.0.3 (30 de Septiembre de 2026)
* **Código de Compilación (`versionCode`):** `2609302104`
* **Etiqueta / Tag:** `v1.0.3`
* **Identificadores Git:** App `2b706a5` | Web `0a5ebdb`
* **Componentes Afectados:** `CommunityFeed.tsx`.

#### 🚀 Principales Novedades
- **Purga de Datos de Prueba:** Erradicación completa de publicaciones mock y usuarios prefabricados.
- **Validación Estricta:** La pantalla de comunidad solo muestra información vinculada a identidades reales registradas en la base de datos Supabase.

---

### Versión 1.0.2 (30 de Septiembre de 2026)
* **Código de Compilación (`versionCode`):** `2609302057`
* **Etiqueta / Tag:** `v1.0.2`
* **Identificadores Git:** App `eb2e648` | Web `b3fc62d`
* **Componentes Afectados:** `CommunityFeed.tsx`.

#### 🚀 Principales Novedades
- Incorporación de perfiles auténticos y contenidos representativos de la comunidad de estudiantes y profesores de URBE.
- Adecuación de formatos de fecha, avatares y descripciones institucionales.

---

### Parche de Consistencia (28 de Septiembre de 2026)
* **Código de Compilación (`versionCode`):** `2609281807`
* **Identificadores Git:** App `f23bb1d` | Web `f0a2fa5`
* **Componentes Afectados:** `Ranking.tsx`, `Dashboard.tsx`, `Recycling.tsx`, `Shop.tsx`.

#### 🚀 Correcciones Aplicadas
- **Cálculo de XP Global:** Corrección en el algoritmo de cálculo del ranking para garantizar que la experiencia total nunca disminuya al adquirir artículos en la tienda.
- **Diseño de Interfaz:** Ajuste de márgenes seguros (`safe-area-insets`) para evitar que la barra de navegación flotante se superponga con la barra de gestos de Android en teléfonos modernos.

---

### Versión 1.0.1 (19 de Septiembre de 2026)
* **Código de Compilación (`versionCode`):** `2609192008`
* **Etiqueta / Tag:** `v1.0.1`
* **Identificadores Git:** App `015754b`, `310910c`, `fa558bb` | Web `10be818`, `67739ce`
* **Componentes Afectados:** `version.ts`, `UpdateModal.tsx`, `DailyRewardModal.tsx`, `DuelModal.tsx`, `QRScannerModal.tsx`, `WeatherForecast.tsx`, `SeasonalLogoAccessory.tsx`.

#### 🚀 Principales Novedades
1. **Sistema Autónomo de Detección de Actualizaciones In-App:**
   - La aplicación consulta periódicamente el archivo `version.json` publicado en GitHub Pages.
   - Si detecta un `versionCode` superior, despliega una alerta no invasiva con notas de la versión y botón de descarga directa del APK.
2. **Mascotas Dinámicas en el Podio del Ranking:**
   - Los primeros 3 lugares de la tabla de clasificación exhiben su mascota ecológica equipada (tortuga, colibrí, árbol guardián).
3. **Módulo de Pronóstico del Clima del Campus URBE:**
   - Lectura de temperatura ambiental, índice de radiación UV y sensación térmica para orientar a los estudiantes sobre rutas peatonales con sombra.
4. **Mecánicas de Gamificación Adicionales:**
   - Modal de recompensa diaria acumulativa por racha de ingresos continuos (`DailyRewardModal`).
   - Modal de retos y duelos ecológicos cara a cara entre compañeros (`DuelModal`).
   - Escaneo de códigos QR en puntos ecológicos (`QRScannerModal`).
   - Integración de vibración háptica (`@capacitor/haptics`) al completar misiones y comprar en la tienda.

---

### Versión 1.0.0 (25 de Junio al 05 de Septiembre de 2026)
* **Código de Compilación (`versionCode`):** `2609052035`
* **Etiqueta / Tag:** `v1.0.0`
* **Identificadores Git:** App `774d394`, `b08ef20`, `d19afed`, `2be6ae9`, `3358c40`, `70a6cb8` | Web `9d55e16`

#### 🚀 Arquitectura y Funcionalidades Fundacionales
1. **Fundación del Proyecto:**
   - Estructuración con React 18, TypeScript, Vite y Tailwind CSS.
   - Configuración de Capacitor 6 para conversión en binario nativo Android.
2. **Estética Visual (Glassmorphism):**
   - Paleta de colores ecológica institucional: Verdes esmeralda, follaje, sombras suaves y efectos de desenfoque de fondo (*backdrop-filter*).
3. **Módulos Base:**
   - **Autenticación:** Registro e inicio de sesión con Supabase Auth.
   - **Inicio (Dashboard):** Resumen de XP, EcoCoins, nivel y misiones activas.
   - **Reciclaje:** Registro de botellas plásticas, latas, papel y vidrio con calculadora de equivalencias ecológicas.
   - **Áreas Verdes:** Catálogo de zonas botánicas de URBE, flora característica y registro de visitas.
   - **Rutas con Sombra:** Guía de pasillos techados y caminos con vegetación para transitar bajo el sol marabino.
   - **Tienda:** Catálogo de avatares, mascotas ecológicas y títulos de honor canjeables con EcoCoins.
   - **Ranking:** Tabla de clasificación por experiencia ganada.
   - **Ajustes y Onboarding:** Pantallas explicativas de bienvenida para nuevos usuarios.
4. **Infraestructura de Distribución:**
   - Creación del repositorio `biocampus-download` en GitHub Pages con código QR de descarga rápida del archivo APK compilado.

---

## 3. MATRIZ DE TRAZABILIDAD POR MÓDULO Y EJE GREENMETRIC

Esta matriz certifica cómo cada funcionalidad del sistema se vincula con los requerimientos académicos del proyecto y con los ejes internacionales de evaluación sustentable **UI GreenMetric**:

| Módulo de BioCampus | Eje UI GreenMetric | Funcionalidad Implementada | Versión de Introducción | Versión de Maduración / Cierre |
| :--- | :--- | :--- | :---: | :---: |
| **Reciclaje y Puntos Limpios** | **WS** (Waste / Residuos) | Registro de pesaje, cálculo de puntos, tipos de material | v1.0.0 | v1.0.4 (Gráficas) |
| **Plano y Mapa de Estaciones** | **WS** (Waste) & **SI** (Infraestructura) | Croquis arquitectónico URBE con pines de ubicación | v1.0.5 | v1.0.5 |
| **Certificados y Reportes PDF** | **WS** (Waste) & **ED** (Educación) | Generación foliada, guardado y compartición nativa | v1.0.4 | v1.0.6 (Capacitor Share) |
| **Áreas Verdes del Campus** | **SI** (Setting & Infrastructure) | Catálogo de flora, fichas botánicas y cuidado | v1.0.0 | v1.0.4 |
| **Reconocimiento de Bloques** | **SI** (Infraestructura) | Check-in presencial en Bloques A-F y Rectorado | v1.0.4 | v1.0.4 |
| **Rutas con Sombra y Clima** | **EC** (Energy & Climate Change) | Monitoreo meteorológico, índice UV y rutas protegidas | v1.0.0 | v1.0.1 (Clima en vivo) |
| **Feed Comunitario y Muro** | **ED** (Education) & Social | Publicaciones en tiempo real, fotos y reacciones | v1.0.2 | v1.0.8 (Supabase Realtime) |
| **Gamificación y Ranking** | **ED** (Education) | Sistema de XP, niveles, mascotas de podio, duelos QR | v1.0.0 | v1.0.1 (Duelos y Podio) |
| **Tienda Ecológica y Premios** | Transversal | Canje de EcoCoins por avatares y títulos de honor | v1.0.0 | v1.0.1 (XP histórica) |
| **Recuperación de Contraseña** | Seguridad y Plataforma | Flujo desatendido de reseteo en App y Web | v1.0.7 | v1.0.7 |
| **Actualizador Autónomo** | Mantenimiento y Calidad | Verificación automática de APKs con `version.json` | v1.0.1 | v1.0.8 |

---

## 4. STACK TECNOLÓGICO Y DEPENDENCIAS POR VERSIÓN

El software fue concebido bajo un estándar de alta eficiencia, bajo peso de instalación y compatibilidad cruzada:

### Frontend y Lógica de Aplicación
- **React:** `18.3.1` (Arquitectura basada en componentes funcionales y Hooks reactivos).
- **TypeScript:** `5.6.x` (Tipado estricto para modelos de datos ecológicos y DTOs).
- **Vite:** `6.x` (Entorno de construcción ultrarrápido con empaquetado optimizado).
- **Tailwind CSS:** `3.4.x` (Diseño atómico, utilidades de espaciado y estilos Glassmorphism).
- **Radix UI:** Primitivas accesibles para modales, tooltips, diálogos y acordeones.
- **Lucide React:** Iconografía vectorial estilizada y consistente.
- **Recharts:** Renderizado interactivo SVG de gráficos de barras y líneas para estadísticas.
- **jsPDF & jsPDF-AutoTable:** Motor cliente de renderizado vectorial de documentos PDF.
- **Canvas-Confetti:** Microinteracciones visuales de gamificación.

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
