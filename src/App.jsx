/**
 * Componente Raíz de la Aplicación: App
 *
 * Responsabilidades arquitectónicas:
 * - Configura el enrutamiento con `react-router-dom` (rutas sin parámetros `/`, `/ejercicio-1`,
 *   `/ejercicio-2`, `/ejercicio-3` y ruta dinámica con parámetro `/producto/:id`).
 * - Selecciona automáticamente `HashRouter` cuando corre empaquetado en Android Cordova (`file://`)
 *   y `BrowserRouter` cuando corre en Web (`localhost` o Netlify), garantizando compatibilidad total.
 * - Mantiene el estado compartido de autenticación Firebase (`onAuthStateChanged`), el indicador
 *   económico obtenido por HTTP (`axios`) y la persistencia del carrito de compras.
 */
import React, { useEffect, useState } from 'react';
import { BrowserRouter, HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './services/firebase';
import { obtenerIndicadorDolar } from './services/indicadoresApi';

import NavbarPrincipal from './components/layout/NavbarPrincipal';
import FooterInstitucional from './components/layout/FooterInstitucional';
import InicioExamen from './components/inicio/InicioExamen';
import ListaProductos from './components/ejercicio1/ListaProductos';
import DetalleProducto from './components/ejercicio1/DetalleProducto';
import FormularioFirestore from './components/ejercicio2/FormularioFirestore';
import ModuloAuthStorageApk from './components/ejercicio3/ModuloAuthStorageApk';

const CLAVE_STORAGE_CARRITO = 'iplacex_examen_carrito_v1';

function EnrutadorAdaptativo({ children }) {
  const usarHash =
    import.meta.env.VITE_CORDOVA === 'true' ||
    (typeof window !== 'undefined' &&
      (window.location.protocol === 'file:' || Boolean(window.cordova)));
  return usarHash ? <HashRouter>{children}</HashRouter> : <BrowserRouter>{children}</BrowserRouter>;
}

function App() {
  const [usuarioActual, setUsuarioActual] = useState(null);
  const [indicadorDolar, setIndicadorDolar] = useState(null);
  const [errorDolar, setErrorDolar] = useState(false);

  const [carritoGlobal, setCarritoGlobal] = useState(() => {
    try {
      const guardado = localStorage.getItem(CLAVE_STORAGE_CARRITO);
      return guardado ? JSON.parse(guardado) : [];
    } catch {
      return [];
    }
  });

  // Suscripción al estado real de sesión en Firebase Authentication
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUsuarioActual(user);
    });
    return () => unsubscribe();
  }, []);

  // Consulta HTTP con Axios al iniciar la aplicación
  useEffect(() => {
    obtenerIndicadorDolar()
      .then((datos) => {
        setIndicadorDolar(datos);
        setErrorDolar(false);
      })
      .catch(() => {
        setErrorDolar(true);
      });
  }, []);

  // Sincronización del carrito en localStorage
  const actualizarCarritoGlobal = (nuevoCarrito) => {
    setCarritoGlobal(nuevoCarrito);
    try {
      localStorage.setItem(CLAVE_STORAGE_CARRITO, JSON.stringify(nuevoCarrito));
    } catch {
      // Ignorar si almacenamiento local está restringido
    }
  };

  // Permite añadir productos desde la vista DetalleProducto (/producto/:id)
  const agregarProductoDesdeDetalle = (producto) => {
    const copia = [...carritoGlobal];
    const idx = copia.findIndex((i) => i.id === producto.id);
    if (idx >= 0) {
      if (copia[idx].cantidad < (producto.stock || 99)) {
        copia[idx] = { ...copia[idx], cantidad: copia[idx].cantidad + 1 };
      }
    } else {
      copia.push({
        id: producto.id,
        nombre: producto.nombre,
        precio: Number(producto.precio || 0),
        imagen: producto.imagen,
        sku: producto.sku,
        stock: producto.stock || 99,
        cantidad: 1
      });
    }
    actualizarCarritoGlobal(copia);
  };

  const totalItemsCarrito = carritoGlobal.reduce((acc, item) => acc + item.cantidad, 0);

  return (
    <EnrutadorAdaptativo>
      <div className="d-flex flex-column min-vh-100">
        <NavbarPrincipal
          totalItemsCarrito={totalItemsCarrito}
          usuarioActual={usuarioActual}
        />

        <main className="flex-grow-1">
          <Routes>
            {/* Ruta de inicio sin parámetros */}
            <Route
              path="/"
              element={
                <InicioExamen
                  indicadorDolar={indicadorDolar}
                  errorDolar={errorDolar}
                  usuarioActual={usuarioActual}
                />
              }
            />

            {/* Ejercicio 1: Lista de Productos (Padre de Clase + Hijo Funcional + Carrito) */}
            <Route
              path="/ejercicio-1"
              element={
                <ListaProductos
                  carritoInicial={carritoGlobal}
                  onActualizarCarritoGlobal={actualizarCarritoGlobal}
                  indicadorDolar={indicadorDolar}
                  usuarioActual={usuarioActual}
                />
              }
            />

            {/* Enrutamiento con parámetros (:id) */}
            <Route
              path="/producto/:id"
              element={
                <DetalleProducto
                  onAgregarAlCarritoGlobal={agregarProductoDesdeDetalle}
                  indicadorDolar={indicadorDolar}
                />
              }
            />

            {/* Ejercicio 2: Formulario validado + Cloud Firestore */}
            <Route
              path="/ejercicio-2"
              element={<FormularioFirestore usuarioActual={usuarioActual} />}
            />

            {/* Ejercicio 3: Bootstrap + Firebase Auth + Firebase Storage + APK */}
            <Route
              path="/ejercicio-3"
              element={<ModuloAuthStorageApk usuarioActual={usuarioActual} />}
            />

            {/* Redirección segura ante rutas inexistentes */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        <FooterInstitucional />
      </div>
    </EnrutadorAdaptativo>
  );
}

export default App;
