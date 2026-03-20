import type { ApiResponse } from '@edulens/shared'

const defaultBaseUrl = import.meta.env.VITE_API_URL ?? '/api'

const parseResponse = async <T>(response: Response) => {
  const body = await response.json() as ApiResponse<T>

  if (!body.success) {
    throw new Error(body.error.message)
  }

  return body.data
}

export const createHttpClient = (baseUrl = defaultBaseUrl) => {
  const request = async <T>(path: string, init?: RequestInit) => {
    const headers = new Headers(init?.headers)

    if (!headers.has('content-type') && init?.body) {
      headers.set('content-type', 'application/json')
    }

    const response = await fetch(`${baseUrl}${path}`, {
      ...init,
      credentials: init?.credentials ?? 'include',
      headers,
    })

    return parseResponse<T>(response)
  }

  const get = <T>(path: string) => request<T>(path, {
    method: 'GET',
  })

  const post = <T>(path: string, body?: unknown) => request<T>(path, {
    method: 'POST',
    body: body ? JSON.stringify(body) : undefined,
  })

  const patch = <T>(path: string, body?: unknown) => request<T>(path, {
    method: 'PATCH',
    body: body ? JSON.stringify(body) : undefined,
  })

  const put = <T>(path: string, body?: unknown) => request<T>(path, {
    method: 'PUT',
    body: body ? JSON.stringify(body) : undefined,
  })

  const remove = <T>(path: string) => request<T>(path, {
    method: 'DELETE',
  })

  return {
    get,
    post,
    patch,
    put,
    delete: remove,
  }
}

export const httpClient = createHttpClient()
