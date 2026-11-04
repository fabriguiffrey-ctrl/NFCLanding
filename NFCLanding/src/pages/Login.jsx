import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Lock,
  Mail,
  Nfc,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { DEMO_EMAIL, DEMO_PASSWORD } from "../data/seed";
import { useApp } from "../store/useApp";

function Login() {
  const { session, login } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState(DEMO_EMAIL);
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [error, setError] = useState("");

  if (session) return <Navigate to="/dashboard" replace />;

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError("Completá email y contraseña para entrar al demo.");
      return;
    }
    login(email.trim());
    navigate("/dashboard", { replace: true });
  };

  return (
    <div className="auth">
      <div className="auth__panel">
        <Link to="/" className="auth__back">
          <ArrowLeft size={16} />
          Volver al sitio
        </Link>

        <span className="auth__eyebrow">
          <Nfc size={14} />
          DASHBOARD DEMO
        </span>

        <h1>
          Todo tu negocio,
          <span> en un solo lugar.</span>
        </h1>

        <p>
          Entrá al panel para ver métricas, administrar puntos NFC y editar el
          contenido de tu página pública.
        </p>

        <ul className="auth__features">
          <li>
            <Check size={16} />
            Métricas de interacciones en tiempo real
          </li>
          <li>
            <Check size={16} />
            Puntos NFC y QR administrables
          </li>
          <li>
            <Check size={16} />
            Editor de contenido y menú
          </li>
        </ul>

        <div className="auth__note">
          <Sparkles size={16} />
          <span>
            Demo sin backend: los datos se guardan en este navegador. Podés
            usar cualquier email y contraseña.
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

          <button type="submit" className="auth__submit">
            Entrar al dashboard
            <ArrowRight size={18} />
          </button>

          <div className="auth__demo">
            <span>Credenciales del demo</span>
            <strong>{DEMO_EMAIL}</strong>
            <strong>{DEMO_PASSWORD}</strong>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Login;
