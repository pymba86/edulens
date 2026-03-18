import type { CurrentUserDto } from '@edulens/shared'

export interface AppBindings {
  Variables: {
    currentUser: CurrentUserDto | null
    requestId: string
  }
}

