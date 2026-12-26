import { createBrowserRouter } from 'react-router'
import { ErrorPage } from './ErrorPage'
import { publicRoutes } from './routes/public'
import { ownerRoutes } from './routes/owner'
import { tutorRoutes } from './routes/tutor'

export const router = createBrowserRouter([
  { errorElement: <ErrorPage />, children: [...publicRoutes, ownerRoutes, tutorRoutes] },
])
