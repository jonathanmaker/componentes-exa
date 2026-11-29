/**
 * EJERCICIO 1 - COMPONENTE HIJO (Funcional y Dinámico): ProductoItem
 *
 * Cumplimiento de la pauta:
 * - Recibe datos desde el Componente Padre mediante `props` (Comunicación Padre -> Hijo).
 * - Renderiza la información de cada producto y su botón de acción.
 * - Notifica eventos al Padre ejecutando el callback `onAgregarAlCarrito(producto)` (Comunicación Hijo -> Padre).
 * - Incluye enlace con parámetro dinámico `/producto/:id` para demostrar React Router con params.
 */
import React from 'react';
import { Link } from 'react-router-dom';

function ProductoItem({ producto, cantidadEnCarrito, valorDolar, onAgregarAlCarrito }) {
  const precioFormateado = Number(producto.precio || 0).toLocaleString('es-CL');
  const precioUsd =
    valorDolar && valorDolar > 0 ? (Number(producto.precio || 0) / valorDolar).toFixed(2) : null;

  return (
    <div className="col-md-6 col-xl-4">
      <div className="card h-100 border-0 shadow-sm card-hover">
        <div className="product-img-wrapper">
          <img
            src={producto.imagen}
            alt={producto.nombre}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.src =
                'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80';
            }}
          />
          <span className="badge bg-dark bg-opacity-75 position-absolute top-0 start-0 m-2">
            {producto.categoria}
          </span>
          {cantidadEnCarrito > 0 && (
            <span className="badge bg-primary position-absolute top-0 end-0 m-2 shadow-sm">
              En carrito: {cantidadEnCarrito}
            </span>
          )}
        </div>

        <div className="card-body d-flex flex-column">
          <div className="d-flex justify-content-between align-items-center mb-1">
            <small className="text-uppercase text-muted fw-semibold">{producto.marca}</small>
            <small className="text-secondary">SKU: {producto.sku}</small>
          </div>

          <h6 className="card-title fw-bold mb-2">{producto.nombre}</h6>
          <p className="card-text small text-secondary flex-grow-1">{producto.descripcion}</p>

          <div className="border-top pt-3 mt-2">
            <div className="d-flex justify-content-between align-items-baseline mb-3">
              <div>
                <span className="fs-5 fw-bold text-primary">${precioFormateado}</span>
                <small className="text-muted ms-1">CLP</small>
                {precioUsd && (
                  <div className="small text-success">
                    <i className="bi bi-currency-exchange me-1"></i>≈ USD ${precioUsd}
                  </div>
                )}
              </div>
              <span className="badge bg-light text-dark border">Stock: {producto.stock}</span>
            </div>

            <div className="d-flex gap-2">
              {/* Botón Hijo -> Padre mediante callback en props */}
              <button
                type="button"
                className="btn btn-primary btn-sm flex-grow-1 fw-semibold"
                onClick={() => onAgregarAlCarrito(producto)}
              >
                <i className="bi bi-cart-plus me-1"></i>Agregar
              </button>

              {/* Navegación React Router con parámetro :id */}
              <Link
                to={`/producto/${producto.id}`}
                className="btn btn-outline-secondary btn-sm"
                title="Ver detalle del producto (Ruta con parámetro)"
              >
                <i className="bi bi-eye"></i> Detalle
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProductoItem;
