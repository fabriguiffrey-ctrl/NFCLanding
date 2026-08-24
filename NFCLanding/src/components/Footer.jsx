function Footer() {
  return (
    <footer className="footer">

      <div className="container">

        <div className="footer__main">

          <div className="footer__brand">

            <a href="#" className="footer__logo">
              NFC<span>.</span>
            </a>

            <p>
              Tecnología simple para conectar negocios
              con sus clientes.
            </p>

          </div>


          <div className="footer__links">

            <div>
              <strong>Producto</strong>

              <a href="#como-funciona">
                Cómo funciona
              </a>

              <a href="#servicios">
                Servicios
              </a>

              <a href="#casos">
                Casos de uso
              </a>

              <a href="#planes">
                Planes
              </a>
            </div>


            <div>
              <strong>Contacto</strong>

              <a href="#contacto">
                Consultanos
              </a>

              <a href="#contacto-form">
                Solicitar información
              </a>
            </div>

          </div>

        </div>


        <div className="footer__bottom">

          <span>
            © 2026 NFC. Todos los derechos reservados.
          </span>

          <span>
            NFC + QR · Soluciones digitales
          </span>

        </div>

      </div>

    </footer>
  );
}

export default Footer;