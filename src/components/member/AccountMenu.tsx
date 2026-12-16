import { useEffect, useRef, useState } from 'react'
import { Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline'
import { Link, useLocation, useNavigate } from '@/lib/router'
import { ConfirmModal } from '../forms/ConfirmModal'

const groups = [
  {
    title: 'My profile',
    links: [
      { label: 'Edit profile', to: '/my-profile' },
      { label: 'Photo privacy', to: '/my-profile#photos' },
      { label: 'Partner preference', to: '/partner-preference' },
      { label: 'Profile visitors', to: '/activity/visitors' },
      { label: 'Contacts', to: '/activity/contacts' },
      { label: 'Membership plans', to: '/membership' },
    ],
  },
  {
    title: 'Account',
    links: [
      { label: 'Change password', to: '/settings/password' },
      { label: 'Delete profile', to: '/settings/delete' },
    ],
  },
  {
    title: 'Support',
    links: [
      { label: 'Help centre', to: '/settings/help' },
      { label: 'Give feedback', to: '/settings/feedback' },
      { label: 'Terms and conditions', to: '/settings/terms' },
      { label: 'Privacy policy', to: '/settings/privacy' },
    ],
  },
]

const DONATE_URL = 'https://contributions.heartfulness.org/in-en/donation-general-fund'
const itemClass =
  'block w-full rounded-lg px-3 py-2 text-left text-sm text-slate-700 transition hover:bg-slate-100 hover:text-slate-900'

/** Everything that is not used daily, behind the menu button in the header. */
export const AccountMenu = () => {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  const [confirmingLogout, setConfirmingLogout] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    if (!open) return
    const closeOutside = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', closeOutside)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('mousedown', closeOutside)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [open])

  const logout = () => {
    window.localStorage.removeItem('abhyasi-token')
    window.localStorage.removeItem('abhyasi-user-id')
    navigate('/login', { replace: true })
  }

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((isOpen) => !isOpen)}
        aria-expanded={open}
        aria-label={open ? 'Close menu' : 'Open menu'}
        className="flex h-10 w-10 items-center justify-center rounded-full text-slate-700 transition hover:bg-slate-100"
      >
        {open ? <XMarkIcon className="h-6 w-6" /> : <Bars3Icon className="h-6 w-6" />}
      </button>

      {open && (
        <nav
          aria-label="Account"
          className="absolute right-0 top-12 max-h-[calc(100dvh-4.5rem)] w-64 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-2 shadow-xl"
        >
          {groups.map((group) => (
            <div key={group.title} className="border-b border-slate-100 py-2 first:pt-0">
              <p className="px-3 pb-1 pt-1 text-xs font-semibold text-slate-500">{group.title}</p>
              {group.links.map((link) => (
                <Link key={link.to} to={link.to} className={itemClass}>
                  {link.label}
                </Link>
              ))}
            </div>
          ))}
          <div className="pt-2">
            <a href={DONATE_URL} target="_blank" rel="noopener noreferrer" className={itemClass}>
              Donate
            </a>
            <button
              type="button"
              onClick={() => {
                setOpen(false)
                setConfirmingLogout(true)
              }}
              className={`${itemClass} font-semibold text-brand-700 hover:text-brand-800`}
            >
              Log out
            </button>
          </div>
        </nav>
      )}

      <ConfirmModal
        open={confirmingLogout}
        title="Log out?"
        description="You can log in again any time with your mobile number."
        cancelLabel="Stay"
        confirmLabel="Log out"
        onCancel={() => setConfirmingLogout(false)}
        onConfirm={logout}
      />
    </div>
  )
}
