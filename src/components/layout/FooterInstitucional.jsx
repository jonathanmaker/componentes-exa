/**
 * Componente Funcional Estático: FooterInstitucional
 * No recibe props ni maneja state interno; presenta información fija institucional
 * del Examen de la asignatura Programación de Componentes (IPLACEX).
 */
import React from 'react';

function FooterInstitucional() {
  return (
    <footer className="bg-dark text-light py-4 mt-5 border-top border-secondary">
      <div className="container">
        <div className="row align-items-center gy-3">
          <div className="col-md-6">
            <h6 className="fw-bold mb-1 text-info">
              <i className="bi bi-mortarboard-fill me-2"></i>
              Examen Final - Programación de Componentes (IPLACEX)
            </h6>
            <p className="small text-secondary mb-0">
              Aplicación Web y Móvil desarrollada con React 18, React Router v6, Bootstrap 5, Axios,
              Simple React Validator, Google Firebase (Firestore, Auth, Storage) y Apache Cordova.
            </p>
          </div>
          <div className="col-md-6 text-md-end">
            <span className="badge bg-primary me-2">Proyecto Firebase: react-iplacex-6efd8</span>
            <span className="badge bg-secondary">Web (Netlify) + Android (APK)</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default FooterInstitucional;
