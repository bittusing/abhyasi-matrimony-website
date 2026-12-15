'use client'

/**
 * Thin compatibility layer that keeps the react-router style API the app was
 * written against, but runs on the Next.js App Router. Existing screens keep
 * working unchanged while routing, SSR and code-splitting come from Next.
 */
import NextLink from 'next/link'
import {
  useParams as useNextParams,
  usePathname,
  useRouter,
  useSearchParams as useNextSearchParams,
} from 'next/navigation'
import { useCallback, useEffect, useMemo, type AnchorHTMLAttributes, type ReactNode } from 'react'

type NavigateOptions = { replace?: boolean; state?: unknown }

const STATE_KEY = 'abhyasi-nav-state'
const pathOf = (to: string) => to.split('#')[0].split('?')[0]

const saveState = (to: string, state: unknown) => {
  if (typeof window === 'undefined') return
  if (state === undefined) {
    window.sessionStorage.removeItem(STATE_KEY)
    return
  }
  try {
    window.sessionStorage.setItem(STATE_KEY, JSON.stringify({ path: pathOf(to), state }))
  } catch {
    /* storage full / blocked - state is best-effort */
  }
}

const readState = (pathname: string): any => {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.sessionStorage.getItem(STATE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as { path: string; state: unknown }
    return parsed.path === pathname ? parsed.state : null
  } catch {
    return null
  }
}

export const useNavigate = () => {
  const router = useRouter()
  return useCallback(
    (to: string | number, options?: NavigateOptions) => {
      if (typeof to === 'number') {
        if (to === -1) router.back()
        else if (to === 1) router.forward()
        else window.history.go(to)
        return
      }
      saveState(to, options?.state)
      if (options?.replace) router.replace(to)
      else router.push(to)
    },
    [router],
  )
}

export const useLocation = () => {
  const pathname = usePathname() ?? '/'
  const search = useNextSearchParams()
  const searchString = search?.toString() ?? ''
  return useMemo(
    () => ({
      pathname,
      search: searchString ? `?${searchString}` : '',
      hash: typeof window === 'undefined' ? '' : window.location.hash,
      state: readState(pathname),
      key: pathname + searchString,
    }),
    [pathname, searchString],
  )
}

export const useParams = <T extends Record<string, string | undefined> = Record<string, string>>() =>
  (useNextParams() ?? {}) as unknown as T

export const useSearchParams = (): [
  URLSearchParams,
  (next: URLSearchParams | Record<string, string>, options?: NavigateOptions) => void,
] => {
  const params = useNextSearchParams()
  const pathname = usePathname()
  const router = useRouter()
  const current = useMemo(() => new URLSearchParams(params?.toString() ?? ''), [params])
  const set = useCallback(
    (next: URLSearchParams | Record<string, string>, options?: NavigateOptions) => {
      const query = (next instanceof URLSearchParams ? next : new URLSearchParams(next)).toString()
      const url = query ? `${pathname}?${query}` : pathname
      if (options?.replace) router.replace(url)
      else router.push(url)
    },
    [pathname, router],
  )
  return [current, set]
}

type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
  to: string
  replace?: boolean
  state?: unknown
  prefetch?: boolean
}

export const Link = ({ to, replace, state, onClick, ...rest }: LinkProps) => (
  <NextLink
    href={to}
    replace={replace}
    onClick={(event) => {
      if (state !== undefined) saveState(to, state)
      onClick?.(event)
    }}
    {...rest}
  />
)

type NavLinkProps = Omit<LinkProps, 'className' | 'children'> & {
  end?: boolean
  className?: string | ((args: { isActive: boolean; isPending: boolean }) => string)
  children?: ReactNode | ((args: { isActive: boolean; isPending: boolean }) => ReactNode)
}

export const NavLink = ({ to, end, className, children, ...rest }: NavLinkProps) => {
  const pathname = usePathname() ?? '/'
  const target = pathOf(to)
  const isActive = end ? pathname === target : pathname === target || pathname.startsWith(`${target}/`)
  const args = { isActive, isPending: false }
  return (
    <Link to={to} className={typeof className === 'function' ? className(args) : className} {...rest}>
      {typeof children === 'function' ? children(args) : children}
    </Link>
  )
}

export const Navigate = ({ to, replace = true, state }: { to: string; replace?: boolean; state?: unknown }) => {
  const navigate = useNavigate()
  useEffect(() => {
    navigate(to, { replace, state })
  }, [navigate, to, replace, state])
  return null
}
