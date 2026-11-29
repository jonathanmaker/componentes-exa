/**
 * Componente Funcional Dinámico: NavbarPrincipal
 * Recibe mediante props el total de unidades en el carrito y el usuario autenticado en Firebase Auth.
 * Permite navegar de forma independiente a cada uno de los 3 ejercicios evaluados en el examen.
 */
import React from 'react';
import { NavLink, Link } from 'react-router-dom';

function NavbarPrincipal({ totalItemsCarrito, usuarioActual }) {
  return (
    <nav className="navbar navbar-expand-lg navbar-dark navbar-iplacex shadow-sm sticky-top">
      <div className="container">
        <Link className="navbar-brand fw-bold d-flex align-items-center gap-2" to="/">
          <i className="bi bi-cpu-fill text-info fs-4"></i>
          <span>IPLACEX TechStore</span>
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#menuExamen"
          aria-controls="menuExamen"
          aria-expanded="false"
          aria-label="Alternar navegación"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="menuExamen">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            <li className="nav-item">
              <NavLink
                to="/"
                end
                className={({ isActive }) => `nav-link ${isActive ? 'active fw-semibold' : ''}`}
              >
                <i className="bi bi-house-door me-1"></i>Inicio
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink
                to="/ejercicio-1"
                className={({ isActive }) => `nav-link ${isActive ? 'active fw-semibold' : ''}`}
              >
                <i className="bi bi-cart3 me-1"></i>Ejercicio 1: Catálogo y Carrito
                {totalItemsCarrito > 0 && (
                  <span className="badge rounded-pill bg-info text-dark ms-2">
                    {totalItemsCarrito}
                  </span>
                )}
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink
                to="/ejercicio-2"
                className={({ isActive }) => `nav-link ${isActive ? 'active fw-semibold' : ''}`}
              >
                <i className="bi bi-ui-checks-grid me-1"></i>Ejercicio 2: Formulario + Firestore
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink
                to="/ejercicio-3"
                className={({ isActive }) => `nav-link ${isActive ? 'active fw-semibold' : ''}`}
              >
                <i className="bi bi-shield-lock me-1"></i>Ejercicio 3: Auth, Storage y APK
              </NavLink>
            </li>
          </ul>

          <div className="d-flex align-items-center gap-2">
            {usuarioActual ? (
              <Link
                to="/ejercicio-3"
                className="badge bg-success bg-opacity-25 text-light border border-success text-decoration-none py-2 px-3"
              >
                <i className="bi bi-person-check-fill text-success me-1"></i>
                {usuarioActual.email}
              </Link>
            ) : (
              <Link to="/ejercicio-3" className="btn btn-outline-info btn-sm">
                <i className="bi bi-box-arrow-in-right me-1"></i>Iniciar Sesión
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default NavbarPrincipal;
