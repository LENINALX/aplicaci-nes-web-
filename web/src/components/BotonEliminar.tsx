import { useState } from 'react';

interface Props {
  /** Se ejecuta tras confirmar; si lanza un error, lo muestra el padre. */
  onConfirmar: () => Promise<void>;
  texto?: string;
}

/** Botón de eliminar con confirmación en dos pasos (sin window.confirm). */
export function BotonEliminar({ onConfirmar, texto = 'Eliminar' }: Props) {
  const [confirmando, setConfirmando] = useState(false);
  const [enviando, setEnviando] = useState(false);

  if (!confirmando) {
    return (
      <button type="button" className="boton boton-peligro" onClick={() => setConfirmando(true)}>
        {texto}
      </button>
    );
  }

  const confirmar = async () => {
    setEnviando(true);
    try {
      await onConfirmar();
    } finally {
      setEnviando(false);
      setConfirmando(false);
    }
  };

  return (
    <span className="confirmar" role="group" aria-label="Confirmar eliminación">
      <span>¿Seguro? No se puede deshacer.</span>
      <button type="button" className="boton boton-peligro" onClick={confirmar} disabled={enviando}>
        Sí, eliminar
      </button>
      <button type="button" className="boton boton-secundario" onClick={() => setConfirmando(false)}>
        Cancelar
      </button>
    </span>
  );
}
