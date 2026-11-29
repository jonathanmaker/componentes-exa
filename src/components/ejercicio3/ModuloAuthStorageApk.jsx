/**
 * EJERCICIO 3 - Bootstrap 5, Firebase Authentication, Firebase Cloud Storage y Empaquetado APK
 *
 * Cumplimiento estricto de los requisitos del Ejercicio 3:
 * 1. Formularios, tarjetas, barras de progreso y grillas estilizados con Bootstrap 5.
 * 2. Autenticación real con Firebase Authentication (`createUserWithEmailAndPassword`,
 *    `signInWithEmailAndPassword`, `signOut`, `updateProfile`).
 * 3. Subida y gestión real de archivos/imágenes en Firebase Cloud Storage
 *    (`uploadBytesResumable`, `getDownloadURL`, `deleteObject`) sincronizada con Firestore (`archivos`).
 * 4. Panel de información técnica y descarga directa del APK Android compilado y firmado con Apache Cordova + Gradle.
 */
import React, { useState, useEffect, useRef } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile
} from 'firebase/auth';
import { ref, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage';
import {
  collection,
  addDoc,
  onSnapshot,
  deleteDoc,
  doc,
  query,
  orderBy,
  serverTimestamp
} from 'firebase/firestore';
import { auth, storage, db } from '../../services/firebase';

function traducirErrorFirebaseAuth(codigo) {
  switch (codigo) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Correo electrónico o contraseña incorrectos.';
    case 'auth/email-already-in-use':
      return 'Este correo electrónico ya está registrado en Firebase Auth. Inicie sesión.';
    case 'auth/weak-password':
      return 'La contraseña debe tener al menos 6 caracteres.';
    case 'auth/invalid-email':
      return 'El formato del correo electrónico no es válido.';
    default:
      return `Error de autenticación (${codigo || 'desconocido'}).`;
  }
}

function ModuloAuthStorageApk({ usuarioActual }) {
  // Estados de Firebase Auth
  const [modoRegistro, setModoRegistro] = useState(false);
  const [nombreUsuario, setNombreUsuario] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [procesandoAuth, setProcesandoAuth] = useState(false);
  const [mensajeAuth, setMensajeAuth] = useState(null);

  // Estados de Firebase Storage
  const [tituloArchivo, setTituloArchivo] = useState('');
  const [archivoSeleccionado, setArchivoSeleccionado] = useState(null);
  const [progresoSubida, setProgresoSubida] = useState(0);
  const [subiendo, setSubiendo] = useState(false);
  const [mensajeStorage, setMensajeStorage] = useState(null);
  const [archivosNube, setArchivosNube] = useState([]);
  const [cargandoArchivos, setCargandoArchivos] = useState(true);

  const inputFileRef = useRef(null);
  const esEntornoCordova =
    import.meta.env.VITE_CORDOVA === 'true' ||
    (typeof window !== 'undefined' &&
      (Boolean(window.cordova) || window.location.protocol === 'file:'));

  // Escucha en tiempo real de archivos registrados en Storage + Firestore
  useEffect(() => {
    const q = query(collection(db, 'archivos'), orderBy('fechaTimestamp', 'desc'));
    const unsub = onSnapshot(
      q,
      (snap) => {
        setArchivosNube(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        setCargandoArchivos(false);
      },
      () => setCargandoArchivos(false)
    );
    return () => unsub();
  }, []);

  const manejarSubmitAuth = async (e) => {
    e.preventDefault();
    setMensajeAuth(null);

    if (!email.trim() || !password) {
      setMensajeAuth({ tipo: 'warning', texto: 'Ingrese su correo y contraseña.' });
      return;
    }

    setProcesandoAuth(true);
    try {
      if (modoRegistro) {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        if (nombreUsuario.trim()) {
          await updateProfile(cred.user, { displayName: nombreUsuario.trim() });
        }
        setMensajeAuth({
          tipo: 'success',
          texto: `Cuenta creada e iniciada exitosamente: ${cred.user.email}`
        });
      } else {
        const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
        setMensajeAuth({
          tipo: 'success',
          texto: `Bienvenido nuevamente, ${cred.user.email}`
        });
      }
      setPassword('');
    } catch (error) {
      setMensajeAuth({
        tipo: 'danger',
        texto: traducirErrorFirebaseAuth(error.code)
      });
    } finally {
      setProcesandoAuth(false);
    }
  };

  const manejarCerrarSesion = async () => {
    await signOut(auth);
    setMensajeAuth({ tipo: 'info', texto: 'Sesión cerrada correctamente.' });
  };

  const cargarCredencialesDemo = () => {
    setModoRegistro(false);
    setEmail('estudiante@iplacex.cl');
    setPassword('Iplacex2026!');
    setMensajeAuth({
      tipo: 'info',
      texto: 'Credenciales de demostración cargadas. Presione "Iniciar Sesión".'
    });
  };

  const manejarSubidaStorage = (e) => {
    e.preventDefault();
    setMensajeStorage(null);

    if (!usuarioActual) {
      setMensajeStorage({
        tipo: 'warning',
        texto: 'Inicie sesión en el panel de Firebase Auth para asociar y subir su archivo.'
      });
      return;
    }

    if (!archivoSeleccionado) {
      setMensajeStorage({
        tipo: 'warning',
        texto: 'Seleccione una imagen o documento desde su equipo antes de subir.'
      });
      return;
    }

    const nombreSeguro = archivoSeleccionado.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const rutaStorage = `examen-evidencias/${Date.now()}_${nombreSeguro}`;
    const referenciaArchivo = ref(storage, rutaStorage);

    setSubiendo(true);
    setProgresoSubida(0);

    const tareaSubida = uploadBytesResumable(referenciaArchivo, archivoSeleccionado, {
      customMetadata: {
        subidoPor: usuarioActual.email,
        uid: usuarioActual.uid
      }
    });

    tareaSubida.on(
      'state_changed',
      (snapshot) => {
        const porcentaje = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
        setProgresoSubida(porcentaje);
      },
      (error) => {
        setSubiendo(false);
        setMensajeStorage({
          tipo: 'danger',
          texto: 'Error al subir archivo a Firebase Storage: ' + error.message
        });
      },
      async () => {
        try {
          const urlDescarga = await getDownloadURL(tareaSubida.snapshot.ref);
          await addDoc(collection(db, 'archivos'), {
            titulo: tituloArchivo.trim() || archivoSeleccionado.name,
            nombreOriginal: archivoSeleccionado.name,
            tipoMime: archivoSeleccionado.type || 'application/octet-stream',
            tamanoKB: Math.max(1, Math.round(archivoSeleccionado.size / 1024)),
            rutaStorage,
            urlDescarga,
            subidoPor: usuarioActual.email,
            uid: usuarioActual.uid,
            fechaTexto: new Date().toLocaleString('es-CL'),
            fechaTimestamp: Date.now(),
            creadoEn: serverTimestamp()
          });

          setSubiendo(false);
          setProgresoSubida(100);
          setTituloArchivo('');
          setArchivoSeleccionado(null);
          if (inputFileRef.current) inputFileRef.current.value = '';
          setMensajeStorage({
            tipo: 'success',
            texto: '¡Archivo subido a Firebase Cloud Storage y sincronizado con éxito!'
          });
        } catch (errMeta) {
          setSubiendo(false);
          setMensajeStorage({
            tipo: 'danger',
            texto: 'Archivo subido pero falló el registro de metadatos: ' + errMeta.message
          });
        }
      }
    );
  };

  const manejarEliminarArchivo = async (item) => {
    try {
      if (item.rutaStorage) {
        const fileRef = ref(storage, item.rutaStorage);
        await deleteObject(fileRef).catch(() => {});
      }
      await deleteDoc(doc(db, 'archivos', item.id));
    } catch (error) {
      setMensajeStorage({
        tipo: 'danger',
        texto: 'No se pudo eliminar el archivo: ' + error.message
      });
    }
  };

  return (
    <div className="container py-4">
      <div className="mb-4">
        <span className="badge bg-warning text-dark mb-1">
          EJERCICIO 3 • BOOTSTRAP, FIREBASE AUTH, STORAGE Y APK MÓVIL
        </span>
        <h2 className="fw-bold mb-0">Autenticación, Almacenamiento Cloud y Versión Android</h2>
        <p className="text-secondary small mb-0">
          Estilizado con <strong>Bootstrap 5</strong>, integrado con{' '}
          <strong>Firebase Authentication</strong> y <strong>Firebase Storage</strong> (bucket{' '}
          <code>react-iplacex-6efd8.firebasestorage.app</code>), más empaquetado híbrido{' '}
          <strong>Apache Cordova APK</strong>.
        </p>
      </div>

      <div className="row g-4 mb-4">
        {/* Columna 1: Firebase Authentication */}
        <div className="col-lg-5">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-header bg-dark text-white py-3 d-flex justify-content-between align-items-center">
              <h5 className="mb-0 fw-bold">
                <i className="bi bi-person-badge-fill text-info me-2"></i>
                Firebase Authentication
              </h5>
              <span className={`badge ${usuarioActual ? 'bg-success' : 'bg-secondary'}`}>
                {usuarioActual ? 'Conectado' : 'Sin sesión'}
              </span>
            </div>

            <div className="card-body p-4">
              {mensajeAuth && (
                <div className={`alert alert-${mensajeAuth.tipo} small`}>{mensajeAuth.texto}</div>
              )}

              {usuarioActual ? (
                <div className="text-center py-3">
                  <div
                    className="rounded-circle bg-success bg-opacity-10 text-success d-inline-flex align-items-center justify-content-center mb-3"
                    style={{ width: '72px', height: '72px' }}
                  >
                    <i className="bi bi-person-check-fill fs-1"></i>
                  </div>
                  <h5 className="fw-bold mb-1">
                    {usuarioActual.displayName || 'Usuario Autenticado'}
                  </h5>
                  <p className="text-muted small mb-3">{usuarioActual.email}</p>

                  <div className="bg-light rounded p-3 text-start small mb-4 border">
                    <div className="mb-1">
                      <strong>UID Firebase:</strong> <code>{usuarioActual.uid}</code>
                    </div>
                    <div>
                      <strong>Proveedor:</strong> Email / Password (Identity Platform)
                    </div>
                  </div>

                  <button
                    type="button"
                    className="btn btn-outline-danger w-100 fw-semibold"
                    onClick={manejarCerrarSesion}
                  >
                    <i className="bi bi-box-arrow-right me-2"></i>Cerrar Sesión en Firebase
                  </button>
                </div>
              ) : (
                <>
                  {/* Selector de pestaña Bootstrap: Login vs Registro */}
                  <ul className="nav nav-pills nav-fill mb-3 bg-light p-1 rounded">
                    <li className="nav-item">
                      <button
                        type="button"
                        className={`nav-link btn-sm ${!modoRegistro ? 'active' : ''}`}
                        onClick={() => {
                          setModoRegistro(false);
                          setMensajeAuth(null);
                        }}
                      >
                        Iniciar Sesión
                      </button>
                    </li>
                    <li className="nav-item">
                      <button
                        type="button"
                        className={`nav-link btn-sm ${modoRegistro ? 'active' : ''}`}
                        onClick={() => {
                          setModoRegistro(true);
                          setMensajeAuth(null);
                        }}
                      >
                        Registrar Cuenta
                      </button>
                    </li>
                  </ul>

                  <form onSubmit={manejarSubmitAuth}>
                    {modoRegistro && (
                      <div className="mb-3">
                        <label className="form-label fw-semibold small">Nombre para mostrar</label>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="Ej: Estudiante IPLACEX"
                          value={nombreUsuario}
                          onChange={(e) => setNombreUsuario(e.target.value)}
                        />
                      </div>
                    )}

                    <div className="mb-3">
                      <label className="form-label fw-semibold small">Correo Electrónico *</label>
                      <input
                        type="email"
                        className="form-control"
                        placeholder="estudiante@iplacex.cl"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                      />
                    </div>

                    <div className="mb-3">
                      <label className="form-label fw-semibold small">
                        Contraseña (mín. 6 caracteres) *
                      </label>
                      <input
                        type="password"
                        className="form-control"
                        placeholder="••••••••"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                      />
                    </div>

                    <div className="d-grid gap-2">
                      <button
                        type="submit"
                        className="btn btn-primary fw-semibold"
                        disabled={procesandoAuth}
                      >
                        {procesandoAuth ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2"></span>
                            Autenticando...
                          </>
                        ) : modoRegistro ? (
                          <>
                            <i className="bi bi-person-plus-fill me-2"></i>Crear Cuenta en Firebase
                          </>
                        ) : (
                          <>
                            <i className="bi bi-unlock-fill me-2"></i>Iniciar Sesión
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        className="btn btn-outline-secondary btn-sm"
                        onClick={cargarCredencialesDemo}
                      >
                        <i className="bi bi-lightning-charge me-1"></i>
                        Usar cuenta de prueba (estudiante@iplacex.cl)
                      </button>
                    </div>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Columna 2: Firebase Cloud Storage */}
        <div className="col-lg-7">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-header bg-primary text-white py-3 d-flex justify-content-between align-items-center">
              <h5 className="mb-0 fw-bold">
                <i className="bi bi-cloud-arrow-up-fill me-2"></i>
                Firebase Cloud Storage
              </h5>
              <span className="badge bg-light text-primary">{archivosNube.length} archivos</span>
            </div>

            <div className="card-body p-4">
              {mensajeStorage && (
                <div className={`alert alert-${mensajeStorage.tipo} small`}>
                  {mensajeStorage.texto}
                </div>
              )}

              <form onSubmit={manejarSubidaStorage} className="bg-light border rounded p-3 mb-4">
                <div className="row g-3 align-items-end">
                  <div className="col-md-5">
                    <label className="form-label fw-semibold small">
                      Título o Descripción del Archivo
                    </label>
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="Ej: Comprobante / Imagen Producto"
                      value={tituloArchivo}
                      onChange={(e) => setTituloArchivo(e.target.value)}
                    />
                  </div>

                  <div className="col-md-7">
                    <label className="form-label fw-semibold small">
                      Seleccionar Imagen o Documento (máx. 15 MB) *
                    </label>
                    <input
                      ref={inputFileRef}
                      type="file"
                      accept="image/*,.pdf,.txt,.doc,.docx"
                      className="form-control form-control-sm"
                      onChange={(e) => setArchivoSeleccionado(e.target.files?.[0] || null)}
                    />
                  </div>

                  {subiendo && (
                    <div className="col-12">
                      <div className="progress" style={{ height: '20px' }}>
                        <div
                          className="progress-bar progress-bar-striped progress-bar-animated bg-success"
                          role="progressbar"
                          style={{ width: `${progresoSubida}%` }}
                        >
                          {progresoSubida}%
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="col-12 d-flex justify-content-between align-items-center">
                    <small className="text-muted">
                      {usuarioActual ? (
                        <>
                          Subiendo como: <strong>{usuarioActual.email}</strong>
                        </>
                      ) : (
                        <span className="text-danger">
                          <i className="bi bi-exclamation-circle me-1"></i>
                          Requiere sesión activa en Firebase Auth
                        </span>
                      )}
                    </small>

                    <button
                      type="submit"
                      className="btn btn-success btn-sm px-4 fw-semibold"
                      disabled={subiendo || !usuarioActual}
                    >
                      <i className="bi bi-upload me-1"></i>Subir a Storage
                    </button>
                  </div>
                </div>
              </form>

              {/* Galería en vivo desde Firebase Storage */}
              <h6 className="fw-bold mb-3">Archivos Almacenados en el Bucket Cloud</h6>
              {cargandoArchivos ? (
                <div className="text-center py-4">
                  <div className="spinner-border text-primary spinner-border-sm me-2"></div>
                  <span className="small text-muted">Cargando archivos...</span>
                </div>
              ) : archivosNube.length === 0 ? (
                <div className="text-center py-4 text-muted border rounded">
                  <i className="bi bi-images fs-2 d-block mb-1 opacity-50"></i>
                  <small>
                    Aún no se han subido archivos. Inicie sesión a la izquierda y suba una imagen o
                    PDF para ver su URL pública en Firebase Storage.
                  </small>
                </div>
              ) : (
                <div className="row g-3" style={{ maxHeight: '340px', overflowY: 'auto' }}>
                  {archivosNube.map((item) => {
                    const esImagen = item.tipoMime?.startsWith('image/');
                    return (
                      <div key={item.id} className="col-sm-6">
                        <div className="card h-100 border shadow-sm">
                          {esImagen ? (
                            <img
                              src={item.urlDescarga}
                              alt={item.titulo}
                              className="storage-preview-img"
                            />
                          ) : (
                            <div
                              className="d-flex align-items-center justify-content-center bg-secondary bg-opacity-10"
                              style={{ height: '160px' }}
                            >
                              <i className="bi bi-file-earmark-text fs-1 text-primary"></i>
                            </div>
                          )}
                          <div className="card-body p-2">
                            <div className="fw-semibold small text-truncate" title={item.titulo}>
                              {item.titulo}
                            </div>
                            <div className="text-muted" style={{ fontSize: '0.73rem' }}>
                              {item.tamanoKB} KB • {item.subidoPor}
                            </div>
                            <div className="d-flex gap-1 mt-2">
                              <a
                                href={item.urlDescarga}
                                target="_blank"
                                rel="noreferrer"
                                className="btn btn-outline-primary btn-sm py-0 flex-grow-1"
                              >
                                <i className="bi bi-box-arrow-up-right me-1"></i>Ver URL
                              </a>
                              {usuarioActual && (
                                <button
                                  type="button"
                                  className="btn btn-outline-danger btn-sm py-0"
                                  onClick={() => manejarEliminarArchivo(item)}
                                  title="Eliminar de Storage y Firestore"
                                >
                                  <i className="bi bi-trash"></i>
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Sección Android Studio + Gradle + Apache Cordova APK Firmado */}
      <div className="card border-0 shadow-sm">
        <div className="card-body p-4">
          <div className="row align-items-center gy-3">
            <div className="col-lg-8">
              <div className="d-flex align-items-center gap-2 mb-2">
                <i className="bi bi-android2 fs-3 text-success"></i>
                <h5 className="fw-bold mb-0">
                  Empaquetado Móvil Android (Apache Cordova + Gradle + APK Firmado)
                </h5>
                {esEntornoCordova && (
                  <span className="badge bg-success">Ejecutando en APK Android</span>
                )}
              </div>
              <p className="small text-secondary mb-2">
                El proyecto React se compila con rutas relativas (<code>npm run build:cordova</code>)
                y se integra en el contenedor híbrido <code>cordova-android</code> configurado con
                Android SDK, Gradle y firma criptográfica de lanzamiento (<code>apksigner</code>{' '}
                Esquemas v1 + v2 + v3).
              </p>
              <div className="d-flex flex-wrap gap-2 small">
                <span className="badge bg-light text-dark border">
                  App ID: cl.iplacex.examen.componentes
                </span>
                <span className="badge bg-light text-dark border">Target SDK: Android 34</span>
                <span className="badge bg-light text-dark border">
                  Firma: APK Signature v2 + v3
                </span>
              </div>
            </div>

            <div className="col-lg-4 text-lg-end">
              {!esEntornoCordova ? (
                <a
                  href="/apk/iplacex-techstore-signed.apk"
                  download="iplacex-techstore-signed.apk"
                  className="btn btn-success fw-semibold px-4"
                >
                  <i className="bi bi-download me-2"></i>
                  Descargar APK Firmado (.apk)
                </a>
              ) : (
                <div className="alert alert-success mb-0 py-2 small text-center">
                  <i className="bi bi-check-circle-fill me-1"></i>
                  Aplicación nativa Cordova activa en este dispositivo.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ModuloAuthStorageApk;
