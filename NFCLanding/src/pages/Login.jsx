import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Lock,
  Mail,
  ScanLine,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { useAuth } from "../store/useAuth";

const DEMO_EMAIL = "demo@detoque.app";
const DEMO_PASSWORD = "demo";
const CELSIUS_EMAIL = "celsius@detoque.app";

function Login() {
  const { token, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState(DEMO_EMAIL);
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (token) return <Navigate to="/dashboard" replace />;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError("Completá email y contraseña para entrar.");
      return;
    }

    setSubmitting(true);
    setError("");
    try {
      await login(email.trim(), password);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(
        err?.status === 401
          ? "Email o contraseña incorrectos."
          : "No pudimos iniciar sesión. Intentá de nuevo."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth">
      <div className="auth__panel">
        <Link to="/" className="auth__back">
          <ArrowLeft size={16} />
          Volver al sitio
        </Link>

        <span className="auth__eyebrow">
          <ScanLine size={14} />
          DASHBOARD DEMO
        </span>

        <h1>
          Todo tu negocio,
          <span> en un solo lugar.</span>
        </h1>

        <p>
          Entrá al panel para ver métricas, administrar puntos detoque y editar el
          contenido de tu página pública.
        </p>

        <ul className="auth__features">
          <li>
            <Check size={16} />
            Métricas de interacciones en tiempo real
          </li>
          <li>
            <Check size={16} />
            Puntos detoque y QR administrables
          </li>
          <li>
            <Check size={16} />
            Editor de contenido y menú
          </li>
        </ul>

        <div className="auth__note">
          <Sparkles size={16} />
          <span>
            Acceso real al panel. Cada cuenta ve únicamente el negocio que le
            pertenece.
          </span>
        </div>
      </div>

      <div className="auth__form-wrap">
        <form className="auth__form" onSubmit={handleSubmit}>
          <div className="auth__form-icon">
            <ShieldCheck size={24} />
          </div>

          <h2>Ingresar al dashboard</h2>
          <p className="auth__form-subtitle">Accedé con tu cuenta de negocio.</p>

          <label className="auth__field">
            <span>Email</span>
            <div>
              <Mail size={16} />
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="tu@email.com"
                autoComplete="email"
              />
            </div>
          </label>

          <label className="auth__field">
            <span>Contraseña</span>
            <div>
              <Lock size={16} />
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••"
                autoComplete="current-password"
              />
            </div>
          </label>

          {error && <p className="auth__error">{error}</p>}

          <button type="submit" className="auth__submit" disabled={submitting}>
            {submitting ? "Ingresando…" : "Entrar al dashboard"}
            <ArrowRight size={18} />
          </button>

          <div className="auth__demo">
            <span>Cuentas de prueba</span>
            <strong>{DEMO_EMAIL}</strong>
            <strong>{CELSIUS_EMAIL}</strong>
            <strong>{DEMO_PASSWORD}</strong>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Login;
