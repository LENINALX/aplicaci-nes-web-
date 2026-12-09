import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { ApiError } from '../api/errors';
import { useAuth } from '../auth/useAuth';
import { MensajeError } from '../components/MensajeError';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function LoginPage() {
  const { status, login, sessionNotice, clearSessionNotice } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const destino = (location.state as { from?: string } | null)?.from ?? '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorLocal, setErrorLocal] = useState<string | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [enviando, setEnviando] = useState(false);

  if (status === 'authenticated') return <Navigate to={destino} replace />;

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    clearSessionNotice();
    if (!EMAIL_RE.test(email.trim())) return setErrorLocal('Ingresa un correo electrónico válido.');
    if (!password) return setErrorLocal('Ingresa tu contraseña.');
    setErrorLocal(null);

    setEnviando(true);
    try {
      await login(email.trim(), password);
      navigate(destino, { replace: true });
    } catch (err) {
      setError(err);
    } finally {
      setEnviando(false);
    }
  };

  const credencialesIncorrectas = error instanceof ApiError && error.status === 401;

  return (
    <div className="pantalla-centrada">
      <form className="tarjeta formulario" onSubmit={onSubmit} noValidate>
        <h1>Iniciar sesión</h1>
        <p className="ayuda">AutoBodyOps · gestión de órdenes de reparación</p>

        {sessionNotice && (
          <div className="alerta alerta-aviso" role="status">
            {sessionNotice}
          </div>
        )}
        {errorLocal && (
          <div className="alerta alerta-error" role="alert">
            {errorLocal}
          </div>
        )}
        {credencialesIncorrectas ? (
          <div className="alerta alerta-error" role="alert">
            Correo o contraseña incorrectos.
          </div>
        ) : (
          <MensajeError error={error} />
        )}

        <label>
          Correo electrónico
          <input
            type="email"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>
        <label>
          Contraseña
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>
        <button type="submit" className="boton" disabled={enviando}>
          {enviando ? 'Ingresando…' : 'Ingresar'}
        </button>
        <p className="ayuda">
          ¿No tienes cuenta? <Link to="/registro">Regístrate</Link>
        </p>
      </form>
    </div>
  );
}
