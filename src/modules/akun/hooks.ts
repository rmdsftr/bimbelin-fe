import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { usersKeys } from '@/modules/users'
import { toErrorMessage } from '@/shared/api'
import { akunApi } from './api'
import type { LoginEmailInput, LoginGoogleInput } from './types'
import { hasErrors, validateLoginEmail, type LoginEmailErrors } from './validation'

export function useLoginEmail() {
  const queryClient = useQueryClient()
  const [fieldErrors, setFieldErrors] = useState<LoginEmailErrors>({})

  const mutation = useMutation({
    mutationFn: async (input: LoginEmailInput) => {
      const result = await akunApi.loginEmail(input)
      await queryClient.refetchQueries({ queryKey: usersKeys.me() }, { throwOnError: true })
      return result
    },
  })

  const login = (input: LoginEmailInput) => {
    const errors = validateLoginEmail(input)
    setFieldErrors(errors)
    if (hasErrors(errors)) {
      mutation.reset()
      return
    }
    mutation.mutate(input)
  }

  const clearFieldError = (field: keyof LoginEmailInput) =>
    setFieldErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev))

  return {
    login,
    clearFieldError,
    fieldErrors,
    isPending: mutation.isPending,
    errorMessage: mutation.isError ? toErrorMessage(mutation.error) : null,
    clearError: () => {
      if (mutation.isError) mutation.reset()
    },
  }
}

export function useLogout() {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: akunApi.logout,
    onSettled: () => queryClient.resetQueries({ queryKey: usersKeys.me() }),
  })

  return {
    logout: () => mutation.mutate(),
    isPending: mutation.isPending,
  }
}

export function useLoginGoogle() {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: async (input: LoginGoogleInput) => {
      const result = await akunApi.loginGoogle(input)
      await queryClient.refetchQueries({ queryKey: usersKeys.me() }, { throwOnError: true })
      return result
    },
  })

  return {
    login: (input: LoginGoogleInput) => mutation.mutate(input),
    isPending: mutation.isPending,
    errorMessage: mutation.isError ? toErrorMessage(mutation.error) : null,
    clearError: () => {
      if (mutation.isError) mutation.reset()
    },
  }
}
