import { useCallback } from 'react'
import { signOut } from '@/lib/session'

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

type RequestConfig = Omit<RequestInit, 'method'>

type ApiErrorDetails = {
  /** The action needs a plan, or the plan has none of this feature left */
  redirectToMembership?: boolean
  /** The current plan does not include this feature */
  upgradeRequired?: boolean
  count?: number
}

/** A failed API call. `message` is the server's text and is safe to show to the member. */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly details: ApiErrorDetails = {},
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

/**
 * Lightweight API client hook to keep networking concerns outside UI components.
 */
export const useApiClient = () => {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:3856'
  const request = useCallback(
    async <TResponse>(
      path: string,
      init: RequestInit = {},
    ): Promise<TResponse> => {
      // Get auth token from localStorage
      const token = window.localStorage.getItem('abhyasi-token')

      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(init.headers as Record<string, string>),
      }

      // Add Authorization header if token exists
      if (token) {
        headers['Authorization'] = `Bearer ${token}`
      }

      // Ensure path starts with / for proper URL construction
      const normalizedPath = path.startsWith('/') ? path : `/${path}`
      const normalizedBase = baseUrl.replace(/\/+$/, '')
      const response = await fetch(`${normalizedBase}${normalizedPath}`, {
        ...init,
        headers,
      })

      // A refused token (account removed, or signed out elsewhere) ends the session on every page.
      // Choosing a new password uses its own short token and shows its own message instead.
      if (response.status === 401 && token && !normalizedPath.startsWith('/auth/updateForgottenPassword')) {
        signOut()
        if (!window.location.pathname.startsWith('/login')) window.location.replace('/login')
      }

      if (!response.ok) {
        let errorMessage = response.statusText || 'Unknown error'
        let details: ApiErrorDetails = {}

        try {
          if (response.headers.get('content-type')?.includes('application/json')) {
            const payload = await response.json()
            if (payload?.err && typeof payload.err === 'object') details = payload.err
            errorMessage =
              (typeof payload === 'string' && payload) ||
              (typeof payload?.err === 'string' && payload.err) ||
              payload?.err?.msg ||
              payload?.message ||
              payload?.error ||
              errorMessage
          } else {
            errorMessage = (await response.text()) || errorMessage
          }
        } catch {
          // Unreadable body: keep the status text
        }

        throw new ApiError(errorMessage, response.status, details)
      }

      if (response.status === 204) {
        return undefined as TResponse
      }

      return (await response.json()) as TResponse
    },
    [baseUrl],
  )

  const withBody = useCallback(
    async <TBody, TResponse>(
      method: HttpMethod,
      path: string,
      body: TBody,
      config?: RequestConfig,
    ) => {
      return request<TResponse>(path, {
        method,
        body: JSON.stringify(body),
        ...config,
      })
    },
    [request],
  )

  const get = useCallback(
    <TResponse>(path: string, config?: RequestConfig) =>
      request<TResponse>(path, { method: 'GET', ...config }),
    [request],
  )

  const post = useCallback(
    <TBody, TResponse>(path: string, body: TBody, config?: RequestConfig) =>
      withBody<TBody, TResponse>('POST', path, body, config),
    [withBody],
  )

  const put = useCallback(
    <TBody, TResponse>(path: string, body: TBody, config?: RequestConfig) =>
      withBody<TBody, TResponse>('PUT', path, body, config),
    [withBody],
  )

  const patch = useCallback(
    <TBody, TResponse>(path: string, body: TBody, config?: RequestConfig) =>
      withBody<TBody, TResponse>('PATCH', path, body, config),
    [withBody],
  )

  const remove = useCallback(
    <TResponse>(path: string, config?: RequestConfig) =>
      request<TResponse>(path, { method: 'DELETE', ...config }),
    [request],
  )

  return {
    get,
    post,
    put,
    patch,
    delete: remove,
    request,
  }
}

export type ApiClient = ReturnType<typeof useApiClient>

