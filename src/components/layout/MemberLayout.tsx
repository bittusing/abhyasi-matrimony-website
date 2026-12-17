'use client'

import type { ComponentType, ReactNode, SVGProps } from 'react'
import {
  BellIcon,
  BoltIcon,
  ChatBubbleLeftRightIcon,
  ChevronRightIcon,
  MagnifyingGlassIcon,
  StarIcon,
  UsersIcon,
} from '@heroicons/react/24/outline'
import { Link, useLocation } from '@/lib/router'
import { cn } from '@/lib/cn'
import { updateOpenList } from '@/lib/openList'
import { useMember } from '../../context/MemberContext'
import { NotificationCountProvider } from '../../context/NotificationCountContext'
import { useNotificationCounts } from '../../hooks/useNotificationCounts'
import { formatProfileCode } from '../../utils/profileTransform'
import { AccountMenu } from '../member/AccountMenu'
import { MemberPhoto } from '../member/MemberPhoto'

type Section = {
  label: string
  to: string
  icon: ComponentType<SVGProps<SVGSVGElement>>
  /** Pages that belong to this section */
  paths: string[]
}

const sections: Section[] = [
  { label: 'Matches', to: '/matches', icon: UsersIcon, paths: ['/matches', '/search', '/profile'] },
  { label: 'Activity', to: '/activity', icon: BoltIcon, paths: ['/activity', '/notifications'] },
  { label: 'Messenger', to: '/messages', icon: ChatBubbleLeftRightIcon, paths: ['/messages'] },
  { label: 'Upgrade', to: '/membership', icon: StarIcon, paths: ['/membership'] },
]

const isUnder = (pathname: string, base: string) => pathname === base || pathname.startsWith(`${base}/`)

/** The menu leads to a new list. Only going back shows the one that was left. */
const startAfresh = () => updateOpenList({ viewed: undefined })

const iconButton =
  'relative flex h-10 w-10 items-center justify-center rounded-full text-slate-700 transition hover:bg-slate-100'

export const MemberLayout = ({ children }: { children: ReactNode }) => {
  const { pathname } = useLocation()
  const { member } = useMember()
  const notifications = useNotificationCounts()
  const { counts, unreadMessages } = notifications
  const newIn: Record<string, number> = { '/activity': counts.interestReceived, '/messages': unreadMessages }

  const isActive = (section: Section) => section.paths.some((path) => isUnder(pathname, path))
  // These pages have their own bar at the bottom of a phone screen.
  const hasOwnBottomBar = isUnder(pathname, '/profile') || pathname.startsWith('/messages/')
  const name = member.name?.split(' ')[0] || 'there'

  return (
    <NotificationCountProvider {...notifications}>
      <div className="min-h-screen bg-slate-100">
        <header className="sticky top-0 z-50 border-b border-slate-200 bg-white">
          <div className="mx-auto flex h-16 max-w-[1000px] items-center justify-between px-4">
            <Link to="/matches" className="flex items-center gap-2.5" aria-label="Abhyasi Matrimony, go to matches">
              <img src="/logo.png" alt="" className="h-9 w-9 rounded-lg object-cover" />
              <span className="font-display text-lg font-semibold leading-none text-brand-800">Abhyasi Matrimony</span>
            </Link>
            <div className="flex items-center gap-1">
              <Link to="/search" className={iconButton} aria-label="Search">
                <MagnifyingGlassIcon className="h-6 w-6" />
              </Link>
              <Link
                to="/notifications"
                className={iconButton}
                aria-label={counts.total > 0 ? `Notifications, ${counts.total} new` : 'Notifications'}
              >
                <BellIcon className="h-6 w-6" />
                {counts.total > 0 && (
                  <span className="absolute right-0.5 top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-600 px-1 text-[11px] font-semibold text-white">
                    {counts.total > 9 ? '9+' : counts.total}
                  </span>
                )}
              </Link>
              <AccountMenu />
            </div>
          </div>
        </header>

        <div className="mx-auto grid max-w-[1000px] gap-6 px-3 pb-24 pt-4 sm:px-4 lg:grid-cols-[272px_minmax(0,1fr)] lg:pb-12 lg:pt-6">
          <aside className="hidden lg:block">
            <div className="sticky top-[88px] rounded-xl border border-slate-200 bg-white py-5">
              <div className="flex items-center gap-4 px-5">
                <Link to="/my-profile" className="flex-shrink-0">
                  <MemberPhoto
                    src={member.photo}
                    gender={member.gender}
                    alt="Your profile photo"
                    className="h-[72px] w-[72px] rounded-full object-cover object-top"
                  />
                </Link>
                <div className="min-w-0">
                  <p className="truncate font-display text-xl font-semibold text-slate-900">Hi {name}!</p>
                  <p className="mt-0.5 text-sm text-slate-600">{formatProfileCode(member.heartsId)}</p>
                  <Link to="/my-profile" className="text-sm font-semibold text-brand-700 hover:text-brand-600">
                    Edit profile
                  </Link>
                </div>
              </div>
              <nav aria-label="Main" className="mt-5 border-t border-slate-100 pt-2">
                {sections.map((section) => {
                  const active = isActive(section)
                  return (
                    <Link
                      key={section.to}
                      to={section.to}
                      onClick={startAfresh}
                      aria-current={active ? 'page' : undefined}
                      className={cn(
                        'flex items-center gap-3 px-5 py-3.5 text-[15px] transition hover:bg-slate-50',
                        active ? 'font-semibold text-slate-900' : 'text-slate-600',
                      )}
                    >
                      <span className="flex-1">{section.label}</span>
                      {newIn[section.to] > 0 && (
                        <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs font-semibold text-brand-700">
                          {newIn[section.to]} new
                        </span>
                      )}
                      <ChevronRightIcon className="h-4 w-4 text-slate-400" aria-hidden="true" />
                    </Link>
                  )
                })}
              </nav>
            </div>
          </aside>

          <main className="min-w-0">{children}</main>
        </div>

        {!hasOwnBottomBar && (
          <nav
            aria-label="Main"
            className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] lg:hidden"
          >
            {sections.map((section) => {
              const active = isActive(section)
              return (
                <Link
                  key={section.to}
                  to={section.to}
                  onClick={startAfresh}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'relative flex flex-col items-center gap-1 py-2.5 text-xs',
                    active ? 'font-semibold text-brand-700' : 'text-slate-600',
                  )}
                >
                  <section.icon className="h-6 w-6" aria-hidden="true" />
                  {section.label}
                  {newIn[section.to] > 0 && (
                    <span className="absolute left-1/2 top-1.5 ml-1.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-brand-600 px-1 text-[11px] font-semibold text-white">
                      {newIn[section.to] > 9 ? '9+' : newIn[section.to]}
                      <span className="sr-only"> new</span>
                    </span>
                  )}
                </Link>
              )
            })}
          </nav>
        )}
      </div>
    </NotificationCountProvider>
  )
}
