import { useState } from 'react'
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { isUnauthenticated, toErrorMessage } from '@/shared/api'
import { usersApi } from './api'
import type { CreateUserInput, UserListItem, UserListParams } from './types'
import { hasErrors, validateCreateUser, type CreateUserErrors } from './validation'

export const usersKeys = {
  all: ['users'] as const,
  me: () => [...usersKeys.all, 'me'] as const,
  lists: () => [...usersKeys.all, 'list'] as const,
  list: (params: UserListParams) => [...usersKeys.lists(), params] as const,
  summary: () => [...usersKeys.all, 'summary'] as const,
}

export const useMe = () =>
  useQuery({
    queryKey: usersKeys.me(),
    queryFn: usersApi.me,
    retry: false,
    staleTime: 5 * 60 * 1000,
  })

export function useSession() {
  const { data, error, isPending } = useMe()
  if (error && !isUnauthenticated(error)) throw error
  return { user: data, isPending }
}

export function useUserSummary() {
  const { data, error, isPending } = useQuery({
    queryKey: usersKeys.summary(),
    queryFn: usersApi.summary,
  })

  return {
    summary: data,
    isPending,
    errorMessage: error ? toErrorMessage(error) : null,
  }
}

export function useUsers(params: UserListParams) {
  const { data, error, isPending, isFetching } = useQuery({
    queryKey: usersKeys.list(params),
    queryFn: () => usersApi.list(params),
    placeholderData: keepPreviousData,
  })

  return {
    users: data?.items ?? [],
    total: data?.total ?? 0,
    isPending,
    isFetching,
    errorMessage: error ? toErrorMessage(error) : null,
  }
}

type CreateUserOptions = {
  onSuccess: (user: UserListItem) => void
  onError: (message: string) => void
}

export function useCreateUser({ onSuccess, onError }: CreateUserOptions) {
  const queryClient = useQueryClient()
  const [fieldErrors, setFieldErrors] = useState<CreateUserErrors>({})

  const mutation = useMutation({
    mutationFn: usersApi.create,
    onSuccess: (user) => {
      onSuccess(user)
      void queryClient.invalidateQueries({ queryKey: usersKeys.lists() })
      void queryClient.invalidateQueries({ queryKey: usersKeys.summary() })
    },
    onError: (error) => onError(toErrorMessage(error)),
  })

  const submit = (input: CreateUserInput) => {
    const errors = validateCreateUser(input)
    setFieldErrors(errors)
    if (hasErrors(errors) || !input.role) {
      mutation.reset()
      return
    }
    mutation.mutate({ ...input, role: input.role })
  }

  const clearFieldError = (field: keyof CreateUserInput) =>
    setFieldErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev))

  return {
    submit,
    fieldErrors,
    clearFieldError,
    isPending: mutation.isPending,
  }
}
