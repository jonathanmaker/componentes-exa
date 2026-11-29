/**
 * Servicio central de conexión con Google Firebase (Proyecto real: react-iplacex-6efd8)
 * Integra:
 *  1. Cloud Firestore Database (Catálogo de productos, pedidos del carrito, formulario de contacto y metadatos de archivos)
 *  2. Firebase Authentication (Registro e inicio de sesión con Email/Password)
 *  3. Firebase Cloud Storage (Almacenamiento real de imágenes y documentos en la nube)
 */
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getStorage } from 'firebase/storage';

// Configuración oficial de la aplicación Web registrada en Firebase Console
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyA9blgfCn17i1d27MajHvqXEaN8JMh2xnQ',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'react-iplacex-6efd8.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'react-iplacex-6efd8',
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'react-iplacex-6efd8.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '1085625012439',
  appId:
    import.meta.env.VITE_FIREBASE_APP_ID || '1:1085625012439:web:1eeaa25f798d5216ce6092'
};

// Inicialización de la instancia principal de Firebase
export const app = initializeApp(firebaseConfig);

// Exportación de servicios individuales requeridos en los Ejercicios 1, 2 y 3
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);

export default app;
