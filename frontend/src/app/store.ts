import { configureStore } from '@reduxjs/toolkit'
import solicitudesReducer from '../features/solicitudes/solicitudesSlice'

// Una fábrica para que cada test pueda arrancar con un store limpio.
export function crearStore() {
  return configureStore({
    reducer: {
      solicitudes: solicitudesReducer,
    },
  })
}

export const store = crearStore()

// Tipos derivados del store, para que useSelector y useDispatch conozcan la forma del estado.
export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
