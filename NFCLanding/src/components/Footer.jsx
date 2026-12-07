import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="lp-footer">
      <div className="lp-container">
        <div className="lp-footer__top">
          <div className="lp-footer__brand">
            <a href="#" className="lp-logo">
              detoque<span>.</span>
            </a>
            <p>
              Experiencias Toque + QR que conectan negocios con sus clientes en un
              solo toque.
            </p>
          </div>

          <div className="lp-footer__links">
            <div>
              <strong>Producto</strong>
              <a href="#como-funciona">Cómo funciona</a>
              <a href="#servicios">Servicios</a>
              <a href="#demos">Demos en vivo</a>
              <a href="#planes">Planes</a>
            </div>

            <div>
              <strong>Contacto</strong>
              <a href="#contacto">Consultanos</a>
              <a href="#contacto-form">Solicitar información</a>
              <Link to="/login">Demo del dashboard</Link>
              <Link to="/b/cafe-central">Demo Café Central</Link>
            </div>
          </div>
        </div>

        <div className="lp-footer__bottom">
          <span>© 2026 detoque. Todos los derechos reservados.</span>
          <span>detoque · Toque + QR · Experiencias que conectan</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
