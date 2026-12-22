import { createBrowserRouter } from 'react-router'
import { publicRoutes } from './routes/public'
import { ownerRoutes } from './routes/owner'
import { tutorRoutes } from './routes/tutor'

export const router = createBrowserRouter([...publicRoutes, ownerRoutes, tutorRoutes])
