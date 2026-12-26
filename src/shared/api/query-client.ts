import { QueryClient } from '@tanstack/react-query'
import { isApiError, isServerDown } from './errors'

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) =>
        !(isApiError(error) && error.httpStatus < 500) && failureCount < 2,
      throwOnError: (error) => isServerDown(error),
    },
  },
})
