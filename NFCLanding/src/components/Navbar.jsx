function Navbar() {
  return (
    <header className="navbar">
      <div className="container navbar__container">

        <a href="#" className="navbar__logo">
          NFC<span>.</span>
        </a>

        <nav className="navbar__links">
          <a href="#como-funciona">Cómo funciona</a>
          <a href="#servicios">Servicios</a>
          <a href="#planes">Planes</a>
        </nav>

        <a href="#contacto" className="navbar__button">
          Quiero mi NFC
        </a>

      </div>
    </header>
  );
}

export default Navbar;