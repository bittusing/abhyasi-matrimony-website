/** The signed-in member's token and what this browser remembers about them. */

const TOKEN = 'abhyasi-token'
const USER_ID = 'abhyasi-user-id'
const MEMBER = 'abhyasi-member'

export const readToken = () => window.localStorage.getItem(TOKEN)

/** A short mark of the current token, so a remembered member is never shown to somebody else who signs in. */
const tokenMark = () => readToken()?.slice(-16) ?? ''

/** The member as last loaded in this browser, while it belongs to the current token. */
export const readSavedMember = <T>(): T | null => {
  try {
    const saved = JSON.parse(window.localStorage.getItem(MEMBER) ?? 'null') as { mark?: string; member?: T } | null
    return saved?.mark && saved.mark === tokenMark() ? (saved.member ?? null) : null
  } catch {
    return null
  }
}

export const saveMember = (member: unknown) => {
  try {
    window.localStorage.setItem(MEMBER, JSON.stringify({ mark: tokenMark(), member }))
  } catch {
    // Storage is full or blocked: the member is then loaded on every visit
  }
}

/** Forgets the member on this browser. */
export const signOut = () => {
  window.localStorage.removeItem(TOKEN)
  window.localStorage.removeItem(USER_ID)
  window.localStorage.removeItem(MEMBER)
}
