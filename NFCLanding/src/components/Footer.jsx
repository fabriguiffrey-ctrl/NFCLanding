import { Link } from "react-router-dom";

function Footer() {
  return (
    <footer className="lp-footer">
      <div className="lp-container">
        <div className="lp-footer__top">
          <div className="lp-footer__brand">
            <a href="#" className="lp-logo">
              NFC<span>.</span>
            </a>
            <p>
              Tecnología simple para conectar negocios con sus clientes.
            </p>
          </div>

          <div className="lp-footer__links">
            <div>
              <strong>Producto</strong>
              <a href="#como-funciona">Cómo funciona</a>
              <a href="#servicios">Servicios</a>
              <a href="#casos">Casos de uso</a>
              <a href="#planes">Planes</a>
            </div>

            <div>
              <strong>Contacto</strong>
              <a href="#contacto">Consultanos</a>
              <a href="#contacto-form">Solicitar información</a>
              <Link to="/login">Demo del dashboard</Link>
            </div>
          </div>
        </div>

        <div className="lp-footer__bottom">
          <span>© 2026 NFC. Todos los derechos reservados.</span>
          <span>NFC + QR · Soluciones digitales</span>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
