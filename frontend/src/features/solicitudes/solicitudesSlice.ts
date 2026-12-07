import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { api, esErrorApi, type ErrorApi } from './api'
import type {
  DatosActualizacion,
  DatosSolicitud,
  EstadoOperacion,
  EstadoSolicitud,
  Solicitud,
} from './tipos'

interface Operacion {
  estado: EstadoOperacion
  error: ErrorApi | null
}

export interface SolicitudesState {
  items: Solicitud[]
  // idPedido: si cambiás el filtro rápido, solo cuenta la respuesta del último pedido.
  listado: Operacion & { idPedido: string | null }
  guardado: Operacion
  borrado: Operacion & { idEnCurso: number | null }
}

const sinOperacion: Operacion = { estado: 'inactivo', error: null }

export const estadoInicial: SolicitudesState = {
  items: [],
  listado: { ...sinOperacion, idPedido: null },
  guardado: { ...sinOperacion },
  borrado: { ...sinOperacion, idEnCurso: null },
}

function aErrorApi(e: unknown): ErrorApi {
  return esErrorApi(e) ? e : { tipo: 'servidor', mensaje: 'Ocurrió un error inesperado.', errores: [] }
}

// createAsyncThunk despacha solo tres acciones: pending, fulfilled y rejected.
// rejectWithValue hace que el ErrorApi llegue entero al reducer.
export const cargarSolicitudes = createAsyncThunk<
  Solicitud[],
  EstadoSolicitud | undefined,
  { rejectValue: ErrorApi }
>('solicitudes/cargar', async (estado, { rejectWithValue }) => {
  try {
    return await api.listar(estado)
  } catch (e) {
    return rejectWithValue(aErrorApi(e))
  }
})

export const crearSolicitud = createAsyncThunk<Solicitud, DatosSolicitud, { rejectValue: ErrorApi }>(
  'solicitudes/crear',
  async (datos, { rejectWithValue }) => {
    try {
      return await api.crear(datos)
    } catch (e) {
      return rejectWithValue(aErrorApi(e))
    }
  },
)

export const actualizarSolicitud = createAsyncThunk<
  Solicitud,
  { id: number; datos: DatosActualizacion },
  { rejectValue: ErrorApi }
>('solicitudes/actualizar', async ({ id, datos }, { rejectWithValue }) => {
  try {
    return await api.actualizar(id, datos)
  } catch (e) {
    return rejectWithValue(aErrorApi(e))
  }
})

export const borrarSolicitud = createAsyncThunk<number, number, { rejectValue: ErrorApi }>(
  'solicitudes/borrar',
  async (id, { rejectWithValue }) => {
    try {
      await api.borrar(id)
      return id
    } catch (e) {
      return rejectWithValue(aErrorApi(e))
    }
  },
)

const solicitudesSlice = createSlice({
  name: 'solicitudes',
  initialState: estadoInicial,
  reducers: {
    // Al entrar a un formulario se limpia el resultado del guardado anterior.
    reiniciarGuardado(state) {
      state.guardado = { ...sinOperacion }
    },
    reiniciarBorrado(state) {
      state.borrado = { ...sinOperacion, idEnCurso: null }
    },
  },
  // Redux Toolkit usa Immer: estas "mutaciones" en realidad producen un estado nuevo e inmutable.
  extraReducers: (builder) => {
    builder
      .addCase(cargarSolicitudes.pending, (state, action) => {
        state.listado = { estado: 'cargando', error: null, idPedido: action.meta.requestId }
      })
      .addCase(cargarSolicitudes.fulfilled, (state, action) => {
        if (state.listado.idPedido !== action.meta.requestId) return
        state.items = action.payload
        state.listado.estado = 'exito'
      })
      .addCase(cargarSolicitudes.rejected, (state, action) => {
        if (state.listado.idPedido !== action.meta.requestId) return
        state.listado.estado = 'error'
        state.listado.error = action.payload ?? null
      })

      .addCase(crearSolicitud.pending, (state) => {
        state.guardado = { estado: 'cargando', error: null }
      })
      .addCase(crearSolicitud.fulfilled, (state, action) => {
        state.items.unshift(action.payload)
        state.guardado.estado = 'exito'
      })
      .addCase(crearSolicitud.rejected, (state, action) => {
        state.guardado = { estado: 'error', error: action.payload ?? null }
      })

      .addCase(actualizarSolicitud.pending, (state) => {
        state.guardado = { estado: 'cargando', error: null }
      })
      .addCase(actualizarSolicitud.fulfilled, (state, action) => {
        const i = state.items.findIndex((s) => s.id === action.payload.id)
        if (i !== -1) state.items[i] = action.payload
        state.guardado.estado = 'exito'
      })
      .addCase(actualizarSolicitud.rejected, (state, action) => {
        state.guardado = { estado: 'error', error: action.payload ?? null }
      })

      .addCase(borrarSolicitud.pending, (state, action) => {
        state.borrado = { estado: 'cargando', error: null, idEnCurso: action.meta.arg }
      })
      .addCase(borrarSolicitud.fulfilled, (state, action) => {
        state.items = state.items.filter((s) => s.id !== action.payload)
        state.borrado = { estado: 'exito', error: null, idEnCurso: null }
      })
      .addCase(borrarSolicitud.rejected, (state, action) => {
        state.borrado = { estado: 'error', error: action.payload ?? null, idEnCurso: null }
      })
  },
})

export const { reiniciarGuardado, reiniciarBorrado } = solicitudesSlice.actions
export default solicitudesSlice.reducer
