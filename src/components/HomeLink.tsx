import { useState } from "react";
import { hrefFor } from "../router";
import { currentAttempt } from "../ui/attempt";
import { Dialog } from "./Dialog";

const goHome = () => {
  location.hash = hrefFor({ name: "home" });
};

/**
 * Logotipo de Tecla junto a Atrás (015, US1): vuelve al inicio. Con un intento en curso pausa
 * Escuchar y Aprender y pregunta antes de salir.
 */
export function HomeLink() {
  const [asking, setAsking] = useState(false);
  return (
    <>
      <button
        type="button"
        className="icon-btn home-link"
        aria-label="Ir al inicio"
        title="Inicio"
        onClick={() => {
          const a = currentAttempt();
          if (!a.active) return goHome();
          a.pause?.();
          setAsking(true);
        }}
      >
        <svg viewBox="0 0 512 512" width="26" height="26" aria-hidden="true">
          <rect width="512" height="512" rx="110" fill="#3a4edf" />
          <g fill="#fff">
            <rect x="138" y="140" width="72" height="232" rx="14" />
            <rect x="220" y="140" width="72" height="232" rx="14" />
            <rect x="302" y="140" width="72" height="232" rx="14" />
          </g>
          <g fill="#151b2c">
            <rect x="191" y="140" width="48" height="138" rx="9" />
            <rect x="273" y="140" width="48" height="138" rx="9" />
          </g>
        </svg>
      </button>
      {asking && (
        <Dialog
          title="¿Salir al inicio?"
          onCancel={() => setAsking(false)}
          actions={
            <>
              <button type="button" className="btn" onClick={() => setAsking(false)}>
                Seguir practicando
              </button>
              <button
                type="button"
                className="btn primary"
                onClick={() => {
                  setAsking(false);
                  goHome();
                }}
              >
                Salir
              </button>
            </>
          }
        >
          <p>Se perderá el intento que estás haciendo.</p>
        </Dialog>
      )}
    </>
  );
}
