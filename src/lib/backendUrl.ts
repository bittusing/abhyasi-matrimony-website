/** An address from the environment, used only when it is a full http(s) address: a wrong value (such as the variable's own name) is ignored. */
const fullUrl = (value: string | undefined) => (value && /^https?:\/\/[^/]/.test(value.trim()) ? value.trim().replace(/\/+$/, '') : '')

/** Where the live backend is, when the environment gives no usable address. */
const fallbackOrigin = process.env.NODE_ENV === 'production' ? 'https://api.abhyasimatrimony.com' : 'http://localhost:3856'

/** Base address of the API, without a trailing slash. */
const envApiBaseUrl = fullUrl(process.env.NEXT_PUBLIC_API_BASE_URL)

/** Origin of the backend, without a trailing slash. */
export const backendBaseUrl =
  fullUrl(process.env.NEXT_PUBLIC_BACKEND_BASE_URL) || envApiBaseUrl.replace(/\/api$/, '') || fallbackOrigin

export const apiBaseUrl = envApiBaseUrl || `${backendBaseUrl}/api`

/** Address of the chat connection. */
export const socketUrl = fullUrl(process.env.NEXT_PUBLIC_SOCKET_URL) || backendBaseUrl

/** Address of a member's photo. `width` is the space it fills on screen; the server sends the nearest size. */
export const photoUrl = (userId: string, photoId: string, width: 160 | 480 | 960) =>
  `${backendBaseUrl}/api/profile/file/${userId}/${photoId}?w=${width}`
