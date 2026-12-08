import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router";
import { useAppDispatch, useAppSelector } from "../../../app/hooks";
import { BannerError } from "../../../shared/BannerError";
import { DialogoConfirmacion } from "../componentes/DialogoConfirmacion";
import { EstadoVacio } from "../componentes/EstadoVacio";
import { FiltroEstado } from "../componentes/FiltroEstado";
import { ListaEsqueleto } from "../componentes/ListaEsqueleto";
import { TarjetaSolicitud } from "../componentes/TarjetaSolicitud";
import {
  borrarSolicitud,
  cargarSolicitudes,
  reiniciarBorrado,
} from "../solicitudesSlice";
import { ESTADOS, type EstadoSolicitud, type Solicitud } from "../tipos";

// Lee ?estado= de la URL y descarta valores que no existen.
function leerFiltro(valor: string | null): EstadoSolicitud | undefined {
  return ESTADOS.find((estado) => estado === valor);
}

interface Props {
  // Link a la sala, para quien está en el modo clásico en un equipo que la soporta.
  ofrecerSala?: boolean;
}

export function ListaPage({ ofrecerSala = false }: Props) {
  const dispatch = useAppDispatch();
  const { items, listado, borrado } = useAppSelector(
    (state) => state.solicitudes,
  );
  const [parametros, setParametros] = useSearchParams();
  const filtro = leerFiltro(parametros.get("estado"));
  const [aBorrar, setABorrar] = useState<Solicitud | null>(null);
  const location = useLocation();
  const navigate = useNavigate();
  // Aviso que dejan las pantallas de alta y edición al volver (ej. "Solicitud creada.").
  // Se copia a estado local y se borra del historial, para que no reaparezca al recargar.
  const [aviso] = useState(
    () => (location.state as { aviso?: string } | null)?.aviso,
  );

  useEffect(() => {
    if (location.state)
      navigate({ search: location.search }, { replace: true, state: null });
  }, [location.state, location.search, navigate]);

  // Cada vez que cambia el filtro, se vuelve a pedir la lista al backend.
  useEffect(() => {
    dispatch(cargarSolicitudes(filtro));
  }, [dispatch, filtro]);

  function cambiarFiltro(estado: EstadoSolicitud | undefined) {
    setParametros(estado ? { estado } : {});
  }

  function confirmarBorrado() {
    if (!aBorrar) return;
    dispatch(borrarSolicitud(aBorrar.id));
    setABorrar(null);
  }

  // 'inactivo' también muestra esqueletos: es el instante antes del primer pedido.
  const cargando =
    listado.estado === "cargando" || listado.estado === "inactivo";

  return (
    <section aria-labelledby="titulo-lista">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h1 id="titulo-lista" className="text-2xl font-semibold tracking-tight">
          Solicitudes
        </h1>
        <div className="flex flex-wrap items-center gap-4">
          {ofrecerSala && (
            <Link
              to="/app?modo=sala"
              className="text-sm text-acento-fuerte underline-offset-4 hover:underline"
            >
              Probar la sala
            </Link>
          )}
          <Link
            to="/app/nueva"
            className="rounded-lg bg-acento px-4 py-2 font-medium text-white shadow-[0_0_20px_-6px_var(--color-acento)] hover:bg-acento-fuerte"
          >
            + Nueva solicitud
          </Link>
        </div>
      </div>

      <div className="mb-6">
        <FiltroEstado valor={filtro} onCambiar={cambiarFiltro} />
      </div>

      <div className="mb-6 flex flex-col gap-3 empty:hidden">
        {aviso && (
          <p
            role="status"
            className="rounded-xl border border-exito/40 bg-exito/10 px-4 py-3 text-sm"
          >
            {aviso}
          </p>
        )}
        {borrado.estado === "error" && borrado.error && (
          <BannerError
            mensaje={`No se pudo borrar: ${borrado.error.mensaje}`}
            onCerrar={() => dispatch(reiniciarBorrado())}
          />
        )}
      </div>

      {listado.estado === "error" ? (
        <BannerError
          mensaje={
            listado.error?.mensaje ?? "No pudimos cargar las solicitudes."
          }
          onReintentar={() => dispatch(cargarSolicitudes(filtro))}
        />
      ) : cargando ? (
        <ListaEsqueleto />
      ) : items.length === 0 ? (
        <EstadoVacio filtro={filtro} />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {items.map((solicitud) => (
            <li key={solicitud.id} className="flex">
              <TarjetaSolicitud
                solicitud={solicitud}
                borrando={borrado.idEnCurso === solicitud.id}
                onBorrar={setABorrar}
              />
            </li>
          ))}
        </ul>
      )}

      <DialogoConfirmacion
        abierto={aBorrar !== null}
        titulo="¿Borrar la solicitud?"
        mensaje={
          aBorrar
            ? `Se va a borrar la solicitud de ${aBorrar.nombreSolicitante}. No se puede deshacer.`
            : ""
        }
        textoConfirmar="Sí, borrar"
        onConfirmar={confirmarBorrado}
        onCancelar={() => setABorrar(null)}
      />
    </section>
  );
}
