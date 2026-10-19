import { useEffect, useState } from "react";

function Navbar() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header className="navbar">
      <div className="container navbar__container">

        <a href="#" className="navbar__logo" onClick={close}>
          NFC<span>.</span>
        </a>

        <nav
          id="navbar-menu"
          className={`navbar__links${open ? " is-open" : ""}`}
        >
          <a href="#como-funciona" onClick={close}>
            Cómo funciona
          </a>
          <a href="#servicios" onClick={close}>
            Servicios
          </a>
          <a href="#planes" onClick={close}>
            Planes
          </a>
        </nav>

        <div className="navbar__actions">
          <a href="#contacto" className="navbar__button">
            Quiero mi NFC
          </a>

          <button
            type="button"
            className={`navbar__toggle${open ? " is-open" : ""}`}
            aria-expanded={open}
            aria-controls="navbar-menu"
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            onClick={() => setOpen((prev) => !prev)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>

      </div>
    </header>
  );
}

export default Navbar;
