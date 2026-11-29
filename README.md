# IPLACEX TechStore — Examen Programación de Componentes

Aplicación Web y Móvil híbrida desarrollada en **React 18** con **Bootstrap 5**, **React Router v6**, **Axios**, **Simple React Validator**, servicios cloud en tiempo real sobre **Google Firebase** (`Firestore Database`, `Firebase Authentication`, `Firebase Cloud Storage`) y empaquetado móvil Android mediante **Apache Cordova + Gradle**.

---

## 1. Cumplimiento de la Pauta de Evaluación

El proyecto está organizado en módulos independientes accesibles desde la barra de navegación principal para facilitar la evaluación individual de cada ejercicio solicitado en la rúbrica:

### Ejercicio 1 — Componentes, Props, State, Ciclo de Vida y Carrito (`/ejercicio-1` y `/producto/:id`)
- **Componente Padre de Clase (`src/components/ejercicio1/ListaProductos.jsx`)**:
  - Extiende `React.Component` e inicializa `this.state`.
  - Implementa explícitamente los métodos del ciclo de vida:
    - `componentDidMount()`: Suscribe en tiempo real (`onSnapshot`) a la colección `productos` de **Cloud Firestore**.
    - `componentDidUpdate(prevProps, prevState)`: Detecta cambios en el carrito, sincroniza el almacenamiento local y registra eventos en la consola educativa del ciclo de vida.
    - `componentWillUnmount()`: Libera la suscripción activa de Firestore para prevenir fugas de memoria.
  - Renderiza dinámicamente la colección de productos utilizando `map()`.
  - Administra y actualiza el carrito mediante `this.state` y `this.setState({})`, permitiendo además confirmar y guardar pedidos reales en la colección `pedidos` de **Cloud Firestore**.
- **Componente Hijo Funcional (`src/components/ejercicio1/ProductoItem.jsx`)**:
  - Recibe datos desde el padre mediante `props` (**Comunicación Padre -> Hijo**).
  - Emite eventos hacia el padre invocando callbacks (`onAgregarAlCarrito`) (**Comunicación Hijo -> Padre**).
- **Enrutamiento con y sin parámetros (`react-router-dom`)**:
  - Rutas estáticas: `/`, `/ejercicio-1`, `/ejercicio-2`, `/ejercicio-3`.
  - Ruta dinámica con parámetro: `/producto/:id` (`src/components/ejercicio1/DetalleProducto.jsx`), que utiliza `useParams()` para consultar el documento específico en Firestore.
- **Consumo HTTP externo (`axios`)**:
  - `src/services/indicadoresApi.js` consulta la API pública de `mindicador.cl/api/dolar` para calcular en vivo la equivalencia en USD de cada producto y del total del carrito.

### Ejercicio 2 — Formulario React Validado y Cloud Firestore (`/ejercicio-2`)
- **Componente (`src/components/ejercicio2/FormularioFirestore.jsx`)**:
  - Formulario controlado en React con manejo de estados de carga y limpieza.
  - Validaciones reactivas en español mediante **`simple-react-validator`** (paquete oficial en npm correspondiente a `react-simple-validator`): campos obligatorios (`required`), formato de correo (`email`), valores numéricos (`numeric`), longitudes mínimas/máximas (`min`/`max`) y aceptación de condiciones (`accepted`).
  - Persistencia inmediata en **Firebase Cloud Firestore** (colección `contactos`) mediante `addDoc()` y visualización en tiempo real (`onSnapshot`) con soporte de eliminación (`deleteDoc`).

### Ejercicio 3 — Bootstrap 5, Firebase Auth, Firebase Storage y APK Móvil (`/ejercicio-3`)
- **Componente (`src/components/ejercicio3/ModuloAuthStorageApk.jsx`)**:
  - Interfaz responsiva construida íntegramente con **Bootstrap 5** e íconos de **Bootstrap Icons**.
  - **Firebase Authentication**: Registro de nuevas cuentas (`createUserWithEmailAndPassword`), inicio de sesión (`signInWithEmailAndPassword`), cierre de sesión (`signOut`) y persistencia reactiva mediante `onAuthStateChanged`.
    - *Cuenta de demostración preconfigurada*: `estudiante@iplacex.cl` / `Iplacex2026!`
  - **Firebase Cloud Storage**: Carga real de imágenes y documentos al bucket `gs://react-iplacex-6efd8.firebasestorage.app` mediante `uploadBytesResumable()` con barra de progreso en tiempo real, obtención de URL pública (`getDownloadURL`) y galería sincronizada en Firestore (`archivos`).
  - **Android Studio + Gradle + Apache Cordova (APK Firmado)**:
    - Configuración híbrida en `cordova-android/config.xml` (`cl.iplacex.examen.componentes`).
    - Compilación del paquete de producción Android con Gradle y firma criptográfica de lanzamiento (`apksigner` esquemas v1 + v2 + v3), disponible para descarga directa en `/apk/iplacex-techstore-signed.apk`.

---

## 2. Estructura del Proyecto

```text
├── cordova-android/
│   └── config.xml                  # Configuración del contenedor móvil Apache Cordova (Android)
├── public/
│   ├── apk/
│   │   └── iplacex-techstore-signed.apk  # APK Android compilado con Gradle y firmado
│   └── _redirects                  # Regla SPA para enrutamiento en Netlify
├── src/
│   ├── components/
│   │   ├── ejercicio1/
│   │   │   ├── ListaProductos.jsx  # Componente Padre de Clase (state, setState, ciclo de vida, map)
│   │   │   ├── ProductoItem.jsx    # Componente Hijo Funcional (props y callbacks)
│   │   │   └── DetalleProducto.jsx # Vista dinámica con parámetro URL (:id)
│   │   ├── ejercicio2/
│   │   │   └── FormularioFirestore.jsx # Formulario validado con simple-react-validator + Firestore
│   │   ├── ejercicio3/
│   │   │   └── ModuloAuthStorageApk.jsx # Bootstrap 5 + Firebase Auth + Storage + Descarga APK
│   │   ├── inicio/
│   │   │   └── InicioExamen.jsx    # Panel resumen y estado Cloud en tiempo real
│   │   └── layout/
│   │       ├── NavbarPrincipal.jsx     # Navegación responsiva Bootstrap
│   │       └── FooterInstitucional.jsx # Componente Estático institucional
│   ├── services/
│   │   ├── firebase.js             # Inicialización real de Firebase (Firestore, Auth y Storage)
│   │   └── indicadoresApi.js       # Cliente HTTP Axios (API Dólar Observado)
│   ├── styles/
│   │   └── custom.css              # Estilos complementarios a Bootstrap 5
│   ├── App.jsx                     # Enrutador principal adaptativo (Web y Cordova)
│   └── main.jsx                    # Punto de entrada React 18
├── firestore.rules                 # Reglas de seguridad desplegadas en Cloud Firestore
├── storage.rules                   # Reglas de seguridad desplegadas en Firebase Storage
├── firebase.json                   # Configuración de despliegue Firebase
├── netlify.toml                    # Configuración automática de build y redirects para Netlify
├── package.json                    # Dependencias y scripts de construcción
└── vite.config.js                  # Configuración de empaquetado Vite
```

---

## 3. Instalación y Ejecución en Entorno Local

### Requisitos previos
- **Node.js** v18 o superior y **npm**.

### Pasos de ejecución
```bash
# 1. Instalar dependencias del proyecto
npm install

# 2. Iniciar servidor de desarrollo local (http://localhost:5173)
npm run dev

# 3. Generar compilación optimizada para producción Web (Netlify)
npm run build
```

---

## 4. Despliegue Web en Netlify

El repositorio incluye `netlify.toml` y `public/_redirects` preconfigurados:
1. Ingresar a **Netlify** -> **Add new site** -> **Import an existing project**.
2. Seleccionar el repositorio de **GitHub** (`componentes-exa`).
3. Verificar parámetros detectados automáticamente:
   - **Build command**: `npm run build`
   - **Publish directory**: `dist`
4. Presionar **Deploy site**.

---

## 5. Generación y Firma del APK Android (Cordova + Gradle)

Para regenerar el instalador móvil Android desde el código fuente:

```bash
# 1. Compilar aplicación React con rutas relativas y modo Cordova
npm run build:cordova

# 2. Copiar artefactos web hacia cordova-android/www y compilar APK Release con Gradle
cd cordova-android
npx cordova platform add android
npx cordova build android --release -- --packageType=apk

# 3. Alinear (zipalign) y firmar (apksigner) con Keystore RSA 2048-bit
zipalign -v -p 4 platforms/android/app/build/outputs/apk/release/app-release-unsigned.apk app-aligned.apk
apksigner sign --ks release-iplacex.keystore --out ../public/apk/iplacex-techstore-signed.apk app-aligned.apk
apksigner verify --verbose ../public/apk/iplacex-techstore-signed.apk
```
