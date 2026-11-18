import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Menu, Moon, Sun, X } from "lucide-react";

import { useTheme } from "../hooks/useTheme";

function Navbar() {
  const { isDark, toggleTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);

  const closeMenu = () => setIsOpen(false);

  return (
    <header className="lp-nav">
      <div className="lp-container lp-nav__inner">
        <a href="#" className="lp-logo" onClick={closeMenu}>
          detoque<span>.</span>
        </a>

        <nav className={`lp-nav__links ${isOpen ? "is-open" : ""}`}>
          <a href="#como-funciona" onClick={closeMenu}>
            Cómo funciona
          </a>
          <a href="#servicios" onClick={closeMenu}>
            Servicios
          </a>
          <a href="#demos" onClick={closeMenu}>
            Demos
          </a>
          <a href="#planes" onClick={closeMenu}>
            Planes
          </a>
          <Link to="/login" onClick={closeMenu}>
            Demo
          </Link>
        </nav>

        <div className="lp-nav__actions">
          <button
            type="button"
            className="lp-theme"
            onClick={toggleTheme}
            aria-label={isDark ? "Activar modo claro" : "Activar modo nocturno"}
            title={isDark ? "Modo claro" : "Modo nocturno"}
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          <Link to="/login" className="lp-btn lp-btn--ghost lp-nav__demo">
            Probar demo
          </Link>

          <a href="#contacto" className="lp-btn lp-btn--primary lp-nav__cta">
            Quiero mi detoque
            <ArrowUpRight size={16} />
          </a>

          <button
            type="button"
            className="lp-nav__burger"
            onClick={() => setIsOpen((current) => !current)}
            aria-label={isOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={isOpen}
          >
            {isOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
    </header>
  );
}

export default Navbar;
