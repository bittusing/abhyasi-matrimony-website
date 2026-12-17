import type { SVGProps } from 'react'

/** Two wedding rings, for the marital status. Drawn like the outline icons of Heroicons. */
export const RingsIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" {...props}>
    <circle cx="8.75" cy="14.25" r="5.75" />
    <path d="M12.9 9.3a5.75 5.75 0 1 1 .3 10.4M13.5 5.25 15 3.5h2.5L19 5.25l-2.75 2.5z" />
  </svg>
)
