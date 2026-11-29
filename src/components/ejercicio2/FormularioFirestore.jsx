/**
 * EJERCICIO 2 - Formulario React con Simple React Validator y Cloud Firestore
 *
 * Cumplimiento estricto de los requisitos del Ejercicio 2:
 * 1. Crea un formulario controlado en React estilizado con Bootstrap 5.
 * 2. Configura `simple-react-validator` (paquete oficial en npm para react-simple-validator)
 *    con reglas de validación y mensajes personalizados en español.
 * 3. Conecta directamente a Firebase Cloud Firestore (`db`).
 * 4. Guarda los datos validados en la colección `contactos` mediante `addDoc` y lista
 *    en tiempo real (`onSnapshot`) los documentos almacenados en la nube.
 */
import React, { useState, useRef, useEffect } from 'react';
import SimpleReactValidator from 'simple-react-validator';
import {
  collection,
  addDoc,
  onSnapshot,
  deleteDoc,
  doc,
  serverTimestamp,
  query,
  orderBy
} from 'firebase/firestore';
import { db } from '../../services/firebase';

const ValidatorClass = SimpleReactValidator.default || SimpleReactValidator;

const ESTADO_INICIAL_FORM = {
  nombreCompleto: '',
  correo: '',
  telefono: '',
  asunto: 'Cotización de Equipamiento',
  presupuestoEstimado: '',
  mensaje: '',
  aceptaTerminos: false
};

function FormularioFirestore({ usuarioActual }) {
  const [formulario, setFormulario] = useState({
    ...ESTADO_INICIAL_FORM,
    correo: usuarioActual?.email || ''
  });
  const [, forzarRenderValidacion] = useState(0);
  const [enviando, setEnviando] = useState(false);
  const [alerta, setAlerta] = useState(null);
  const [registrosFirestore, setRegistrosFirestore] = useState([]);
  const [cargandoRegistros, setCargandoRegistros] = useState(true);

  // Instancia persistente de SimpleReactValidator con mensajes en español
  const validatorRef = useRef(
    new ValidatorClass({
      autoForceUpdate: {
        forceUpdate: () => forzarRenderValidacion((n) => n + 1)
      },
      messages: {
        required: 'Este campo es obligatorio.',
        email: 'Debe ingresar un correo electrónico válido (ejemplo@dominio.cl).',
        numeric: 'Este campo solo admite números.',
        min: 'Debe tener al menos :min caracteres.',
        max: 'No puede superar los :max caracteres.',
        accepted: 'Debe aceptar la política de tratamiento de datos para continuar.'
      }
    })
  );

  // Suscripción en tiempo real a los documentos guardados en Firestore (`contactos`)
  useEffect(() => {
    const consulta = query(collection(db, 'contactos'), orderBy('fechaTimestamp', 'desc'));
    const unsubscribe = onSnapshot(
      consulta,
      (snapshot) => {
        const docs = snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data()
        }));
        setRegistrosFirestore(docs);
        setCargandoRegistros(false);
      },
      () => {
        setCargandoRegistros(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const manejarCambio = (e) => {
    const { name, value, type, checked } = e.target;
    setFormulario((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const manejarEnvio = async (e) => {
    e.preventDefault();
    setAlerta(null);

    const validador = validatorRef.current;

    // Verificación integral de reglas con simple-react-validator
    if (!validador.allValid()) {
      validador.showMessages();
      forzarRenderValidacion((n) => n + 1);
      setAlerta({
        tipo: 'warning',
        texto: 'Por favor revise los campos marcados con errores de validación antes de enviar.'
      });
      return;
    }

    setEnviando(true);
    try {
      const docRef = await addDoc(collection(db, 'contactos'), {
        nombreCompleto: formulario.nombreCompleto.trim(),
        correo: formulario.correo.trim(),
        telefono: formulario.telefono.trim(),
        asunto: formulario.asunto,
        presupuestoEstimado: Number(formulario.presupuestoEstimado),
        mensaje: formulario.mensaje.trim(),
        usuarioAutenticado: usuarioActual?.email || null,
        fechaTexto: new Date().toLocaleString('es-CL'),
        fechaTimestamp: Date.now(),
        creadoEn: serverTimestamp()
      });

      validador.hideMessages();
      setFormulario({
        ...ESTADO_INICIAL_FORM,
        correo: usuarioActual?.email || ''
      });
      setAlerta({
        tipo: 'success',
        texto: `¡Datos guardados exitosamente en Firebase Firestore! ID Documento: ${docRef.id}`
      });
    } catch (error) {
      setAlerta({
        tipo: 'danger',
        texto: 'Error al guardar en Firestore Database: ' + error.message
      });
    } finally {
      setEnviando(false);
    }
  };

  const manejarEliminarRegistro = async (idDoc) => {
    try {
      await deleteDoc(doc(db, 'contactos', idDoc));
    } catch (error) {
      setAlerta({
        tipo: 'danger',
        texto: 'No se pudo eliminar el documento: ' + error.message
      });
    }
  };

  const validador = validatorRef.current;

  return (
    <div className="container py-4">
      <div className="mb-4">
        <span className="badge bg-success mb-1">EJERCICIO 2 • FORMULARIO Y FIRESTORE</span>
        <h2 className="fw-bold mb-0">Formulario React con Validaciones y Persistencia Cloud</h2>
        <p className="text-secondary small mb-0">
          Implementa validaciones reactivas con <code>simple-react-validator</code> y almacena cada
          envío en tiempo real en la colección <code>contactos</code> de{' '}
          <strong>Firebase Firestore Database</strong>.
        </p>
      </div>

      <div className="row g-4">
        {/* Columna izquierda: Formulario validado */}
        <div className="col-lg-6">
          <div className="card border-0 shadow-sm">
            <div className="card-header bg-success text-white py-3">
              <h5 className="mb-0 fw-bold">
                <i className="bi bi-envelope-paper-fill me-2"></i>
                Solicitud de Cotización / Contacto
              </h5>
            </div>

            <div className="card-body p-4">
              {alerta && (
                <div className={`alert alert-${alerta.tipo} small`} role="alert">
                  {alerta.texto}
                </div>
              )}

              <form onSubmit={manejarEnvio} noValidate>
                {/* Nombre completo */}
                <div className="mb-3">
                  <label htmlFor="nombreCompleto" className="form-label fw-semibold">
                    Nombre Completo *
                  </label>
                  <input
                    id="nombreCompleto"
                    name="nombreCompleto"
                    type="text"
                    className="form-control"
                    placeholder="Ej: Camila Rojas Morales"
                    value={formulario.nombreCompleto}
                    onChange={manejarCambio}
                    onBlur={() => validador.showMessageFor('nombreCompleto')}
                  />
                  {validador.message(
                    'nombreCompleto',
                    formulario.nombreCompleto,
                    'required|min:4|max:80'
                  )}
                </div>

                <div className="row g-3 mb-3">
                  {/* Correo electrónico */}
                  <div className="col-md-6">
                    <label htmlFor="correo" className="form-label fw-semibold">
                      Correo Electrónico *
                    </label>
                    <input
                      id="correo"
                      name="correo"
                      type="email"
                      className="form-control"
                      placeholder="correo@iplacex.cl"
                      value={formulario.correo}
                      onChange={manejarCambio}
                      onBlur={() => validador.showMessageFor('correo')}
                    />
                    {validador.message('correo', formulario.correo, 'required|email')}
                  </div>

                  {/* Teléfono numérico */}
                  <div className="col-md-6">
                    <label htmlFor="telefono" className="form-label fw-semibold">
                      Teléfono de Contacto (solo dígitos) *
                    </label>
                    <input
                      id="telefono"
                      name="telefono"
                      type="tel"
                      className="form-control"
                      placeholder="Ej: 987654321"
                      value={formulario.telefono}
                      onChange={manejarCambio}
                      onBlur={() => validador.showMessageFor('telefono')}
                    />
                    {validador.message(
                      'telefono',
                      formulario.telefono,
                      'required|numeric|min:8|max:12'
                    )}
                  </div>
                </div>

                <div className="row g-3 mb-3">
                  {/* Asunto */}
                  <div className="col-md-6">
                    <label htmlFor="asunto" className="form-label fw-semibold">
                      Motivo de Solicitud *
                    </label>
                    <select
                      id="asunto"
                      name="asunto"
                      className="form-select"
                      value={formulario.asunto}
                      onChange={manejarCambio}
                    >
                      <option value="Cotización de Equipamiento">Cotización de Equipamiento</option>
                      <option value="Soporte Técnico Garantía">Soporte Técnico Garantía</option>
                      <option value="Compra Corporativa / Convenio">
                        Compra Corporativa / Convenio
                      </option>
                      <option value="Consulta General">Consulta General</option>
                    </select>
                  </div>

                  {/* Presupuesto estimado */}
                  <div className="col-md-6">
                    <label htmlFor="presupuestoEstimado" className="form-label fw-semibold">
                      Presupuesto Estimado (CLP) *
                    </label>
                    <input
                      id="presupuestoEstimado"
                      name="presupuestoEstimado"
                      type="number"
                      className="form-control"
                      placeholder="Ej: 350000"
                      value={formulario.presupuestoEstimado}
                      onChange={manejarCambio}
                      onBlur={() => validador.showMessageFor('presupuestoEstimado')}
                    />
                    {validador.message(
                      'presupuestoEstimado',
                      formulario.presupuestoEstimado,
                      'required|numeric'
                    )}
                  </div>
                </div>

                {/* Mensaje detallado */}
                <div className="mb-3">
                  <label htmlFor="mensaje" className="form-label fw-semibold">
                    Detalle de su Requerimiento *
                  </label>
                  <textarea
                    id="mensaje"
                    name="mensaje"
                    rows="3"
                    className="form-control"
                    placeholder="Describa los productos o requerimientos técnicos que necesita (mínimo 10 caracteres)..."
                    value={formulario.mensaje}
                    onChange={manejarCambio}
                    onBlur={() => validador.showMessageFor('mensaje')}
                  ></textarea>
                  {validador.message('mensaje', formulario.mensaje, 'required|min:10|max:500')}
                </div>

                {/* Checkbox de términos */}
                <div className="form-check mb-4">
                  <input
                    id="aceptaTerminos"
                    name="aceptaTerminos"
                    type="checkbox"
                    className="form-check-input"
                    checked={formulario.aceptaTerminos}
                    onChange={manejarCambio}
                  />
                  <label htmlFor="aceptaTerminos" className="form-check-label small">
                    Acepto el almacenamiento de estos datos en Firebase Cloud Firestore *
                  </label>
                  {validador.message('aceptaTerminos', formulario.aceptaTerminos, 'accepted')}
                </div>

                <div className="d-flex gap-2">
                  <button
                    type="submit"
                    className="btn btn-success fw-semibold flex-grow-1"
                    disabled={enviando}
                  >
                    {enviando ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2"></span>
                        Guardando en Firestore...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-cloud-arrow-up-fill me-2"></i>
                        Validar y Guardar en Firestore
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => {
                      validador.hideMessages();
                      setAlerta(null);
                      setFormulario({
                        ...ESTADO_INICIAL_FORM,
                        correo: usuarioActual?.email || ''
                      });
                    }}
                  >
                    Limpiar
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>

        {/* Columna derecha: Documentos almacenados en tiempo real en Firestore */}
        <div className="col-lg-6">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-header bg-white py-3 d-flex justify-content-between align-items-center">
              <h6 className="mb-0 fw-bold">
                <i className="bi bi-database-check text-success me-2"></i>
                Registros en Vivo en Firestore (<code>contactos</code>)
              </h6>
              <span className="badge bg-success">{registrosFirestore.length} documentos</span>
            </div>

            <div className="card-body">
              {cargandoRegistros ? (
                <div className="text-center py-5">
                  <div className="spinner-border text-success mb-2" role="status"></div>
                  <p className="small text-muted mb-0">Sincronizando colección Firestore...</p>
                </div>
              ) : registrosFirestore.length === 0 ? (
                <div className="text-center py-5 text-muted">
                  <i className="bi bi-inbox fs-1 d-block mb-2 opacity-50"></i>
                  <p className="mb-1 fw-semibold">Aún no hay envíos registrados</p>
                  <small>
                    Complete y envíe el formulario de la izquierda para verificar el guardado en
                    tiempo real en Firebase Cloud Firestore.
                  </small>
                </div>
              ) : (
                <div className="d-flex flex-column gap-3" style={{ maxHeight: '540px', overflowY: 'auto' }}>
                  {registrosFirestore.map((reg) => (
                    <div key={reg.id} className="border rounded p-3 bg-light">
                      <div className="d-flex justify-content-between align-items-start mb-1">
                        <div>
                          <span className="fw-bold text-dark">{reg.nombreCompleto}</span>
                          <span className="badge bg-primary ms-2">{reg.asunto}</span>
                        </div>
                        <button
                          type="button"
                          className="btn btn-outline-danger btn-sm py-0 px-2"
                          title="Eliminar documento de Firestore"
                          onClick={() => manejarEliminarRegistro(reg.id)}
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </div>

                      <div className="small text-secondary mb-2">
                        <i className="bi bi-envelope me-1"></i>
                        {reg.correo} • <i className="bi bi-telephone ms-1 me-1"></i>
                        {reg.telefono} • <strong>Presupuesto:</strong> $
                        {Number(reg.presupuestoEstimado || 0).toLocaleString('es-CL')} CLP
                      </div>

                      <p className="small mb-2 bg-white p-2 rounded border">{reg.mensaje}</p>

                      <div className="d-flex justify-content-between text-muted" style={{ fontSize: '0.75rem' }}>
                        <span>ID Firestore: {reg.id}</span>
                        <span>{reg.fechaTexto}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default FormularioFirestore;
