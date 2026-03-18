import type {
  AuthResponseDto,
  CurrentUserDto,
  LoginRequestDto,
  SwitchOrganizationRequestDto,
} from '@edulens/shared'

import { httpClient } from './http'

export const createAuthApi = () => {
  const login = (payload: LoginRequestDto) => httpClient.post<AuthResponseDto>('/auth/login', payload)
  const me = () => httpClient.get<CurrentUserDto>('/auth/me')
  const logout = () => httpClient.post<{ ok: boolean }>('/auth/logout')
  const switchOrganization = (payload: SwitchOrganizationRequestDto) =>
    httpClient.post<AuthResponseDto>('/auth/switch-organization', payload)

  return {
    login,
    me,
    logout,
    switchOrganization,
  }
}

export const authApi = createAuthApi()
