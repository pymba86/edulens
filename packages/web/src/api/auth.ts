import type { AuthResponseDto, CurrentUserDto, LoginRequestDto } from '@edulens/shared'

import { httpClient } from './http'

export const createAuthApi = () => {
  const login = (payload: LoginRequestDto) => httpClient.post<AuthResponseDto>('/auth/login', payload)
  const me = () => httpClient.get<CurrentUserDto>('/auth/me')
  const logout = () => httpClient.post<{ ok: boolean }>('/auth/logout')

  return {
    login,
    me,
    logout,
  }
}

export const authApi = createAuthApi()

