/**
 * Componente Funcional Dinámico: InicioExamen
 * Panel principal del Examen que resume el estado en vivo de Firebase (Firestore + Auth)
 * y el consumo HTTP mediante Axios, permitiendo evaluar cada ejercicio por separado.
 */
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { collection, getCountFromServer } from 'firebase/firestore';
import { db } from '../../services/firebase';

function InicioExamen({ indicadorDolar, errorDolar, usuarioActual }) {
  const [metricas, setMetricas] = useState({
    productos: 0,
    contactos: 0,
    pedidos: 0,
    archivos: 0,
    cargando: true
  });

  useEffect(() => {
    let activo = true;
    async function cargarMetricasFirestore() {
      try {
        const [prodSnap, contSnap, pedSnap, archSnap] = await Promise.all([
          getCountFromServer(collection(db, 'productos')),
          getCountFromServer(collection(db, 'contactos')),
          getCountFromServer(collection(db, 'pedidos')),
          getCountFromServer(collection(db, 'archivos'))
        ]);
        if (activo) {
          setMetricas({
            productos: prodSnap.data().count,
            contactos: contSnap.data().count,
            pedidos: pedSnap.data().count,
            archivos: archSnap.data().count,
            cargando: false
          });
        }
      } catch {
        if (activo) setMetricas((prev) => ({ ...prev, cargando: false }));
      }
    }
    cargarMetricasFirestore();
    return () => {
      activo = false;
    };
  }, []);

  return (
    <div className="container py-4">
      {/* Banner principal */}
      <div className="hero-banner p-4 p-md-5 mb-4 shadow">
        <div className="row align-items-center gy-4">
          <div className="col-lg-8">
            <span className="badge bg-info text-dark fw-semibold mb-2">
              EXAMEN FINAL • PROGRAMACIÓN DE COMPONENTES
            </span>
            <h1 className="display-6 fw-bold mb-3">
              Aplicación Web y Móvil React con Servicios Cloud Firebase
            </h1>
            <p className="lead mb-4 text-light opacity-90">
              Proyecto integral conectado en tiempo real a <strong>Google Firebase</strong>{' '}
              (Firestore Database, Authentication y Cloud Storage), consumo HTTP con{' '}
              <strong>Axios</strong>, validaciones con <strong>Simple React Validator</strong>,
              estilizado con <strong>Bootstrap 5</strong> y empaquetado móvil Android con{' '}
              <strong>Apache Cordova</strong>.
            </p>
            <div className="d-flex flex-wrap gap-2">
              <Link to="/ejercicio-1" className="btn btn-info fw-semibold px-4">
                <i className="bi bi-play-circle-fill me-2"></i>Ir al Ejercicio 1
              </Link>
              <Link to="/ejercicio-2" className="btn btn-outline-light px-4">
                Ir al Ejercicio 2
              </Link>
              <Link to="/ejercicio-3" className="btn btn-outline-light px-4">
                Ir al Ejercicio 3
              </Link>
            </div>
          </div>

          {/* Tarjeta de estado Cloud y HTTP en vivo */}
          <div className="col-lg-4">
            <div className="card bg-white text-dark border-0 shadow-sm">
              <div className="card-body">
                <h6 className="fw-bold text-primary mb-3 d-flex align-items-center justify-content-between">
                  <span>
                    <i className="bi bi-cloud-check-fill me-2"></i>Estado Cloud en Vivo
                  </span>
                  <span className="badge bg-success">Conectado</span>
                </h6>
                <ul className="list-group list-group-flush small">
                  <li className="list-group-item px-0 d-flex justify-content-between">
                    <span>Catálogo en Firestore:</span>
                    <strong>{metricas.cargando ? '...' : `${metricas.productos} productos`}</strong>
                  </li>
                  <li className="list-group-item px-0 d-flex justify-content-between">
                    <span>Formularios guardados:</span>
                    <strong>{metricas.cargando ? '...' : `${metricas.contactos} registros`}</strong>
                  </li>
                  <li className="list-group-item px-0 d-flex justify-content-between">
                    <span>Pedidos procesados:</span>
                    <strong>{metricas.cargando ? '...' : `${metricas.pedidos} órdenes`}</strong>
                  </li>
                  <li className="list-group-item px-0 d-flex justify-content-between">
                    <span>Archivos en Storage:</span>
                    <strong>{metricas.cargando ? '...' : `${metricas.archivos} archivos`}</strong>
                  </li>
                  <li className="list-group-item px-0 d-flex justify-content-between">
                    <span>Dólar (Axios API):</span>
                    <strong>
                      {indicadorDolar
                        ? `$${indicadorDolar.valor.toLocaleString('es-CL')} CLP`
                        : errorDolar
                          ? 'Sin conexión externa'
                          : 'Consultando...'}
                    </strong>
                  </li>
                  <li className="list-group-item px-0 d-flex justify-content-between">
                    <span>Sesión Firebase Auth:</span>
                    <strong className={usuarioActual ? 'text-success' : 'text-muted'}>
                      {usuarioActual ? 'Activa' : 'Invitado'}
                    </strong>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Módulos de evaluación separada por Ejercicio */}
      <h4 className="fw-bold mb-3">
        <i className="bi bi-journal-check text-primary me-2"></i>
        Evaluación por Ejercicio según Pauta
      </h4>
      <div className="row g-4">
        {/* Ejercicio 1 */}
        <div className="col-md-4">
          <div className="card h-100 border-0 shadow-sm card-hover">
            <div className="card-body d-flex flex-column">
              <div className="d-flex align-items-center justify-content-between mb-3">
                <span className="badge bg-primary px-3 py-2">EJERCICIO 1</span>
                <i className="bi bi-cart-check fs-3 text-primary"></i>
              </div>
              <h5 className="card-title fw-bold">Componentes, Props, State y Carrito</h5>
              <ul className="small text-secondary ps-3 mb-4 flex-grow-1">
                <li>
                  Componente Padre de Clase (<code>ListaProductos</code>) con métodos del ciclo de
                  vida (<code>componentDidMount</code>, <code>componentDidUpdate</code>,{' '}
                  <code>componentWillUnmount</code>).
                </li>
                <li>
                  Componente Hijo Funcional (<code>ProductoItem</code>) renderizado dinámicamente
                  con <code>map()</code>.
                </li>
                <li>Comunicación Padre-Hijo (props) e Hijo-Padre (callbacks de eventos).</li>
                <li>
                  Actualización del carrito usando <code>this.state</code> y{' '}
                  <code>this.setState(&#123;&#125;)</code> + rutas con parámetros (
                  <code>/producto/:id</code>).
                </li>
              </ul>
              <Link to="/ejercicio-1" className="btn btn-primary w-100">
                Abrir Ejercicio 1 <i className="bi bi-arrow-right ms-1"></i>
              </Link>
            </div>
          </div>
        </div>

        {/* Ejercicio 2 */}
        <div className="col-md-4">
          <div className="card h-100 border-0 shadow-sm card-hover">
            <div className="card-body d-flex flex-column">
              <div className="d-flex align-items-center justify-content-between mb-3">
                <span className="badge bg-success px-3 py-2">EJERCICIO 2</span>
                <i className="bi bi-database-fill-check fs-3 text-success"></i>
              </div>
              <h5 className="card-title fw-bold">Formulario Validado y Cloud Firestore</h5>
              <ul className="small text-secondary ps-3 mb-4 flex-grow-1">
                <li>Formulario controlado en React con manejo de eventos y estados de envío.</li>
                <li>
                  Validaciones reactivas en español mediante{' '}
                  <code>simple-react-validator</code> (campos obligatorios, formato email, teléfono,
                  longitud mínima y numéricos).
                </li>
                <li>
                  Persistencia directa y listado en tiempo real desde{' '}
                  <strong>Firebase Firestore Database</strong> (colección <code>contactos</code>).
                </li>
              </ul>
              <Link to="/ejercicio-2" className="btn btn-success w-100">
                Abrir Ejercicio 2 <i className="bi bi-arrow-right ms-1"></i>
              </Link>
            </div>
          </div>
        </div>

        {/* Ejercicio 3 */}
        <div className="col-md-4">
          <div className="card h-100 border-0 shadow-sm card-hover">
            <div className="card-body d-flex flex-column">
              <div className="d-flex align-items-center justify-content-between mb-3">
                <span className="badge bg-warning text-dark px-3 py-2">EJERCICIO 3</span>
                <i className="bi bi-phone-fill fs-3 text-warning"></i>
              </div>
              <h5 className="card-title fw-bold">Bootstrap, Auth, Storage y APK</h5>
              <ul className="small text-secondary ps-3 mb-4 flex-grow-1">
                <li>Interfaz responsiva estilizada íntegramente con Bootstrap 5.</li>
                <li>
                  <strong>Firebase Authentication</strong> real (Registro, Login y Logout con
                  correo y contraseña).
                </li>
                <li>
                  <strong>Firebase Cloud Storage</strong> real (Subida de archivos con barra de
                  progreso, previsualización y URL pública).
                </li>
                <li>
                  Empaquetado móvil híbrido con <strong>Apache Cordova + Gradle</strong> y APK
                  firmado para Android.
                </li>
              </ul>
              <Link to="/ejercicio-3" className="btn btn-warning text-dark fw-semibold w-100">
                Abrir Ejercicio 3 <i className="bi bi-arrow-right ms-1"></i>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default InicioExamen;
