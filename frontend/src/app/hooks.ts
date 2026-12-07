import { useDispatch, useSelector } from 'react-redux'
import type { AppDispatch, RootState } from './store'

// Versiones tipadas de los hooks de react-redux: se definen una vez y se usan en toda la app.
export const useAppDispatch = useDispatch.withTypes<AppDispatch>()
export const useAppSelector = useSelector.withTypes<RootState>()
