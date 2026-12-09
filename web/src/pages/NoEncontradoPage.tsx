import { Link } from 'react-router';
import { ApiError } from '../api/errors';
import { MensajeError } from '../components/MensajeError';

export function NoEncontradoPage() {
  return (
    <section>
      <MensajeError error={new ApiError(404, [], 'Not Found')} />
      <Link to="/">Volver al inicio</Link>
    </section>
  );
}
