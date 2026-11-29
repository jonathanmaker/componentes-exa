/**
 * Componente Funcional Dinámico con Enrutamiento por Parámetros: DetalleProducto
 * Demuestra el uso de `useParams()` de React Router (`ruta /producto/:id`)
 * consultando el documento real correspondiente en Cloud Firestore.
 */
import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../services/firebase';

function DetalleProducto({ onAgregarAlCarritoGlobal, indicadorDolar }) {
  const { id } = useParams();
  const [producto, setProducto] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [agregado, setAgregado] = useState(false);

  useEffect(() => {
    let activo = true;
    async function obtenerDetalle() {
      setCargando(true);
      try {
        const ref = doc(db, 'productos', id);
        const snap = await getDoc(ref);
        if (activo) {
          if (snap.exists()) {
            setProducto({ id: snap.id, ...snap.data() });
          } else {
            setProducto(null);
          }
          setCargando(false);
        }
      } catch {
        if (activo) setCargando(false);
      }
    }
    obtenerDetalle();
    return () => {
      activo = false;
    };
  }, [id]);

  if (cargando) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-primary mb-3" role="status"></div>
        <p className="text-muted">Consultando producto {id} en Cloud Firestore...</p>
      </div>
    );
  }

  if (!producto) {
    return (
      <div className="container py-5">
        <div className="alert alert-warning">
          No se encontró ningún producto con el identificador <code>{id}</code>.
        </div>
        <Link to="/ejercicio-1" className="btn btn-primary">
          <i className="bi bi-arrow-left me-2"></i>Volver al Catálogo
        </Link>
      </div>
    );
  }

  const valorDolar = indicadorDolar?.valor;
  const precioUsd = valorDolar ? (Number(producto.precio) / valorDolar).toFixed(2) : null;

  const manejarAgregar = () => {
    onAgregarAlCarritoGlobal(producto);
    setAgregado(true);
    setTimeout(() => setAgregado(false), 2500);
  };

  return (
    <div className="container py-4">
      <nav aria-label="breadcrumb" className="mb-3">
        <ol className="breadcrumb">
          <li className="breadcrumb-item">
            <Link to="/">Inicio</Link>
          </li>
          <li className="breadcrumb-item">
            <Link to="/ejercicio-1">Ejercicio 1: Catálogo</Link>
          </li>
          <li className="breadcrumb-item active" aria-current="page">
            {producto.nombre}
          </li>
        </ol>
      </nav>

      <div className="card border-0 shadow-sm overflow-hidden">
        <div className="row g-0">
          <div className="col-md-6 bg-light d-flex align-items-center justify-content-center">
            <img
              src={producto.imagen}
              alt={producto.nombre}
              className="img-fluid w-100"
              style={{ maxHeight: '420px', objectFit: 'cover' }}
            />
          </div>
          <div className="col-md-6 p-4 p-lg-5 d-flex flex-column justify-content-center">
            <div className="mb-2">
              <span className="badge bg-primary me-2">{producto.categoria}</span>
              <span className="badge bg-secondary">Parámetro URL: {id}</span>
            </div>

            <h3 className="fw-bold mb-1">{producto.nombre}</h3>
            <p className="text-muted small mb-3">
              Marca: <strong>{producto.marca}</strong> • SKU: <strong>{producto.sku}</strong>
            </p>

            <p className="text-secondary mb-4">{producto.descripcion}</p>

            <div className="bg-light rounded p-3 mb-4">
              <div className="fs-3 fw-bold text-primary">
                ${Number(producto.precio).toLocaleString('es-CL')}{' '}
                <span className="fs-6 text-muted">CLP</span>
              </div>
              {precioUsd && (
                <div className="text-success small">
                  Conversión en vivo (Axios): ≈ USD ${precioUsd}
                </div>
              )}
              <div className="small text-secondary mt-1">
                Disponibilidad inmediata: <strong>{producto.stock} unidades</strong> en bodega
              </div>
            </div>

            {agregado && (
              <div className="alert alert-success py-2 small">
                <i className="bi bi-check-circle-fill me-2"></i>
                Producto añadido exitosamente al carrito de compras.
              </div>
            )}

            <div className="d-flex flex-wrap gap-2">
              <button
                type="button"
                className="btn btn-primary px-4 fw-semibold"
                onClick={manejarAgregar}
              >
                <i className="bi bi-cart-plus me-2"></i>Agregar al Carrito
              </button>
              <Link to="/ejercicio-1" className="btn btn-outline-secondary px-4">
                <i className="bi bi-arrow-left me-2"></i>Volver al Catálogo
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DetalleProducto;
