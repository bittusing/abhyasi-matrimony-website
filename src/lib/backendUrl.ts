/** Origin of the backend, without a trailing slash. */
export const backendBaseUrl = (process.env.NEXT_PUBLIC_BACKEND_BASE_URL || 'http://localhost:3856').replace(/\/$/, '')

/** Base address of the API, without a trailing slash. */
export const apiBaseUrl = (process.env.NEXT_PUBLIC_API_BASE_URL || `${backendBaseUrl}/api`).replace(/\/+$/, '')

/** Address of a member's photo. `width` is the space it fills on screen; the server sends the nearest size. */
export const photoUrl = (userId: string, photoId: string, width: 160 | 480 | 960) =>
  `${backendBaseUrl}/api/profile/file/${userId}/${photoId}?w=${width}`
