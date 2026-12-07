import { configureStore } from '@reduxjs/toolkit'
import solicitudesReducer from '../features/solicitudes/solicitudesSlice'

export const store = configureStore({
  reducer: {
    solicitudes: solicitudesReducer,
  },
})

// Tipos derivados del store, para que useSelector y useDispatch conozcan la forma del estado.
export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
