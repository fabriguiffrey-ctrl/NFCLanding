import { useEffect, useState } from "react";

const MOON_ICON = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7Z" />
  </svg>
);

const SUN_ICON = (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2.5M12 19.5V22M4.2 4.2l1.8 1.8M18 18l1.8 1.8M2 12h2.5M19.5 12H22M4.2 19.8 6 18M18 6l1.8-1.8" />
  </svg>
);

function readTheme() {
  if (typeof document === "undefined") return "light";
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function Navbar() {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState(readTheme);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  const close = () => setOpen(false);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    const root = document.documentElement;

    root.classList.add("theme-anim");
    root.dataset.theme = next;
    setTheme(next);

    try {
      localStorage.setItem("theme", next);
    } catch {}

    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = next === "dark" ? "#0a0f1c" : "#7a3dcf";

    window.setTimeout(() => root.classList.remove("theme-anim"), 400);
  };

  const isDark = theme === "dark";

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

          <button
            type="button"
            className="navbar__theme"
            onClick={toggleTheme}
            aria-label={isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
            title={isDark ? "Modo claro" : "Modo oscuro"}
          >
            {isDark ? SUN_ICON : MOON_ICON}
          </button>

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
