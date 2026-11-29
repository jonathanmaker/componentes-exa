# IPLACEX TechStore — Examen Programación de Componentes

Aplicación Web y Móvil híbrida desarrollada en **React 18** con **Bootstrap 5**, **React Router v6**, **Axios**, **Simple React Validator**, servicios cloud en tiempo real sobre **Google Firebase** (`Firestore Database`, `Firebase Authentication`, `Firebase Cloud Storage`) y empaquetado móvil Android mediante **Apache Cordova + Gradle**.

---

## Enlaces Oficiales de Entrega

| Recurso | URL Pública |
| :--- | :--- |
| **Repositorio GitHub (`main`)** | https://github.com/jonathanmaker/componentes-exa |
| **Aplicación Web en Producción (Netlify)** | https://componentes-exa-iplacex.netlify.app/ |
| **Descarga Directa APK Android Firmado** | https://componentes-exa-iplacex.netlify.app/apk/iplacex-techstore-signed.apk |

### Acceso directo para evaluar cada ejercicio por separado
- **Panel de Inicio y Estado Cloud en Vivo**: https://componentes-exa-iplacex.netlify.app/
- **Ejercicio 1 (Catálogo, Padre/Hijo, `map()`, `this.setState`)**: https://componentes-exa-iplacex.netlify.app/ejercicio-1
- **Ejercicio 1 (Ruta dinámica con parámetro `:id`)**: https://componentes-exa-iplacex.netlify.app/producto/prod-notebook-pro
- **Ejercicio 2 (Formulario + `simple-react-validator` + Firestore)**: https://componentes-exa-iplacex.netlify.app/ejercicio-2
- **Ejercicio 3 (Bootstrap 5 + Firebase Auth + Storage + APK)**: https://componentes-exa-iplacex.netlify.app/ejercicio-3
  - *Credenciales de demostración Firebase Auth*: `estudiante@iplacex.cl` / `Iplacex2026!`

---

## 1. Evaluación Separada por Ejercicio según Pauta

![Panel de Inicio y Estado Cloud](docs/capturas/01-inicio-estado-cloud.png)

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
  - Rutas sin parámetros: `/`, `/ejercicio-1`, `/ejercicio-2`, `/ejercicio-3`.
  - Ruta dinámica con parámetro: `/producto/:id` (`src/components/ejercicio1/DetalleProducto.jsx`), que utiliza `useParams()` para consultar el documento específico en Firestore.
- **Consumo HTTP externo (`axios`)**:
  - `src/services/indicadoresApi.js` consulta la API pública de `mindicador.cl/api/dolar` para calcular en vivo la equivalencia en USD de cada producto y del total del carrito.

![Ejercicio 1 Catálogo y Carrito](docs/capturas/02-ejercicio1-catalogo-y-carrito.png)

![Ejercicio 1 Ruta con Parámetro](docs/capturas/03-ejercicio1-detalle-ruta-parametro.png)

---

### Ejercicio 2 — Formulario React Validado y Cloud Firestore (`/ejercicio-2`)
- **Componente (`src/components/ejercicio2/FormularioFirestore.jsx`)**:
  - Formulario controlado en React con manejo de estados de carga y limpieza.
  - Validaciones reactivas en español mediante **`simple-react-validator`** (paquete oficial en npm correspondiente a `react-simple-validator`): campos obligatorios (`required`), formato de correo (`email`), valores numéricos (`numeric`), longitudes mínimas/máximas (`min`/`max`) y aceptación de condiciones (`accepted`).
  - Persistencia inmediata en **Firebase Cloud Firestore** (colección `contactos`) mediante `addDoc()` y visualización en tiempo real (`onSnapshot`) con soporte de eliminación (`deleteDoc`).

![Ejercicio 2 Validaciones Activas](docs/capturas/04-ejercicio2-validaciones-activas.png)

![Ejercicio 2 Guardado en Firestore](docs/capturas/05-ejercicio2-guardado-firestore.png)

---

### Ejercicio 3 — Bootstrap 5, Firebase Auth, Firebase Storage y APK Móvil (`/ejercicio-3`)
- **Componente (`src/components/ejercicio3/ModuloAuthStorageApk.jsx`)**:
  - Interfaz responsiva construida íntegramente con **Bootstrap 5** e íconos de **Bootstrap Icons**.
  - **Firebase Authentication**: Registro de nuevas cuentas (`createUserWithEmailAndPassword`), inicio de sesión (`signInWithEmailAndPassword`), cierre de sesión (`signOut`) y persistencia reactiva mediante `onAuthStateChanged`.
  - **Firebase Cloud Storage**: Carga real de imágenes y documentos al bucket `gs://react-iplacex-6efd8.firebasestorage.app` mediante `uploadBytesResumable()` con barra de progreso en tiempo real, obtención de URL pública (`getDownloadURL`) y galería sincronizada en Firestore (`archivos`).
  - **Android Studio + Gradle + Apache Cordova (APK Firmado)**:
    - Configuración híbrida en `cordova-android/config.xml` (`cl.iplacex.examen.componentes`, Target SDK Android 34).
    - Compilación del paquete Release con Gradle 8.7 y firma criptográfica de lanzamiento (`apksigner` esquemas v2 + v3), disponible para descarga directa en `/apk/iplacex-techstore-signed.apk`.

![Ejercicio 3 Auth, Storage y APK](docs/capturas/06-ejercicio3-auth-storage-apk.png)

---

## 2. Estructura del Proyecto

```text
├── cordova-android/
│   ├── config.xml                  # Configuración del contenedor móvil Apache Cordova (Android)
│   └── package.json                # Metadatos del paquete híbrido cl.iplacex.examen.componentes
├── docs/
│   └── capturas/                   # Evidencias visuales reales de los 3 ejercicios en producción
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

```bash
# 1. Instalar dependencias del proyecto
npm install

# 2. Iniciar servidor de desarrollo local (http://localhost:5173)
npm run dev

# 3. Generar compilación optimizada para producción Web (Netlify)
npm run build
```

---

## 4. Generación y Firma del APK Android (Cordova + Gradle)

```bash
# 1. Compilar aplicación React con rutas relativas y modo Cordova
npm run build:cordova

# 2. Preparar plataforma Android y compilar Release APK con Gradle Wrapper
cd cordova-android
npx cordova prepare android
cd platforms/android
./gradlew assembleRelease --no-daemon

# 3. Alinear (zipalign) y firmar (apksigner) con Keystore RSA 2048-bit
zipalign -v -p 4 app/build/outputs/apk/release/app-release-unsigned.apk app-aligned.apk
apksigner sign --ks ../../release-iplacex.keystore --out ../../../public/apk/iplacex-techstore-signed.apk app-aligned.apk
apksigner verify --verbose ../../../public/apk/iplacex-techstore-signed.apk
```
