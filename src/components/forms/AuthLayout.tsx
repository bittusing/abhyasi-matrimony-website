import type { ReactNode } from 'react'
import { Link } from '@/lib/router'

type AuthLayoutProps = { title: string; subtitle: string; footer: ReactNode; children: ReactNode }

/** Login, registration and password reset: a form beside a photo. */
export const AuthLayout = ({ title, subtitle, footer, children }: AuthLayoutProps) => (
  <div className="grid min-h-screen grid-cols-1 bg-white lg:grid-cols-2">
    <div
      className="hidden bg-cover bg-center lg:sticky lg:top-0 lg:block lg:h-screen"
      style={{ backgroundImage: "url('/homeScreenPic.png')" }}
    />
    <div className="flex flex-col items-center px-5 py-8 sm:px-10">
      <div className="my-auto w-full max-w-md">
        <Link to="/" className="inline-flex items-center gap-2.5" aria-label="Abhyasi Matrimony home">
          <img src="/logo-128.png" alt="" className="h-11 w-11 rounded-xl" />
          <span className="font-display text-lg font-semibold text-brand-800">Abhyasi Matrimony</span>
        </Link>
        <h1 className="mt-8 font-display text-3xl font-semibold text-slate-900">{title}</h1>
        <p className="mt-1.5 text-[15px] text-slate-600">{subtitle}</p>
        <div className="mt-7">{children}</div>
        <div className="mt-7 text-center text-[15px] text-slate-600">{footer}</div>
      </div>
    </div>
  </div>
)
