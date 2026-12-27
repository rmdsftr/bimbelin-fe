import { useState } from 'react'
import { keepPreviousData, useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { isApiError, isUnauthenticated, notifyError, toErrorMessage } from '@/shared/api'
import { useDebouncedValue } from '@/shared/hooks/useDebouncedValue'
import { usersApi } from './api'
import type {
  CreateUserInput,
  Me,
  NewPasswordInput,
  Role,
  UserData,
  UserDataInput,
  UserDetail,
  UserListItem,
  UserListParams,
  UserOption,
  UserStatus,
} from './types'
import {
  hasErrors,
  validateCreateUser,
  validateNewPassword,
  validateUserData,
  type CreateUserErrors,
  type NewPasswordErrors,
  type UserDataErrors,
} from './validation'

export const usersKeys = {
  all: ['users'] as const,
  me: () => [...usersKeys.all, 'me'] as const,
  lists: () => [...usersKeys.all, 'list'] as const,
  list: (params: UserListParams) => [...usersKeys.lists(), params] as const,
  summary: () => [...usersKeys.all, 'summary'] as const,
  detail: (id: string) => [...usersKeys.all, 'detail', id] as const,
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

export function useUserDetail(id: string) {
  const { data, error, isPending } = useQuery({
    queryKey: usersKeys.detail(id),
    queryFn: () => usersApi.detail(id),
  })

  return {
    user: data,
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

const USER_OPTION_LIMIT = 20

export function useUserOptions(search: string) {
  const term = search.trim()
  const keyword = useDebouncedValue(term, 300)
  const { data, error, isLoading } = useQuery({
    queryKey: [...usersKeys.lists(), 'options', keyword],
    queryFn: () => usersApi.list({ search: keyword, status: 'aktif', page: 1, pageSize: USER_OPTION_LIMIT }),
    placeholderData: keepPreviousData,
    enabled: keyword !== '',
  })

  const users: UserOption[] = keyword ? (data?.items ?? []).map(({ id, nama, email }) => ({ id, nama, email })) : []
  return {
    users,
    isLoading: isLoading || term !== keyword,
    errorMessage: error ? toErrorMessage(error) : null,
  }
}

type UserActionOptions = {
  onSuccess: (message: string) => void
  onError: (message: string) => void
}

export function useUpdateUserStatus(id: string, { onSuccess, onError }: UserActionOptions) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: (status: UserStatus) => usersApi.updateStatus(id, status),
    onSuccess: ({ message, data }) => {
      onSuccess(message)
      queryClient.setQueryData(usersKeys.detail(id), data)
      void queryClient.invalidateQueries({ queryKey: usersKeys.lists() })
      void queryClient.invalidateQueries({ queryKey: usersKeys.summary() })
    },
    onError: (error) => notifyError(onError, error),
  })

  return { updateStatus: (status: UserStatus) => mutation.mutate(status), isPending: mutation.isPending }
}

export function useUpdateUserRole(id: string, { onSuccess, onError }: UserActionOptions) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: (role: Role) => usersApi.updateRole(id, role),
    onSuccess: ({ message, data }) => {
      onSuccess(message)
      queryClient.setQueryData(usersKeys.detail(id), data)
      void queryClient.invalidateQueries({ queryKey: usersKeys.lists() })
      void queryClient.invalidateQueries({ queryKey: usersKeys.summary() })
    },
    onError: (error) => notifyError(onError, error),
  })

  return { updateRole: (role: Role) => mutation.mutate(role), isPending: mutation.isPending }
}

const syncProfil = (queryClient: QueryClient, user: UserDetail) => {
  queryClient.setQueryData(usersKeys.detail(user.id), user)
  void queryClient.invalidateQueries({ queryKey: usersKeys.lists() })
  return queryClient.invalidateQueries({ queryKey: usersKeys.me() })
}

const changed = <T>(next: T, current: T) => (next === current ? undefined : next)

const toUserDataChanges = (user: Me, input: UserDataInput): Partial<UserData> => ({
  nama: changed(input.nama.trim(), user.nama),
  nickname: changed(input.nickname.trim(), user.nickname),
  noHp: changed(input.noHp.trim() || null, user.noHp),
  namaBank: changed(input.namaBank.trim() || null, user.namaBank),
  noRekening: changed(input.noRekening.trim() || null, user.noRekening),
})

type UpdateUserDataOptions = UserActionOptions & {
  onUnchanged: () => void
}

export function useUpdateUserData(user: Me, { onSuccess, onError, onUnchanged }: UpdateUserDataOptions) {
  const queryClient = useQueryClient()
  const [fieldErrors, setFieldErrors] = useState<UserDataErrors>({})

  const mutation = useMutation({
    mutationFn: (changes: Partial<UserData>) => usersApi.updateData(user.id, changes),
    onSuccess: async ({ message, data }) => {
      await syncProfil(queryClient, data)
      onSuccess(message)
    },
    onError: (error) => notifyError(onError, error),
  })

  const submit = (input: UserDataInput) => {
    const errors = validateUserData(input)
    setFieldErrors(errors)
    if (hasErrors(errors)) return

    const changes = toUserDataChanges(user, input)
    if (Object.values(changes).every((value) => value === undefined)) {
      onUnchanged()
      return
    }
    mutation.mutate(changes)
  }

  const clearFieldError = (field: keyof UserDataInput) =>
    setFieldErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev))

  return { submit, fieldErrors, clearFieldError, isPending: mutation.isPending }
}

export function useUpdateUserFoto(id: string, { onSuccess, onError }: UserActionOptions) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: (foto: File) => usersApi.updateFoto(id, foto),
    onSuccess: async ({ message, data }) => {
      await syncProfil(queryClient, data)
      onSuccess(message)
    },
    onError: (error) => notifyError(onError, error),
  })

  return { updateFoto: (foto: File) => mutation.mutate(foto), isPending: mutation.isPending }
}

export function useDeleteUserFoto(id: string, { onSuccess, onError }: UserActionOptions) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: () => usersApi.removeFoto(id),
    onSuccess: async ({ message, data }) => {
      await syncProfil(queryClient, data)
      onSuccess(message)
    },
    onError: (error) => notifyError(onError, error),
  })

  return { removeFoto: () => mutation.mutate(), isPending: mutation.isPending }
}

export function useUpdatePassword({ onSuccess, onError }: UserActionOptions) {
  const queryClient = useQueryClient()
  const [fieldErrors, setFieldErrors] = useState<NewPasswordErrors>({})

  const mutation = useMutation({
    mutationFn: usersApi.updatePassword,
    onSuccess: async ({ message }) => {
      await queryClient.cancelQueries({ queryKey: usersKeys.me() })
      onSuccess(message)
      queryClient.setQueryData(usersKeys.me(), null)
    },
    onError: (error) => {
      notifyError(onError, error)
      if (isApiError(error) && error.status === 'CONFLICT') {
        void queryClient.invalidateQueries({ queryKey: usersKeys.me() })
      }
    },
  })

  const submit = (input: NewPasswordInput) => {
    const errors = validateNewPassword(input)
    setFieldErrors(errors)
    if (hasErrors(errors)) return

    mutation.mutate({
      passwordBaru: input.passwordBaru,
      passwordLama: input.passwordLama,
      idToken: input.idToken ?? undefined,
    })
  }

  const clearFieldError = (field: keyof NewPasswordInput) =>
    setFieldErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev))

  return { submit, fieldErrors, clearFieldError, isPending: mutation.isPending }
}

export function useDeleteUser(id: string, { onSuccess, onError }: UserActionOptions) {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: () => usersApi.remove(id),
    onSuccess: ({ message }) => {
      onSuccess(message)
      queryClient.removeQueries({ queryKey: usersKeys.detail(id) })
      void queryClient.invalidateQueries({ queryKey: usersKeys.lists() })
      void queryClient.invalidateQueries({ queryKey: usersKeys.summary() })
    },
    onError: (error) => notifyError(onError, error),
  })

  return { remove: () => mutation.mutate(), isPending: mutation.isPending }
}

type CreateUserOptions = {
  onSuccess: (message: string, user: UserListItem) => void
  onError: (message: string) => void
}

export function useCreateUser({ onSuccess, onError }: CreateUserOptions) {
  const queryClient = useQueryClient()
  const [fieldErrors, setFieldErrors] = useState<CreateUserErrors>({})

  const mutation = useMutation({
    mutationFn: usersApi.create,
    onSuccess: ({ message, data }) => {
      onSuccess(message, data)
      void queryClient.invalidateQueries({ queryKey: usersKeys.lists() })
      void queryClient.invalidateQueries({ queryKey: usersKeys.summary() })
    },
    onError: (error) => notifyError(onError, error),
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
